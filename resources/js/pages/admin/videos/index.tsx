import { Form, Head, Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import AdminLayout from '@/layouts/admin-layout';

type AdminVideo = {
    id: number;
    title: string;
    thumbnailUrl: string | null;
    durationSeconds: number | null;
    createdAt: string;
    expiresAt: string;
    author: { id: number; name: string; username: string } | null;
};

type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    links: { url: string | null; label: string; active: boolean }[];
};

export default function AdminVideosIndex({
    videos,
}: {
    videos: Paginated<AdminVideo>;
}) {
    const { t } = useTranslation('admin');
    const { t: tCommon } = useTranslation('common');

    return (
        <AdminLayout>
            <Head title={t('videos.pageTitle')} />

            <h1 className="mb-4 text-xl font-semibold">
                {t('videos.heading')}
            </h1>

            <div className="border-sidebar-border/70 dark:border-sidebar-border divide-sidebar-border/70 dark:divide-sidebar-border divide-y overflow-hidden rounded-xl border">
                {videos.data.map((v) => (
                    <div
                        key={v.id}
                        className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                        <div className="flex min-w-0 gap-3">
                            {v.thumbnailUrl ? (
                                <img
                                    src={v.thumbnailUrl}
                                    alt=""
                                    className="h-16 w-16 shrink-0 rounded-lg object-cover"
                                />
                            ) : (
                                <div className="bg-muted h-16 w-16 shrink-0 rounded-lg" />
                            )}
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium">
                                    {v.title}
                                </p>
                                <p className="text-muted-foreground text-xs">
                                    {v.author ? (
                                        t('videos.byAuthor', {
                                            name: v.author.name,
                                            username: v.author.username,
                                        })
                                    ) : (
                                        <span className="italic">
                                            {t('videos.deletedAuthor')}
                                        </span>
                                    )}
                                </p>
                                <p className="text-muted-foreground text-xs">
                                    {t('videos.durationInfo', {
                                        duration: v.durationSeconds ?? '?',
                                        date: v.createdAt,
                                        expires: v.expiresAt,
                                    })}
                                </p>
                            </div>
                        </div>

                        <div className="flex shrink-0 gap-2">
                            {v.author?.username && (
                                <Link
                                    href={`/bio/${v.author.username}`}
                                    className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-neutral-50 dark:hover:bg-neutral-900"
                                >
                                    {t('videos.viewAuthor')}
                                </Link>
                            )}
                            <Form
                                method="delete"
                                action={`/admin/videos/${v.id}`}
                                options={{ preserveScroll: true }}
                                onBefore={() =>
                                    confirm(t('videos.deleteConfirm'))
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

                {videos.data.length === 0 && (
                    <p className="text-muted-foreground p-6 text-center text-sm">
                        {t('videos.empty')}
                    </p>
                )}
            </div>

            {videos.last_page > 1 && (
                <div className="mt-4 flex justify-center gap-2">
                    {videos.links.map((link, i) => (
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
