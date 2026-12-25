<?php

namespace App\Console\Commands;

use App\Models\Video;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

class PruneExpiredVideos extends Command
{
    protected $signature = 'videos:prune';

    protected $description = 'Supprime les vidéos publiées il y a plus de 2 mois (fichiers + vignettes + enregistrements).';

    public function handle(): void
    {
        $expired = Video::where('created_at', '<', now()->subMonths(2))->get();

        foreach ($expired as $video) {
            Storage::disk('public')->delete(array_filter([$video->path, $video->thumbnail]));
            $video->delete();
        }

        $this->info("{$expired->count()} vidéo(s) expirée(s) supprimée(s).");
    }
}
