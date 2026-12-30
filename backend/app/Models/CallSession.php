<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CallSession extends Model
{
    use HasUuids;

    public const RING_TIMEOUT_SECONDS = 45;

    protected $fillable = [
        'caller_id',
        'callee_id',
        'room',
        'video',
        'state',
        'started_at',
        'accepted_at',
        'ended_at',
    ];

    protected function casts(): array
    {
        return [
            'video' => 'boolean',
            'started_at' => 'datetime',
            'accepted_at' => 'datetime',
            'ended_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function caller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'caller_id');
    }

    /** @return BelongsTo<User, $this> */
    public function callee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'callee_id');
    }

    public function isParticipant(int $userId): bool
    {
        return $this->caller_id === $userId || $this->callee_id === $userId;
    }

    public function otherParticipantId(int $userId): int
    {
        return $this->caller_id === $userId ? $this->callee_id : $this->caller_id;
    }

    // A client polling an old ringing call turns it into a miss after the ring window.
    public function expireIfStale(): void
    {
        if ($this->state === 'ringing' && $this->started_at->lt(now()->subSeconds(self::RING_TIMEOUT_SECONDS))) {
            $this->update(['state' => 'missed', 'ended_at' => now()]);
        }
    }

    /** @return array<string, mixed> */
    public function apiSummary(): array
    {
        return [
            'id' => $this->id,
            'caller_id' => $this->caller_id,
            'callee_id' => $this->callee_id,
            'video' => $this->video,
            'state' => $this->state,
            'started_at' => $this->started_at?->toIso8601String(),
            'accepted_at' => $this->accepted_at?->toIso8601String(),
        ];
    }
}
