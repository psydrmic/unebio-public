import { Form, Head, Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import AdminLayout from '@/layouts/admin-layout';

type AdminGroup = {
    id: number;
    slug: string;
    name: string;
    city: string | null;
    postsCount: number;
    followersCount: number;
    viewsCount: number;
    createdAt: string;
    owner: { id: number; name: string; username: string } | null;
};

type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    links: { url: string | null; label: string; active: boolean }[];
};

export default function AdminGroupsIndex({
    groups,
}: {
    groups: Paginated<AdminGroup>;
}) {
    const { t } = useTranslation('admin');
    const { t: tCommon } = useTranslation('common');

    return (
        <AdminLayout>
            <Head title={t('groups.pageTitle')} />

            <h1 className="mb-4 text-xl font-semibold">
                {t('groups.heading')}
            </h1>

            <div className="border-sidebar-border/70 dark:border-sidebar-border divide-sidebar-border/70 dark:divide-sidebar-border divide-y overflow-hidden rounded-xl border">
                {groups.data.map((g) => (
                    <div
                        key={g.id}
                        className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                                {g.name}
                            </p>
                            <p className="text-muted-foreground text-xs">
                                {g.owner ? (
                                    t('groups.byOwner', {
                                        name: g.owner.name,
                                        username: g.owner.username,
                                    })
                                ) : (
                                    <span className="italic">
                                        {t('groups.deletedOwner')}
                                    </span>
                                )}{' '}
                                · {g.city ?? t('groups.unspecifiedCity')} ·{' '}
                                {t('groups.createdOn', {
                                    date: g.createdAt,
                                })}
                            </p>
                            <p className="text-muted-foreground text-xs">
                                {t('groups.postsCount', {
                                    count: g.postsCount,
                                })}{' '}
                                ·{' '}
                                {t('groups.followersCount', {
                                    count: g.followersCount,
                                })}{' '}
                                ·{' '}
                                {t('groups.viewsCount', {
                                    count: g.viewsCount,
                                })}
                            </p>
                        </div>

                        <div className="flex shrink-0 gap-2">
                            <Link
                                href={`/groupes/${g.slug}`}
                                className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-neutral-50 dark:hover:bg-neutral-900"
                            >
                                {t('groups.viewGroup')}
                            </Link>
                            <Form
                                method="delete"
                                action={`/admin/groups/${g.id}`}
                                options={{ preserveScroll: true }}
                                onBefore={() =>
                                    confirm(
                                        t('groups.deleteConfirm', {
                                            name: g.name,
                                        }),
                                    )
                                }
                            >
                                {({ processing }) => (
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="rounded-lg border border-red-600 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-400 dark:text-red-400 dark:hover:bg-red-950/30"
                                    >
                                        {tCommon('actions.delete')}
                                    </button>
                                )}
                            </Form>
                        </div>
                    </div>
                ))}

                {groups.data.length === 0 && (
                    <p className="text-muted-foreground p-6 text-center text-sm">
                        {t('groups.empty')}
                    </p>
                )}
            </div>

            {groups.last_page > 1 && (
                <div className="mt-4 flex justify-center gap-2">
                    {groups.links.map((link, i) => (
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
        </AdminLayout>
    );
}
