/** Nombre maximal de photos par publication (aligné avec PostImages::MAX). */
export const MAX_POST_IMAGES = 10;

/**
 * Liste des photos d'une publication, en tenant compte des anciennes
 * publications qui n'avaient que le champ `image`.
 */
export function postImagesOf(post: {
    image: string | null;
    images?: string[] | null;
}): string[] {
    if (post.images && post.images.length > 0) return post.images;
    return post.image ? [post.image] : [];
}

/** Au-delà, la photo est réduite avant l'envoi (le serveur la recompresse ensuite). */
const UPLOAD_MAX_DIMENSION = 2000;

/**
 * Réduit une photo trop grande côté navigateur avant de l'envoyer, pour que
 * 10 photos de téléphone tiennent dans une seule requête. La compression
 * finale reste faite par le serveur (ImageCompressor), comme avant. Les GIF
 * (animés) et les images déjà petites sont envoyés tels quels ; en cas
 * d'erreur, on envoie simplement l'original.
 */
export async function shrinkImageForUpload(file: File): Promise<File> {
    if (file.type === 'image/gif' || !file.type.startsWith('image/')) {
        return file;
    }

    try {
        const bitmap = await createImageBitmap(file);
        const scale = Math.min(
            1,
            UPLOAD_MAX_DIMENSION / Math.max(bitmap.width, bitmap.height),
        );

        if (scale === 1 && file.size < 2 * 1024 * 1024) {
            bitmap.close();
            return file;
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.round(bitmap.width * scale);
        canvas.height = Math.round(bitmap.height * scale);
        canvas
            .getContext('2d')
            ?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        bitmap.close();

        const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, 'image/jpeg', 0.9),
        );

        if (!blob || blob.size >= file.size) return file;

        const name = file.name.replace(/\.[^.]+$/, '') + '.jpg';
        return new File([blob], name, { type: 'image/jpeg' });
    } catch {
        return file;
    }
}
