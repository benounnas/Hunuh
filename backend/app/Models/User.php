<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'phone',
        'pin_hash',
        'role',
        'created_by',
        'pairing_code',
        'sharing_paused',
        'sharing_paused_at',
        'disabled_at',
        'last_seen_at',
    ];

    protected $hidden = [
        'pin_hash',
        'pairing_code',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'sharing_paused' => 'boolean',
            'sharing_paused_at' => 'datetime',
            'disabled_at' => 'datetime',
            'last_seen_at' => 'datetime',
        ];
    }

    public function isSuperAdmin(): bool
    {
        return $this->role === 'super_admin' && $this->isActive();
    }

    public function isActive(): bool
    {
        return $this->disabled_at === null;
    }

    /**
     * Normalize an email or phone login into its storage columns.
     *
     * @return array{email: ?string, phone: ?string, identifier: string}
     */
    public static function normalizeIdentifier(string $identifier): array
    {
        $value = trim($identifier);
        if (str_contains($value, '@')) {
            $email = mb_strtolower($value);

            return ['email' => $email, 'phone' => null, 'identifier' => $email];
        }

        $phone = preg_replace('/[^0-9]/', '', $value) ?? '';

        return ['email' => null, 'phone' => $phone, 'identifier' => $phone];
    }

    public static function normalizeEmail(?string $email): ?string
    {
        $clean = $email !== null ? mb_strtolower(trim($email)) : null;

        return $clean === '' ? null : $clean;
    }

    public static function normalizePhone(?string $phone): ?string
    {
        $clean = $phone !== null ? (preg_replace('/[^0-9]/', '', $phone) ?? '') : null;

        return $clean === '' ? null : $clean;
    }

    public static function isValidEmail(?string $email): bool
    {
        if ($email === null) {
            return false;
        }

        return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
    }

    public static function isValidPhone(?string $phone): bool
    {
        if ($phone === null) {
            return false;
        }
        $length = strlen($phone);

        return $length >= 8 && $length <= 15;
    }

    public static function isValidIdentifier(string $identifier): bool
    {
        $normalized = self::normalizeIdentifier($identifier);
        if ($normalized['email'] !== null) {
            return self::isValidEmail($normalized['email']);
        }

        return self::isValidPhone($normalized['phone']);
    }

    public function setIdentifier(string $identifier): void
    {
        $normalized = self::normalizeIdentifier($identifier);
        $this->email = $normalized['email'];
        $this->phone = $normalized['phone'];
    }

    public function setContact(?string $email, ?string $phone): void
    {
        $this->email = self::normalizeEmail($email);
        $this->phone = self::normalizePhone($phone);
    }

    public function identifier(): ?string
    {
        return $this->email ?? $this->phone;
    }

    public function checkPassword(string $password): bool
    {
        return Hash::check($password, $this->pin_hash);
    }

    public function setPassword(string $password): void
    {
        $this->pin_hash = Hash::make($password);
    }

    public function checkPin(string $pin): bool
    {
        return $this->checkPassword($pin);
    }

    public function setPin(string $pin): void
    {
        $this->setPassword($pin);
    }

    public function isGroupAdmin(): bool
    {
        return $this->memberships()->where('role', 'admin')->exists();
    }

    public function isAdminAccount(): bool
    {
        return $this->isActive() && ($this->isSuperAdmin() || $this->isGroupAdmin());
    }

    /** @return BelongsToMany<Group, $this> */
    public function groups(): BelongsToMany
    {
        return $this->belongsToMany(Group::class)
            ->using(GroupMember::class)
            ->withPivot(['id', 'role', 'hidden_by_admin', 'hidden_at'])
            ->withTimestamps();
    }

    /** @return HasMany<Device, $this> */
    public function devices(): HasMany
    {
        return $this->hasMany(Device::class);
    }

    /** @return HasMany<GroupMember, $this> */
    public function memberships(): HasMany
    {
        return $this->hasMany(GroupMember::class);
    }

    /** @return array{id: int, name: string, identifier: ?string, role: string, is_super_admin: bool, sharing_paused: bool} */
    public function apiSummary(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'identifier' => $this->identifier(),
            'email' => $this->email,
            'phone' => $this->phone,
            'role' => $this->role,
            'is_super_admin' => $this->role === 'super_admin',
            'sharing_paused' => (bool) $this->sharing_paused,
        ];
    }
}
