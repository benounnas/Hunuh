<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Hash;

class Group extends Model
{
    public const TYPES = ['family', 'travel_agency', 'solo', 'custom'];

    protected $fillable = ['name', 'type', 'icon', 'pin_hash', 'created_by'];

    protected $hidden = ['pin_hash'];

    /** @return BelongsToMany<User, $this> */
    public function members(): BelongsToMany
    {
        return $this->belongsToMany(User::class)
            ->using(GroupMember::class)
            ->withPivot(['id', 'role', 'hidden_by_admin', 'hidden_at'])
            ->withTimestamps();
    }

    public function setPin(string $pin): void
    {
        $this->pin_hash = Hash::make($pin);
    }

    public function checkPin(string $pin): bool
    {
        return is_string($this->pin_hash) && $this->pin_hash !== '' && Hash::check($pin, $this->pin_hash);
    }

    public static function findByPin(string $pin): ?self
    {
        return self::query()
            ->whereNotNull('pin_hash')
            ->orderBy('id')
            ->get()
            ->first(fn (Group $group) => $group->checkPin($pin));
    }

    public static function pinInUse(string $pin, ?int $exceptGroupId = null): bool
    {
        return self::query()
            ->whereNotNull('pin_hash')
            ->when($exceptGroupId !== null, fn ($query) => $query->where('id', '!=', $exceptGroupId))
            ->get()
            ->contains(fn (Group $group) => $group->checkPin($pin));
    }

    /** @return HasMany<GroupMember, $this> */
    public function memberships(): HasMany
    {
        return $this->hasMany(GroupMember::class);
    }

    /** @return BelongsTo<User, $this> */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function hasMember(int $userId): bool
    {
        return $this->memberships()->where('user_id', $userId)->exists();
    }

    public function isAdmin(int $userId): bool
    {
        $user = User::find($userId);
        if ($user?->isSuperAdmin()) {
            return true;
        }

        return $this->memberships()->where('user_id', $userId)->where('role', 'admin')->exists();
    }

    public function adminUserIds(): array
    {
        $ids = $this->memberships()->where('role', 'admin')->pluck('user_id')->all();
        $supers = User::query()->where('role', 'super_admin')->whereNull('disabled_at')->pluck('id')->all();

        return array_values(array_unique([...$ids, ...$supers]));
    }
}
