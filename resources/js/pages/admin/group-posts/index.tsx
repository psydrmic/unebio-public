import { Form, Head, Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import AdminLayout from '@/layouts/admin-layout';

type AdminGroupPost = {
    id: number;
    content: string | null;
    imageUrl: string | null;
    commentsCount: number;
    createdAt: string;
    group: { id: number; slug: string; name: string } | null;
    author: { id: number; name: string; username: string } | null;
};

type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    links: { url: string | null; label: string; active: boolean }[];
};

export default function AdminGroupPostsIndex({
    posts,
}: {
    posts: Paginated<AdminGroupPost>;
}) {
    const { t } = useTranslation('admin');
    const { t: tCommon } = useTranslation('common');

    return (
        <AdminLayout>
            <Head title={t('groupPosts.pageTitle')} />

            <h1 className="mb-4 text-xl font-semibold">
                {t('groupPosts.heading')}
            </h1>

            <div className="border-sidebar-border/70 dark:border-sidebar-border divide-sidebar-border/70 dark:divide-sidebar-border divide-y overflow-hidden rounded-xl border">
                {posts.data.map((p) => (
                    <div
                        key={p.id}
                        className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:justify-between"
                    >
                        <div className="flex min-w-0 gap-3">
                            {p.imageUrl && (
                                <img
                                    src={p.imageUrl}
                                    alt=""
                                    className="h-16 w-16 shrink-0 rounded-lg object-cover"
                                />
                            )}
                            <div className="min-w-0">
                                <p className="text-sm font-medium">
                                    {p.group ? (
                                        p.group.name
                                    ) : (
                                        <span className="italic">
                                            {t('groupPosts.deletedGroup')}
                                        </span>
                                    )}
                                </p>
                                {p.content && (
                                    <p className="text-muted-foreground line-clamp-2 text-sm">
                                        {p.content}
                                    </p>
                                )}
                                <p className="text-muted-foreground text-xs">
                                    {p.author ? (
                                        t('groupPosts.byAuthor', {
                                            name: p.author.name,
                                            username: p.author.username,
                                        })
                                    ) : (
                                        <span className="italic">
                                            {t('groupPosts.deletedAuthor')}
                                        </span>
                                    )}{' '}
                                    ·{' '}
                                    {t('groupPosts.commentsCount', {
                                        count: p.commentsCount,
                                    })}{' '}
                                    · {p.createdAt}
                                </p>
                            </div>
                        </div>

                        <div className="flex shrink-0 gap-2">
                            {p.group && (
                                <Link
                                    href={`/groupes/${p.group.slug}`}
                                    className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-neutral-50 dark:hover:bg-neutral-900"
                                >
                                    {t('groupPosts.viewGroup')}
                                </Link>
                            )}
                            <Form
                                method="delete"
                                action={`/admin/group-posts/${p.id}`}
                                options={{ preserveScroll: true }}
                                onBefore={() =>
                                    confirm(t('groupPosts.deleteConfirm'))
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

                {posts.data.length === 0 && (
                    <p className="text-muted-foreground p-6 text-center text-sm">
                        {t('groupPosts.empty')}
                    </p>
                )}
            </div>

            {posts.last_page > 1 && (
                <div className="mt-4 flex justify-center gap-2">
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
        </AdminLayout>
    );
}
