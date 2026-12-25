<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('personality_type')->nullable()->after('photos');
            $table->date('birth_date')->nullable()->after('personality_type');
            $table->json('avoid_topics')->nullable()->after('birth_date');
            $table->string('avoid_topics_other')->nullable()->after('avoid_topics');
            $table->string('relationship_goal')->nullable()->after('avoid_topics_other');
            $table->string('meeting_preference')->nullable()->after('relationship_goal');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'personality_type',
                'birth_date',
                'avoid_topics',
                'avoid_topics_other',
                'relationship_goal',
                'meeting_preference',
            ]);
        });
    }
};
