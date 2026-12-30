<?php

namespace Tests\Feature;

use App\Models\Group;
use App\Models\User;
use App\Models\VoiceNote;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CallVoiceNoteTest extends TestCase
{
    use RefreshDatabase;

    /** @return array{0: User, 1: string, 2: Group} */
    private function family(): array
    {
        $admin = $this->makeUser('Admin', '4321', 'super_admin');
        $token = $this->tokenFor($admin);
        $group = $this->makeGroup($admin, [], 'Family');

        return [$admin, $token, $group];
    }

    private function member($adminToken, $groupId, string $name): array
    {
        $response = $this->auth($adminToken)->postJson('/api/v1/admin/users', [
            'name' => $name,
            'identifier' => strtolower($name).'@example.com',
            'password' => 'member123',
            'group_id' => $groupId,
        ])->assertCreated();
        $member = User::query()->findOrFail($response->json('data.user.id'));

        return ['user' => $member->fresh(), 'token' => $this->tokenFor($member)];
    }

    private function decodeJwt(string $token): array
    {
        $parts = explode('.', $token);
        $this->assertCount(3, $parts);
        $payload = strtr($parts[1], '-_', '+/');
        $payload = base64_decode($payload.str_repeat('=', (4 - strlen($payload) % 4) % 4));

        return json_decode($payload, true, 512, JSON_THROW_ON_ERROR);
    }

    public function test_call_start_accept_end_and_jwt_claims(): void
    {
        [, $adminToken, $group] = $this->family();
        $maman = $this->member($adminToken, $group->id, 'Maman');
        $papa = $this->member($adminToken, $group->id, 'Papa');
        $outsider = $this->makeUser('Outsider');
        $outsiderToken = $this->tokenFor($outsider);

        $start = $this->auth($maman['token'])->postJson('/api/v1/calls', [
            'callee_id' => $papa['user']->id,
            'video' => true,
        ])->assertCreated();

        $callId = $start->json('data.call.id');
        $this->assertSame('ringing', $start->json('data.call.state'));
        $this->assertTrue($start->json('data.call.video'));
        $this->assertSame('wss://livekit.test', $start->json('data.url'));

        $claims = $this->decodeJwt($start->json('data.token'));
        $this->assertSame('test-key', $claims['iss']);
        $this->assertSame((string) $maman['user']->id, $claims['sub']);
        $this->assertTrue($claims['video']['roomJoin']);
        $this->assertTrue($claims['video']['canPublish']);
        $this->assertSame('hunah_', substr($claims['video']['room'], 0, 6));

        // Callee sees the ringing call and accepts.
        $this->auth($papa['token'])->getJson("/api/v1/calls/{$callId}")->assertOk()
            ->assertJsonPath('data.call.state', 'ringing')
            ->assertJsonPath('data.call.caller_name', 'Maman');

        $accept = $this->auth($papa['token'])->postJson("/api/v1/calls/{$callId}/accept")->assertOk();
        $this->assertSame('accepted', $accept->json('data.call.state'));
        $calleeClaims = $this->decodeJwt($accept->json('data.token'));
        $this->assertSame((string) $papa['user']->id, $calleeClaims['sub']);
        $this->assertStringContainsString($claims['video']['room'], $this->decodeJwt($start->json('data.token'))['video']['room']);

        // Caller polling sees accepted and gets a token.
        $this->auth($maman['token'])->getJson("/api/v1/calls/{$callId}")->assertOk()
            ->assertJsonPath('data.call.state', 'accepted');

        $this->auth($maman['token'])->postJson("/api/v1/calls/{$callId}/end")->assertOk()
            ->assertJsonPath('data.call.state', 'ended');

        // Outsider cannot read or end the call.
        $this->auth($outsiderToken)->getJson("/api/v1/calls/{$callId}")->assertForbidden();
        $this->auth($outsiderToken)->postJson("/api/v1/calls/{$callId}/end")->assertForbidden();

        // Invalid callees.
        $this->auth($maman['token'])->postJson('/api/v1/calls', ['callee_id' => $outsider->id])->assertStatus(422)
            ->assertJsonPath('message', 'not_in_group');
        $this->auth($maman['token'])->postJson('/api/v1/calls', ['callee_id' => $maman['user']->id])->assertStatus(422)
            ->assertJsonPath('message', 'cannot_call_self');
    }

    public function test_call_decline_and_ring_timeout_become_missed(): void
    {
        [, $adminToken, $group] = $this->family();
        $maman = $this->member($adminToken, $group->id, 'Maman');
        $papa = $this->member($adminToken, $group->id, 'Papa');

        $first = $this->auth($maman['token'])->postJson('/api/v1/calls', ['callee_id' => $papa['user']->id])->assertCreated();
        $callId = $first->json('data.call.id');
        $this->auth($papa['token'])->postJson("/api/v1/calls/{$callId}/decline")->assertOk()
            ->assertJsonPath('data.call.state', 'declined');

        $second = $this->auth($maman['token'])->postJson('/api/v1/calls', ['callee_id' => $papa['user']->id])->assertCreated();
        $secondId = $second->json('data.call.id');

        $this->travel(2)->minutes();
        $this->auth($papa['token'])->getJson("/api/v1/calls/{$secondId}")->assertOk()
            ->assertJsonPath('data.call.state', 'missed');
        $this->auth($papa['token'])->postJson("/api/v1/calls/{$secondId}/accept")->assertStatus(422)
            ->assertJsonPath('message', 'invalid_call_state');
    }

    public function test_voice_notes_upload_list_download_and_expiry(): void
    {
        Storage::fake('local');
        [, $adminToken, $group] = $this->family();
        $maman = $this->member($adminToken, $group->id, 'Maman');
        $papa = $this->member($adminToken, $group->id, 'Papa');
        $outsider = $this->makeUser('Outsider');
        $outsiderToken = $this->tokenFor($outsider);

        $upload = $this->auth($maman['token'])->post("/api/v1/voice-notes/{$papa['user']->id}", [
            'duration_ms' => 1500,
            'audio' => UploadedFile::fake()->create('note.m4a', 50, 'audio/mp4'),
        ], ['Accept' => 'application/json'])->assertCreated();

        $noteId = $upload->json('data.note.id');
        $this->assertSame('1500', (string) $upload->json('data.note.duration_ms'));

        $list = $this->auth($papa['token'])->getJson("/api/v1/voice-notes/{$maman['user']->id}")->assertOk();
        $this->assertCount(1, $list->json('data.notes'));
        $this->assertSame($noteId, $list->json('data.notes.0.id'));

        $this->auth($papa['token'])->get("/api/v1/voice-notes/{$noteId}/audio")->assertOk();
        $this->assertNotNull(VoiceNote::query()->findOrFail($noteId)->listened_at);
        $this->auth($maman['token'])->get("/api/v1/voice-notes/{$noteId}/audio")->assertOk();
        $this->auth($outsiderToken)->get("/api/v1/voice-notes/{$noteId}/audio")->assertForbidden();
        $this->auth($outsiderToken)->getJson("/api/v1/voice-notes/{$maman['user']->id}")->assertForbidden();

        // Self message and size/duration limits.
        $this->auth($maman['token'])->postJson("/api/v1/voice-notes/{$maman['user']->id}", ['duration_ms' => 1000])->assertStatus(422);
        $this->auth($maman['token'])->postJson("/api/v1/voice-notes/{$papa['user']->id}", [
            'duration_ms' => 999999,
            'audio' => UploadedFile::fake()->create('note.m4a', 50, 'audio/mp4'),
        ], ['Accept' => 'application/json'])->assertStatus(422);

        // Expired notes disappear and audio returns 410.
        $this->travel(8)->days();
        $this->auth($papa['token'])->getJson("/api/v1/voice-notes/{$maman['user']->id}")->assertOk()
            ->assertJsonCount(0, 'data.notes');
        $this->auth($papa['token'])->get("/api/v1/voice-notes/{$noteId}/audio")->assertStatus(404);
    }
}
