import { ImagePlus, Loader2, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MAX_POST_IMAGES, shrinkImageForUpload } from '@/lib/post-images';

type MultiImagePickerProps = {
    /** Nouvelles photos choisies (contrôlé par le parent). */
    files: File[];
    onFilesChange: (files: File[]) => void;
    /**
     * Nom du champ fichier soumis avec un <Form> Inertia (ex. "images[]").
     * Sans nom, seul `onFilesChange` transmet les photos (ex. useForm).
     */
    name?: string;
    /** Photos déjà publiées (chemins de stockage), en mode édition. */
    existing?: string[];
    onExistingChange?: (paths: string[]) => void;
    /** Nom des champs cachés listant les photos conservées. */
    existingName?: string;
    max?: number;
    buttonClassName?: string;
    buttonStyle?: React.CSSProperties;
};

/**
 * Sélecteur de photos pour une publication : jusqu'à `max` photos, avec
 * aperçus en miniatures et possibilité d'en retirer une. Les photos très
 * grandes sont réduites dans le navigateur avant l'envoi ; la compression
 * finale est faite par le serveur, comme pour une photo unique.
 */
export default function MultiImagePicker({
    files,
    onFilesChange,
    name,
    existing = [],
    onExistingChange,
    existingName,
    max = MAX_POST_IMAGES,
    buttonClassName,
    buttonStyle,
}: MultiImagePickerProps) {
    const { t } = useTranslation('common');
    const pickInputRef = useRef<HTMLInputElement>(null);
    const submitInputRef = useRef<HTMLInputElement>(null);
    const [processing, setProcessing] = useState(false);
    const [limitReached, setLimitReached] = useState(false);

    const total = existing.length + files.length;
    const remaining = Math.max(0, max - total);

    const previews = useMemo(
        () => files.map((file) => URL.createObjectURL(file)),
        [files],
    );

    useEffect(
        () => () => previews.forEach((url) => URL.revokeObjectURL(url)),
        [previews],
    );

    // Le <input type="file"> réellement soumis reflète toujours la liste
    // `files` : un <Form> Inertia lit ses données directement dans le DOM.
    useEffect(() => {
        const input = submitInputRef.current;
        if (!input) return;

        try {
            const transfer = new DataTransfer();
            files.forEach((file) => transfer.items.add(file));
            input.files = transfer.files;
        } catch {
            // Navigateur très ancien sans DataTransfer : rien à synchroniser.
        }
    }, [files]);

    const addFiles = async (selected: FileList | null) => {
        if (!selected || selected.length === 0) return;

        const picked = Array.from(selected);
        const accepted = picked.slice(0, remaining);
        setLimitReached(picked.length > accepted.length);

        if (accepted.length === 0) return;

        setProcessing(true);
        try {
            const shrunk = await Promise.all(
                accepted.map(shrinkImageForUpload),
            );
            onFilesChange([...files, ...shrunk]);
        } finally {
            setProcessing(false);
        }
    };

    const removeFile = (index: number) => {
        setLimitReached(false);
        onFilesChange(files.filter((_, i) => i !== index));
    };

    const removeExisting = (path: string) => {
        setLimitReached(false);
        onExistingChange?.(existing.filter((p) => p !== path));
    };

    const thumbnails = [
        ...existing.map((path) => ({
            key: `existing-${path}`,
            src: `/storage/${path}`,
            onRemove: () => removeExisting(path),
        })),
        ...previews.map((src, index) => ({
            key: `new-${src}`,
            src,
            onRemove: () => removeFile(index),
        })),
    ];

    return (
        <div className="space-y-2">
            {thumbnails.length > 0 && (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {thumbnails.map((thumb, i) => (
                        <div
                            key={thumb.key}
                            className="bg-muted relative aspect-square overflow-hidden rounded-lg"
                        >
                            <img
                                src={thumb.src}
                                alt={t('imagePicker.previewAlt', {
                                    number: i + 1,
                                })}
                                className="h-full w-full object-cover"
                            />
                            <button
                                type="button"
                                onClick={thumb.onRemove}
                                title={t('imagePicker.remove')}
                                aria-label={t('imagePicker.remove')}
                                className="absolute top-1 right-1 rounded-full bg-black/60 p-1 text-white transition-colors hover:bg-black/80"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
                <button
                    type="button"
                    onClick={() => pickInputRef.current?.click()}
                    disabled={remaining === 0 || processing}
                    className={
                        buttonClassName ??
                        'flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-neutral-900'
                    }
                    style={buttonStyle}
                >
                    {processing ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <ImagePlus className="h-4 w-4" />
                    )}
                    {t('imagePicker.add')}
                </button>
                <span className="text-muted-foreground text-sm tabular-nums">
                    {t('imagePicker.count', { current: total, max })}
                </span>
            </div>

            {limitReached && (
                <p className="text-xs text-amber-600">
                    {t('imagePicker.limitReached', { max })}
                </p>
            )}

            <input
                ref={pickInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                    void addFiles(e.target.files);
                    e.target.value = '';
                }}
            />

            {name && (
                <input
                    ref={submitInputRef}
                    type="file"
                    name={name}
                    accept="image/*"
                    multiple
                    className="hidden"
                    tabIndex={-1}
                    aria-hidden
                />
            )}

            {existingName &&
                existing.map((path) => (
                    <input
                        key={path}
                        type="hidden"
                        name={existingName}
                        value={path}
                    />
                ))}
        </div>
    );
}
