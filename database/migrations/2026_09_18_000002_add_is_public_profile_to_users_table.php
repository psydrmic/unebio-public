<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Consentement explicite de l'utilisateur à apparaître dans l'annuaire
     * public des membres et être indexé par les moteurs de recherche.
     * Faux par défaut : la bio reste privée tant que l'utilisateur ne
     * choisit pas de la rendre publique.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('is_public_profile')->default(false)->after('city');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('is_public_profile');
        });
    }
};
