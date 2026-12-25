import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import AdminLayout from '@/layouts/admin-layout';

type AdminMessage = {
    id: number;
    content: string;
    createdAt: string;
    author: { id: number; name: string; username: string } | null;
};

type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    links: { url: string | null; label: string; active: boolean }[];
};

export default function AdminConversationShow({
    conversation,
    messages,
}: {
    conversation: {
        id: number;
        participants: { id: number; name: string; username: string }[];
    };
    messages: Paginated<AdminMessage>;
}) {
    const { t } = useTranslation('admin');

    return (
        <AdminLayout>
            <Head title={t('conversationsShow.pageTitle')} />

            <Link
                href="/admin/conversations"
                className="text-muted-foreground hover:text-foreground mb-4 inline-flex items-center gap-1.5 text-sm"
            >
                <ArrowLeft className="h-4 w-4" />
                {t('conversationsShow.backToConversations')}
            </Link>

            <h1 className="mb-4 text-xl font-semibold">
                {conversation.participants.map((p) => p.name).join(' ↔ ')}
            </h1>

            <div className="border-sidebar-border/70 dark:border-sidebar-border space-y-3 rounded-xl border p-4">
                {messages.data.map((m) => (
                    <div key={m.id} className="text-sm">
                        <span className="font-medium">
                            {m.author
                                ? m.author.name
                                : t('conversationsShow.deletedUser')}
                        </span>{' '}
                        <span className="text-muted-foreground text-xs">
                            {m.createdAt}
                        </span>
                        <p>{m.content}</p>
                    </div>
                ))}

                {messages.data.length === 0 && (
                    <p className="text-muted-foreground text-center text-sm">
                        {t('conversationsShow.empty')}
                    </p>
                )}
            </div>

            {messages.last_page > 1 && (
                <div className="mt-4 flex justify-center gap-2">
                    {messages.links.map((link, i) => (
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
