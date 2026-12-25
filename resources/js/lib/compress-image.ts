/**
 * Redimensionne et recompresse une image côté client avant l'upload. Une
 * photo de téléphone non retouchée (souvent 3-10 Mo) peut dépasser les
 * limites PHP (post_max_size/upload_max_filesize) du serveur, ce qui fait
 * échouer silencieusement TOUT le formulaire (tous les champs, pas
 * seulement l'image) plutôt que de simplement rejeter le fichier. Réduire
 * la taille avant l'envoi évite ce cas.
 *
 * Les GIFs sont laissés intacts pour ne pas casser leur animation.
 */
export async function compressImage(
    file: File,
    {
        maxDimension = 1600,
        quality = 0.82,
    }: { maxDimension?: number; quality?: number } = {},
): Promise<File> {
    if (file.type === 'image/gif') {
        return file;
    }

    try {
        const bitmap = await createImageBitmap(file);

        const scale = Math.min(
            1,
            maxDimension / Math.max(bitmap.width, bitmap.height),
        );
        const width = Math.round(bitmap.width * scale);
        const height = Math.round(bitmap.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) return file;

        ctx.drawImage(bitmap, 0, 0, width, height);
        bitmap.close();

        const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, 'image/jpeg', quality),
        );

        if (!blob || blob.size >= file.size) return file;

        const compressedName = file.name.replace(/\.[^./]+$/, '') + '.jpg';

        return new File([blob], compressedName, { type: 'image/jpeg' });
    } catch {
        // Navigateur sans support de createImageBitmap/canvas, ou fichier
        // corrompu : on retente l'upload tel quel plutôt que de bloquer.
        return file;
    }
}
