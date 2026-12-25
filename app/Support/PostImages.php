<?php

namespace App\Support;

use App\Services\ImageCompressor;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\ValidationException;

/**
 * Gestion des photos d'une publication (Feed Bio et Feed groupe) : jusqu'à
 * MAX photos, chacune compressée via ImageCompressor. Accepte le nouveau
 * champ `images[]` ainsi que l'ancien champ unique `image` (encore envoyé
 * par certains formulaires, ex. la bio).
 */
class PostImages
{
    public const MAX = 10;

    /**
     * @return array<string, array<int, mixed>>
     */
    public static function rules(): array
    {
        return [
            'image' => ['nullable', 'image', 'max:10240'],
            'images' => ['nullable', 'array', 'max:'.self::MAX],
            'images.*' => ['image', 'max:10240'],
        ];
    }

    /**
     * Compresse et stocke les photos envoyées, dans l'ordre choisi.
     *
     * @return array<int, string>
     */
    public static function storeUploaded(Request $request, string $directory): array
    {
        return array_map(
            fn (UploadedFile $file) => ImageCompressor::store($file, $directory),
            self::uploadedFiles($request),
        );
    }

    /**
     * @return array<int, UploadedFile>
     */
    public static function uploadedFiles(Request $request): array
    {
        $files = array_values(array_filter(
            (array) $request->file('images', []),
            fn ($file) => $file instanceof UploadedFile,
        ));

        if ($request->hasFile('image')) {
            array_unshift($files, $request->file('image'));
        }

        return $files;
    }

    /**
     * Vérifie que le total (photos conservées + nouvelles) ne dépasse pas MAX.
     */
    public static function ensureWithinLimit(int $total): void
    {
        if ($total > self::MAX) {
            throw ValidationException::withMessages([
                'images' => __('validation.max.array', ['attribute' => 'images', 'max' => self::MAX]),
            ]);
        }
    }

    /**
     * Liste des photos d'un modèle, en tenant compte des anciennes
     * publications qui n'avaient que la colonne `image`.
     *
     * @param  array<int, string>|null  $images
     * @return array<int, string>
     */
    public static function listFor(?array $images, ?string $image): array
    {
        if (! empty($images)) {
            return array_values($images);
        }

        return $image ? [$image] : [];
    }

    /**
     * Attributs à enregistrer : la liste complète + la première photo dans
     * `image` pour la compatibilité.
     *
     * @param  array<int, string>  $images
     * @return array{images: array<int, string>|null, image: string|null}
     */
    public static function attributes(array $images): array
    {
        $images = array_values($images);

        return [
            'images' => $images ?: null,
            'image' => $images[0] ?? null,
        ];
    }
}
