import { useEffect, useRef, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Volume2, VolumeX } from 'lucide-react';
import { useTranslation } from 'react-i18next';

type Author = {
    id: number;
    name: string;
    username: string;
    avatarUrl: string | null;
};

type VideoItem = {
    id: number;
    title: string;
    description: string | null;
    url: string;
    thumbnailUrl: string | null;
    durationSeconds: number | null;
    createdAt: string;
    expiresAt: string;
    author: Author;
};

type LiveProps = {
    videos: VideoItem[];
};

const MAX_LOOPS = 3;

export default function Live({ videos }: LiveProps) {
    const { t } = useTranslation('live');
    const [muted, setMuted] = useState(true);

    if (videos.length === 0) {
        return (
            <>
                <Head title={t('title')} />
                <div className="fixed inset-0 flex flex-col items-center justify-center gap-4 bg-black text-white">
                    <p className="text-lg">{t('empty')}</p>
                    <Link
                        href="/videos"
                        className="rounded-lg border border-white/30 px-4 py-2 text-sm hover:bg-white/10"
                    >
                        {t('backToVideos')}
                    </Link>
                </div>
            </>
        );
    }

    return (
        <>
            <Head title={t('title')} />
            <div className="fixed inset-0 z-50 bg-black">
                <Link
                    href="/videos"
                    className="absolute top-4 left-4 z-10 rounded-full bg-black/50 p-2 text-white backdrop-blur-sm"
                >
                    <ArrowLeft className="h-5 w-5" />
                </Link>

                <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    className="absolute top-4 right-4 z-10 rounded-full bg-black/50 p-2 text-white backdrop-blur-sm"
                >
                    {muted ? (
                        <VolumeX className="h-5 w-5" />
                    ) : (
                        <Volume2 className="h-5 w-5" />
                    )}
                </button>

                <div className="h-full w-full snap-y snap-mandatory overflow-y-scroll">
                    {videos.map((v) => (
                        <LiveSlide key={v.id} video={v} muted={muted} />
                    ))}
                </div>
            </div>
        </>
    );
}

function LiveSlide({ video, muted }: { video: VideoItem; muted: boolean }) {
    const { t: tCommon } = useTranslation('common');
    const videoRef = useRef<HTMLVideoElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const loopCountRef = useRef(0);
    const [expanded, setExpanded] = useState(false);
    const [paused, setPaused] = useState(false);

    const [shouldLoad, setShouldLoad] = useState(false);

    useEffect(() => {
        const el = videoRef.current;
        if (!el) return;

        // React ne synchronise pas fiablement la propriété `muted` sur un
        // <video> déjà monté — on la met à jour manuellement à chaque
        // changement, sinon le bouton son n'a aucun effet après le début
        // de la lecture.
        el.muted = muted;
    }, [muted]);

    useEffect(() => {
        const el = videoRef.current;
        const container = containerRef.current;
        if (!el || !container) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                // Dès que la vidéo approche de l'écran (même faiblement
                // visible), on autorise son chargement — mais une seule
                // fois : shouldLoad ne redevient jamais false, donc la
                // vidéo reste en cache navigateur pour le reste de la
                // session, sans jamais se re-télécharger en scrollant.
                if (entry.isIntersecting) {
                    setShouldLoad(true);
                }

                if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
                    loopCountRef.current = 0;
                    el.currentTime = 0;
                    el.play().catch(() => {});
                    setPaused(false);
                } else {
                    el.pause();
                }
            },
            // rootMargin élargi : la vidéo commence à charger un peu
            // avant d'être réellement visible, pour qu'elle soit prête
            // au moment où l'utilisateur y arrive en scrollant.
            { threshold: [0, 0.6, 1], rootMargin: '100% 0px' },
        );

        observer.observe(container);

        return () => observer.disconnect();
    }, []);

    const onEnded = () => {
        const el = videoRef.current;
        if (!el) return;

        loopCountRef.current += 1;

        // Reboucle automatiquement jusqu'à 3 lectures complètes, puis
        // s'arrête sur la dernière image plutôt que de boucler à l'infini.
        if (loopCountRef.current < MAX_LOOPS) {
            el.currentTime = 0;
            el.play().catch(() => {});
        } else {
            setPaused(true);
        }
    };

    const togglePlay = () => {
        const el = videoRef.current;
        if (!el) return;

        if (el.paused) {
            el.play().catch(() => {});
            setPaused(false);
        } else {
            el.pause();
            setPaused(true);
        }
    };

    return (
        <div
            ref={containerRef}
            className="relative flex h-screen w-full snap-start items-center justify-center"
        >
            <video
                ref={videoRef}
                src={shouldLoad ? video.url : undefined}
                preload={shouldLoad ? 'auto' : 'none'}
                poster={video.thumbnailUrl ?? undefined}
                muted
                playsInline
                onClick={togglePlay}
                onEnded={onEnded}
                className="h-[80vh] max-w-full cursor-pointer object-contain"
            />

            {paused && (
                <div
                    onClick={togglePlay}
                    className="absolute inset-0 flex cursor-pointer items-center justify-center"
                >
                    <div className="rounded-full bg-white/20 p-5 backdrop-blur-sm">
                        <div className="ml-1 h-0 w-0 border-y-[14px] border-l-[22px] border-y-transparent border-l-white" />
                    </div>
                </div>
            )}

            <div className="absolute right-0 bottom-0 left-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-12 text-white">
                <Link
                    href={`/bio/${video.author.username}`}
                    className="mb-1.5 flex w-fit items-center gap-2"
                >
                    {video.author.avatarUrl ? (
                        <img
                            src={video.author.avatarUrl}
                            alt={video.author.name}
                            className="h-8 w-8 rounded-full object-cover"
                        />
                    ) : (
                        <div className="h-8 w-8 rounded-full bg-white/30" />
                    )}
                    <span className="text-sm font-medium">
                        {video.author.name}
                    </span>
                </Link>

                <p className="text-sm font-semibold">{video.title}</p>

                {video.description && (
                    <>
                        <p
                            className={`mt-1 text-sm text-white/90 ${
                                expanded ? '' : 'line-clamp-2'
                            }`}
                        >
                            {video.description}
                        </p>
                        {!expanded && video.description.length > 80 && (
                            <button
                                type="button"
                                onClick={() => setExpanded(true)}
                                className="mt-0.5 text-xs font-medium underline"
                            >
                                {tCommon('actions.readMore')}
                            </button>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
