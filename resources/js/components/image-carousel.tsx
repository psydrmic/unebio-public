import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

function ArrowButton({
    direction,
    onClick,
    label,
    large = false,
}: {
    direction: 'prev' | 'next';
    onClick: () => void;
    label: string;
    large?: boolean;
}) {
    const Icon = direction === 'prev' ? ChevronLeft : ChevronRight;

    return (
        <button
            type="button"
            onClick={(e) => {
                e.stopPropagation();
                onClick();
            }}
            title={label}
            aria-label={label}
            className={`absolute top-1/2 -translate-y-1/2 rounded-full bg-black/50 text-white transition-colors hover:bg-black/70 ${
                direction === 'prev' ? 'left-2' : 'right-2'
            } ${large ? 'p-3' : 'p-1.5'}`}
        >
            <Icon className={large ? 'h-7 w-7' : 'h-5 w-5'} />
        </button>
    );
}

/**
 * Affiche les photos d'une publication : une seule photo s'affiche comme
 * avant ; plusieurs photos se font défiler avec des flèches (ou en
 * glissant le doigt sur mobile). Un clic ouvre la photo en plein écran,
 * où l'on peut aussi naviguer (flèches du clavier, Échap pour fermer).
 */
export default function ImageCarousel({
    images,
    alt,
    fullscreenAlt,
}: {
    /** URLs des photos, dans l'ordre. */
    images: string[];
    alt: string;
    fullscreenAlt: string;
}) {
    const { t } = useTranslation('common');
    const [index, setIndex] = useState(0);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const touchStartX = useRef<number | null>(null);

    const count = images.length;
    const hasMany = count > 1;
    const current = Math.min(index, count - 1);

    const prev = () => setIndex((i) => (i - 1 + count) % count);
    const next = () => setIndex((i) => (i + 1) % count);

    useEffect(() => {
        if (!lightboxOpen) return;

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setLightboxOpen(false);
            if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + count) % count);
            if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % count);
        };

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [lightboxOpen, count]);

    if (count === 0) return null;

    const swipeHandlers = hasMany
        ? {
              onTouchStart: (e: React.TouchEvent) => {
                  touchStartX.current = e.touches[0].clientX;
              },
              onTouchEnd: (e: React.TouchEvent) => {
                  if (touchStartX.current === null) return;
                  const delta =
                      e.changedTouches[0].clientX - touchStartX.current;
                  touchStartX.current = null;
                  if (Math.abs(delta) < 40) return;
                  if (delta > 0) prev();
                  else next();
              },
          }
        : {};

    const counterLabel = t('imageCarousel.counter', {
        current: current + 1,
        total: count,
    });

    return (
        <>
            <div
                className={`bg-muted relative w-full overflow-hidden rounded-lg ${
                    hasMany ? 'h-80 sm:h-[28rem]' : ''
                }`}
                {...swipeHandlers}
            >
                <img
                    src={images[current]}
                    alt={alt}
                    onClick={() => setLightboxOpen(true)}
                    className={`block w-full max-w-full cursor-zoom-in object-contain transition-opacity hover:opacity-90 ${
                        hasMany ? 'h-full' : 'max-h-[32rem]'
                    }`}
                />

                {hasMany && (
                    <>
                        <ArrowButton
                            direction="prev"
                            onClick={prev}
                            label={t('imageCarousel.previous')}
                        />
                        <ArrowButton
                            direction="next"
                            onClick={next}
                            label={t('imageCarousel.next')}
                        />

                        <span className="absolute top-2 right-2 rounded-full bg-black/60 px-2 py-0.5 text-xs font-medium text-white tabular-nums">
                            {counterLabel}
                        </span>

                        <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
                            {images.map((_, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    onClick={() => setIndex(i)}
                                    aria-label={t('imageCarousel.goTo', {
                                        number: i + 1,
                                    })}
                                    className={`h-1.5 rounded-full transition-all ${
                                        i === current
                                            ? 'w-4 bg-white'
                                            : 'w-1.5 bg-white/60 hover:bg-white/80'
                                    }`}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>

            {lightboxOpen && (
                <div
                    onClick={() => setLightboxOpen(false)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
                    {...swipeHandlers}
                >
                    <button
                        type="button"
                        onClick={() => setLightboxOpen(false)}
                        title={t('actions.close')}
                        className="absolute top-4 right-4 z-10 rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
                    >
                        <X className="h-6 w-6" />
                    </button>

                    {hasMany && (
                        <span className="absolute top-5 left-4 rounded-full bg-white/10 px-3 py-1 text-sm font-medium text-white tabular-nums">
                            {counterLabel}
                        </span>
                    )}

                    <img
                        src={images[current]}
                        alt={fullscreenAlt}
                        onClick={(e) => e.stopPropagation()}
                        className="max-h-full max-w-full cursor-zoom-out object-contain"
                    />

                    {hasMany && (
                        <>
                            <ArrowButton
                                direction="prev"
                                onClick={prev}
                                label={t('imageCarousel.previous')}
                                large
                            />
                            <ArrowButton
                                direction="next"
                                onClick={next}
                                label={t('imageCarousel.next')}
                                large
                            />
                        </>
                    )}
                </div>
            )}
        </>
    );
}
