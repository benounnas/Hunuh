<?php

namespace Tests\Feature;

use App\Models\GroupMember;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthAdminTest extends TestCase
{
    use RefreshDatabase;

    public function test_super_admin_creation_and_admin_login_skips_group_pin(): void
    {
        $this->artisan('hunah:super-admin', [
            'identifier' => 'papa@example.com',
            'password' => 'secret123',
            '--name' => 'Papa Admin',
        ])->assertSuccessful();
        $this->assertSame(1, User::query()->where('role', 'super_admin')->count());

        // Idempotent without --reset: the password stays.
        $this->artisan('hunah:super-admin', [
            'identifier' => 'papa@example.com',
            'password' => 'changed999',
            '--name' => 'Papa Admin',
        ])->assertSuccessful();
        $this->assertTrue(User::query()->first()->checkPassword('secret123'));

        $this->postJson('/api/v1/auth/login', [
            'identifier' => 'papa@example.com',
            'password' => 'wrong123',
        ])->assertStatus(422)->assertJsonPath('message', 'invalid_credentials');

        $response = $this->postJson('/api/v1/auth/login', [
            'identifier' => 'PAPA@example.com',
            'password' => 'secret123',
            'device_name' => 'Admin Phone',
            'locale' => 'fr',
        ])->assertOk();

        $this->assertFalse($response->json('data.requires_group_pin'));
        $token = $response->json('data.token');
        $this->assertNotEmpty($token);
        $this->assertTrue($response->json('data.user.is_super_admin'));
        $this->assertSame('papa@example.com', $response->json('data.user.identifier'));

        $this->auth($token)->getJson('/api/v1/auth/me')->assertOk()->assertJsonPath('data.user.role', 'super_admin');
        $this->auth($token)->postJson('/api/v1/auth/logout')->assertNoContent();
        $this->auth($token)->getJson('/api/v1/auth/me')->assertStatus(401);
    }

    public function test_member_login_requires_group_pin_and_joins_named_group(): void
    {
        $admin = $this->makeUser('Admin', 'secret123', 'super_admin', 'admin@example.com');
        $adminToken = $this->tokenFor($admin);
        $group = $this->makeGroup($admin, [], 'Omra', '2468');

        $created = $this->auth($adminToken)->postJson('/api/v1/admin/users', [
            'name' => 'Maman',
            'identifier' => '0555000001',
            'password' => 'member123',
            'group_id' => null,
        ])->assertCreated();
        $memberId = $created->json('data.user.id');
        $this->assertSame('0555000001', $created->json('data.user.identifier'));

        $login = $this->postJson('/api/v1/auth/login', [
            'identifier' => '0555000001',
            'password' => 'member123',
            'device_name' => 'Maman Phone',
            'locale' => 'ar',
        ])->assertOk();
        $this->assertTrue($login->json('data.requires_group_pin'));
        $this->assertNull($login->json('data.token'));
        $challenge = $login->json('data.challenge_token');
        $this->assertNotEmpty($challenge);

        // Wrong PIN does not issue a token.
        $this->postJson('/api/v1/auth/group-pin', [
            'challenge_token' => $challenge,
            'pin' => '1111',
            'device_name' => 'Maman Phone',
        ])->assertStatus(422)->assertJsonPath('message', 'invalid_group_pin');

        $verified = $this->postJson('/api/v1/auth/group-pin', [
            'challenge_token' => $challenge,
            'pin' => '2468',
            'device_name' => 'Maman Phone',
            'locale' => 'ar',
        ])->assertOk();
        $memberToken = $verified->json('data.token');
        $this->assertNotEmpty($memberToken);
        $this->assertSame('member', $verified->json('data.user.role'));
        $this->assertSame('Omra', $verified->json('data.group.name'));
        $this->assertTrue(GroupMember::query()->where('group_id', $group->id)->where('user_id', $memberId)->exists());

        // The group PIN is asked again on a new login for a normal member.
        $secondLogin = $this->postJson('/api/v1/auth/login', [
            'identifier' => '0555000001',
            'password' => 'member123',
        ])->assertOk();
        $this->assertTrue($secondLogin->json('data.requires_group_pin'));

        // An expired or unknown challenge is rejected.
        $this->postJson('/api/v1/auth/group-pin', [
            'challenge_token' => 'not-a-real-challenge',
            'pin' => '2468',
        ])->assertStatus(422)->assertJsonPath('message', 'challenge_expired');

        // Group names must be real and never ADMIN.
        $this->auth($adminToken)->postJson('/api/v1/groups', [
            'name' => 'ADMIN',
            'pin' => '1357',
            'type' => 'family',
        ])->assertStatus(422)->assertJsonPath('message', 'group_name_reserved');
        $this->auth($adminToken)->postJson('/api/v1/groups', [
            'name' => 'Family',
            'pin' => '2468',
            'type' => 'family',
        ])->assertStatus(422)->assertJsonPath('message', 'pin_taken');
    }

    public function test_admin_creates_user_resets_password_and_non_admin_is_refused(): void
    {
        $admin = $this->makeUser('Admin', 'secret123', 'super_admin', 'admin@example.com');
        $adminToken = $this->tokenFor($admin);
        $group = $this->makeGroup($admin, [], 'Family');

        $created = $this->auth($adminToken)->postJson('/api/v1/admin/users', [
            'name' => 'Papa',
            'identifier' => 'papa@example.com',
            'password' => 'initial123',
            'group_id' => $group->id,
        ])->assertCreated();

        $memberId = $created->json('data.user.id');
        $this->assertSame('papa@example.com', $created->json('data.user.identifier'));

        // Duplicate identifier refused.
        $this->auth($adminToken)->postJson('/api/v1/admin/users', [
            'name' => 'Duplicate',
            'identifier' => 'papa@example.com',
            'password' => 'initial123',
        ])->assertStatus(422)->assertJsonPath('message', 'identifier_taken');

        $member = User::query()->findOrFail($memberId);
        $memberToken = $this->tokenFor($member);

        $this->auth($adminToken)->postJson("/api/v1/admin/users/{$memberId}/reset-password", [
            'password' => 'changed123',
        ])->assertOk();

        $this->postJson('/api/v1/auth/login', [
            'identifier' => 'papa@example.com',
            'password' => 'initial123',
        ])->assertStatus(422)->assertJsonPath('message', 'invalid_credentials');

        $this->postJson('/api/v1/auth/login', [
            'identifier' => 'papa@example.com',
            'password' => 'changed123',
        ])->assertOk()->assertJsonPath('data.requires_group_pin', true);

        $this->auth($adminToken)->getJson('/api/v1/admin/users')->assertOk()
            ->assertJsonFragment(['name' => 'Papa']);

        // A normal member cannot use admin endpoints.
        $this->auth($memberToken)->getJson('/api/v1/admin/users')->assertForbidden();
        $this->auth($memberToken)->postJson('/api/v1/admin/users', [
            'name' => 'X',
            'identifier' => 'x@example.com',
            'password' => 'secret123',
        ])->assertForbidden();
    }

    public function test_groups_members_roles_and_hide_rules(): void
    {
        $admin = $this->makeUser('Admin', 'secret123', 'super_admin', 'admin@example.com');
        $adminToken = $this->tokenFor($admin);
        $a = $this->makeUser('Amina', 'amina123', 'member', 'amina@example.com');
        $b = $this->makeUser('Bilal', 'bilal123', 'member', 'bilal@example.com');
        $aToken = $this->tokenFor($a);

        $groupResponse = $this->auth($adminToken)->postJson('/api/v1/groups', [
            'name' => 'Travel group',
            'pin' => '1357',
            'type' => 'travel_agency',
            'icon' => 'bus',
        ])->assertCreated();
        $groupId = $groupResponse->json('data.group.id');
        $this->assertSame('bus', $groupResponse->json('data.group.icon'));
        $this->assertTrue($groupResponse->json('data.group.is_admin'));
        $this->assertTrue($groupResponse->json('data.group.has_pin'));

        $this->auth($adminToken)->postJson("/api/v1/groups/{$groupId}/members", ['user_id' => $a->id])->assertCreated();
        $this->auth($adminToken)->postJson("/api/v1/groups/{$groupId}/members", ['user_id' => $a->id])->assertStatus(422)
            ->assertJsonPath('message', 'already_member');
        $this->auth($adminToken)->postJson("/api/v1/groups/{$groupId}/members", ['user_id' => $b->id])->assertCreated();

        // Member cannot manage the group.
        $this->auth($aToken)->postJson("/api/v1/groups/{$groupId}/members", ['user_id' => $b->id])->assertForbidden();
        $this->auth($aToken)->patchJson("/api/v1/groups/{$groupId}", ['name' => 'Hacked'])->assertForbidden();
        $this->auth($aToken)->deleteJson("/api/v1/groups/{$groupId}")->assertForbidden();

        // A normal member needs the group PIN at login; promoting to group admin skips it.
        $login = $this->postJson('/api/v1/auth/login', [
            'identifier' => 'amina@example.com',
            'password' => 'amina123',
        ])->assertOk()->assertJsonPath('data.requires_group_pin', true);

        $this->auth($adminToken)->patchJson("/api/v1/groups/{$groupId}/members/{$a->id}", ['role' => 'admin'])->assertOk();
        $adminLogin = $this->postJson('/api/v1/auth/login', [
            'identifier' => 'amina@example.com',
            'password' => 'amina123',
        ])->assertOk()->assertJsonPath('data.requires_group_pin', false);
        $aToken = (string) $adminLogin->json('data.token');
        $this->assertNotEmpty($aToken);

        // The creator is also an admin member, so demoting A leaves the creator. Demoting the creator leaves A.
        $this->auth($adminToken)->patchJson("/api/v1/groups/{$groupId}/members/{$admin->id}", ['role' => 'member'])->assertOk();
        $this->auth($adminToken)->patchJson("/api/v1/groups/{$groupId}/members/{$a->id}", ['role' => 'member'])->assertStatus(422)
            ->assertJsonPath('message', 'last_admin');

        // Group admin A can hide member B.
        $this->auth($aToken)->patchJson("/api/v1/groups/{$groupId}/members/{$b->id}", ['hidden' => true])->assertOk()
            ->assertJsonPath('data.member.hidden_by_admin', true);
        $this->auth($aToken)->patchJson("/api/v1/groups/{$groupId}/members/{$b->id}", ['hidden' => false])->assertOk()
            ->assertJsonPath('data.member.hidden_by_admin', false);

        $this->auth($adminToken)->getJson('/api/v1/groups')->assertOk()
            ->assertJsonFragment(['name' => 'Travel group']);
        $this->auth($aToken)->getJson('/api/v1/groups')->assertOk()
            ->assertJsonPath('data.groups.0.is_admin', true);
    }
}
