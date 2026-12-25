import { Form, Head, Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import AdminLayout from '@/layouts/admin-layout';

type AdminComment = {
    id: number;
    content: string;
    createdAt: string;
    postId: number;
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

export default function AdminCommentsIndex({
    comments,
}: {
    comments: Paginated<AdminComment>;
}) {
    const { t } = useTranslation('admin');
    const { t: tCommon } = useTranslation('common');

    return (
        <AdminLayout>
            <Head title={t('comments.pageTitle')} />

            <h1 className="mb-4 text-2xl font-semibold">
                {t('comments.heading')}
            </h1>

            <div className="border-sidebar-border/70 dark:border-sidebar-border divide-sidebar-border/70 dark:divide-sidebar-border divide-y overflow-hidden rounded-xl border">
                {comments.data.map((comment) => (
                    <div
                        key={comment.id}
                        className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:justify-between"
                    >
                        <div className="min-w-0">
                            <p className="text-sm font-medium">
                                {comment.author ? (
                                    <>
                                        {comment.author.name}{' '}
                                        <span className="text-muted-foreground">
                                            @{comment.author.username}
                                        </span>
                                    </>
                                ) : (
                                    <span className="text-muted-foreground italic">
                                        {t('comments.deletedAuthor')}
                                    </span>
                                )}
                            </p>
                            <p className="text-sm">{comment.content}</p>
                            <p className="text-muted-foreground text-xs">
                                {t('comments.onPost', {
                                    id: comment.postId,
                                })}{' '}
                                · {comment.createdAt}
                            </p>
                        </div>

                        <div className="flex shrink-0 gap-2">
                            {comment.author?.username && (
                                <Link
                                    href={`/bio/${comment.author.username}`}
                                    className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-neutral-50 dark:hover:bg-neutral-900"
                                >
                                    {t('comments.viewAuthor')}
                                </Link>
                            )}
                            <Form
                                method="delete"
                                action={`/admin/comments/${comment.id}`}
                                options={{ preserveScroll: true }}
                                onBefore={() =>
                                    confirm(t('comments.deleteConfirm'))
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

                {comments.data.length === 0 && (
                    <p className="text-muted-foreground p-6 text-center text-sm">
                        {t('comments.empty')}
                    </p>
                )}
            </div>

            {comments.last_page > 1 && (
                <div className="mt-4 flex justify-center gap-2">
                    {comments.links.map((link, i) => (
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
