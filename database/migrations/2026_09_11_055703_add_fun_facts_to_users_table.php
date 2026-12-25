<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('city')->nullable();
            $table->string('favorite_meal')->nullable();
            $table->string('favorite_restaurant')->nullable();
            $table->string('favorite_music_genre')->nullable();
            $table->string('favorite_movie')->nullable();
            $table->string('favorite_activity')->nullable();
            $table->string('favorite_website')->nullable();
            $table->boolean('is_single')->nullable();
            $table->json('website_links')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'city', 'favorite_meal', 'favorite_restaurant',
                'favorite_music_genre', 'favorite_movie',
                'favorite_activity', 'favorite_website',
                'is_single', 'website_links',
            ]);
        });
    }
};
