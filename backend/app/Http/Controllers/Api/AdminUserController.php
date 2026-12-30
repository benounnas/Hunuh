<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Group;
use App\Models\GroupMember;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class AdminUserController extends Controller
{
    /** @return array<string, mixed> */
    private function userPayload(User $user): array
    {
        $memberships = $user->memberships()->with('group')->get();

        return [
            ...$user->apiSummary(),
            'created_by' => $user->created_by,
            'email' => $user->email,
            'phone' => $user->phone,
            'has_device' => $user->devices()->exists(),
            'sharing_paused' => (bool) $user->sharing_paused,
            'groups' => $memberships->map(fn (GroupMember $membership) => [
                'id' => $membership->group_id,
                'name' => $membership->group?->name,
                'role' => $membership->role,
                'hidden_by_admin' => (bool) $membership->hidden_by_admin,
            ])->values(),
            'created_at' => $user->created_at?->toIso8601String(),
        ];
    }

    private function canManageUser(User $actor, User $target): bool
    {
        if ($actor->isSuperAdmin()) {
            return true;
        }
        if (! $this->isAnyGroupAdmin($actor)) {
            return false;
        }
        if ($target->isSuperAdmin()) {
            return $actor->id === $target->id;
        }
        if ($target->created_by === $actor->id) {
            return true;
        }

        $adminGroupIds = GroupMember::query()
            ->where('user_id', $actor->id)
            ->where('role', 'admin')
            ->pluck('group_id');

        return GroupMember::query()
            ->where('user_id', $target->id)
            ->whereIn('group_id', $adminGroupIds)
            ->exists();
    }

    /** @param array<string, mixed> $validated @return array{email: ?string, phone: ?string} */
    private function resolveContact(array $validated): array
    {
        $hasEmail = array_key_exists('email', $validated) && $validated['email'] !== null && trim((string) $validated['email']) !== '';
        $hasPhone = array_key_exists('phone', $validated) && $validated['phone'] !== null && trim((string) $validated['phone']) !== '';

        if ($hasEmail || $hasPhone) {
            $email = $hasEmail ? User::normalizeEmail((string) $validated['email']) : null;
            $phone = $hasPhone ? User::normalizePhone((string) $validated['phone']) : null;
        } elseif (! empty($validated['identifier'])) {
            $normalized = User::normalizeIdentifier((string) $validated['identifier']);
            $email = $normalized['email'];
            $phone = $normalized['phone'];
        } else {
            throw ValidationException::withMessages(['email' => ['identifier_required']]);
        }

        if ($email !== null && ! User::isValidEmail($email)) {
            throw ValidationException::withMessages(['email' => ['invalid_identifier']]);
        }
        if ($phone !== null && ! User::isValidPhone($phone)) {
            throw ValidationException::withMessages(['phone' => ['invalid_identifier']]);
        }

        return ['email' => $email, 'phone' => $phone];
    }

    private function assertContactIsFree(?string $email, ?string $phone, ?int $exceptUserId = null): void
    {
        if ($email !== null) {
            $exists = User::query()
                ->when($exceptUserId !== null, fn ($query) => $query->where('id', '!=', $exceptUserId))
                ->where('email', $email)
                ->exists();
            if ($exists) {
                throw ValidationException::withMessages(['email' => ['identifier_taken']]);
            }
        }
        if ($phone !== null) {
            $exists = User::query()
                ->when($exceptUserId !== null, fn ($query) => $query->where('id', '!=', $exceptUserId))
                ->where('phone', $phone)
                ->exists();
            if ($exists) {
                throw ValidationException::withMessages(['phone' => ['identifier_taken']]);
            }
        }
    }

    public function index(Request $request): JsonResponse
    {
        $actor = $request->user();
        if (! $this->isAnyGroupAdmin($actor)) {
            abort(403, 'not_admin');
        }

        if ($actor->isSuperAdmin()) {
            $users = User::query()->orderBy('name')->get();
        } else {
            $adminGroupIds = GroupMember::query()
                ->where('user_id', $actor->id)
                ->where('role', 'admin')
                ->pluck('group_id');
            $sharedIds = GroupMember::query()
                ->whereIn('group_id', $adminGroupIds)
                ->pluck('user_id');
            $createdIds = User::query()->where('created_by', $actor->id)->pluck('id');
            $ids = $sharedIds->merge($createdIds)->push($actor->id)->unique()->values();

            $users = User::query()
                ->whereIn('id', $ids)
                ->where(fn ($query) => $query->where('role', '!=', 'super_admin')->orWhere('id', $actor->id))
                ->orderBy('name')
                ->get();
        }

        return response()->json(['data' => [
            'users' => $users->map(fn (User $user) => $this->userPayload($user))->values(),
        ]]);
    }

    public function store(Request $request): JsonResponse
    {
        $actor = $request->user();
        if (! $this->isAnyGroupAdmin($actor)) {
            abort(403, 'not_admin');
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'email' => ['nullable', 'string', 'max:160'],
            'phone' => ['nullable', 'string', 'max:40'],
            'identifier' => ['nullable', 'string', 'max:160'],
            'password' => ['required', 'string', 'min:6', 'max:100'],
            'group_id' => ['nullable', 'integer', 'exists:groups,id'],
        ]);

        $contact = $this->resolveContact($validated);
        $this->assertContactIsFree($contact['email'], $contact['phone']);

        $group = null;
        if (isset($validated['group_id'])) {
            $group = Group::query()->findOrFail($validated['group_id']);
            if (! $this->groupAdminFlag($group, $actor)) {
                abort(403, 'not_group_admin');
            }
        } elseif (! $actor->isSuperAdmin()) {
            throw ValidationException::withMessages(['group_id' => ['group_required']]);
        }

        $user = User::create([
            'name' => trim($validated['name']),
            'pin_hash' => 'pending',
            'role' => 'member',
            'created_by' => $actor->id,
        ]);
        $user->setContact($contact['email'], $contact['phone']);
        $user->setPassword($validated['password']);
        $user->save();

        if ($group) {
            GroupMember::create([
                'group_id' => $group->id,
                'user_id' => $user->id,
                'role' => 'member',
            ]);
        }

        return response()->json(['data' => ['user' => $this->userPayload($user)]], 201);
    }

    public function resetPassword(Request $request, User $user): JsonResponse
    {
        $actor = $request->user();
        if (! $this->canManageUser($actor, $user)) {
            abort(403, 'not_admin');
        }

        $validated = $request->validate([
            'password' => ['required', 'string', 'min:6', 'max:100'],
        ]);

        $user->setPassword($validated['password']);
        $user->save();

        return response()->json(['data' => ['ok' => true]]);
    }
}
