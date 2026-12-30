<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\VpnPeer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VpnTest extends TestCase
{
    use RefreshDatabase;

    public function test_vpn_peer_is_assigned_once_per_device_and_import_command_encrypts(): void
    {
        $admin = $this->makeUser('Admin', '4321', 'super_admin');
        $adminToken = $this->tokenFor($admin);
        $papa = $this->makeUser('Papa');
        $papaToken = $this->tokenFor($papa);
        $maman = $this->makeUser('Maman');
        $mamanToken = $this->tokenFor($maman);

        $file = tempnam(sys_get_temp_dir(), 'peers');
        file_put_contents($file, json_encode([
            ['name' => 'peer-1', 'config' => "[Interface]\nPrivateKey = one\nAddress = peer-one/32"],
            ['name' => 'peer-2', 'config' => "[Interface]\nPrivateKey = two\nAddress = peer-two/32"],
        ]));
        $this->artisan('hunah:import-vpn-peers', ['path' => $file])->assertSuccessful();
        @unlink($file);

        $this->assertSame(2, VpnPeer::query()->count());
        $raw = \DB::table('vpn_peers')->where('name', 'peer-1')->value('config');
        $this->assertStringNotContainsString('PrivateKey = one', (string) $raw);

        $first = $this->auth($adminToken)->getJson('/api/v1/vpn/config')->assertOk();
        $this->assertStringContainsString('PrivateKey = one', $first->json('data.config'));
        $again = $this->auth($adminToken)->getJson('/api/v1/vpn/config')->assertOk();
        $this->assertSame('peer-1', $again->json('data.name'));

        $second = $this->auth($papaToken)->getJson('/api/v1/vpn/config')->assertOk();
        $this->assertSame('peer-2', $second->json('data.name'));

        $this->auth($mamanToken)->getJson('/api/v1/vpn/config')->assertStatus(503);
        $this->assertSame(2, VpnPeer::query()->whereNotNull('assigned_device_id')->count());
    }

    public function test_login_on_a_new_phone_frees_the_old_peer(): void
    {
        $admin = $this->makeUser('Admin', 'secret123', 'super_admin', 'admin@example.com');
        $adminToken = $this->tokenFor($admin);
        $group = $this->makeGroup($admin, [], 'Family', '2468');
        $response = $this->auth($adminToken)->postJson('/api/v1/admin/users', [
            'name' => 'Maman',
            'identifier' => '0555000002',
            'password' => 'member123',
            'group_id' => $group->id,
        ])->assertCreated();
        $member = User::query()->findOrFail($response->json('data.user.id'));

        $first = $this->postJson('/api/v1/auth/login', [
            'identifier' => '0555000002',
            'password' => 'member123',
            'device_name' => 'Old',
        ])->assertOk();
        $firstPin = $this->postJson('/api/v1/auth/group-pin', [
            'challenge_token' => $first->json('data.challenge_token'),
            'pin' => '2468',
            'device_name' => 'Old',
        ])->assertOk();
        $oldToken = $firstPin->json('data.token');
        VpnPeer::create(['name' => 'peer-old', 'config' => '[Interface]', 'assigned_device_id' => $member->devices()->first()->id, 'assigned_at' => now()]);

        $second = $this->postJson('/api/v1/auth/login', [
            'identifier' => '0555000002',
            'password' => 'member123',
            'device_name' => 'New',
        ])->assertOk();
        $secondPin = $this->postJson('/api/v1/auth/group-pin', [
            'challenge_token' => $second->json('data.challenge_token'),
            'pin' => '2468',
            'device_name' => 'New',
        ])->assertOk();
        $this->assertNotSame($oldToken, $secondPin->json('data.token'));
        $this->assertNull(VpnPeer::query()->first()->assigned_device_id);
        $this->auth($oldToken)->getJson('/api/v1/auth/me')->assertStatus(401);
    }
}
