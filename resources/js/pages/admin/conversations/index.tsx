import { Form, Head, Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import AdminLayout from '@/layouts/admin-layout';

type AdminConversation = {
    id: number;
    messagesCount: number;
    updatedAt: string;
    participants: { id: number; name: string; username: string }[];
};

type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    links: { url: string | null; label: string; active: boolean }[];
};

export default function AdminConversationsIndex({
    conversations,
}: {
    conversations: Paginated<AdminConversation>;
}) {
    const { t } = useTranslation('admin');
    const { t: tCommon } = useTranslation('common');

    return (
        <AdminLayout>
            <Head title={t('conversationsIndex.pageTitle')} />

            <h1 className="mb-2 text-xl font-semibold">
                {t('conversationsIndex.heading')}
            </h1>
            <p className="text-muted-foreground mb-4 text-xs">
                {t('conversationsIndex.disclaimer')}
            </p>

            <div className="border-sidebar-border/70 dark:border-sidebar-border divide-sidebar-border/70 dark:divide-sidebar-border divide-y overflow-hidden rounded-xl border">
                {conversations.data.map((c) => (
                    <div
                        key={c.id}
                        className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                        <div className="min-w-0">
                            <p className="text-sm font-medium">
                                {c.participants.map((p) => p.name).join(' ↔ ')}
                            </p>
                            <p className="text-muted-foreground text-xs">
                                {t('conversationsIndex.summary', {
                                    count: c.messagesCount,
                                    date: c.updatedAt,
                                })}
                            </p>
                        </div>

                        <div className="flex shrink-0 gap-2">
                            <Link
                                href={`/admin/conversations/${c.id}`}
                                className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-neutral-50 dark:hover:bg-neutral-900"
                            >
                                {t('conversationsIndex.view')}
                            </Link>
                            <Form
                                method="delete"
                                action={`/admin/conversations/${c.id}`}
                                options={{ preserveScroll: true }}
                                onBefore={() =>
                                    confirm(
                                        t('conversationsIndex.deleteConfirm'),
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

                {conversations.data.length === 0 && (
                    <p className="text-muted-foreground p-6 text-center text-sm">
                        {t('conversationsIndex.empty')}
                    </p>
                )}
            </div>

            {conversations.last_page > 1 && (
                <div className="mt-4 flex justify-center gap-2">
                    {conversations.links.map((link, i) => (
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
