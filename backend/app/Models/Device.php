<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Device extends Model
{
    public const STATE_ACTIVE = 'active';

    public const STATE_PERMISSION_OFF = 'permission_off';

    public const STATE_SERVICE_OFF = 'service_off';

    protected $fillable = [
        'user_id',
        'name',
        'platform',
        'fcm_token',
        'locale',
        'state',
        'state_reason',
        'last_latitude',
        'last_longitude',
        'last_accuracy_m',
        'last_battery',
        'last_location_at',
        'last_state_at',
        'last_seen_at',
        'paired_at',
    ];

    protected function casts(): array
    {
        return [
            'last_latitude' => 'float',
            'last_longitude' => 'float',
            'last_accuracy_m' => 'float',
            'last_battery' => 'integer',
            'last_location_at' => 'datetime',
            'last_state_at' => 'datetime',
            'last_seen_at' => 'datetime',
            'paired_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function hasLocation(): bool
    {
        return $this->last_latitude !== null && $this->last_longitude !== null && $this->last_location_at !== null;
    }

    /** @return array{latitude: float, longitude: float, accuracy_m: float|null, battery: int|null, recorded_at: string}|null */
    public function locationPayload(): ?array
    {
        if (! $this->hasLocation()) {
            return null;
        }

        return [
            'latitude' => $this->last_latitude,
            'longitude' => $this->last_longitude,
            'accuracy_m' => $this->last_accuracy_m,
            'battery' => $this->last_battery,
            'recorded_at' => $this->last_location_at?->toIso8601String(),
        ];
    }
}
