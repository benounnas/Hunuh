<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('devices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('name')->default('Android');
            $table->string('platform', 20)->default('android');
            $table->string('fcm_token', 512)->nullable();
            $table->string('locale', 5)->default('ar');
            $table->string('state', 24)->default('active');
            $table->string('state_reason')->nullable();
            $table->decimal('last_latitude', 10, 7)->nullable();
            $table->decimal('last_longitude', 10, 7)->nullable();
            $table->float('last_accuracy_m')->nullable();
            $table->unsignedTinyInteger('last_battery')->nullable();
            $table->timestamp('last_location_at')->nullable();
            $table->timestamp('last_state_at')->nullable();
            $table->timestamp('last_seen_at')->nullable();
            $table->timestamp('paired_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'last_location_at']);
        });

        Schema::table('personal_access_tokens', function (Blueprint $table) {
            $table->unsignedBigInteger('device_id')->nullable()->index()->after('tokenable_id');
        });

        Schema::create('groups', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('type', 24)->default('family');
            $table->string('icon', 32)->default('family');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('group_user', function (Blueprint $table) {
            $table->id();
            $table->foreignId('group_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('role', 16)->default('member');
            $table->boolean('hidden_by_admin')->default(false);
            $table->timestamp('hidden_at')->nullable();
            $table->timestamps();

            $table->unique(['group_id', 'user_id']);
            $table->index(['user_id', 'role']);
        });

        Schema::create('location_history', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('device_id')->nullable()->constrained()->nullOnDelete();
            $table->decimal('latitude', 10, 7);
            $table->decimal('longitude', 10, 7);
            $table->float('accuracy_m')->nullable();
            $table->unsignedTinyInteger('battery')->nullable();
            $table->timestamp('recorded_at');
            $table->timestamp('created_at')->useCurrent();

            $table->index(['user_id', 'recorded_at']);
            $table->index('recorded_at');
        });

        Schema::create('live_view_sessions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignId('viewer_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('target_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('group_id')->constrained()->cascadeOnDelete();
            $table->timestamp('expires_at');
            $table->timestamps();

            $table->index(['target_id', 'expires_at']);
            $table->index(['viewer_id', 'target_id', 'expires_at']);
        });

        Schema::create('vpn_peers', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->text('config');
            $table->string('public_key')->nullable();
            $table->unsignedBigInteger('assigned_device_id')->nullable()->unique();
            $table->timestamp('assigned_at')->nullable();
            $table->timestamps();
        });

        Schema::create('call_sessions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignId('caller_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('callee_id')->constrained('users')->cascadeOnDelete();
            $table->string('room');
            $table->boolean('video')->default(false);
            $table->string('state', 16)->default('ringing');
            $table->timestamp('started_at');
            $table->timestamp('accepted_at')->nullable();
            $table->timestamp('ended_at')->nullable();
            $table->timestamps();

            $table->index(['callee_id', 'state']);
            $table->index(['caller_id', 'state']);
        });

        Schema::create('voice_notes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignId('sender_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('recipient_id')->constrained('users')->cascadeOnDelete();
            $table->string('path');
            $table->unsignedInteger('duration_ms')->default(0);
            $table->timestamp('listened_at')->nullable();
            $table->timestamp('expires_at');
            $table->timestamps();

            $table->index(['sender_id', 'recipient_id', 'created_at']);
            $table->index('expires_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('voice_notes');
        Schema::dropIfExists('call_sessions');
        Schema::dropIfExists('vpn_peers');
        Schema::dropIfExists('live_view_sessions');
        Schema::dropIfExists('location_history');
        Schema::dropIfExists('group_user');
        Schema::dropIfExists('groups');
        Schema::table('personal_access_tokens', function (Blueprint $table) {
            $table->dropColumn('device_id');
        });
        Schema::dropIfExists('devices');
    }
};
