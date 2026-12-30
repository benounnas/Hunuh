<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Group;
use App\Models\GroupMember;
use App\Models\User;
use App\Services\LocationStatusService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class GroupController extends Controller
{
    private function assertValidGroupName(string $name): string
    {
        $clean = trim($name);
        if ($clean === '' || mb_strtolower($clean) === 'admin') {
            throw ValidationException::withMessages(['name' => ['group_name_reserved']]);
        }

        return $clean;
    }

    private function assertPinAvailable(string $pin, ?int $exceptGroupId = null): void
    {
        if (Group::pinInUse($pin, $exceptGroupId)) {
            throw ValidationException::withMessages(['pin' => ['pin_taken']]);
        }
    }

    /** @return array<string, mixed> */
    private function groupPayload(Group $group, User $viewer): array
    {
        $membership = GroupMember::query()
            ->where('group_id', $group->id)
            ->where('user_id', $viewer->id)
            ->first();

        $isAdmin = $viewer->isSuperAdmin() || $membership?->role === 'admin';

        return [
            'id' => $group->id,
            'name' => $group->name,
            'type' => $group->type,
            'icon' => $group->icon,
            'is_admin' => $isAdmin,
            'membership_role' => $membership?->role,
            'hidden_by_admin' => (bool) $membership?->hidden_by_admin,
            'has_pin' => $group->pin_hash !== null,
            'member_count' => $group->members()->count(),
        ];
    }

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $groups = $user->isSuperAdmin()
            ? Group::query()->orderBy('name')->get()
            : Group::query()
                ->whereHas('memberships', fn ($query) => $query->where('user_id', $user->id))
                ->orderBy('name')
                ->get();

        return response()->json(['data' => [
            'groups' => $groups->map(fn (Group $group) => $this->groupPayload($group, $user))->values(),
            'is_super_admin' => $user->isSuperAdmin(),
        ]]);
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $this->isAnyGroupAdmin($user)) {
            abort(403, 'not_admin');
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'pin' => ['required', 'string', 'digits:4'],
            'type' => ['required', 'in:'.implode(',', Group::TYPES)],
            'icon' => ['nullable', 'string', 'max:32'],
        ]);

        $name = $this->assertValidGroupName($validated['name']);
        $this->assertPinAvailable($validated['pin']);
        $type = $validated['type'];
        $icon = $validated['icon'] ?? match ($type) {
            'travel_agency' => 'bus',
            'solo' => 'person',
            default => 'family',
        };

        $group = DB::transaction(function () use ($name, $validated, $type, $icon, $user) {
            $group = Group::create([
                'name' => $name,
                'type' => $type,
                'icon' => $icon,
                'created_by' => $user->id,
            ]);
            $group->setPin($validated['pin']);
            $group->save();
            GroupMember::create([
                'group_id' => $group->id,
                'user_id' => $user->id,
                'role' => 'admin',
            ]);

            return $group;
        });

        return response()->json(['data' => ['group' => $this->groupPayload($group, $user)]], 201);
    }

    public function update(Request $request, Group $group): JsonResponse
    {
        $user = $request->user();
        if (! $this->groupAdminFlag($group, $user)) {
            abort(403, 'not_group_admin');
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:80'],
            'pin' => ['sometimes', 'string', 'digits:4'],
            'type' => ['sometimes', 'in:'.implode(',', Group::TYPES)],
            'icon' => ['sometimes', 'string', 'max:32'],
        ]);

        if (isset($validated['name'])) {
            $validated['name'] = $this->assertValidGroupName($validated['name']);
        }
        if (isset($validated['pin'])) {
            $this->assertPinAvailable($validated['pin'], $group->id);
        }
        $group->update(collect($validated)->except('pin')->all());
        if (isset($validated['pin'])) {
            $group->setPin($validated['pin']);
            $group->save();
        }

        return response()->json(['data' => ['group' => $this->groupPayload($group, $user)]]);
    }

    public function destroy(Request $request, Group $group): Response
    {
        if (! $request->user()->isSuperAdmin()) {
            abort(403, 'not_super_admin');
        }

        $group->delete();

        return response()->noContent();
    }

    public function addMember(Request $request, Group $group): JsonResponse
    {
        $actor = $request->user();
        if (! $this->groupAdminFlag($group, $actor)) {
            abort(403, 'not_group_admin');
        }

        $validated = $request->validate([
            'user_id' => ['required', 'integer', 'exists:users,id'],
            'role' => ['nullable', 'in:admin,member'],
        ]);

        $target = User::query()->findOrFail($validated['user_id']);
        if ($target->disabled_at !== null) {
            throw ValidationException::withMessages(['user_id' => ['user_disabled']]);
        }

        $existing = GroupMember::query()
            ->where('group_id', $group->id)
            ->where('user_id', $target->id)
            ->first();
        if ($existing) {
            throw ValidationException::withMessages(['user_id' => ['already_member']]);
        }
        if ($existing === null && $target->role === 'super_admin' && ! $actor->isSuperAdmin()) {
            abort(403, 'not_group_admin');
        }

        $membership = GroupMember::create([
            'group_id' => $group->id,
            'user_id' => $target->id,
            'role' => $validated['role'] ?? 'member',
        ]);

        return response()->json(['data' => [
            'member' => [
                'user_id' => $membership->user_id,
                'role' => $membership->role,
                'hidden_by_admin' => false,
            ],
        ]], 201);
    }

    public function updateMember(Request $request, Group $group, User $user): JsonResponse
    {
        $actor = $request->user();
        if (! $this->groupAdminFlag($group, $actor)) {
            abort(403, 'not_group_admin');
        }

        $membership = GroupMember::query()
            ->where('group_id', $group->id)
            ->where('user_id', $user->id)
            ->firstOrFail();

        $validated = $request->validate([
            'role' => ['nullable', 'in:admin,member'],
            'hidden' => ['nullable', 'boolean'],
        ]);

        if (isset($validated['role']) && $validated['role'] !== $membership->role) {
            if ($membership->role === 'admin' && $validated['role'] === 'member'
                && GroupMember::query()->where('group_id', $group->id)->where('role', 'admin')->count() <= 1) {
                throw ValidationException::withMessages(['role' => ['last_admin']]);
            }
            $membership->role = $validated['role'];
        }

        if (array_key_exists('hidden', $validated) && $validated['hidden'] !== null) {
            $hidden = (bool) $validated['hidden'];
            if ($hidden !== $membership->hidden_by_admin) {
                $membership->hidden_by_admin = $hidden;
                $membership->hidden_at = $hidden ? now() : null;
            }
        }

        $membership->save();

        return response()->json(['data' => [
            'member' => [
                'user_id' => $membership->user_id,
                'role' => $membership->role,
                'hidden_by_admin' => $membership->hidden_by_admin,
                'hidden_at' => $membership->hidden_at?->toIso8601String(),
            ],
        ]]);
    }

    public function removeMember(Request $request, Group $group, User $user): Response
    {
        $actor = $request->user();
        if (! $this->groupAdminFlag($group, $actor)) {
            abort(403, 'not_group_admin');
        }

        $membership = GroupMember::query()
            ->where('group_id', $group->id)
            ->where('user_id', $user->id)
            ->firstOrFail();

        if ($membership->role === 'admin'
            && GroupMember::query()->where('group_id', $group->id)->where('role', 'admin')->count() <= 1) {
            throw ValidationException::withMessages(['member' => ['last_admin']]);
        }

        $membership->delete();

        return response()->noContent();
    }

    public function locations(Request $request, Group $group, LocationStatusService $statuses): JsonResponse
    {
        $viewer = $request->user();
        $viewerAdmin = $this->groupAdminFlag($group, $viewer);
        if (! $viewerAdmin && ! $group->hasMember($viewer->id)) {
            abort(403, 'not_in_group');
        }

        $memberships = GroupMember::query()
            ->where('group_id', $group->id)
            ->with('user')
            ->get();

        $members = $memberships
            ->map(fn (GroupMember $membership) => $statuses->member($membership->user, $membership, $group, $viewer, $viewerAdmin))
            ->sortBy(fn (array $member) => mb_strtolower($member['name']))
            ->values();

        return response()->json(['data' => [
            'group' => $this->groupPayload($group, $viewer),
            'members' => $members,
            'live_ttl_seconds' => (int) config('hunah.live_ttl_seconds', 420),
            'server_time' => now()->toIso8601String(),
        ]]);
    }
}
