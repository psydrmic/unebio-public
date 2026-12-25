import { Form, Head, Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import AdminLayout from '@/layouts/admin-layout';

type AdminClassifiedAd = {
    id: number;
    title: string | null;
    description: string | null;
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

export default function AdminClassifiedAdsIndex({
    classifiedAds,
}: {
    classifiedAds: Paginated<AdminClassifiedAd>;
}) {
    const { t } = useTranslation('admin');
    const { t: tCommon } = useTranslation('common');

    return (
        <AdminLayout>
            <Head title={t('classifiedAds.pageTitle')} />

            <h1 className="mb-4 text-2xl font-semibold">
                {t('classifiedAds.heading')}
            </h1>

            <div className="border-sidebar-border/70 dark:border-sidebar-border divide-sidebar-border/70 dark:divide-sidebar-border divide-y overflow-hidden rounded-xl border">
                {classifiedAds.data.map((ad) => (
                    <div
                        key={ad.id}
                        className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:justify-between"
                    >
                        <div className="min-w-0">
                            <p className="text-sm font-medium">
                                {ad.title ?? t('classifiedAds.untitled')}
                            </p>
                            {ad.description && (
                                <p className="text-muted-foreground line-clamp-2 text-sm">
                                    {ad.description}
                                </p>
                            )}
                            <p className="text-muted-foreground text-xs">
                                {ad.author ? (
                                    <>
                                        {ad.author.name} (@{ad.author.username})
                                    </>
                                ) : (
                                    <span className="italic">
                                        {t('classifiedAds.deletedAuthor')}
                                    </span>
                                )}{' '}
                                · {ad.createdAt}
                            </p>
                        </div>

                        <div className="flex shrink-0 gap-2">
                            {ad.author?.username && (
                                <Link
                                    href={`/bio/${ad.author.username}`}
                                    className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-neutral-50 dark:hover:bg-neutral-900"
                                >
                                    {t('classifiedAds.viewAuthor')}
                                </Link>
                            )}
                            <Form
                                method="delete"
                                action={`/admin/classified-ads/${ad.id}`}
                                options={{ preserveScroll: true }}
                                onBefore={() =>
                                    confirm(t('classifiedAds.deleteConfirm'))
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

                {classifiedAds.data.length === 0 && (
                    <p className="text-muted-foreground p-6 text-center text-sm">
                        {t('classifiedAds.empty')}
                    </p>
                )}
            </div>

            {classifiedAds.last_page > 1 && (
                <div className="mt-4 flex justify-center gap-2">
                    {classifiedAds.links.map((link, i) => (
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
