<?php

use App\Console\Commands\GenererImagesClimat;
use App\Console\Commands\PruneExpiredVideos;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;
Schedule::command('blacklist:export')->hourly();
Schedule::command(PruneExpiredVideos::class)->daily();

// Régénère les images de la page Climat à midi heure de l'Est (ajusté
// automatiquement pour l'heure d'été/hiver), une fois que les données
// ERA5/Copernicus de la veille sont disponibles.
Schedule::command(GenererImagesClimat::class)
    ->dailyAt('06:00')
    ->timezone('America/Toronto');
Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');
