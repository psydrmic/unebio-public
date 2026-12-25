import { useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import SeoHead from '@/components/seo-head';
import {
    Camera,
    ChevronLeft,
    ChevronRight,
    Mail,
    MapPin,
    Phone,
    Plus,
    Tag,
    X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '@/lib/i18n';
import { CANADA_CITIES } from '@/lib/canada-cities';

type Author = {
    id: number;
    name: string;
    username: string;
    avatarUrl: string | null;
};

type Ad = {
    id: number;
    title: string;
    isSettled: boolean;
    priceLabel: string | null;
    description: string | null;
    photoUrls: string[];
    city: string | null;
    phone: string | null;
    email: string | null;
    createdAt: string;
    author: Author;
};

type Category = {
    key: string;
    label: string;
    ads: Ad[];
};

type ClassifiedAdsProps = {
    categories: Category[];
};

type AdForm = {
    title: string;
    category: string;
    price_type: string;
    price_amount: string;
    price_other: string;
    description: string;
    city: string;
    phone: string;
    email: string;
    photos: File[];
};

const PRICE_TYPE_VALUES = [
    'monthly',
    'weekly',
    'one_time',
    'free',
    'other',
] as const;

const MAX_PHOTOS = 5;

export default function ClassifiedAds({ categories }: ClassifiedAdsProps) {
    const { t } = useTranslation('classifiedAds');
    const { t: tCommon } = useTranslation('common');
    const { auth } = usePage().props as { auth: { user: { id: number } } };
    const [showForm, setShowForm] = useState(false);
    const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);

    const PRICE_TYPES = PRICE_TYPE_VALUES.map((value) => ({
        value,
        label: t(`form.priceTypes.${value}`),
    }));

    const { data, setData, post, processing, errors, reset } = useForm<AdForm>({
        title: '',
        category: categories[0]?.key ?? '',
        price_type: '',
        price_amount: '',
        price_other: '',
        description: '',
        city: '',
        phone: '',
        email: '',
        photos: [],
    });

    const addPhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files ?? []);
        if (files.length === 0) return;

        const next = [...data.photos, ...files].slice(0, MAX_PHOTOS);
        setData('photos', next);
        setPhotoPreviews(next.map((f) => URL.createObjectURL(f)));
        e.target.value = '';
    };

    const removePhoto = (index: number) => {
        const next = data.photos.filter((_, i) => i !== index);
        setData('photos', next);
        setPhotoPreviews(next.map((f) => URL.createObjectURL(f)));
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/classified-ads', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setPhotoPreviews([]);
                setShowForm(false);
            },
        });
    };

    const totalCount = categories.reduce((sum, c) => sum + c.ads.length, 0);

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
                                {t('newAd')}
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
                                    {t('form.priceType')}
                                </label>
                                <select
                                    value={data.price_type}
                                    onChange={(e) =>
                                        setData('price_type', e.target.value)
                                    }
                                    className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                                >
                                    <option value="">
                                        {t('form.priceTypeUnspecified')}
                                    </option>
                                    {PRICE_TYPES.map((p) => (
                                        <option key={p.value} value={p.value}>
                                            {p.label}
                                        </option>
                                    ))}
                                </select>
                                {errors.price_type && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.price_type}
                                    </p>
                                )}
                            </div>

                            {data.price_type !== 'free' &&
                                data.price_type !== 'other' && (
                                    <div>
                                        <label className="mb-1 block text-sm font-medium">
                                            {t('form.price')}
                                        </label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            placeholder="0.00"
                                            value={data.price_amount}
                                            onChange={(e) =>
                                                setData(
                                                    'price_amount',
                                                    e.target.value,
                                                )
                                            }
                                            className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                                        />
                                        {errors.price_amount && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {errors.price_amount}
                                            </p>
                                        )}
                                    </div>
                                )}

                            {data.price_type === 'other' && (
                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        {t('form.priceOther')}
                                    </label>
                                    <input
                                        type="text"
                                        value={data.price_other}
                                        onChange={(e) =>
                                            setData(
                                                'price_other',
                                                e.target.value,
                                            )
                                        }
                                        className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                                    />
                                    {errors.price_other && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.price_other}
                                        </p>
                                    )}
                                </div>
                            )}

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    {t('form.city')}
                                </label>
                                <select
                                    value={data.city}
                                    onChange={(e) =>
                                        setData('city', e.target.value)
                                    }
                                    className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                                >
                                    <option value="">
                                        {t('form.selectCity')}
                                    </option>
                                    {CANADA_CITIES.map((city) => (
                                        <option key={city} value={city}>
                                            {city}
                                        </option>
                                    ))}
                                </select>
                                {errors.city && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.city}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    {t('form.phone')}
                                </label>
                                <input
                                    type="tel"
                                    placeholder="(514) 555-1234"
                                    value={data.phone}
                                    onChange={(e) =>
                                        setData('phone', e.target.value)
                                    }
                                    className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                                />
                                {errors.phone && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.phone}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    {t('form.email')}
                                </label>
                                <input
                                    type="email"
                                    placeholder="toi@exemple.com"
                                    value={data.email}
                                    onChange={(e) =>
                                        setData('email', e.target.value)
                                    }
                                    className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                                />
                                {errors.email && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.email}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium">
                                {t('form.description')}
                            </label>
                            <textarea
                                value={data.description}
                                onChange={(e) =>
                                    setData('description', e.target.value)
                                }
                                rows={3}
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
                                {t('form.photos', {
                                    current: data.photos.length,
                                    max: MAX_PHOTOS,
                                })}
                            </label>

                            {photoPreviews.length > 0 && (
                                <div className="mb-2 flex flex-wrap gap-2">
                                    {photoPreviews.map((src, index) => (
                                        <div
                                            key={index}
                                            className="relative h-20 w-20"
                                        >
                                            <img
                                                src={src}
                                                alt=""
                                                className="bg-muted h-20 w-20 rounded-lg object-cover"
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removePhoto(index)
                                                }
                                                className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white"
                                                aria-label={t(
                                                    'form.removePhoto',
                                                )}
                                            >
                                                <X className="h-3 w-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {data.photos.length < MAX_PHOTOS && (
                                <input
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={addPhotos}
                                    className="text-sm"
                                />
                            )}
                            {errors.photos && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.photos}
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
                    .filter((c) => c.ads.length > 0)
                    .map((category) => (
                        <div key={category.key}>
                            <div className="mb-3 flex items-center justify-between">
                                <h2 className="text-lg font-semibold">
                                    {category.label}
                                </h2>
                                <span className="text-muted-foreground text-xs">
                                    {t('categoryCount', {
                                        count: category.ads.length,
                                    })}
                                </span>
                            </div>

                            <div className="flex flex-wrap gap-4">
                                {category.ads.map((ad) => (
                                    <AdCard
                                        key={ad.id}
                                        ad={ad}
                                        currentUserId={auth.user.id}
                                    />
                                ))}
                            </div>
                        </div>
                    ))}
            </div>
        </>
    );
}

function AdCard({ ad, currentUserId }: { ad: Ad; currentUserId: number }) {
    const { t } = useTranslation('classifiedAds');
    const { t: tCommon } = useTranslation('common');
    const [expanded, setExpanded] = useState(false);
    const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

    const startConversation = () => {
        router.post('/conversations', { user_id: ad.author.id });
    };

    const showPrevPhoto = () => {
        setLightboxIndex((i) =>
            i === null
                ? null
                : (i - 1 + ad.photoUrls.length) % ad.photoUrls.length,
        );
    };

    const showNextPhoto = () => {
        setLightboxIndex((i) =>
            i === null ? null : (i + 1) % ad.photoUrls.length,
        );
    };

    return (
        <div className="border-sidebar-border/70 dark:border-sidebar-border flex w-fit max-w-[320px] flex-col overflow-hidden rounded-xl border transition-colors hover:border-neutral-400">
            <div className="p-[5px]">
                <button
                    type="button"
                    onClick={() =>
                        !ad.isSettled &&
                        ad.photoUrls.length > 0 &&
                        setLightboxIndex(0)
                    }
                    className="relative block"
                >
                    {ad.photoUrls.length > 0 ? (
                        <img
                            src={ad.photoUrls[0]}
                            alt={ad.title}
                            className={`bg-muted h-[300px] w-[300px] rounded-lg object-contain ${
                                ad.isSettled ? 'blur-md' : ''
                            }`}
                        />
                    ) : (
                        <div className="bg-muted h-[300px] w-[300px] rounded-lg" />
                    )}
                    {!ad.isSettled && ad.photoUrls.length > 1 && (
                        <span className="absolute right-2 bottom-2 rounded-full bg-black/70 px-2 py-0.5 text-xs font-medium text-white">
                            +{ad.photoUrls.length - 1}
                        </span>
                    )}
                    {ad.isSettled && (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="rounded-full bg-black/70 px-3 py-1.5 text-sm font-semibold text-white">
                                {t('card.settledBadge')}
                            </span>
                        </div>
                    )}
                </button>
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-2 px-3 pb-4">
                <div className="flex items-start justify-between gap-2">
                    <p className="text-base leading-tight font-semibold break-words">
                        {ad.title}
                    </p>
                </div>

                {ad.author.id === currentUserId && !ad.isSettled && (
                    <button
                        type="button"
                        onClick={() => {
                            if (confirm(t('card.settleConfirm'))) {
                                router.post(
                                    `/classified-ads/${ad.id}/settle`,
                                    {},
                                    { preserveScroll: true },
                                );
                            }
                        }}
                        className="w-fit text-xs font-medium text-red-600 underline"
                    >
                        {t('card.deleteSettled')}
                    </button>
                )}

                {ad.isSettled && (
                    <p className="text-muted-foreground text-xs italic">
                        {t('card.settledNotice')}
                    </p>
                )}

                {ad.priceLabel && (
                    <p className="text-primary flex items-center gap-1.5 text-sm font-semibold">
                        <Tag className="h-3.5 w-3.5 shrink-0" />
                        {ad.priceLabel}
                    </p>
                )}

                {ad.description && (
                    <>
                        <p
                            className={`text-muted-foreground text-sm break-words ${
                                expanded ? '' : 'line-clamp-3'
                            }`}
                        >
                            {ad.description}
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
                    {ad.city && (
                        <p className="flex items-start gap-1.5 break-words">
                            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            {ad.city}
                        </p>
                    )}
                    {ad.phone && (
                        <p className="flex items-start gap-1.5 break-words">
                            <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            {ad.phone}
                        </p>
                    )}
                    {ad.email && (
                        <p className="flex items-start gap-1.5 break-words">
                            <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            {ad.email}
                        </p>
                    )}
                </div>

                <div className="mt-auto flex min-w-0 items-center justify-between gap-2 pt-2">
                    <div className="flex min-w-0 items-center gap-2">
                        <Link
                            href={`/bio/${ad.author.username}`}
                            className="flex min-w-0 items-center gap-1.5"
                        >
                            {ad.author.avatarUrl ? (
                                <img
                                    src={ad.author.avatarUrl}
                                    alt={ad.author.name}
                                    className="h-5 w-5 shrink-0 rounded-full object-cover"
                                />
                            ) : (
                                <div className="bg-muted h-5 w-5 shrink-0 rounded-full" />
                            )}
                            <span className="text-muted-foreground truncate text-xs">
                                {ad.author.name}
                            </span>
                        </Link>
                        {ad.author.id !== currentUserId && !ad.isSettled && (
                            <button
                                type="button"
                                onClick={startConversation}
                                className="text-primary shrink-0 text-xs font-medium underline"
                            >
                                {t('card.writePrivate')}
                            </button>
                        )}
                    </div>
                    <span className="text-muted-foreground shrink-0 text-xs">
                        {ad.createdAt}
                    </span>
                </div>
            </div>

            {lightboxIndex !== null && ad.photoUrls[lightboxIndex] && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    style={{ background: 'rgba(20, 20, 20, 0.9)' }}
                    onClick={() => setLightboxIndex(null)}
                >
                    <button
                        onClick={() => setLightboxIndex(null)}
                        className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full text-white transition-opacity hover:opacity-80"
                        style={{ background: 'rgba(255,255,255,0.15)' }}
                        aria-label={t('lightbox.close')}
                    >
                        <X size={18} />
                    </button>

                    {ad.photoUrls.length > 1 && (
                        <>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    showPrevPhoto();
                                }}
                                className="absolute left-3 flex h-10 w-10 items-center justify-center rounded-full text-white transition-opacity hover:opacity-80 sm:left-6"
                                style={{ background: 'rgba(255,255,255,0.15)' }}
                                aria-label={t('lightbox.prev')}
                            >
                                <ChevronLeft size={20} />
                            </button>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    showNextPhoto();
                                }}
                                className="absolute right-3 flex h-10 w-10 items-center justify-center rounded-full text-white transition-opacity hover:opacity-80 sm:right-6"
                                style={{ background: 'rgba(255,255,255,0.15)' }}
                                aria-label={t('lightbox.next')}
                            >
                                <ChevronRight size={20} />
                            </button>
                        </>
                    )}

                    <img
                        src={ad.photoUrls[lightboxIndex]}
                        alt=""
                        onClick={(e) => e.stopPropagation()}
                        className="max-h-[85vh] max-w-full rounded-lg object-contain"
                    />

                    {ad.photoUrls.length > 1 && (
                        <p className="absolute bottom-5 text-xs text-white/70">
                            {lightboxIndex + 1} / {ad.photoUrls.length}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}

ClassifiedAds.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('classifiedAds:title'),
            href: '/classified-ads',
        },
    ],
});
