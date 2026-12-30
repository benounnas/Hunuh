<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Device;
use App\Models\LocationHistory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class LocationController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $device = $this->device($request);
        if (! $device) {
            throw ValidationException::withMessages(['device' => ['device_missing']]);
        }

        $validated = $request->validate([
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'accuracy_m' => ['nullable', 'numeric', 'min:0', 'max:100000'],
            'battery' => ['nullable', 'integer', 'min:0', 'max:100'],
        ]);

        // A member who paused sharing on purpose stays hidden even if a stale task posts.
        if ($user->sharing_paused) {
            return response()->json(['data' => [
                'stored' => false,
                'reason' => 'sharing_paused',
                'server_time' => now()->toIso8601String(),
            ]]);
        }

        $now = now();
        $previousState = $device->state;

        $device->update([
            'state' => Device::STATE_ACTIVE,
            'state_reason' => null,
            'last_state_at' => $previousState !== Device::STATE_ACTIVE ? $now : $device->last_state_at,
            'last_latitude' => $validated['latitude'],
            'last_longitude' => $validated['longitude'],
            'last_accuracy_m' => $validated['accuracy_m'] ?? null,
            'last_battery' => $validated['battery'] ?? $device->last_battery,
            'last_location_at' => $now,
            'last_seen_at' => $now,
        ]);

        LocationHistory::create([
            'user_id' => $user->id,
            'device_id' => $device->id,
            'latitude' => $validated['latitude'],
            'longitude' => $validated['longitude'],
            'accuracy_m' => $validated['accuracy_m'] ?? null,
            'battery' => $validated['battery'] ?? $device->last_battery,
            'recorded_at' => $now,
            'created_at' => $now,
        ]);

        // History is short lived: drop rows older than the configured window.
        $hours = (int) config('hunah.location_history_hours', 48);
        LocationHistory::query()
            ->where('user_id', $user->id)
            ->where('recorded_at', '<', $now->copy()->subHours($hours))
            ->delete();

        return response()->json(['data' => [
            'stored' => true,
            'server_time' => $now->toIso8601String(),
        ]]);
    }
}
