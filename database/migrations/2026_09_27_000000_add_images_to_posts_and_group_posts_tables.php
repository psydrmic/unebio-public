<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Un post (Feed Bio) ou une publication de groupe peut maintenant contenir
 * jusqu'à 10 photos. La colonne `image` est conservée (elle garde la
 * première photo) pour ne pas casser ce qui la lit déjà : admin, partage
 * sur la bio, nouvelles du village...
 */
return new class extends Migration
{
    public function up(): void
    {
        foreach (['posts', 'group_posts'] as $tableName) {
            Schema::table($tableName, function (Blueprint $table) {
                $table->json('images')->nullable()->after('image');
            });

            DB::table($tableName)
                ->whereNotNull('image')
                ->orderBy('id')
                ->each(function (object $row) use ($tableName) {
                    DB::table($tableName)
                        ->where('id', $row->id)
                        ->update(['images' => json_encode([$row->image])]);
                });
        }
    }

    public function down(): void
    {
        foreach (['posts', 'group_posts'] as $tableName) {
            Schema::table($tableName, function (Blueprint $table) {
                $table->dropColumn('images');
            });
        }
    }
};
