<?php

namespace App\Services;

use App\Models\Device;
use App\Models\Group;
use App\Models\GroupMember;
use App\Models\User;

// One source of truth for the five member states shown to families:
// live, paused, hidden, permission_off, service_off, offline.
class LocationStatusService
{
    /**
     * @return array<string, mixed>
     */
    public function member(User $user, GroupMember $membership, Group $group, User $viewer, bool $viewerIsGroupAdmin): array
    {
        $device = $user->devices()
            ->orderByRaw('last_location_at IS NULL')
            ->orderByDesc('last_location_at')
            ->orderByDesc('last_seen_at')
            ->orderByDesc('id')
            ->first();

        $isSelf = $user->id === $viewer->id;
        $hidden = (bool) $membership->hidden_by_admin;

        $status = $this->statusFor($user, $device, $hidden, $viewerIsGroupAdmin, $isSelf);

        $location = null;
        if (! in_array($status, ['paused', 'hidden'], true) && $device?->hasLocation()) {
            $location = $device->locationPayload();
        }

        if ($status === 'hidden') {
            $location = null;
        }

        $statusAt = match ($status) {
            'paused' => $user->sharing_paused_at,
            'hidden' => $membership->hidden_at,
            'permission_off', 'service_off' => $device?->last_state_at ?? $device?->last_location_at,
            default => $device?->last_location_at,
        };

        return [
            'id' => $user->id,
            'name' => $user->name,
            'role' => $user->role,
            'is_super_admin' => $user->role === 'super_admin',
            'group_role' => $membership->role,
            'is_group_admin' => $membership->role === 'admin' || $user->role === 'super_admin',
            'hidden_by_admin' => $hidden,
            'hidden_at' => $membership->hidden_at?->toIso8601String(),
            'status' => $status,
            'status_at' => $statusAt?->toIso8601String(),
            'location' => $location,
            'last_seen_at' => $user->last_seen_at?->toIso8601String(),
            'is_self' => $isSelf,
            'device_name' => $device?->name,
        ];
    }

    public function statusFor(User $user, ?Device $device, bool $hidden, bool $viewerIsGroupAdmin, bool $isSelf): string
    {
        if ($user->sharing_paused) {
            return 'paused';
        }

        if ($hidden && ! $viewerIsGroupAdmin) {
            return 'hidden';
        }

        if ($device === null) {
            return 'offline';
        }

        if ($device->state === Device::STATE_PERMISSION_OFF) {
            return 'permission_off';
        }

        if ($device->state === Device::STATE_SERVICE_OFF) {
            return 'service_off';
        }

        if (! $device->hasLocation()) {
            return 'offline';
        }

        $ttl = (int) config('hunah.live_ttl_seconds', 420);
        if ($device->last_location_at !== null && $device->last_location_at->gt(now()->subSeconds($ttl))) {
            return 'live';
        }

        return 'offline';
    }

    /**
     * Payload for a live view session: the same member shape a group map uses.
     *
     * @return array<string, mixed>
     */
    public function liveViewMember(User $viewer, User $target, Group $group, bool $viewerIsGroupAdmin): array
    {
        $membership = GroupMember::query()
            ->where('group_id', $group->id)
            ->where('user_id', $target->id)
            ->firstOrFail();

        return $this->member($target, $membership, $group, $viewer, $viewerIsGroupAdmin);
    }
}
