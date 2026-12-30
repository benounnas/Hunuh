<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\VpnPeer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class VpnController extends Controller
{
    public function config(Request $request): JsonResponse
    {
        $device = $this->device($request);
        if (! $device) {
            throw ValidationException::withMessages(['device' => ['device_missing']]);
        }

        $peer = DB::transaction(function () use ($device) {
            $existing = VpnPeer::query()->where('assigned_device_id', $device->id)->first();
            if ($existing) {
                return $existing;
            }

            $peer = VpnPeer::query()
                ->whereNull('assigned_device_id')
                ->orderBy('id')
                ->lockForUpdate()
                ->first();

            if (! $peer) {
                return null;
            }

            $peer->update([
                'assigned_device_id' => $device->id,
                'assigned_at' => now(),
            ]);

            return $peer;
        });

        if (! $peer) {
            abort(503, 'no_vpn_peer');
        }

        return response()->json(['data' => [
            'name' => $peer->name,
            'config' => $peer->config,
        ]]);
    }
}
