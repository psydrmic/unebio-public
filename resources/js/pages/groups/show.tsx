import { Link, router, useForm } from '@inertiajs/react';
import {
    Building2,
    Clock,
    Eye,
    Globe,
    MapPin,
    Pencil,
    Phone,
    Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '@/lib/i18n';
import GroupPostItem, {
    type GroupPostItemData,
} from '@/components/group-post-item';
import SeoHead from '@/components/seo-head';
import MultiImagePicker from '@/components/multi-image-picker';

type GroupData = {
    id: number;
    slug: string;
    name: string;
    description: string | null;
    address: string | null;
    city: string | null;
    phone: string | null;
    website: string | null;
    openingHours: string | null;
    avatarUrl: string | null;
    coverPhotoUrl: string | null;
    viewsCount: number;
    followersCount: number;
    isFollowing: boolean;
    isOwner: boolean;
};

type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    links: { url: string | null; label: string; active: boolean }[];
};

export default function ShowGroup({
    group,
    posts,
    isOwner,
}: {
    group: GroupData;
    posts: Paginated<GroupPostItemData>;
    isOwner: boolean;
}) {
    const { t } = useTranslation('groups');
    const { t: tCommon } = useTranslation('common');
    const { data, setData, post, processing, errors, reset } = useForm({
        content: '',
        images: [] as File[],
    });
    const imagesError =
        errors.images ??
        Object.entries(errors as Record<string, string>).find(([key]) =>
            key.startsWith('images.'),
        )?.[1];

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/groupes/${group.id}/publications`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    };

    const toggleFollow = () => {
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
            <SeoHead
                title={group.name}
                description={group.description ?? undefined}
                image={group.avatarUrl ?? undefined}
            />
            <div className="mx-auto flex h-full max-w-2xl flex-1 flex-col gap-4 p-4">
                <div className="border-sidebar-border/70 dark:border-sidebar-border rounded-xl border">
                    <div className="bg-muted h-40 w-full overflow-hidden rounded-t-xl sm:h-56">
                        {group.coverPhotoUrl && (
                            <img
                                src={group.coverPhotoUrl}
                                alt=""
                                className="h-full w-full object-cover"
                            />
                        )}
                    </div>

                    <div className="p-4">
                        <div className="flex items-start gap-3">
                            {group.avatarUrl ? (
                                <img
                                    src={group.avatarUrl}
                                    alt={group.name}
                                    className="-mt-10 h-20 w-20 shrink-0 rounded-full border-4 border-white object-cover dark:border-neutral-950"
                                />
                            ) : (
                                <div className="bg-muted -mt-10 flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4 border-white dark:border-neutral-950">
                                    <Building2 className="text-muted-foreground h-8 w-8" />
                                </div>
                            )}

                            <div className="min-w-0 flex-1 pt-1">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <h1 className="text-2xl font-semibold break-words">
                                        {group.name}
                                    </h1>

                                    <div className="flex shrink-0 gap-2">
                                        {isOwner && (
                                            <Link
                                                href={`/groupes/${group.id}/modifier`}
                                                className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-neutral-50 dark:hover:bg-neutral-900"
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                                {tCommon('actions.edit')}
                                            </Link>
                                        )}
                                        {!isOwner && (
                                            <button
                                                type="button"
                                                onClick={toggleFollow}
                                                className={`rounded-lg border px-4 py-1.5 text-sm font-medium transition-colors ${
                                                    group.isFollowing
                                                        ? 'text-muted-foreground hover:bg-neutral-50 dark:hover:bg-neutral-900'
                                                        : 'bg-primary text-primary-foreground border-transparent hover:opacity-90'
                                                }`}
                                            >
                                                {group.isFollowing
                                                    ? t('show.unfollow')
                                                    : t('show.follow')}
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <p className="text-muted-foreground mt-0.5 flex items-center gap-1.5 text-sm">
                                    <Users className="h-3.5 w-3.5" />
                                    {t('show.followersCount', {
                                        count: group.followersCount,
                                    })}
                                    <span aria-hidden>·</span>
                                    <Eye className="h-3.5 w-3.5" />
                                    {t('show.viewsCount', {
                                        count: group.viewsCount,
                                    })}
                                </p>
                            </div>
                        </div>

                        {group.description && (
                            <p className="mt-4 text-sm whitespace-pre-wrap">
                                {group.description}
                            </p>
                        )}

                        <div className="text-muted-foreground mt-4 space-y-1.5 text-sm">
                            {(group.address || group.city) && (
                                <p className="flex items-start gap-1.5">
                                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                                    {[group.address, group.city]
                                        .filter(Boolean)
                                        .join(', ')}
                                </p>
                            )}
                            {group.phone && (
                                <p className="flex items-center gap-1.5">
                                    <Phone className="h-3.5 w-3.5 shrink-0" />
                                    {group.phone}
                                </p>
                            )}
                            {group.website && (
                                <a
                                    href={group.website}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1.5 hover:underline"
                                >
                                    <Globe className="h-3.5 w-3.5 shrink-0" />
                                    {group.website}
                                </a>
                            )}
                            {group.openingHours && (
                                <p className="flex items-center gap-1.5">
                                    <Clock className="h-3.5 w-3.5 shrink-0" />
                                    {group.openingHours}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {isOwner && (
                    <form
                        onSubmit={submit}
                        className="border-sidebar-border/70 dark:border-sidebar-border space-y-3 rounded-xl border p-4"
                    >
                        <textarea
                            value={data.content}
                            onChange={(e) => setData('content', e.target.value)}
                            placeholder={t('show.newPostPlaceholder', {
                                name: group.name,
                            })}
                            rows={3}
                            className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                        />
                        {errors.content && (
                            <p className="text-xs text-red-600">
                                {errors.content}
                            </p>
                        )}

                        <MultiImagePicker
                            files={data.images}
                            onFilesChange={(files) => setData('images', files)}
                            buttonClassName="flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-neutral-900"
                        />
                        {imagesError && (
                            <p className="text-xs text-red-600">
                                {imagesError}
                            </p>
                        )}

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50"
                            >
                                {t('show.submitPost')}
                            </button>
                        </div>
                    </form>
                )}

                <div className="space-y-4">
                    {posts.data.length === 0 && (
                        <p className="text-muted-foreground text-sm">
                            {t('show.emptyPosts')}
                        </p>
                    )}

                    {posts.data.map((p) => (
                        <GroupPostItem
                            key={p.id}
                            post={p}
                            canDelete={isOwner}
                        />
                    ))}
                </div>

                {posts.last_page > 1 && (
                    <div className="flex justify-center gap-2">
                        {posts.links.map((link, i) => (
                            <Link
                                key={i}
                                href={link.url ?? '#'}
                                className={`rounded px-3 py-1 text-sm ${
                                    link.active
                                        ? 'bg-primary text-primary-foreground'
                                        : 'border'
                                } ${!link.url ? 'pointer-events-none opacity-50' : ''}`}
                            >
                                {link.label
                                    .replace('&laquo;', '«')
                                    .replace('&raquo;', '»')}
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}

ShowGroup.layout = () => ({
    breadcrumbs: [
        { title: i18n.t('groups:show.breadcrumb'), href: '/groupes/creer' },
    ],
});
