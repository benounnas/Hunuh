<?php

namespace Tests\Feature;

use App\Models\LocationHistory;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Tests\TestCase;

class LocationLiveViewTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): array
    {
        $admin = $this->makeUser('Admin', '4321', 'super_admin');
        $token = $this->tokenFor($admin);

        return [$admin, $token];
    }

    /** @return array{member: User, token: string} */
    private function memberAsAdmin($adminToken, $groupId, string $name, string $password = 'member123'): array
    {
        $response = $this->auth($adminToken)->postJson('/api/v1/admin/users', [
            'name' => $name,
            'identifier' => strtolower($name).'@example.com',
            'password' => $password,
            'group_id' => $groupId,
        ])->assertCreated();
        $member = User::query()->findOrFail($response->json('data.user.id'));
        $token = $this->tokenFor($member);

        return ['member' => $member->fresh(), 'token' => $token];
    }

    public function test_location_post_status_live_offline_and_access_control(): void
    {
        [$admin, $adminToken] = $this->admin();
        $group = $this->makeGroup($admin, [], 'Family');
        $maman = $this->memberAsAdmin($adminToken, $group->id, 'Maman');
        $papa = $this->memberAsAdmin($adminToken, $group->id, 'Papa');

        $this->auth($maman['token'])->postJson('/api/v1/locations', [
            'latitude' => 21.4225,
            'longitude' => 39.8262,
            'accuracy_m' => 12.5,
            'battery' => 80,
        ])->assertOk()->assertJsonPath('data.stored', true);

        $response = $this->auth($papa['token'])->getJson("/api/v1/groups/{$group->id}/locations")->assertOk();
        $members = collect($response->json('data.members'))->keyBy('name');
        $this->assertSame('live', $members['Maman']['status']);
        $this->assertEqualsWithDelta(21.4225, $members['Maman']['location']['latitude'], 0.0001);
        $this->assertFalse($members['Maman']['is_self']);
        $this->assertTrue($members['Papa']['is_self']);
        $this->assertSame(80, $members['Maman']['location']['battery']);

        $this->travel(10)->minutes();
        $after = $this->auth($papa['token'])->getJson("/api/v1/groups/{$group->id}/locations")->assertOk();
        $mamanRow = collect($after->json('data.members'))->firstWhere('name', 'Maman');
        $this->assertSame('offline', $mamanRow['status']);
        $this->assertNotNull($mamanRow['location']);

        $this->travelBack();

        $outsider = $this->makeUser('Outsider');
        $outsiderToken = $this->tokenFor($outsider);
        $this->auth($outsiderToken)->getJson("/api/v1/groups/{$group->id}/locations")->assertForbidden();
    }

    public function test_pause_blocks_location_storage_and_resume_restores_sharing(): void
    {
        [$admin, $adminToken] = $this->admin();
        $group = $this->makeGroup($admin, [], 'Family');
        $maman = $this->memberAsAdmin($adminToken, $group->id, 'Maman');
        $papa = $this->memberAsAdmin($adminToken, $group->id, 'Papa');

        $this->auth($maman['token'])->postJson('/api/v1/locations', ['latitude' => 21.4, 'longitude' => 39.8])->assertOk();
        $this->auth($maman['token'])->postJson('/api/v1/me/sharing', ['paused' => true])->assertOk()
            ->assertJsonPath('data.sharing_paused', true);

        $response = $this->auth($papa['token'])->getJson("/api/v1/groups/{$group->id}/locations")->assertOk();
        $row = collect($response->json('data.members'))->firstWhere('name', 'Maman');
        $this->assertSame('paused', $row['status']);
        $this->assertNull($row['location']);

        $this->auth($maman['token'])->postJson('/api/v1/locations', ['latitude' => 21.5, 'longitude' => 39.9])->assertOk()
            ->assertJsonPath('data.stored', false)->assertJsonPath('data.reason', 'sharing_paused');
        $this->assertSame(1, LocationHistory::query()->count());

        $this->auth($maman['token'])->postJson('/api/v1/me/sharing', ['paused' => false])->assertOk();
        $response = $this->auth($papa['token'])->getJson("/api/v1/groups/{$group->id}/locations")->assertOk();
        $this->assertSame('live', collect($response->json('data.members'))->firstWhere('name', 'Maman')['status']);
    }

    public function test_admin_hide_rule_and_device_state_labels(): void
    {
        [$admin, $adminToken] = $this->admin();
        $group = $this->makeGroup($admin, [], 'Family');
        $maman = $this->memberAsAdmin($adminToken, $group->id, 'Maman');

        $this->auth($maman['token'])->postJson('/api/v1/locations', ['latitude' => 21.4, 'longitude' => 39.8])->assertOk();

        // Super admin is a group admin: hide Maman from the group map.
        $this->auth($adminToken)->patchJson("/api/v1/groups/{$group->id}/members/{$maman['member']->id}", ['hidden' => true])->assertOk();

        // A regular member cannot see a hidden member location.
        $papa = $this->memberAsAdmin($adminToken, $group->id, 'Papa');
        $asPapa = $this->auth($papa['token'])->getJson("/api/v1/groups/{$group->id}/locations")->assertOk();
        $mamanAsPapa = collect($asPapa->json('data.members'))->firstWhere('name', 'Maman');
        $this->assertSame('hidden', $mamanAsPapa['status']);
        $this->assertNull($mamanAsPapa['location']);

        // An admin still sees the location and the hidden flag.
        $asAdmin = $this->auth($adminToken)->getJson("/api/v1/groups/{$group->id}/locations")->assertOk();
        $mamanAsAdmin = collect($asAdmin->json('data.members'))->firstWhere('name', 'Maman');
        $this->assertSame('live', $mamanAsAdmin['status']);
        $this->assertTrue($mamanAsAdmin['hidden_by_admin']);
        $this->assertNotNull($mamanAsAdmin['location']);

        $this->auth($maman['token'])->postJson('/api/v1/devices/state', ['state' => 'permission_off', 'reason' => 'revoked'])->assertOk();
        $asAdmin = $this->auth($adminToken)->getJson("/api/v1/groups/{$group->id}/locations")->assertOk();
        $this->assertSame('permission_off', collect($asAdmin->json('data.members'))->firstWhere('name', 'Maman')['status']);

        $this->auth($maman['token'])->postJson('/api/v1/devices/state', ['state' => 'service_off'])->assertOk();
        $asAdmin = $this->auth($adminToken)->getJson("/api/v1/groups/{$group->id}/locations")->assertOk();
        $this->assertSame('service_off', collect($asAdmin->json('data.members'))->firstWhere('name', 'Maman')['status']);

        // A new location marks the device active again.
        $this->auth($maman['token'])->postJson('/api/v1/locations', ['latitude' => 21.41, 'longitude' => 39.81])->assertOk();
        $asAdmin = $this->auth($adminToken)->getJson("/api/v1/groups/{$group->id}/locations")->assertOk();
        $this->assertSame('live', collect($asAdmin->json('data.members'))->firstWhere('name', 'Maman')['status']);
    }

    public function test_live_view_sessions_notify_response_and_expiry(): void
    {
        [$admin, $adminToken] = $this->admin();
        $group = $this->makeGroup($admin, [], 'Family');
        $maman = $this->memberAsAdmin($adminToken, $group->id, 'Maman');
        $papa = $this->memberAsAdmin($adminToken, $group->id, 'Papa');

        $this->auth($maman['token'])->postJson('/api/v1/locations', ['latitude' => 21.4, 'longitude' => 39.8])->assertOk();

        // Self live view is refused.
        $this->auth($papa['token'])->postJson("/api/v1/users/{$papa['member']->id}/live-view", ['group_id' => $group->id])
            ->assertStatus(422)->assertJsonPath('message', 'cannot_track_self');

        $start = $this->auth($papa['token'])->postJson("/api/v1/users/{$maman['member']->id}/live-view", ['group_id' => $group->id])
            ->assertCreated();
        $sessionId = $start->json('data.session.id');
        $this->assertSame('live', $start->json('data.member.status'));

        // Target sees the session through its own token; a stranger does not.
        $show = $this->auth($papa['token'])->getJson("/api/v1/live-view/{$sessionId}")->assertOk();
        $this->assertSame('live', $show->json('data.member.status'));
        $this->auth($maman['token'])->getJson("/api/v1/live-view/{$sessionId}")->assertForbidden();

        // FCM is unconfigured in tests, so no push leaves; the session still expires.
        $this->travel(6)->minutes();
        $this->auth($papa['token'])->getJson("/api/v1/live-view/{$sessionId}")->assertStatus(410);

        $this->travelBack();
        $this->auth($papa['token'])->deleteJson("/api/v1/live-view/{$sessionId}")->assertNoContent();
    }

    public function test_live_view_alert_is_sent_only_after_sustained_watching(): void
    {
        [$admin, $adminToken] = $this->admin();
        $group = $this->makeGroup($admin, [], 'Family');
        $maman = $this->memberAsAdmin($adminToken, $group->id, 'Maman');
        $papa = $this->memberAsAdmin($adminToken, $group->id, 'Papa');

        $this->auth($maman['token'])->postJson('/api/v1/locations', ['latitude' => 21.4, 'longitude' => 39.8])->assertOk();

        $start = $this->auth($papa['token'])->postJson("/api/v1/users/{$maman['member']->id}/live-view", ['group_id' => $group->id])
            ->assertCreated();
        $sessionId = $start->json('data.session.id');
        $key = 'hunah.live_view_alert.pair.'.$papa['member']->id.'.'.$maman['member']->id;
        $this->assertFalse(Cache::has($key), 'Starting a live view must not alert the target.');

        $this->travel(20)->seconds();
        $this->auth($papa['token'])->getJson("/api/v1/live-view/{$sessionId}")->assertOk();
        $this->assertFalse(Cache::has($key), 'Watching for 20 seconds must not alert the target.');

        $this->travel(21)->seconds();
        $this->auth($papa['token'])->getJson("/api/v1/live-view/{$sessionId}")->assertOk();
        $this->assertTrue(Cache::has($key), 'Watching for 40 seconds must alert the target once.');

        // A quick tap that leaves before 40 seconds never alerts.
        $this->auth($papa['token'])->deleteJson("/api/v1/live-view/{$sessionId}")->assertNoContent();
        Cache::forget($key);
        $quick = $this->auth($papa['token'])->postJson("/api/v1/users/{$maman['member']->id}/live-view", ['group_id' => $group->id])
            ->assertCreated();
        $quickId = $quick->json('data.session.id');
        $this->travel(15)->seconds();
        $this->auth($papa['token'])->getJson("/api/v1/live-view/{$quickId}")->assertOk();
        $this->auth($papa['token'])->deleteJson("/api/v1/live-view/{$quickId}")->assertNoContent();
        $this->assertFalse(Cache::has($key), 'A short accidental view must not alert the target.');

        // A later watch that lasts 40 seconds does alert.
        $second = $this->auth($papa['token'])->postJson("/api/v1/users/{$maman['member']->id}/live-view", ['group_id' => $group->id])
            ->assertCreated();
        $secondId = $second->json('data.session.id');
        $this->travel(41)->seconds();
        $this->auth($papa['token'])->getJson("/api/v1/live-view/{$secondId}")->assertOk();
        $this->assertTrue(Cache::has($key));
    }

    public function test_history_is_pruned_to_48_hours(): void
    {
        [$admin, $adminToken] = $this->admin();
        $group = $this->makeGroup($admin, [], 'Family');
        $maman = $this->memberAsAdmin($adminToken, $group->id, 'Maman');

        $this->auth($maman['token'])->postJson('/api/v1/locations', ['latitude' => 21.4, 'longitude' => 39.8])->assertOk();
        $device = $maman['member']->devices()->firstOrFail();
        $old = LocationHistory::create([
            'user_id' => $maman['member']->id,
            'device_id' => $device->id,
            'latitude' => 21.0,
            'longitude' => 39.0,
            'recorded_at' => now()->subHours(49),
            'created_at' => now()->subHours(49),
        ]);

        $this->auth($maman['token'])->postJson('/api/v1/locations', ['latitude' => 21.41, 'longitude' => 39.81])->assertOk();
        $this->assertDatabaseMissing('location_history', ['id' => $old->id]);
        // The two fresh rows stay; only the 49-hour-old row is dropped.
        $this->assertSame(2, LocationHistory::query()->where('user_id', $maman['member']->id)->count());
    }
}
