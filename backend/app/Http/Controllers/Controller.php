<?php

namespace App\Http\Controllers;

use App\Models\Device;
use App\Models\Group;
use App\Models\GroupMember;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

abstract class Controller
{
    protected function device(Request $request): ?Device
    {
        $user = $request->user();
        if (! $user instanceof User) {
            return null;
        }

        $token = $user->currentAccessToken();
        $deviceId = $token?->device_id ?? null;
        if (! $deviceId) {
            return null;
        }

        return Device::query()->where('user_id', $user->id)->find($deviceId);
    }

    protected function sharesGroup(int $a, int $b): bool
    {
        if ($a === $b) {
            return true;
        }

        $aGroups = GroupMember::query()->where('user_id', $a)->pluck('group_id');

        return GroupMember::query()->where('user_id', $b)->whereIn('group_id', $aGroups)->exists();
    }

    protected function groupAdminFlag(Group $group, User $user): bool
    {
        if ($user->isSuperAdmin()) {
            return true;
        }

        return GroupMember::query()
            ->where('group_id', $group->id)
            ->where('user_id', $user->id)
            ->where('role', 'admin')
            ->exists();
    }

    protected function isAnyGroupAdmin(User $user): bool
    {
        return $user->isSuperAdmin()
            || GroupMember::query()->where('user_id', $user->id)->where('role', 'admin')->exists();
    }

    /** @return Collection<int, Device> */
    protected function groupAdminDevices(User $user, ?int $excludeUserId = null)
    {
        $groupIds = GroupMember::query()->where('user_id', $user->id)->pluck('group_id');
        $userIds = GroupMember::query()
            ->whereIn('group_id', $groupIds)
            ->where('role', 'admin')
            ->pluck('user_id');
        $superIds = User::query()->where('role', 'super_admin')->whereNull('disabled_at')->pluck('id');
        $adminIds = $userIds->merge($superIds)->unique()->values();
        if ($excludeUserId !== null) {
            $adminIds = $adminIds->reject(fn ($id) => (int) $id === $excludeUserId)->values();
        }

        return Device::query()->whereIn('user_id', $adminIds)->whereNotNull('fcm_token')->get();
    }

    protected function localized(Device $device, string $ar, string $fr): string
    {
        return str_starts_with($device->locale ?? 'ar', 'fr') ? $fr : $ar;
    }
}
