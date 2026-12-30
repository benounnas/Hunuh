<?php

namespace App\Providers;

use App\Models\Device;
use App\Models\User;
use Illuminate\Support\ServiceProvider;
use Laravel\Sanctum\Sanctum;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // A disabled account loses its phone tokens at once. Each use marks the account and
        // device as seen, at most once a minute.
        Sanctum::authenticateAccessTokensUsing(function ($token, bool $isValid): bool {
            $user = $token->tokenable;

            if (! $isValid || ! $user instanceof User || ! $user->isActive()) {
                return false;
            }

            if ($user->last_seen_at === null || $user->last_seen_at->lt(now()->subMinute())) {
                $now = now();
                $user->forceFill(['last_seen_at' => $now])->saveQuietly();
                $deviceId = $token->device_id ?? null;
                if ($deviceId) {
                    Device::query()->whereKey($deviceId)->update(['last_seen_at' => $now]);
                }
            }

            return true;
        });
    }
}
