<?php

use App\Http\Controllers\Api\AdminUserController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CallController;
use App\Http\Controllers\Api\DeviceController;
use App\Http\Controllers\Api\GroupController;
use App\Http\Controllers\Api\HealthController;
use App\Http\Controllers\Api\LiveViewController;
use App\Http\Controllers\Api\LocationController;
use App\Http\Controllers\Api\VoiceNoteController;
use App\Http\Controllers\Api\VpnController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('health', HealthController::class);

    Route::post('auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::post('auth/group-pin', [AuthController::class, 'groupPin'])->middleware('throttle:10,1');

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('auth/me', [AuthController::class, 'me']);
        Route::patch('me', [AuthController::class, 'updateMe']);
        Route::post('auth/logout', [AuthController::class, 'logout']);

        Route::post('devices/push-token', [DeviceController::class, 'updatePushToken']);
        Route::post('devices/state', [DeviceController::class, 'updateState']);
        Route::post('me/sharing', [DeviceController::class, 'updateSharing']);

        Route::post('locations', [LocationController::class, 'store'])->middleware('throttle:240,1');

        Route::get('groups', [GroupController::class, 'index']);
        Route::post('groups', [GroupController::class, 'store']);
        Route::patch('groups/{group}', [GroupController::class, 'update']);
        Route::delete('groups/{group}', [GroupController::class, 'destroy']);
        Route::post('groups/{group}/members', [GroupController::class, 'addMember']);
        Route::patch('groups/{group}/members/{user}', [GroupController::class, 'updateMember']);
        Route::delete('groups/{group}/members/{user}', [GroupController::class, 'removeMember']);
        Route::get('groups/{group}/locations', [GroupController::class, 'locations']);

        Route::prefix('admin')->group(function () {
            Route::get('users', [AdminUserController::class, 'index']);
            Route::post('users', [AdminUserController::class, 'store']);
            Route::post('users/{user}/reset-password', [AdminUserController::class, 'resetPassword']);
        });

        Route::post('users/{target}/live-view', [LiveViewController::class, 'start']);
        Route::get('live-view/{liveViewSession}', [LiveViewController::class, 'show']);
        Route::delete('live-view/{liveViewSession}', [LiveViewController::class, 'destroy']);

        Route::get('vpn/config', [VpnController::class, 'config']);

        Route::post('calls', [CallController::class, 'start']);
        Route::get('calls/{callSession}', [CallController::class, 'show']);
        Route::post('calls/{callSession}/accept', [CallController::class, 'accept']);
        Route::post('calls/{callSession}/decline', [CallController::class, 'decline']);
        Route::post('calls/{callSession}/end', [CallController::class, 'end']);

        Route::get('voice-notes/{user}', [VoiceNoteController::class, 'index']);
        Route::post('voice-notes/{user}', [VoiceNoteController::class, 'store']);
        Route::get('voice-notes/{voiceNote}/audio', [VoiceNoteController::class, 'audio']);
    });
});
