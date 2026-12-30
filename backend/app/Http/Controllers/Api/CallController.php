<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CallSession;
use App\Models\Group;
use App\Models\User;
use App\Services\FcmService;
use App\Services\LiveKitTokenService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CallController extends Controller
{
    public function __construct(
        private readonly LiveKitTokenService $livekit,
        private readonly FcmService $fcm,
    ) {}

    /** @return array<string, mixed> */
    private function payload(CallSession $call, ?string $token = null): array
    {
        $call->loadMissing(['caller', 'callee']);

        $data = [
            'call' => [
                ...$call->apiSummary(),
                'caller_name' => $call->caller?->name,
                'callee_name' => $call->callee?->name,
            ],
            'url' => $this->livekit->url(),
        ];
        if ($token !== null) {
            $data['token'] = $token;
        }

        return $data;
    }

    private function pushCancelled(User $target, string $callId): void
    {
        $devices = $target->devices()->whereNotNull('fcm_token')->get();
        foreach ($devices as $device) {
            $this->fcm->sendData($device, [
                'type' => 'call_cancelled',
                'call_id' => $callId,
            ], '30s');
        }
    }

    public function start(Request $request): JsonResponse
    {
        $caller = $request->user();

        $validated = $request->validate([
            'callee_id' => ['required', 'integer', 'exists:users,id'],
            'group_id' => ['nullable', 'integer', 'exists:groups,id'],
            'video' => ['nullable', 'boolean'],
        ]);

        $callee = User::query()->findOrFail($validated['callee_id']);
        if ($callee->disabled_at !== null) {
            throw ValidationException::withMessages(['callee_id' => ['user_unavailable']]);
        }
        if ($callee->id === $caller->id) {
            throw ValidationException::withMessages(['callee_id' => ['cannot_call_self']]);
        }
        if (! $this->sharesGroup($caller->id, $callee->id)) {
            throw ValidationException::withMessages(['callee_id' => ['not_in_group']]);
        }
        if (isset($validated['group_id'])) {
            $group = Group::query()->findOrFail($validated['group_id']);
            if (! $group->hasMember($caller->id) || ! $group->hasMember($callee->id)) {
                throw ValidationException::withMessages(['callee_id' => ['not_in_group']]);
            }
        }

        $video = (bool) ($validated['video'] ?? false);

        $call = CallSession::create([
            'caller_id' => $caller->id,
            'callee_id' => $callee->id,
            'room' => 'hunah_'.str_replace('-', '', (string) Str::uuid()),
            'video' => $video,
            'state' => 'ringing',
            'started_at' => now(),
        ]);

        $token = $this->livekit->token($caller, $call->room);

        $calleeDevices = $callee->devices()->whereNotNull('fcm_token')->get();
        foreach ($calleeDevices as $device) {
            $this->fcm->sendData($device, [
                'type' => 'incoming_call',
                'call_id' => $call->id,
                'caller_id' => $caller->id,
                'caller_name' => $caller->name,
                'video' => $video ? '1' : '0',
                'title' => $caller->name,
                'body' => $this->localized($device, 'مكالمة واردة', 'Appel entrant'),
                'ring_timeout' => (string) CallSession::RING_TIMEOUT_SECONDS,
            ], '60s');
        }

        return response()->json(['data' => $this->payload($call, $token)], 201);
    }

    public function show(Request $request, CallSession $callSession): JsonResponse
    {
        $user = $request->user();
        if (! $callSession->isParticipant($user->id)) {
            abort(403, 'not_participant');
        }

        $callSession->expireIfStale();
        $callSession->refresh();

        $token = null;
        if (in_array($callSession->state, ['ringing', 'accepted'], true)) {
            $token = $this->livekit->token($user, $callSession->room);
        }

        return response()->json(['data' => $this->payload($callSession, $token)]);
    }

    public function accept(Request $request, CallSession $callSession): JsonResponse
    {
        $user = $request->user();
        if ($callSession->callee_id !== $user->id) {
            abort(403, 'not_callee');
        }

        $callSession->expireIfStale();
        $callSession->refresh();
        if ($callSession->state !== 'ringing') {
            throw ValidationException::withMessages(['call' => ['invalid_call_state']]);
        }

        $callSession->update(['state' => 'accepted', 'accepted_at' => now()]);
        $token = $this->livekit->token($user, $callSession->room);

        return response()->json(['data' => $this->payload($callSession, $token)]);
    }

    public function decline(Request $request, CallSession $callSession): JsonResponse
    {
        $user = $request->user();
        if ($callSession->callee_id !== $user->id) {
            abort(403, 'not_callee');
        }

        $callSession->expireIfStale();
        $callSession->refresh();
        if ($callSession->state === 'ringing') {
            $callSession->update(['state' => 'declined', 'ended_at' => now()]);
        }
        $this->pushCancelled($callSession->caller, $callSession->id);

        return response()->json(['data' => $this->payload($callSession)]);
    }

    public function end(Request $request, CallSession $callSession): JsonResponse
    {
        $user = $request->user();
        if (! $callSession->isParticipant($user->id)) {
            abort(403, 'not_participant');
        }

        $callSession->refresh();
        if (in_array($callSession->state, ['ringing', 'accepted'], true)) {
            $callSession->update(['state' => 'ended', 'ended_at' => now()]);
        }
        $other = User::query()->find($callSession->otherParticipantId($user->id));
        if ($other) {
            $this->pushCancelled($other, $callSession->id);
        }

        return response()->json(['data' => $this->payload($callSession)]);
    }
}
