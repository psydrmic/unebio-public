import { useRef, useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import SeoHead from '@/components/seo-head';
import {
    Pencil,
    Play,
    Plus,
    Trash2,
    Video as VideoIcon,
    X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '@/lib/i18n';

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

type VideosProps = {
    videos: VideoItem[];
    monthlyLimit: number;
    remainingThisMonth: number;
};

type VideoForm = {
    title: string;
    description: string;
    video: File | null;
};

const DESCRIPTION_MAX = 3000;

export default function Videos({
    videos,
    monthlyLimit,
    remainingThisMonth,
}: VideosProps) {
    const { t } = useTranslation('videos');
    const { t: tCommon } = useTranslation('common');
    const { auth } = usePage().props as { auth: { user: { id: number } } };
    const [showForm, setShowForm] = useState(false);
    const [videoPreview, setVideoPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { data, setData, post, processing, errors, reset } =
        useForm<VideoForm>({
            title: '',
            description: '',
            video: null,
        });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/videos', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setVideoPreview(null);
                setShowForm(false);
                if (fileInputRef.current) fileInputRef.current.value = '';
            },
        });
    };

    return (
        <>
            <SeoHead title={t('title')} description={t('seo.description')} />
            <div className="mx-auto flex h-full max-w-2xl flex-1 flex-col gap-6 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold">{t('title')}</h1>
                        <p className="text-muted-foreground text-sm">
                            {t('videoCount', { count: videos.length })} —{' '}
                            {t('autoDeleteInfo')}{' '}
                            {t('remainingCount', {
                                remaining: remainingThisMonth,
                                count: monthlyLimit,
                            })}
                        </p>
                    </div>
                    <button
                        onClick={() => setShowForm((v) => !v)}
                        disabled={remainingThisMonth <= 0 && !showForm}
                        className="bg-primary text-primary-foreground flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-50"
                    >
                        {showForm ? (
                            <>
                                <X className="h-4 w-4" />
                                {tCommon('actions.cancel')}
                            </>
                        ) : (
                            <>
                                <Plus className="h-4 w-4" />
                                {t('addVideo')}
                            </>
                        )}
                    </button>
                </div>

                {showForm && (
                    <form
                        onSubmit={submit}
                        className="border-sidebar-border/70 dark:border-sidebar-border space-y-4 rounded-xl border p-4"
                    >
                        <div>
                            <label className="mb-1 flex items-center gap-1.5 text-sm font-medium">
                                <VideoIcon className="h-4 w-4" />
                                {t('videoLabel')}
                            </label>
                            {videoPreview && (
                                <video
                                    src={videoPreview}
                                    controls
                                    className="bg-muted mb-2 max-h-64 w-auto rounded-lg"
                                />
                            )}
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="video/*"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    setData('video', file ?? null);
                                    if (file) {
                                        setVideoPreview(
                                            URL.createObjectURL(file),
                                        );
                                    }
                                }}
                                className="text-sm"
                            />
                            {errors.video && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.video}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium">
                                {t('titleLabel')}
                            </label>
                            <input
                                type="text"
                                value={data.title}
                                onChange={(e) =>
                                    setData('title', e.target.value)
                                }
                                className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                            />
                            {errors.title && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.title}
                                </p>
                            )}
                        </div>

                        <div>
                            <div className="mb-1 flex items-center justify-between">
                                <label className="block text-sm font-medium">
                                    {t('descriptionOptionalLabel')}
                                </label>
                                <span className="text-muted-foreground text-xs">
                                    {data.description.length}/{DESCRIPTION_MAX}
                                </span>
                            </div>
                            <textarea
                                value={data.description}
                                onChange={(e) =>
                                    setData(
                                        'description',
                                        e.target.value.slice(
                                            0,
                                            DESCRIPTION_MAX,
                                        ),
                                    )
                                }
                                maxLength={DESCRIPTION_MAX}
                                rows={4}
                                className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                            />
                            {errors.description && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.description}
                                </p>
                            )}
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50"
                            >
                                {t('publish')}
                            </button>
                        </div>
                    </form>
                )}

                <div className="space-y-3">
                    {videos.length === 0 && (
                        <p className="text-muted-foreground text-sm">
                            {t('empty')}
                        </p>
                    )}

                    {videos.map((v) => (
                        <VideoCard
                            key={v.id}
                            v={v}
                            isOwner={v.author.id === auth.user.id}
                        />
                    ))}
                </div>
            </div>
        </>
    );
}

function VideoCard({ v, isOwner }: { v: VideoItem; isOwner: boolean }) {
    const { t } = useTranslation('videos');
    const { t: tCommon } = useTranslation('common');
    const [playing, setPlaying] = useState(false);
    const [editing, setEditing] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [videoPreview, setVideoPreview] = useState<string | null>(null);

    const { data, setData, post, processing, errors, reset, transform } =
        useForm<VideoForm>({
            title: v.title,
            description: v.description ?? '',
            video: null,
        });

    const submitEdit = (e: React.FormEvent) => {
        e.preventDefault();
        // PHP ne parse pas correctement le corps d'une vraie requête PUT
        // en multipart/form-data — on envoie donc un POST classique avec
        // un champ _method spoofé, traité comme un PUT par Laravel.
        transform((data) => ({ ...data, _method: 'put' }));
        post(`/videos/${v.id}`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setEditing(false);
                setVideoPreview(null);
            },
        });
    };

    const destroy = () => {
        if (!confirm(t('confirmDelete'))) return;
        router.delete(`/videos/${v.id}`, { preserveScroll: true });
    };

    if (editing) {
        return (
            <form
                onSubmit={submitEdit}
                className="border-sidebar-border/70 dark:border-sidebar-border space-y-3 rounded-xl border p-4"
            >
                <div>
                    <label className="mb-1 block text-sm font-medium">
                        {t('titleLabel')}
                    </label>
                    <input
                        type="text"
                        value={data.title}
                        onChange={(e) => setData('title', e.target.value)}
                        className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                    />
                    {errors.title && (
                        <p className="mt-1 text-xs text-red-600">
                            {errors.title}
                        </p>
                    )}
                </div>

                <div>
                    <div className="mb-1 flex items-center justify-between">
                        <label className="block text-sm font-medium">
                            {t('descriptionLabel')}
                        </label>
                        <span className="text-muted-foreground text-xs">
                            {data.description.length}/{DESCRIPTION_MAX}
                        </span>
                    </div>
                    <textarea
                        value={data.description}
                        onChange={(e) =>
                            setData(
                                'description',
                                e.target.value.slice(0, DESCRIPTION_MAX),
                            )
                        }
                        maxLength={DESCRIPTION_MAX}
                        rows={4}
                        className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                    />
                    {errors.description && (
                        <p className="mt-1 text-xs text-red-600">
                            {errors.description}
                        </p>
                    )}
                </div>

                <div>
                    <label className="mb-1 flex items-center gap-1.5 text-sm font-medium">
                        <VideoIcon className="h-4 w-4" />
                        {t('replaceVideoLabel')}
                    </label>
                    {videoPreview && (
                        <video
                            src={videoPreview}
                            controls
                            className="bg-muted mb-2 max-h-64 w-auto rounded-lg"
                        />
                    )}
                    <input
                        type="file"
                        accept="video/*"
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            setData('video', file ?? null);
                            if (file) {
                                setVideoPreview(URL.createObjectURL(file));
                            }
                        }}
                        className="text-sm"
                    />
                    {errors.video && (
                        <p className="mt-1 text-xs text-red-600">
                            {errors.video}
                        </p>
                    )}
                </div>

                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            setEditing(false);
                            setVideoPreview(null);
                            reset();
                        }}
                        className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-neutral-50 dark:hover:bg-neutral-900"
                    >
                        {tCommon('actions.cancel')}
                    </button>
                    <button
                        type="submit"
                        disabled={processing}
                        className="bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50"
                    >
                        {tCommon('actions.save')}
                    </button>
                </div>
            </form>
        );
    }

    return (
        <div className="border-sidebar-border/70 dark:border-sidebar-border flex flex-col gap-3 rounded-xl border p-3 sm:flex-row">
            <div className="relative mx-auto h-[300px] w-[300px] shrink-0 overflow-hidden rounded-lg bg-black sm:mx-0">
                {playing ? (
                    <video
                        src={v.url}
                        controls
                        autoPlay
                        className="h-full w-full object-contain"
                    />
                ) : (
                    <button
                        type="button"
                        onClick={() => setPlaying(true)}
                        className="group relative h-full w-full"
                    >
                        {v.thumbnailUrl ? (
                            <img
                                src={v.thumbnailUrl}
                                alt={v.title}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <div className="bg-muted h-full w-full" />
                        )}
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/30">
                            <div className="rounded-full bg-white/90 p-3">
                                <Play className="h-6 w-6 fill-black text-black" />
                            </div>
                        </div>
                        {v.durationSeconds && (
                            <span className="absolute right-2 bottom-2 rounded bg-black/70 px-1.5 py-0.5 text-xs text-white">
                                {v.durationSeconds}s
                            </span>
                        )}
                    </button>
                )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold break-words">{v.title}</p>

                    {isOwner && (
                        <div className="flex shrink-0 gap-1">
                            <button
                                type="button"
                                onClick={() => setEditing(true)}
                                title={tCommon('actions.edit')}
                                className="text-muted-foreground hover:text-foreground rounded p-1 transition-colors"
                            >
                                <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={destroy}
                                title={tCommon('actions.delete')}
                                className="text-muted-foreground rounded p-1 transition-colors hover:text-red-600"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    )}
                </div>

                {v.description && (
                    <>
                        <p
                            className={`text-muted-foreground text-sm break-words whitespace-pre-wrap ${
                                expanded ? '' : 'line-clamp-4'
                            }`}
                        >
                            {v.description}
                        </p>
                        {!expanded && v.description.length > 200 && (
                            <button
                                type="button"
                                onClick={() => setExpanded(true)}
                                className="text-primary w-fit text-xs font-medium underline"
                            >
                                {tCommon('actions.readMore')}
                            </button>
                        )}
                    </>
                )}

                <div className="mt-auto flex min-w-0 items-center justify-between gap-2 pt-2">
                    <Link
                        href={`/bio/${v.author.username}`}
                        className="flex min-w-0 items-center gap-1.5"
                    >
                        {v.author.avatarUrl ? (
                            <img
                                src={v.author.avatarUrl}
                                alt={v.author.name}
                                className="h-5 w-5 shrink-0 rounded-full object-cover"
                            />
                        ) : (
                            <div className="bg-muted h-5 w-5 shrink-0 rounded-full" />
                        )}
                        <span className="text-muted-foreground truncate text-xs">
                            {v.author.name}
                        </span>
                    </Link>
                    <span className="text-muted-foreground shrink-0 text-xs">
                        {t('createdExpires', {
                            created: v.createdAt,
                            expires: v.expiresAt,
                        })}
                    </span>
                </div>
            </div>
        </div>
    );
}

Videos.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('videos:title'),
            href: '/videos',
        },
    ],
});
