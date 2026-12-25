import { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Building2, MapPin, Plus, Users, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '@/lib/i18n';

type GroupSummary = {
    id: number;
    slug: string;
    name: string;
    description: string | null;
    city: string | null;
    avatarUrl: string | null;
    coverPhotoUrl: string | null;
    followersCount: number;
    isFollowing: boolean;
    isOwner: boolean;
};

type CreateGroupForm = {
    name: string;
    description: string;
    address: string;
    city: string;
    phone: string;
    website: string;
    opening_hours: string;
    avatar: File | null;
    cover_photo: File | null;
};

export default function CreateGroup({ groups }: { groups: GroupSummary[] }) {
    const { t } = useTranslation('groups');
    const { t: tCommon } = useTranslation('common');
    const [showForm, setShowForm] = useState(false);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [coverPreview, setCoverPreview] = useState<string | null>(null);

    const { data, setData, post, processing, errors } =
        useForm<CreateGroupForm>({
            name: '',
            description: '',
            address: '',
            city: '',
            phone: '',
            website: '',
            opening_hours: '',
            avatar: null,
            cover_photo: null,
        });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/groupes', { forceFormData: true });
    };

    const toggleFollow = (group: GroupSummary) => {
        if (group.isFollowing) {
            router.delete(`/groupes/${group.id}/suivre`, {
                preserveScroll: true,
            });
        } else {
            router.post(
                `/groupes/${group.id}/suivre`,
                {},
                { preserveScroll: true },
            );
        }
    };

    return (
        <>
            <Head title={t('create.pageTitle')} />
            <div className="mx-auto flex h-full max-w-2xl flex-1 flex-col gap-6 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold">
                            {t('create.heading')}
                        </h1>
                        <p className="text-muted-foreground text-sm">
                            {t('create.subtitle')}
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
                                {t('create.newGroupButton')}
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
                                    {t('create.form.name')}
                                </label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                                />
                                {errors.name && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    {t('create.form.city')}
                                </label>
                                <input
                                    type="text"
                                    value={data.city}
                                    onChange={(e) =>
                                        setData('city', e.target.value)
                                    }
                                    className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    {t('create.form.address')}
                                </label>
                                <input
                                    type="text"
                                    value={data.address}
                                    onChange={(e) =>
                                        setData('address', e.target.value)
                                    }
                                    className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    {t('create.form.phone')}
                                </label>
                                <input
                                    type="text"
                                    value={data.phone}
                                    onChange={(e) =>
                                        setData('phone', e.target.value)
                                    }
                                    className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    {t('create.form.website')}
                                </label>
                                <input
                                    type="text"
                                    placeholder="https://..."
                                    value={data.website}
                                    onChange={(e) =>
                                        setData('website', e.target.value)
                                    }
                                    className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                                />
                                {errors.website && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.website}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    {t('create.form.openingHours')}
                                </label>
                                <input
                                    type="text"
                                    placeholder={t(
                                        'create.form.openingHoursPlaceholder',
                                    )}
                                    value={data.opening_hours}
                                    onChange={(e) =>
                                        setData('opening_hours', e.target.value)
                                    }
                                    className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium">
                                {t('create.form.description')}
                            </label>
                            <textarea
                                value={data.description}
                                onChange={(e) =>
                                    setData('description', e.target.value)
                                }
                                rows={4}
                                className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    {t('create.form.avatar')}
                                </label>
                                {avatarPreview && (
                                    <img
                                        src={avatarPreview}
                                        alt={t('create.form.previewAlt')}
                                        className="bg-muted mb-2 h-20 w-20 rounded-full object-cover"
                                    />
                                )}
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        setData('avatar', file ?? null);
                                        if (file)
                                            setAvatarPreview(
                                                URL.createObjectURL(file),
                                            );
                                    }}
                                    className="text-sm"
                                />
                                {errors.avatar && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.avatar}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    {t('create.form.coverPhoto')}
                                </label>
                                {coverPreview && (
                                    <img
                                        src={coverPreview}
                                        alt={t('create.form.previewAlt')}
                                        className="bg-muted mb-2 h-20 w-full rounded-lg object-cover"
                                    />
                                )}
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        setData('cover_photo', file ?? null);
                                        if (file)
                                            setCoverPreview(
                                                URL.createObjectURL(file),
                                            );
                                    }}
                                    className="text-sm"
                                />
                                {errors.cover_photo && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.cover_photo}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50"
                            >
                                {t('create.form.submit')}
                            </button>
                        </div>
                    </form>
                )}

                <div>
                    <h2 className="mb-3 text-lg font-semibold">
                        {t('create.existingGroups.title')}
                    </h2>

                    {groups.length === 0 && (
                        <p className="text-muted-foreground text-sm">
                            {t('create.existingGroups.empty')}
                        </p>
                    )}

                    <div className="space-y-3">
                        {groups.map((g) => (
                            <div
                                key={g.id}
                                className="border-sidebar-border/70 dark:border-sidebar-border flex items-center gap-3 rounded-xl border p-3"
                            >
                                <Link
                                    href={`/groupes/${g.slug}`}
                                    className="flex min-w-0 flex-1 items-center gap-3"
                                >
                                    {g.avatarUrl ? (
                                        <img
                                            src={g.avatarUrl}
                                            alt={g.name}
                                            className="h-12 w-12 shrink-0 rounded-full object-cover"
                                        />
                                    ) : (
                                        <div className="bg-muted flex h-12 w-12 shrink-0 items-center justify-center rounded-full">
                                            <Building2 className="text-muted-foreground h-5 w-5" />
                                        </div>
                                    )}
                                    <div className="min-w-0">
                                        <p className="truncate font-medium">
                                            {g.name}
                                        </p>
                                        <p className="text-muted-foreground flex items-center gap-2 text-xs">
                                            {g.city && (
                                                <span className="flex items-center gap-1">
                                                    <MapPin className="h-3 w-3" />
                                                    {g.city}
                                                </span>
                                            )}
                                            <span className="flex items-center gap-1">
                                                <Users className="h-3 w-3" />
                                                {t('create.followersCount', {
                                                    count: g.followersCount,
                                                })}
                                            </span>
                                        </p>
                                    </div>
                                </Link>

                                {!g.isOwner && (
                                    <button
                                        type="button"
                                        onClick={() => toggleFollow(g)}
                                        className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                                            g.isFollowing
                                                ? 'text-muted-foreground hover:bg-neutral-50 dark:hover:bg-neutral-900'
                                                : 'bg-primary text-primary-foreground hover:opacity-90'
                                        }`}
                                    >
                                        {g.isFollowing
                                            ? t('create.unfollow')
                                            : t('create.follow')}
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}

CreateGroup.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('groups:create.pageTitle'),
            href: '/groupes/creer',
        },
    ],
});
