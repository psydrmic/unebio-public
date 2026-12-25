<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\Process\Process;

class VideoService
{
    public const MAX_DURATION_SECONDS = 30;

    /**
     * Stocke une vidéo après validation de sa durée (via ffprobe),
     * ré-encodage systématique en H.264/yuv420p (via ffmpeg, pour
     * garantir une lecture correcte sur tous les navigateurs — Chrome
     * ne décode pas le HEVC produit par la plupart des iPhones), et
     * génère sa vignette. Lève une exception si la vidéo dépasse la
     * limite, si sa durée ne peut pas être déterminée, ou si le
     * ré-encodage échoue.
     *
     * @return array{path: string, thumbnail: ?string, duration_seconds: int}
     */
    public static function store(UploadedFile $file, string $directory): array
    {
        $duration = self::getDuration($file->getRealPath());

        if ($duration === null) {
            throw new \RuntimeException("Impossible de lire cette vidéo. Vérifie qu'il s'agit bien d'un fichier vidéo valide.");
        }

        // +1s de tolérance pour les petits écarts d'encodage.
        if ($duration > self::MAX_DURATION_SECONDS + 1) {
            throw new \RuntimeException(
                'La vidéo dépasse la limite de 30 secondes (durée détectée : '.round($duration, 1).'s).'
            );
        }

        $reencodedPath = self::reencodeToH264($file->getRealPath());

        if ($reencodedPath === null) {
            throw new \RuntimeException('Échec du traitement de la vidéo. Réessaie avec un autre fichier.');
        }

        try {
            $filename = Str::uuid().'.mp4';
            $storedRelativePath = trim($directory, '/').'/'.$filename;

            $destinationFullPath = Storage::disk('public')->path($storedRelativePath);
            $destinationDir = dirname($destinationFullPath);
            if (! is_dir($destinationDir)) {
                mkdir($destinationDir, 0755, true);
            }

            if (! rename($reencodedPath, $destinationFullPath)) {
                throw new \RuntimeException("Échec de l'enregistrement du fichier vidéo.");
            }

            $thumbnail = self::generateThumbnail($destinationFullPath, $directory.'/thumbnails');

            return [
                'path' => $storedRelativePath,
                'thumbnail' => $thumbnail,
                'duration_seconds' => (int) round($duration),
            ];
        } finally {
            // Nettoie le fichier temporaire s'il reste (ex: si rename a échoué
            // avant d'atteindre la destination, ou en cas d'exception).
            if (file_exists($reencodedPath)) {
                @unlink($reencodedPath);
            }
        }
    }

    /**
     * Ré-encode une vidéo en H.264 (profil main) / yuv420p / AAC dans un
     * fichier temporaire, quel que soit le codec source (HEVC, ProRes,
     * etc.). Retourne le chemin du fichier temporaire, ou null en cas
     * d'échec.
     */
    private static function reencodeToH264(string $inputPath): ?string
    {
        $tmpPath = sys_get_temp_dir().'/'.Str::uuid().'.mp4';

        $process = new Process([
            'ffmpeg', '-y', '-i', $inputPath,
            '-c:v', 'libx264', '-profile:v', 'main', '-pix_fmt', 'yuv420p',
            '-crf', '23', '-preset', 'fast',
            '-c:a', 'aac', '-b:a', '128k',
            '-movflags', '+faststart',
            $tmpPath,
        ]);

        // Une vidéo de 30s max reste rapide à encoder, mais on laisse une
        // marge généreuse pour ne pas échouer sur un serveur chargé.
        $process->setTimeout(120);
        $process->run();

        if (! $process->isSuccessful() || ! file_exists($tmpPath) || filesize($tmpPath) === 0) {
            @unlink($tmpPath);

            return null;
        }

        return $tmpPath;
    }

    /**
     * Récupère la durée d'un fichier vidéo en secondes via ffprobe.
     * Retourne null si la durée n'a pas pu être déterminée (fichier
     * corrompu, ffprobe absent, format non reconnu...).
     */
    public static function getDuration(string $filePath): ?float
    {
        $process = new Process([
            'ffprobe', '-v', 'error', '-show_entries', 'format=duration',
            '-of', 'default=noprint_wrappers=1:nokey=1', $filePath,
        ]);

        $process->run();

        if (! $process->isSuccessful()) {
            return null;
        }

        $output = trim($process->getOutput());

        return is_numeric($output) ? (float) $output : null;
    }

    /**
     * Génère une vignette (capture à 1 seconde) redimensionnée à 300px
     * de large, stockée à côté de la vidéo. Retourne le chemin relatif
     * de la vignette, ou null en cas d'échec (jamais bloquant : une
     * vidéo sans vignette reste publiable).
     */
    private static function generateThumbnail(string $videoPath, string $directory): ?string
    {
        $filename = trim($directory, '/').'/'.Str::uuid().'.jpg';
        $fullPath = Storage::disk('public')->path($filename);

        $dir = dirname($fullPath);
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $process = new Process([
            'ffmpeg', '-y', '-i', $videoPath, '-ss', '00:00:01.000',
            '-vframes', '1', '-vf', 'scale=300:-1', $fullPath,
        ]);

        $process->run();

        return ($process->isSuccessful() && file_exists($fullPath)) ? $filename : null;
    }
}
