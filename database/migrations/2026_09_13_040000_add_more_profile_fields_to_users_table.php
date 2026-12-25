<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->json('languages')->nullable()->after('employment_status');
            $table->json('pets')->nullable()->after('languages');
            $table->string('favorite_video_game')->nullable()->after('pets');
            $table->string('favorite_artist')->nullable()->after('favorite_video_game');
            $table->string('favorite_quebec_place')->nullable()->after('favorite_artist');
            $table->string('daily_rhythm')->nullable()->after('favorite_quebec_place');
            $table->string('relationship_radius')->nullable()->after('daily_rhythm');
            $table->json('photo_albums')->nullable()->after('relationship_radius');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'languages',
                'pets',
                'favorite_video_game',
                'favorite_artist',
                'favorite_quebec_place',
                'daily_rhythm',
                'relationship_radius',
                'photo_albums',
            ]);
        });
    }
};
