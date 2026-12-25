import { Form, Head, Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import AdminLayout from '@/layouts/admin-layout';
import { stripPostHtml } from '@/lib/sanitize-post-html';

type AdminPost = {
    id: number;
    content: string | null;
    imageUrl: string | null;
    city: string | null;
    commentsCount: number;
    createdAt: string;
    author: {
        id: number;
        name: string;
        username: string | null;
        avatarUrl: string | null;
    } | null;
};

type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    links: { url: string | null; label: string; active: boolean }[];
};

export default function AdminPostsIndex({
    posts,
}: {
    posts: Paginated<AdminPost>;
}) {
    const { t } = useTranslation('admin');
    const { t: tCommon } = useTranslation('common');

    return (
        <AdminLayout>
            <Head title={t('posts.pageTitle')} />

            <h1 className="mb-4 text-2xl font-semibold">
                {t('posts.heading')}
            </h1>

            <div className="border-sidebar-border/70 dark:border-sidebar-border divide-sidebar-border/70 dark:divide-sidebar-border divide-y overflow-hidden rounded-xl border">
                {posts.data.map((post) => (
                    <div
                        key={post.id}
                        className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:justify-between"
                    >
                        <div className="flex min-w-0 gap-3">
                            {post.imageUrl && (
                                <img
                                    src={post.imageUrl}
                                    alt=""
                                    className="h-16 w-16 shrink-0 rounded-lg object-cover"
                                />
                            )}
                            <div className="min-w-0">
                                <p className="text-sm font-medium">
                                    {post.author ? (
                                        <>
                                            {post.author.name}{' '}
                                            <span className="text-muted-foreground">
                                                @{post.author.username}
                                            </span>
                                        </>
                                    ) : (
                                        <span className="text-muted-foreground italic">
                                            {t('posts.deletedAuthor')}
                                        </span>
                                    )}
                                </p>
                                {post.content && (
                                    <p className="text-muted-foreground line-clamp-2 text-sm">
                                        {stripPostHtml(post.content)}
                                    </p>
                                )}
                                <p className="text-muted-foreground text-xs">
                                    {t('posts.commentsCount', {
                                        count: post.commentsCount,
                                    })}
                                    {post.city && ` · ${post.city}`} ·{' '}
                                    {post.createdAt}
                                </p>
                            </div>
                        </div>

                        <div className="flex shrink-0 gap-2">
                            {post.author?.username && (
                                <Link
                                    href={`/bio/${post.author.username}`}
                                    className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-neutral-50 dark:hover:bg-neutral-900"
                                >
                                    {t('posts.viewAuthor')}
                                </Link>
                            )}
                            <Form
                                method="delete"
                                action={`/admin/posts/${post.id}`}
                                options={{ preserveScroll: true }}
                                onBefore={() =>
                                    confirm(t('posts.deleteConfirm'))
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
                        {t('posts.empty')}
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
