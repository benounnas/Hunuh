<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\VoiceNote;
use App\Services\FcmService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class VoiceNoteController extends Controller
{
    private function pruneExpired(): void
    {
        $expired = VoiceNote::query()->where('expires_at', '<', now())->limit(50)->get();
        foreach ($expired as $note) {
            Storage::disk('local')->delete($note->path);
            $note->delete();
        }
    }

    public function index(Request $request, User $user): JsonResponse
    {
        $me = $request->user();
        if ($user->id === $me->id) {
            throw ValidationException::withMessages(['user' => ['cannot_message_self']]);
        }
        if (! $this->sharesGroup($me->id, $user->id)) {
            abort(403, 'not_in_group');
        }

        $this->pruneExpired();

        $notes = VoiceNote::query()
            ->where(function ($query) use ($me, $user) {
                $query->where('sender_id', $me->id)->where('recipient_id', $user->id);
            })
            ->orWhere(function ($query) use ($me, $user) {
                $query->where('sender_id', $user->id)->where('recipient_id', $me->id);
            })
            ->orderBy('created_at')
            ->limit(200)
            ->get();

        return response()->json(['data' => [
            'notes' => $notes->map(fn (VoiceNote $note) => $note->apiSummary())->values(),
            'other_user' => $user->apiSummary(),
        ]]);
    }

    public function store(Request $request, User $user, FcmService $fcm): JsonResponse
    {
        $me = $request->user();
        if ($user->id === $me->id) {
            throw ValidationException::withMessages(['user' => ['cannot_message_self']]);
        }
        if (! $this->sharesGroup($me->id, $user->id)) {
            abort(403, 'not_in_group');
        }

        $maxMs = (int) config('hunah.voice_note_max_ms', 120000);
        $validated = $request->validate([
            'duration_ms' => ['required', 'integer', 'min:100', 'max:'.$maxMs],
            'audio' => ['required', 'file', 'max:10240'],
        ]);

        $id = (string) Str::uuid();
        $path = "voice-notes/{$id}.m4a";
        $request->file('audio')->storeAs('voice-notes', "{$id}.m4a", 'local');

        $days = (int) config('hunah.voice_note_days', 7);
        $note = VoiceNote::create([
            'id' => $id,
            'sender_id' => $me->id,
            'recipient_id' => $user->id,
            'path' => $path,
            'duration_ms' => (int) $validated['duration_ms'],
            'expires_at' => now()->addDays($days),
        ]);

        $devices = $user->devices()->whereNotNull('fcm_token')->get();
        foreach ($devices as $device) {
            $fcm->sendNotification(
                $device,
                $me->name,
                $this->localized($device, 'رسالة صوتية جديدة', 'Nouveau message vocal'),
                [
                    'type' => 'voice_note',
                    'note_id' => $note->id,
                    'sender_id' => $me->id,
                    'sender_name' => $me->name,
                ],
            );
        }

        return response()->json(['data' => ['note' => $note->apiSummary()]], 201);
    }

    public function audio(Request $request, VoiceNote $voiceNote): BinaryFileResponse
    {
        $me = $request->user();
        if (! in_array($me->id, [$voiceNote->sender_id, $voiceNote->recipient_id], true)) {
            abort(403, 'not_participant');
        }
        if ($voiceNote->expires_at->isPast()) {
            abort(410, 'voice_note_expired');
        }

        $file = Storage::disk('local')->path($voiceNote->path);
        if (! is_file($file)) {
            abort(404, 'voice_note_missing');
        }

        if ($voiceNote->recipient_id === $me->id && $voiceNote->listened_at === null) {
            $voiceNote->forceFill(['listened_at' => now()])->save();
        }

        return response()->file($file, [
            'Content-Type' => 'audio/mp4',
            'Content-Disposition' => 'inline; filename="voice-note.m4a"',
        ]);
    }
}
