<?php

namespace Tests\Feature;

use App\Models\GroupMember;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProfileAndRolesTest extends TestCase
{
    use RefreshDatabase;

    public function test_family_leader_creates_member_with_email_and_phone_and_either_signs_in(): void
    {
        $leader = $this->makeUser('Leader One', 'leader123', 'member', '0555000010');
        $leader->setContact('leader@example.com', '0555000010');
        $leader->save();
        $group = $this->makeGroup($leader, [], 'TESTFAM', '1234');

        // A family leader enters directly without the group PIN.
        $leaderLogin = $this->postJson('/api/v1/auth/login', [
            'identifier' => '0555000010',
            'password' => 'leader123',
        ])->assertOk();
        $this->assertFalse($leaderLogin->json('data.requires_group_pin'));
        $this->assertSame('leader@example.com', $leaderLogin->json('data.user.email'));
        $this->assertSame('0555000010', $leaderLogin->json('data.user.phone'));
        $leaderToken = (string) $leaderLogin->json('data.token');

        $created = $this->auth($leaderToken)->postJson('/api/v1/admin/users', [
            'name' => 'Member One',
            'email' => 'member@example.com',
            'phone' => '0555 00 00 11',
            'password' => 'member123',
            'group_id' => $group->id,
        ])->assertCreated();

        $this->assertSame('member@example.com', $created->json('data.user.email'));
        $this->assertSame('0555000011', $created->json('data.user.phone'));
        $memberId = $created->json('data.user.id');

        foreach (['member@example.com', '0555000011'] as $identifier) {
            $login = $this->postJson('/api/v1/auth/login', [
                'identifier' => $identifier,
                'password' => 'member123',
            ])->assertOk();
            $this->assertTrue($login->json('data.requires_group_pin'));

            $verified = $this->postJson('/api/v1/auth/group-pin', [
                'challenge_token' => $login->json('data.challenge_token'),
                'pin' => '1234',
                'device_name' => 'Member Phone',
            ])->assertOk();
            $this->assertSame('TESTFAM', $verified->json('data.group.name'));
            $token = (string) $verified->json('data.token');
            $this->auth($token)->getJson('/api/v1/auth/me')->assertOk();
        }

        $this->assertTrue(GroupMember::query()->where('group_id', $group->id)->where('user_id', $memberId)->exists());

        // Both identifiers are unique across accounts.
        $this->auth($leaderToken)->postJson('/api/v1/admin/users', [
            'name' => 'Clone',
            'email' => 'member@example.com',
            'password' => 'member123',
        ])->assertStatus(422)->assertJsonPath('message', 'identifier_taken');
        $this->auth($leaderToken)->postJson('/api/v1/admin/users', [
            'name' => 'Clone',
            'phone' => '0555000011',
            'password' => 'member123',
        ])->assertStatus(422)->assertJsonPath('message', 'identifier_taken');

        // At least one valid contact is required.
        $this->auth($leaderToken)->postJson('/api/v1/admin/users', [
            'name' => 'Nobody',
            'password' => 'member123',
        ])->assertStatus(422)->assertJsonPath('message', 'identifier_required');
        $this->auth($leaderToken)->postJson('/api/v1/admin/users', [
            'name' => 'Bad Email',
            'email' => 'not-an-email',
            'password' => 'member123',
        ])->assertStatus(422)->assertJsonPath('message', 'invalid_identifier');
        $this->auth($leaderToken)->postJson('/api/v1/admin/users', [
            'name' => 'Bad Phone',
            'phone' => '123',
            'password' => 'member123',
        ])->assertStatus(422)->assertJsonPath('message', 'invalid_identifier');
    }

    public function test_member_edits_profile_name_email_and_phone(): void
    {
        $leader = $this->makeUser('Leader', 'leader123', 'member', 'leader@example.com');
        $group = $this->makeGroup($leader, [], 'Family', '2468');
        $leaderToken = $this->tokenFor($leader);
        $other = $this->makeUser('Other', 'other123', 'member', 'taken@example.com');
        $this->makeUser('Taken Phone', 'taken123', 'member', '0599000000');

        $created = $this->auth($leaderToken)->postJson('/api/v1/admin/users', [
            'name' => 'Member Two',
            'email' => 'member2@example.com',
            'password' => 'member123',
            'group_id' => $group->id,
        ])->assertCreated();
        $memberId = $created->json('data.user.id');

        $login = $this->postJson('/api/v1/auth/login', [
            'identifier' => 'member2@example.com',
            'password' => 'member123',
        ])->assertOk();
        $verified = $this->postJson('/api/v1/auth/group-pin', [
            'challenge_token' => $login->json('data.challenge_token'),
            'pin' => '2468',
        ])->assertOk();
        $token = (string) $verified->json('data.token');

        $updated = $this->auth($token)->patchJson('/api/v1/me', [
            'name' => 'Member Two B.',
            'email' => 'MEMBER2@example.com',
            'phone' => '05 55 00 00 12',
        ])->assertOk();
        $this->assertSame('Member Two B.', $updated->json('data.user.name'));
        $this->assertSame('member2@example.com', $updated->json('data.user.email'));
        $this->assertSame('0555000012', $updated->json('data.user.phone'));
        $this->assertSame('0555000012', User::query()->findOrFail($memberId)->phone);

        // Both the email and the phone sign in after the edit.
        $this->postJson('/api/v1/auth/login', [
            'identifier' => 'member2@example.com',
            'password' => 'member123',
        ])->assertOk()->assertJsonPath('data.requires_group_pin', true);
        $this->postJson('/api/v1/auth/login', [
            'identifier' => '0555000012',
            'password' => 'member123',
        ])->assertOk()->assertJsonPath('data.requires_group_pin', true);

        // Clearing email is allowed while the phone stays.
        $this->auth($token)->patchJson('/api/v1/me', ['email' => ''])->assertOk()
            ->assertJsonPath('data.user.email', null)
            ->assertJsonPath('data.user.phone', '0555000012');
        $this->postJson('/api/v1/auth/login', [
            'identifier' => '0555000012',
            'password' => 'member123',
        ])->assertOk();

        // Clearing both identifiers is refused.
        $this->auth($token)->patchJson('/api/v1/me', ['phone' => null])->assertStatus(422)
            ->assertJsonPath('message', 'identifier_required');

        // Another account's email or phone is refused.
        $this->auth($token)->patchJson('/api/v1/me', ['email' => $other->email])->assertStatus(422)
            ->assertJsonPath('message', 'identifier_taken');
        $this->auth($token)->patchJson('/api/v1/me', ['phone' => '0599000000'])->assertStatus(422)
            ->assertJsonPath('message', 'identifier_taken');

        // Invalid values and an empty name are refused, and nothing was overwritten by them.
        $this->auth($token)->patchJson('/api/v1/me', ['phone' => '123'])->assertStatus(422)
            ->assertJsonPath('message', 'invalid_identifier');
        $this->auth($token)->patchJson('/api/v1/me', ['name' => '   '])->assertStatus(422)
            ->assertJsonPath('message', 'name_required');
        $this->auth($token)->patchJson('/api/v1/me', ['email' => 'bad@'])->assertStatus(422)
            ->assertJsonPath('message', 'invalid_identifier');

        $fresh = User::query()->findOrFail($memberId);
        $this->assertSame('Member Two B.', $fresh->name);
        $this->assertNull($fresh->email);
        $this->assertSame('0555000012', $fresh->phone);
    }

    public function test_family_leader_changes_the_family_pin_and_member_cannot(): void
    {
        $leader = $this->makeUser('Leader One', 'leader123', 'member', '0555000010');
        $group = $this->makeGroup($leader, [], 'TESTFAM', '1234');
        $member = $this->makeUser('Member Two', 'member123', 'member', '0555000012');
        GroupMember::create(['group_id' => $group->id, 'user_id' => $member->id, 'role' => 'member']);

        $leaderToken = $this->tokenFor($leader);
        $memberToken = $this->tokenFor($member);

        $this->auth($memberToken)->patchJson("/api/v1/groups/{$group->id}", ['pin' => '5678'])->assertForbidden();

        $updated = $this->auth($leaderToken)->patchJson("/api/v1/groups/{$group->id}", ['pin' => '5678'])->assertOk();
        $this->assertTrue($updated->json('data.group.has_pin'));

        $login = $this->postJson('/api/v1/auth/login', [
            'identifier' => '0555000012',
            'password' => 'member123',
        ])->assertOk();
        $challenge = (string) $login->json('data.challenge_token');

        $this->postJson('/api/v1/auth/group-pin', [
            'challenge_token' => $challenge,
            'pin' => '1234',
        ])->assertStatus(422)->assertJsonPath('message', 'invalid_group_pin');

        $this->postJson('/api/v1/auth/group-pin', [
            'challenge_token' => $challenge,
            'pin' => '5678',
        ])->assertOk()->assertJsonPath('data.group.name', 'TESTFAM');
    }
}
