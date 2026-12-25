<?php

namespace App\Console\Commands;

use App\Models\Post;
use Illuminate\Console\Command;

class BackfillVillageNewsCities extends Command
{
    protected $signature = 'village-news:backfill-cities';

    protected $description = "Assigne une ville aux nouvelles du village publiées avec une image avant le correctif du champ 'city' non fillable, en se basant sur la ville actuelle de l'auteur.";

    public function handle(): void
    {
        $candidates = Post::whereNull('city')
            ->where('image', 'like', 'village-news/%')
            ->with('user:id,city')
            ->get();

        $updated = 0;
        $skipped = 0;

        foreach ($candidates as $post) {
            if (empty($post->user->city)) {
                $skipped++;

                continue;
            }

            $post->update(['city' => $post->user->city]);
            $updated++;
        }

        $this->info("{$updated} nouvelle(s) du village mise(s) à jour avec la ville de leur auteur.");

        if ($skipped > 0) {
            $this->warn("{$skipped} nouvelle(s) ignorée(s) car l'auteur n'a pas de ville renseignée sur son profil.");
        }

        $textOnly = Post::whereNull('city')
            ->where(function ($query) {
                $query->whereNull('image')->orWhere('image', 'not like', 'village-news/%');
            })
            ->count();

        if ($textOnly > 0) {
            $this->warn("{$textOnly} publication(s) sans image restent avec une ville inconnue : impossible de les distinguer des publications du fil normal, elles ne sont pas touchées.");
        }
    }
}
