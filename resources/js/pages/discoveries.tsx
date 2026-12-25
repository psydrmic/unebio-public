import { useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import SeoHead from '@/components/seo-head';
import {
    Calendar,
    Camera,
    MapPin,
    Plus,
    User as UserIcon,
    ExternalLink,
    X,
    Pencil,
    Trash2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '@/lib/i18n';

type Author = {
    id: number;
    name: string;
    username: string;
    avatarUrl: string | null;
};

type DiscoveryItem = {
    id: number;
    title: string;
    url: string | null;
    imageUrl: string | null;
    location: string | null;
    scheduledAt: string | null;
    scheduledAtInput: string | null;
    designated: string | null;
    description: string | null;
    createdAt: string;
    author: Author;
};

type Category = {
    key: string;
    label: string;
    discoveries: DiscoveryItem[];
};

type DiscoveriesProps = {
    categories: Category[];
};

type DiscoveryForm = {
    title: string;
    category: string;
    url: string;
    image: File | null;
    location: string;
    scheduled_at: string;
    designated: string;
    description: string;
};

const DESCRIPTION_MAX = 5000;

export default function Discoveries({ categories }: DiscoveriesProps) {
    const { t } = useTranslation('discoveries');
    const { t: tCommon } = useTranslation('common');
    const { auth } = usePage().props as { auth: { user: { id: number } } };
    const [showForm, setShowForm] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const { data, setData, post, processing, errors, reset } =
        useForm<DiscoveryForm>({
            title: '',
            category: categories[0]?.key ?? '',
            url: '',
            image: null,
            location: '',
            scheduled_at: '',
            designated: '',
            description: '',
        });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/discoveries', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setImagePreview(null);
                setShowForm(false);
            },
        });
    };

    const totalCount = categories.reduce(
        (sum, c) => sum + c.discoveries.length,
        0,
    );

    return (
        <>
            <SeoHead title={t('title')} description={t('seo.description')} />
            <div className="flex h-full flex-1 flex-col gap-8 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold">{t('title')}</h1>
                        <p className="text-muted-foreground text-sm">
                            {t('summary', { count: totalCount })}
                        </p>
                    </div>
                    <button
                        onClick={() => setShowForm((v) => !v)}
                        className="bg-primary text-primary-foreground flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-opacity hover:opacity-90"
                    >
                        {showForm ? (
                            <>
                                <X className="h-4 w-4" />
                                {tCommon('actions.cancel')}
                            </>
                        ) : (
                            <>
                                <Plus className="h-4 w-4" />
                                {t('newDiscovery')}
                            </>
                        )}
                    </button>
                </div>

                {showForm && (
                    <form
                        onSubmit={submit}
                        className="border-sidebar-border/70 dark:border-sidebar-border space-y-4 rounded-xl border p-4"
                    >
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    {t('form.titleLabel')}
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
                                <label className="mb-1 block text-sm font-medium">
                                    {t('form.category')}
                                </label>
                                <select
                                    value={data.category}
                                    onChange={(e) =>
                                        setData('category', e.target.value)
                                    }
                                    className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                                >
                                    {categories.map((c) => (
                                        <option key={c.key} value={c.key}>
                                            {c.label}
                                        </option>
                                    ))}
                                </select>
                                {errors.category && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.category}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    {t('form.url')}
                                </label>
                                <input
                                    type="text"
                                    placeholder="https://..."
                                    value={data.url}
                                    onChange={(e) =>
                                        setData('url', e.target.value)
                                    }
                                    className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                                />
                                {errors.url && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.url}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    {t('form.location')}
                                </label>
                                <input
                                    type="text"
                                    placeholder={t('form.locationPlaceholder')}
                                    value={data.location}
                                    onChange={(e) =>
                                        setData('location', e.target.value)
                                    }
                                    className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                                />
                                {errors.location && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.location}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    {t('form.scheduledAt')}
                                </label>
                                <input
                                    type="datetime-local"
                                    value={data.scheduled_at}
                                    onChange={(e) =>
                                        setData('scheduled_at', e.target.value)
                                    }
                                    className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                                />
                                {errors.scheduled_at && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.scheduled_at}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    {t('form.designated')}
                                </label>
                                <input
                                    type="text"
                                    placeholder={t(
                                        'form.designatedPlaceholder',
                                    )}
                                    value={data.designated}
                                    onChange={(e) =>
                                        setData('designated', e.target.value)
                                    }
                                    className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                                />
                                {errors.designated && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.designated}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div>
                            <div className="mb-1 flex items-center justify-between">
                                <label className="block text-sm font-medium">
                                    {t('form.description')}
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
                                rows={6}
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
                                <Camera className="h-4 w-4" />
                                {t('form.image')}
                            </label>
                            {imagePreview && (
                                <img
                                    src={imagePreview}
                                    alt={t('form.previewAlt')}
                                    className="bg-muted mb-2 w-auto rounded-lg object-contain"
                                    style={{
                                        maxHeight: '300px',
                                        maxWidth: '300px',
                                    }}
                                />
                            )}
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    setData('image', file ?? null);
                                    if (file) {
                                        setImagePreview(
                                            URL.createObjectURL(file),
                                        );
                                    }
                                }}
                                className="text-sm"
                            />
                            {errors.image && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.image}
                                </p>
                            )}
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50"
                            >
                                {t('form.submit')}
                            </button>
                        </div>
                    </form>
                )}

                {totalCount === 0 && (
                    <p className="text-muted-foreground text-sm">
                        {t('empty')}
                    </p>
                )}

                {categories
                    .filter((c) => c.discoveries.length > 0)
                    .map((category) => (
                        <div key={category.key}>
                            <div className="mb-3 flex items-center justify-between">
                                <h2 className="text-lg font-semibold">
                                    {category.label}
                                </h2>
                                <span className="text-muted-foreground text-xs">
                                    {t('categoryCount', {
                                        count: category.discoveries.length,
                                    })}
                                </span>
                            </div>

                            <div className="flex flex-wrap gap-4">
                                {category.discoveries.map((d) => (
                                    <DiscoveryCard
                                        key={d.id}
                                        d={d}
                                        categories={categories}
                                        isOwner={d.author.id === auth.user.id}
                                    />
                                ))}
                            </div>
                        </div>
                    ))}
            </div>
        </>
    );
}

function DiscoveryCard({
    d,
    categories,
    isOwner,
}: {
    d: DiscoveryItem;
    categories: Category[];
    isOwner: boolean;
}) {
    const { t } = useTranslation('discoveries');
    const { t: tCommon } = useTranslation('common');
    const [expanded, setExpanded] = useState(false);
    const [editing, setEditing] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const currentCategory =
        categories.find((c) => c.discoveries.some((x) => x.id === d.id))?.key ??
        categories[0]?.key ??
        '';

    const { data, setData, post, processing, errors, reset, transform } =
        useForm<DiscoveryForm>({
            title: d.title,
            category: currentCategory,
            url: d.url ?? '',
            image: null,
            location: d.location ?? '',
            scheduled_at: d.scheduledAtInput ?? '',
            designated: d.designated ?? '',
            description: d.description ?? '',
        });

    const submitEdit = (e: React.FormEvent) => {
        e.preventDefault();
        // PHP ne parse pas correctement le corps d'une vraie requête PUT
        // en multipart/form-data — on envoie donc un POST classique avec
        // un champ _method spoofé, que Laravel traite comme un PUT une
        // fois les données bien reçues.
        transform((data) => ({ ...data, _method: 'put' }));
        post(`/discoveries/${d.id}`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setEditing(false);
                setImagePreview(null);
            },
        });
    };

    const destroy = () => {
        if (!confirm(t('card.deleteConfirm'))) return;

        router.delete(`/discoveries/${d.id}`, { preserveScroll: true });
    };

    if (editing) {
        return (
            <form
                onSubmit={submitEdit}
                className="border-sidebar-border/70 dark:border-sidebar-border w-full max-w-[420px] space-y-3 rounded-xl border p-4"
            >
                <div>
                    <label className="mb-1 block text-sm font-medium">
                        {t('form.titleLabel')}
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
                    <label className="mb-1 block text-sm font-medium">
                        {t('form.category')}
                    </label>
                    <select
                        value={data.category}
                        onChange={(e) => setData('category', e.target.value)}
                        className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                    >
                        {categories.map((c) => (
                            <option key={c.key} value={c.key}>
                                {c.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium">
                        {t('form.url')}
                    </label>
                    <input
                        type="text"
                        value={data.url}
                        onChange={(e) => setData('url', e.target.value)}
                        className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                    />
                    {errors.url && (
                        <p className="mt-1 text-xs text-red-600">
                            {errors.url}
                        </p>
                    )}
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium">
                        {t('form.location')}
                    </label>
                    <input
                        type="text"
                        value={data.location}
                        onChange={(e) => setData('location', e.target.value)}
                        className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium">
                        {t('form.scheduledAt')}
                    </label>
                    <input
                        type="datetime-local"
                        value={data.scheduled_at}
                        onChange={(e) =>
                            setData('scheduled_at', e.target.value)
                        }
                        className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium">
                        {t('form.designated')}
                    </label>
                    <input
                        type="text"
                        value={data.designated}
                        onChange={(e) => setData('designated', e.target.value)}
                        className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                    />
                </div>

                <div>
                    <div className="mb-1 flex items-center justify-between">
                        <label className="block text-sm font-medium">
                            {t('form.descriptionEdit')}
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
                        rows={5}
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
                        <Camera className="h-4 w-4" />
                        {t('form.imageEdit')}
                    </label>
                    <img
                        src={imagePreview ?? d.imageUrl ?? undefined}
                        alt={t('form.previewAlt')}
                        className="bg-muted mb-2 w-auto rounded-lg object-contain"
                        style={{ maxHeight: '200px', maxWidth: '200px' }}
                        hidden={!imagePreview && !d.imageUrl}
                    />
                    <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            setData('image', file ?? null);
                            if (file) {
                                setImagePreview(URL.createObjectURL(file));
                            }
                        }}
                        className="text-sm"
                    />
                    {errors.image && (
                        <p className="mt-1 text-xs text-red-600">
                            {errors.image}
                        </p>
                    )}
                </div>

                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            setEditing(false);
                            setImagePreview(null);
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
        <div className="border-sidebar-border/70 dark:border-sidebar-border flex w-fit max-w-[320px] flex-col overflow-hidden rounded-xl border transition-colors hover:border-neutral-400">
            <div className="p-[5px]">
                {d.imageUrl ? (
                    <img
                        src={d.imageUrl}
                        alt={d.title}
                        className="bg-muted h-[300px] w-[300px] rounded-lg object-contain"
                    />
                ) : (
                    <div className="bg-muted h-[300px] w-[300px] rounded-lg" />
                )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-2 px-3 pb-4">
                <div className="flex items-start justify-between gap-2">
                    <p className="text-base leading-tight font-semibold break-words">
                        {d.title}
                    </p>

                    {isOwner && (
                        <div className="flex shrink-0 gap-1">
                            <button
                                type="button"
                                onClick={() => setEditing(true)}
                                title={t('card.edit')}
                                className="text-muted-foreground hover:text-foreground rounded p-1 transition-colors"
                            >
                                <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={destroy}
                                title={t('card.delete')}
                                className="text-muted-foreground rounded p-1 transition-colors hover:text-red-600"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    )}
                </div>

                {d.description && (
                    <>
                        <p
                            className={`text-muted-foreground text-sm break-words whitespace-pre-wrap ${
                                expanded ? '' : 'line-clamp-3'
                            }`}
                        >
                            {d.description}
                        </p>
                        {!expanded && (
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

                <div className="text-muted-foreground space-y-1 text-sm">
                    {d.location && (
                        <p className="flex items-start gap-1.5 break-words">
                            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            {d.location}
                        </p>
                    )}
                    {d.scheduledAt && (
                        <p className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 shrink-0" />
                            {d.scheduledAt}
                        </p>
                    )}
                    {d.designated && (
                        <p className="flex items-start gap-1.5 break-words">
                            <UserIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            {d.designated}
                        </p>
                    )}
                </div>

                {d.url && (
                    <a
                        href={d.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex w-fit items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900"
                    >
                        <ExternalLink className="h-3.5 w-3.5" />
                        {t('card.view')}
                    </a>
                )}

                <div className="mt-auto flex min-w-0 items-center justify-between gap-2 pt-2">
                    <Link
                        href={`/bio/${d.author.username}`}
                        className="flex min-w-0 items-center gap-1.5"
                    >
                        {d.author.avatarUrl ? (
                            <img
                                src={d.author.avatarUrl}
                                alt={d.author.name}
                                className="h-5 w-5 shrink-0 rounded-full object-cover"
                            />
                        ) : (
                            <div className="bg-muted h-5 w-5 shrink-0 rounded-full" />
                        )}
                        <span className="text-muted-foreground truncate text-xs">
                            {d.author.name}
                        </span>
                    </Link>
                    <span className="text-muted-foreground shrink-0 text-xs">
                        {d.createdAt}
                    </span>
                </div>
            </div>
        </div>
    );
}

Discoveries.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('discoveries:title'),
            href: '/discoveries',
        },
    ],
});
