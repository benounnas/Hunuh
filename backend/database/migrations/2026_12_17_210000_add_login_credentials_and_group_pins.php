<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('email')->nullable()->unique()->after('name');
            $table->string('phone', 32)->nullable()->unique()->after('email');
        });

        Schema::table('groups', function (Blueprint $table) {
            $table->string('pin_hash')->nullable()->after('icon');
        });

        // Existing groups need an entry PIN before members can join them.
        $legacyPinHash = Hash::make('2580');
        DB::table('groups')->whereNull('pin_hash')->update(['pin_hash' => $legacyPinHash]);
    }

    public function down(): void
    {
        Schema::table('groups', function (Blueprint $table) {
            $table->dropColumn('pin_hash');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['email']);
            $table->dropUnique(['phone']);
            $table->dropColumn(['email', 'phone']);
        });
    }
};
