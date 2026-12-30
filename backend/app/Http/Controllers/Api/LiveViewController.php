<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Device;
use App\Models\Group;
use App\Models\LiveViewSession;
use App\Models\User;
use App\Services\FcmService;
use App\Services\LocationStatusService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\ValidationException;

class LiveViewController extends Controller
{
    public function start(Request $request, User $target, LocationStatusService $statuses, FcmService $fcm): JsonResponse
    {
        $viewer = $request->user();

        $validated = $request->validate([
            'group_id' => ['required', 'integer', 'exists:groups,id'],
        ]);

        $group = Group::query()->findOrFail($validated['group_id']);
        $viewerAdmin = $this->groupAdminFlag($group, $viewer);
        if (! $viewerAdmin && ! $group->hasMember($viewer->id)) {
            abort(403, 'not_in_group');
        }
        if (! $group->hasMember($target->id)) {
            throw ValidationException::withMessages(['user' => ['not_in_group']]);
        }
        if ($target->id === $viewer->id) {
            throw ValidationException::withMessages(['user' => ['cannot_track_self']]);
        }

        $ttl = (int) config('hunah.live_view_seconds', 300);
        $session = LiveViewSession::create([
            'viewer_id' => $viewer->id,
            'target_id' => $target->id,
            'group_id' => $group->id,
            'expires_at' => now()->addSeconds($ttl),
        ]);

        $member = $statuses->liveViewMember($viewer, $target, $group, $viewerAdmin);

        return response()->json(['data' => [
            'session' => [
                'id' => $session->id,
                'expires_at' => $session->expires_at?->toIso8601String(),
            ],
            'member' => $member,
            'live_view_seconds' => $ttl,
        ]], 201);
    }

    public function show(Request $request, LiveViewSession $liveViewSession, LocationStatusService $statuses, FcmService $fcm): JsonResponse
    {
        $viewer = $request->user();
        if ($liveViewSession->viewer_id !== $viewer->id) {
            abort(403, 'not_viewer');
        }
        if ($liveViewSession->expires_at->isPast()) {
            abort(410, 'session_expired');
        }

        $group = Group::query()->findOrFail($liveViewSession->group_id);
        $target = User::query()->findOrFail($liveViewSession->target_id);
        $viewerAdmin = $this->groupAdminFlag($group, $viewer);
        $member = $statuses->liveViewMember($viewer, $target, $group, $viewerAdmin);
        $this->notifyIfWatching($liveViewSession, $viewer, $target, $member, $fcm);

        return response()->json(['data' => [
            'session' => [
                'id' => $liveViewSession->id,
                'expires_at' => $liveViewSession->expires_at?->toIso8601String(),
            ],
            'member' => $member,
            'live_view_seconds' => (int) config('hunah.live_view_seconds', 300),
        ]]);
    }

    /**
     * Alert the target only after the viewer has kept the live view open for a while.
     * A quick mistaken tap on a member never sends a notification.
     *
     * @param  array<string, mixed>  $member
     */
    private function notifyIfWatching(LiveViewSession $session, User $viewer, User $target, array $member, FcmService $fcm): void
    {
        if (! in_array($member['status'], ['live', 'offline'], true)) {
            return;
        }
        $after = max(1, (int) config('hunah.view_alert_after_seconds', 40));
        if ($session->created_at->gt(now()->subSeconds($after))) {
            return;
        }
        $cooldown = max($after, (int) config('hunah.view_alert_cooldown_seconds', 600));
        $pairKey = 'hunah.live_view_alert.pair.'.$session->viewer_id.'.'.$session->target_id;
        if (! Cache::add($pairKey, true, now()->addSeconds($cooldown))) {
            return;
        }

        $ttl = (int) config('hunah.live_view_seconds', 300);
        $boostUntil = now()->addSeconds($ttl)->getTimestampMs();
        $devices = $target->devices()
            ->where('state', Device::STATE_ACTIVE)
            ->whereNotNull('fcm_token')
            ->get();

        foreach ($devices as $device) {
            $fcm->sendNotification(
                $device,
                $this->localized($device, "{$viewer->name} يتتبع موقعك", "{$viewer->name} vous localise"),
                $this->localized($device, 'عضو من مجموعتك يشاهد موقعك الآن', 'Un membre de votre groupe regarde votre position.'),
                [
                    'type' => 'live_view',
                    'session_id' => $session->id,
                    'viewer_id' => $viewer->id,
                    'viewer_name' => $viewer->name,
                    'boost_seconds' => $ttl,
                    'boost_until' => $boostUntil,
                ],
            );
        }
    }

    public function destroy(Request $request, LiveViewSession $liveViewSession): Response
    {
        if ($liveViewSession->viewer_id !== $request->user()->id) {
            abort(403, 'not_viewer');
        }

        $liveViewSession->delete();

        return response()->noContent();
    }
}
