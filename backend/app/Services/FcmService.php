<?php

namespace App\Services;

use App\Models\Device;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

// Sends Firebase Cloud Messaging HTTP v1 messages directly with the service account JSON.
// No composer package: OAuth2 JWT assertion signed with openssl, exchanged for an access token.
class FcmService
{
    private const SCOPE = 'https://www.googleapis.com/auth/firebase.messaging';

    /**
     * Data-only, high priority message. The native FirebaseMessagingService receives it even
     * when the app is killed and can show a full-screen incoming call notification.
     *
     * @param  array<string, mixed>  $data
     */
    public function sendData(Device $device, array $data, string $ttl = '60s'): void
    {
        $this->sendMessage($device, [
            'data' => $this->stringify($data),
            'android' => [
                'priority' => 'HIGH',
                'ttl' => $ttl,
            ],
        ]);
    }

    /**
     * Notification plus data message. Android shows the notification itself when the app is
     * backgrounded or killed. Data is delivered to the app background task for the live boost.
     *
     * @param  array<string, mixed>  $data
     */
    public function sendNotification(Device $device, string $title, string $body, array $data = [], string $channel = 'hunah_default'): void
    {
        $this->sendMessage($device, [
            'data' => $this->stringify($data),
            'notification' => [
                'title' => $title,
                'body' => $body,
            ],
            'android' => [
                'priority' => 'HIGH',
                'ttl' => '3600s',
                'notification' => [
                    'channel_id' => $channel,
                    'sound' => 'default',
                ],
            ],
        ]);
    }

    /**
     * Send the same payload to every device token in the list. Missing tokens are skipped.
     *
     * @param  iterable<Device>  $devices
     * @param  array<string, mixed>  $data
     */
    public function sendNotificationToDevices(iterable $devices, callable $title, callable $body, array $data = [], string $channel = 'hunah_default'): void
    {
        foreach ($devices as $device) {
            $this->sendNotification($device, $title($device), $body($device), $data, $channel);
        }
    }

    /** @param array<string, mixed> $message */
    private function sendMessage(Device $device, array $message): void
    {
        $token = $device->fcm_token;
        if (! is_string($token) || $token === '') {
            return;
        }

        $projectId = (string) config('services.firebase.project_id');
        $accessToken = $this->accessToken();
        if ($projectId === '' || $accessToken === null) {
            return;
        }

        $message['token'] = $token;

        try {
            $response = Http::withToken($accessToken)
                ->timeout(10)
                ->post("https://fcm.googleapis.com/v1/projects/{$projectId}/messages:send", ['message' => $message]);

            if (! $response->successful()) {
                $body = $response->json();
                $errorCode = $body['error']['details'][0]['errorCode'] ?? $body['error']['status'] ?? 'unknown';
                if ($errorCode === 'UNREGISTERED' || $errorCode === 'INVALID_ARGUMENT') {
                    $device->forceFill(['fcm_token' => null])->saveQuietly();
                }
                Log::warning('FCM send failed', ['device_id' => $device->id, 'error' => $errorCode, 'body' => mb_substr((string) $response->body(), 0, 400)]);
            }
        } catch (Throwable $exception) {
            Log::warning('FCM send exception', ['device_id' => $device->id, 'error' => $exception->getMessage()]);
        }
    }

    /** @param array<string, mixed> $data @return array<string, string> */
    private function stringify(array $data): array
    {
        $out = [];
        foreach ($data as $key => $value) {
            if (is_bool($value)) {
                $out[$key] = $value ? '1' : '0';
            } elseif ($value === null) {
                $out[$key] = '';
            } else {
                $out[$key] = (string) $value;
            }
        }

        return $out;
    }

    private function accessToken(): ?string
    {
        $path = (string) config('services.firebase.credentials');
        if ($path === '' || ! is_file($path)) {
            return null;
        }

        $cacheKey = 'hunah.fcm.token.'.sha1($path.'|'.(string) filemtime($path));

        return Cache::remember($cacheKey, now()->addMinutes(45), function () use ($path) {
            try {
                $credentials = json_decode((string) file_get_contents($path), true, 512, JSON_THROW_ON_ERROR);
                $clientEmail = $credentials['client_email'] ?? null;
                $privateKey = $credentials['private_key'] ?? null;
                if (! is_string($clientEmail) || ! is_string($privateKey)) {
                    return null;
                }

                $now = time();
                $header = $this->base64Url(json_encode(['alg' => 'RS256', 'typ' => 'JWT']));
                $claims = $this->base64Url(json_encode([
                    'iss' => $clientEmail,
                    'scope' => self::SCOPE,
                    'aud' => 'https://oauth2.googleapis.com/token',
                    'iat' => $now,
                    'exp' => $now + 3600,
                ]));

                $signature = '';
                if (! openssl_sign($header.'.'.$claims, $signature, $privateKey, OPENSSL_ALGO_SHA256)) {
                    return null;
                }

                $assertion = $header.'.'.$claims.'.'.$this->base64Url($signature);

                $response = Http::asForm()->timeout(10)->post('https://oauth2.googleapis.com/token', [
                    'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
                    'assertion' => $assertion,
                ]);

                if (! $response->successful()) {
                    Log::warning('FCM OAuth failed', ['body' => mb_substr((string) $response->body(), 0, 300)]);

                    return null;
                }

                return $response->json('access_token');
            } catch (Throwable $exception) {
                Log::warning('FCM OAuth exception', ['error' => $exception->getMessage()]);

                return null;
            }
        });
    }

    private function base64Url(string|false $value): string
    {
        return rtrim(strtr(base64_encode((string) $value), '+/', '-_'), '=');
    }
}
