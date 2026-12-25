<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\Process\Process;

class GenererImagesClimat extends Command
{
    protected $signature = 'climat:generer';

    protected $description = 'Régénère les images de la page Climat à partir des données ERA5/Copernicus (script Python).';

    public function handle(): int
    {
        $process = new Process([
            $this->pythonBinary(),
            base_path('scripts/climat/generer_climat.py'),
            '--output-dir', Storage::disk('public')->path('climat'),
            '--assets-dir', base_path('scripts/climat/assets'),
            '--work-dir', storage_path('app/climat-tmp'),
        ]);

        // Le téléchargement du CSV ERA5 et le rendu de 7 images peuvent
        // prendre un moment ; large marge pour ne pas échouer sur un
        // serveur chargé ou une connexion lente.
        $process->setTimeout(300);
        $process->run(function (string $type, string $buffer): void {
            $this->output->write($buffer);
        });

        if (! $process->isSuccessful()) {
            $this->error('Échec de la génération des images climatiques.');

            return self::FAILURE;
        }

        $this->info('Images climatiques régénérées.');

        return self::SUCCESS;
    }

    /**
     * Utilise l'interpréteur du venv dédié (scripts/climat/venv) s'il
     * existe — nécessaire sur les systèmes récents (Debian/Ubuntu avec
     * Python géré par apt, PEP 668) où `pip install` global est refusé.
     * Retombe sur le python3 du PATH sinon (ex. environnement de dev).
     */
    private function pythonBinary(): string
    {
        $venvPython = base_path('scripts/climat/venv/bin/python3');

        return file_exists($venvPython) ? $venvPython : 'python3';
    }
}
