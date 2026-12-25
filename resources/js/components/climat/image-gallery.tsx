import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import type { ClimatImage } from './types';

function GalleryFigure({ image }: { image: ClimatImage }) {
    const { t } = useTranslation('climat');
    const [open, setOpen] = useState(false);
    const caption = t(`images.${image.key}`);

    return (
        <figure className="bg-card overflow-hidden rounded-xl border">
            <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 text-sm font-medium">
                <span>{caption}</span>
                <a
                    href={`/climat/telechargement/image/${image.key}`}
                    className="text-primary text-xs font-normal underline underline-offset-4"
                >
                    {t('gallery.downloadImage')}
                </a>
            </figcaption>

            <div className="overflow-x-auto">
                <img
                    src={image.url}
                    alt={caption}
                    className="h-auto w-full min-w-[480px]"
                    loading="lazy"
                />
            </div>

            {image.description && (
                <Collapsible open={open} onOpenChange={setOpen}>
                    <div className="border-t px-4 py-2">
                        <CollapsibleTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-7">
                                {open
                                    ? t('gallery.hideDetails')
                                    : t('gallery.showDetails')}
                            </Button>
                        </CollapsibleTrigger>
                    </div>
                    <CollapsibleContent>
                        <p className="text-muted-foreground border-t px-4 py-3 text-sm leading-relaxed">
                            {image.description}
                        </p>
                    </CollapsibleContent>
                </Collapsible>
            )}
        </figure>
    );
}

export default function ImageGallery({ images }: { images: ClimatImage[] }) {
    const { t } = useTranslation('climat');

    return (
        <section>
            <h2 className="mb-1 text-lg font-semibold">{t('gallery.title')}</h2>
            <p className="text-muted-foreground mb-4 text-sm">
                {t('gallery.subtitle')}
            </p>

            <div className="space-y-8">
                {images.map((image) => (
                    <GalleryFigure key={image.key} image={image} />
                ))}
            </div>
        </section>
    );
}
