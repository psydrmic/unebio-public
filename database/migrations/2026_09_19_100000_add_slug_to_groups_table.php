<?php

use App\Models\Group;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('groups', function (Blueprint $table) {
            $table->string('slug')->nullable()->after('name');
        });

        Group::query()->orderBy('id')->each(function (Group $group) {
            $base = Str::slug($group->name) ?: 'groupe';
            $slug = $base;
            $i = 2;

            while (
                Group::query()
                    ->where('slug', $slug)
                    ->where('id', '!=', $group->id)
                    ->exists()
            ) {
                $slug = "{$base}-{$i}";
                $i++;
            }

            $group->update(['slug' => $slug]);
        });

        Schema::table('groups', function (Blueprint $table) {
            $table->unique('slug');
        });
    }

    public function down(): void
    {
        Schema::table('groups', function (Blueprint $table) {
            $table->dropUnique(['slug']);
            $table->dropColumn('slug');
        });
    }
};
