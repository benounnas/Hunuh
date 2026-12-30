<?php

namespace Tests;

use App\Models\Device;
use App\Models\Group;
use App\Models\GroupMember;
use App\Models\User;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    private static int $userSequence = 0;

    protected function makeUser(string $name, string $password = 'secret123', string $role = 'member', ?string $identifier = null): User
    {
        self::$userSequence++;
        $identifier ??= 'user'.self::$userSequence.'@test.local';

        $user = User::create([
            'name' => $name,
            'pin_hash' => 'pending',
            'role' => $role,
        ]);
        $user->setIdentifier($identifier);
        $user->setPassword($password);
        $user->save();

        return $user;
    }

    protected function issueTestToken(User $user, string $deviceName = 'Test Phone'): string
    {
        $device = Device::create([
            'user_id' => $user->id,
            'name' => $deviceName,
            'platform' => 'android',
            'locale' => 'ar',
            'state' => Device::STATE_ACTIVE,
            'paired_at' => now(),
            'last_seen_at' => now(),
        ]);
        $token = $user->createToken($deviceName);
        $token->accessToken->forceFill(['device_id' => $device->id])->save();

        return $token->plainTextToken;
    }

    protected function tokenFor(User $user, string $locale = 'ar'): string
    {
        return $this->issueTestToken($user);
    }

    /** @param list<User> $members */
    protected function makeGroup(User $creator, array $members = [], string $name = 'Family', string $pin = '2468'): Group
    {
        $group = Group::create([
            'name' => $name,
            'type' => 'family',
            'icon' => 'family',
            'created_by' => $creator->id,
        ]);
        $group->setPin($pin);
        $group->save();
        GroupMember::create(['group_id' => $group->id, 'user_id' => $creator->id, 'role' => 'admin']);
        foreach ($members as $member) {
            GroupMember::create(['group_id' => $group->id, 'user_id' => $member->id, 'role' => 'member']);
        }

        return $group;
    }

    protected function auth(string $token): static
    {
        // Every real request runs in a fresh PHP process; the test client reuses one app instance,
        // so the cached Sanctum guard must be cleared between bearer tokens.
        $this->app['auth']->forgetGuards();

        return $this->withHeader('Authorization', 'Bearer '.$token);
    }
}
