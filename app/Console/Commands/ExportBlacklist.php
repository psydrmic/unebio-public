<?php

namespace App\Console\Commands;

use App\Models\BannedIp;
use Illuminate\Console\Command;
use Symfony\Component\Process\Process;

class ExportBlacklist extends Command
{
    protected $signature = 'blacklist:export';
    protected $description = 'Exporte les IP bannies vers le dépôt GitHub BLACKLIST-MIDDLEWARE';

    public function handle(): int
    {
        $dir = '/home/ubuntu/blacklist-repo';

        $git = function (array $cmd) use ($dir): Process {
            $p = new Process($cmd, $dir);
            $p->setTimeout(60);
            $p->run();
            return $p;
        };

        // Sécurité : on ne travaille que dans le bon dépôt
        if (!is_dir("$dir/.git")) {
            $this->error("Pas de dépôt git dans $dir.");
            return self::FAILURE;
        }
        $remote = trim($git(['git', 'remote', 'get-url', 'origin'])->getOutput());
        if (!str_contains($remote, 'BLACKLIST-MIDDLEWARE')) {
            $this->error("Mauvais dépôt distant : $remote");
            return self::FAILURE;
        }

        // Export des fichiers
        $bannies = BannedIp::orderBy('id')->get();

        file_put_contents("$dir/banned-ips.txt", $bannies->pluck('ip')->implode("\n") . "\n");

        $csv = fopen("$dir/banned-ips.csv", 'w');
        fputcsv($csv, ['ip', 'reason', 'banned_at']);
        foreach ($bannies as $b) {
            fputcsv($csv, [$b->ip, $b->reason, $b->created_at->toIso8601String()]);
        }
        fclose($csv);

        // On n'ajoute que ces deux fichiers, jamais autre chose
        $git(['git', 'add', 'banned-ips.txt', 'banned-ips.csv']);

        if (trim($git(['git', 'status', '--porcelain'])->getOutput()) === '') {
            $this->info('Aucun changement.');
            return self::SUCCESS;
        }

        $git(['git', 'commit', '-m', 'Mise à jour : ' . $bannies->count() . ' IP bannies',
              '--', 'banned-ips.txt', 'banned-ips.csv']);

        $push = $git(['git', 'push', 'origin', 'HEAD']);
        if (!$push->isSuccessful()) {
            $this->error($push->getErrorOutput());
            return self::FAILURE;
        }

        $this->info('Liste publiée (' . $bannies->count() . ' IP).');
        return self::SUCCESS;
    }
}
