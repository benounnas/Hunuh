<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Device;
use App\Models\Group;
use App\Models\GroupMember;
use App\Models\User;
use App\Models\VpnPeer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    private const GROUP_CHALLENGE_TTL_MINUTES = 10;

    // One phone per account. A new login revokes the old token and frees its VPN peer.
    private function issueDeviceToken(User $user, string $deviceName, ?string $locale): string
    {
        $locale = $locale !== null && str_starts_with($locale, 'fr') ? 'fr' : 'ar';

        return DB::transaction(function () use ($user, $deviceName, $locale) {
            $oldDeviceIds = $user->devices()->pluck('id')->all();
            if ($oldDeviceIds !== []) {
                VpnPeer::query()->whereIn('assigned_device_id', $oldDeviceIds)->update([
                    'assigned_device_id' => null,
                    'assigned_at' => null,
                ]);
            }
            $user->devices()->delete();
            $user->tokens()->delete();

            $device = Device::create([
                'user_id' => $user->id,
                'name' => $deviceName,
                'platform' => 'android',
                'locale' => $locale,
                'state' => Device::STATE_ACTIVE,
                'paired_at' => now(),
                'last_seen_at' => now(),
            ]);

            $newToken = $user->createToken($deviceName);
            $newToken->accessToken->forceFill(['device_id' => $device->id])->save();

            return $newToken->plainTextToken;
        });
    }

    private function findByIdentifier(string $identifier): ?User
    {
        $normalized = User::normalizeIdentifier($identifier);
        if ($normalized['email'] === null && ($normalized['phone'] ?? '') === '') {
            return null;
        }

        return User::query()
            ->whereNull('disabled_at')
            ->when($normalized['email'] !== null, fn ($query) => $query->where('email', $normalized['email']))
            ->when($normalized['email'] === null, fn ($query) => $query->where('phone', $normalized['phone']))
            ->first();
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'identifier' => ['required', 'string', 'max:160'],
            'password' => ['required', 'string', 'min:6', 'max:200'],
            'device_name' => ['nullable', 'string', 'max:120'],
            'locale' => ['nullable', 'string', 'max:5'],
        ]);

        $identifier = trim($validated['identifier']);
        if (! User::isValidIdentifier($identifier)) {
            throw ValidationException::withMessages(['identifier' => ['invalid_credentials']]);
        }

        $user = $this->findByIdentifier($identifier);
        if (! $user || ! $user->checkPassword($validated['password'])) {
            throw ValidationException::withMessages(['identifier' => ['invalid_credentials']]);
        }

        $user->forceFill(['last_seen_at' => now()])->save();

        // Admins enter directly. A normal member receives a short-lived challenge and
        // must enter a group PIN before the app issues a device token.
        if ($user->isAdminAccount()) {
            $token = $this->issueDeviceToken($user, $validated['device_name'] ?? 'Android', $validated['locale'] ?? null);

            return response()->json(['data' => [
                'requires_group_pin' => false,
                'token' => $token,
                'user' => $user->apiSummary(),
            ]]);
        }

        $challenge = Str::random(64);
        Cache::put(
            'hunah.group-pin.'.hash('sha256', $challenge),
            $user->id,
            now()->addMinutes(self::GROUP_CHALLENGE_TTL_MINUTES),
        );

        return response()->json(['data' => [
            'requires_group_pin' => true,
            'challenge_token' => $challenge,
            'user' => $user->apiSummary(),
        ]]);
    }

    public function groupPin(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'challenge_token' => ['required', 'string', 'max:120'],
            'pin' => ['required', 'string', 'digits:4'],
            'device_name' => ['nullable', 'string', 'max:120'],
            'locale' => ['nullable', 'string', 'max:5'],
        ]);

        $cacheKey = 'hunah.group-pin.'.hash('sha256', trim($validated['challenge_token']));
        $userId = Cache::get($cacheKey);
        $user = is_numeric($userId)
            ? User::query()->whereNull('disabled_at')->find((int) $userId)
            : null;
        if (! $user) {
            throw ValidationException::withMessages(['challenge_token' => ['challenge_expired']]);
        }

        $group = Group::findByPin($validated['pin']);
        if (! $group || mb_strtolower(trim($group->name)) === 'admin') {
            throw ValidationException::withMessages(['pin' => ['invalid_group_pin']]);
        }

        GroupMember::query()->firstOrCreate(
            ['group_id' => $group->id, 'user_id' => $user->id],
            ['role' => 'member'],
        );

        $token = $this->issueDeviceToken($user, $validated['device_name'] ?? 'Android', $validated['locale'] ?? null);
        Cache::forget($cacheKey);
        $user->forceFill(['last_seen_at' => now()])->save();

        return response()->json(['data' => [
            'token' => $token,
            'user' => $user->apiSummary(),
            'group' => [
                'id' => $group->id,
                'name' => $group->name,
                'type' => $group->type,
                'icon' => $group->icon,
            ],
        ]]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['data' => ['user' => $request->user()->apiSummary()]]);
    }

    public function updateMe(Request $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validate([
            'name' => ['sometimes', 'nullable', 'string', 'max:80'],
            'email' => ['sometimes', 'nullable', 'string', 'max:160'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:40'],
        ]);

        if (array_key_exists('name', $validated)) {
            $name = trim((string) ($validated['name'] ?? ''));
            if ($name === '') {
                throw ValidationException::withMessages(['name' => ['name_required']]);
            }
            $user->name = $name;
        }

        $email = array_key_exists('email', $validated)
            ? User::normalizeEmail($validated['email'])
            : $user->email;
        $phone = array_key_exists('phone', $validated)
            ? User::normalizePhone($validated['phone'])
            : $user->phone;

        if ($email !== null && ! User::isValidEmail($email)) {
            throw ValidationException::withMessages(['email' => ['invalid_identifier']]);
        }
        if ($phone !== null && ! User::isValidPhone($phone)) {
            throw ValidationException::withMessages(['phone' => ['invalid_identifier']]);
        }
        if ($email === null && $phone === null) {
            throw ValidationException::withMessages(['email' => ['identifier_required']]);
        }
        if ($email !== null && User::query()->where('email', $email)->where('id', '!=', $user->id)->exists()) {
            throw ValidationException::withMessages(['email' => ['identifier_taken']]);
        }
        if ($phone !== null && User::query()->where('phone', $phone)->where('id', '!=', $user->id)->exists()) {
            throw ValidationException::withMessages(['phone' => ['identifier_taken']]);
        }

        $user->email = $email;
        $user->phone = $phone;
        $user->save();

        return response()->json(['data' => ['user' => $user->apiSummary()]]);
    }

    public function logout(Request $request): Response
    {
        $user = $request->user();
        $device = $this->device($request);

        if ($device) {
            VpnPeer::query()->where('assigned_device_id', $device->id)->update([
                'assigned_device_id' => null,
                'assigned_at' => null,
            ]);
            $device->delete();
        }
        $user->currentAccessToken()?->delete();

        return response()->noContent();
    }
}
