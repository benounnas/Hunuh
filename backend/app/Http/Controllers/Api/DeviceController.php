<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Device;
use App\Services\FcmService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class DeviceController extends Controller
{
    public function updatePushToken(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'token' => ['nullable', 'string', 'max:512'],
            'locale' => ['nullable', 'in:ar,fr'],
            'device_name' => ['nullable', 'string', 'max:120'],
        ]);

        $device = $this->device($request);
        if (! $device) {
            throw ValidationException::withMessages(['device' => ['device_missing']]);
        }

        $updates = ['last_seen_at' => now()];
        if (array_key_exists('token', $validated)) {
            $updates['fcm_token'] = $validated['token'];
        }
        if (isset($validated['locale'])) {
            $updates['locale'] = $validated['locale'];
        }
        if (isset($validated['device_name'])) {
            $updates['name'] = $validated['device_name'];
        }
        $device->update($updates);

        return response()->json(['data' => ['ok' => true]]);
    }

    public function updateState(Request $request, FcmService $fcm): JsonResponse
    {
        $validated = $request->validate([
            'state' => ['required', 'in:active,permission_off,service_off'],
            'reason' => ['nullable', 'string', 'max:120'],
        ]);

        $device = $this->device($request);
        if (! $device) {
            throw ValidationException::withMessages(['device' => ['device_missing']]);
        }

        $previous = $device->state;
        $state = $validated['state'];
        $device->update([
            'state' => $state,
            'state_reason' => $validated['reason'] ?? null,
            'last_state_at' => now(),
            'last_seen_at' => now(),
        ]);

        $user = $request->user();
        if ($previous !== $state && $state !== Device::STATE_ACTIVE) {
            $admins = $this->groupAdminDevices($user, $user->id);
            $ar = $state === Device::STATE_PERMISSION_OFF
                ? "{$user->name}: إذن الموقع مغلق"
                : "{$user->name}: خدمة الموقع متوقفة";
            $fr = $state === Device::STATE_PERMISSION_OFF
                ? "{$user->name} : autorisation de localisation coupée"
                : "{$user->name} : service de localisation arrêté";
            foreach ($admins as $adminDevice) {
                $fcm->sendNotification(
                    $adminDevice,
                    $this->localized($adminDevice, $ar, $fr),
                    $this->localized($adminDevice, 'افتح هوناه لمعرفة الحالة', 'Ouvrez Hunah pour voir le statut'),
                    [
                        'type' => 'member_state',
                        'user_id' => $user->id,
                        'state' => $state,
                    ],
                );
            }
        }

        return response()->json(['data' => [
            'state' => $device->state,
            'last_state_at' => $device->last_state_at?->toIso8601String(),
        ]]);
    }

    public function updateSharing(Request $request, FcmService $fcm): JsonResponse
    {
        $validated = $request->validate([
            'paused' => ['required', 'boolean'],
        ]);

        $user = $request->user();
        $paused = (bool) $validated['paused'];
        $changed = $user->sharing_paused !== $paused;

        if ($changed) {
            $user->forceFill([
                'sharing_paused' => $paused,
                'sharing_paused_at' => $paused ? now() : null,
            ])->save();

            $admins = $this->groupAdminDevices($user, $user->id);
            $ar = $paused
                ? "{$user->name} أوقف مشاركة موقعه يدوياً"
                : "{$user->name} استعاد مشاركة موقعه";
            $fr = $paused
                ? "{$user->name} a mis sa position en pause"
                : "{$user->name} partage à nouveau sa position";
            foreach ($admins as $adminDevice) {
                $fcm->sendNotification(
                    $adminDevice,
                    $this->localized($adminDevice, $ar, $fr),
                    $this->localized($adminDevice, 'الحالة ظاهرة في الخريطة', 'Le statut est visible sur la carte'),
                    [
                        'type' => 'member_state',
                        'user_id' => $user->id,
                        'state' => $paused ? 'paused' : 'active',
                    ],
                );
            }
        }

        return response()->json(['data' => [
            'sharing_paused' => $user->sharing_paused,
            'sharing_paused_at' => $user->sharing_paused_at?->toIso8601String(),
        ]]);
    }
}
