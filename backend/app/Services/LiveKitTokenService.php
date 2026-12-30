<?php

namespace App\Services;

use App\Models\User;
use RuntimeException;

// LiveKit access tokens are plain HS256 JWTs. Keeping the signer here avoids an extra package.
class LiveKitTokenService
{
    public function url(): string
    {
        return (string) config('services.livekit.url');
    }

    public function token(User $user, string $room): string
    {
        $apiKey = (string) config('services.livekit.api_key');
        $apiSecret = (string) config('services.livekit.api_secret');
        if ($apiKey === '' || $apiSecret === '') {
            throw new RuntimeException('LiveKit is not configured on the server.');
        }

        $now = time();
        $ttl = (int) config('services.livekit.token_ttl', 3600);

        $header = $this->base64Url(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
        $claims = $this->base64Url(json_encode([
            'iss' => $apiKey,
            'nbf' => $now - 5,
            'exp' => $now + $ttl,
            'sub' => (string) $user->id,
            'name' => $user->name,
            'video' => [
                'roomJoin' => true,
                'room' => $room,
                'canPublish' => true,
                'canSubscribe' => true,
                'canPublishData' => true,
                'roomAdmin' => false,
            ],
        ]));

        $signature = hash_hmac('sha256', $header.'.'.$claims, $apiSecret, true);

        return $header.'.'.$claims.'.'.$this->base64Url($signature);
    }

    private function base64Url(string $value): string
    {
        return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
    }
}
