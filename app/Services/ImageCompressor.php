<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Format;
use Intervention\Image\Laravel\Facades\Image;
use RuntimeException;

class ImageCompressor
{
    /**
     * Qualité JPG par défaut (0-100). Ajustable ici pour tout le site.
     * Avec le redimensionnement appliqué en amont, 65-75 donne un bon
     * compromis poids/qualité — inutile de descendre très bas.
     */
    public const DEFAULT_QUALITY = 25;

    /**
     * Largeur/hauteur maximale (en pixels) après redimensionnement.
     * Les images plus petites que ça ne sont jamais agrandies.
     */
    public const MAX_DIMENSION = 1200;

    /**
     * Compresse une image uploadée en JPG et la stocke sur le disque donné.
     * Redimensionne d'abord (si l'image dépasse MAX_DIMENSION), puis
     * encode en JPG à la qualité donnée. Retourne le chemin relatif du
     * fichier (à mettre dans la colonne 'image'/'avatar').
     */
    public static function store(
        UploadedFile $file,
        string $directory,
        string $disk = 'public',
        int $quality = self::DEFAULT_QUALITY,
        int $maxDimension = self::MAX_DIMENSION,
    ): string {
        // Un GIF ré-encodé en JPG perdrait son animation (et sa transparence) :
        // on le stocke tel quel plutôt que de le passer par Intervention.
        if ($file->getMimeType() === 'image/gif') {
            return self::storeOriginal($file, $directory, $disk);
        }

        $image = Image::decode($file);

        // Réduit la plus grande dimension à $maxDimension sans jamais
        // agrandir une image plus petite, en gardant le ratio d'origine.
        if ($image->width() > $maxDimension || $image->height() > $maxDimension) {
            if ($image->width() >= $image->height()) {
                $image->scale(width: $maxDimension);
            } else {
                $image->scale(height: $maxDimension);
            }
        }

        $filename = trim($directory, '/').'/'.Str::uuid().'.jpg';

        $encoded = $image->encodeUsingFormat(Format::JPEG, quality: $quality);

        Storage::disk($disk)->put($filename, (string) $encoded);

        return $filename;
    }

    private static function storeOriginal(UploadedFile $file, string $directory, string $disk): string
    {
        $path = Storage::disk($disk)->putFileAs(trim($directory, '/'), $file, Str::uuid().'.gif');

        if ($path === false) {
            throw new RuntimeException("Échec de l'enregistrement du fichier sur le disque [{$disk}].");
        }

        return $path;
    }
}
