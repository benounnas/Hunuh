<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VoiceNote extends Model
{
    use HasUuids;

    public const RETENTION_DAYS = 7;

    protected $fillable = [
        'sender_id',
        'recipient_id',
        'path',
        'duration_ms',
        'listened_at',
        'expires_at',
    ];

    protected function casts(): array
    {
        return [
            'duration_ms' => 'integer',
            'listened_at' => 'datetime',
            'expires_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    /** @return BelongsTo<User, $this> */
    public function recipient(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recipient_id');
    }

    /** @return array<string, mixed> */
    public function apiSummary(): array
    {
        return [
            'id' => $this->id,
            'sender_id' => $this->sender_id,
            'recipient_id' => $this->recipient_id,
            'duration_ms' => $this->duration_ms,
            'listened_at' => $this->listened_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
