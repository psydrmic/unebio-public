import { Head, Link } from '@inertiajs/react';
import { UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '@/lib/i18n';

type OnlineUser = {
    id: number;
    name: string;
    username: string;
    avatarUrl: string | null;
    city: string | null;
    isSingle: boolean | null;
};

type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    links: { url: string | null; label: string; active: boolean }[];
};

export default function OnlineUsers({
    users,
    totalOnline,
}: {
    users: Paginated<OnlineUser>;
    totalOnline: number;
}) {
    const { t } = useTranslation('onlineUsers');

    return (
        <>
            <Head title={t('title')} />
            <div className="mx-auto max-w-2xl min-w-0 space-y-6 p-4">
                <div>
                    <h1 className="text-2xl font-semibold">{t('title')}</h1>
                    <p className="text-muted-foreground text-sm">
                        {t('onlineCount', { count: totalOnline })}
                    </p>
                </div>

                {users.data.length === 0 && (
                    <p className="text-muted-foreground text-sm">
                        {t('empty')}
                    </p>
                )}

                <div className="space-y-2">
                    {users.data.map((u) => (
                        <Link
                            key={u.id}
                            href={`/bio/${u.username}`}
                            className="border-sidebar-border/70 dark:border-sidebar-border flex items-center gap-3 rounded-xl border p-3 transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900"
                        >
                            <div className="relative shrink-0">
                                {u.avatarUrl ? (
                                    <img
                                        src={u.avatarUrl}
                                        alt={u.name}
                                        className="h-12 w-12 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="bg-muted flex h-12 w-12 items-center justify-center rounded-full">
                                        <UserRound className="text-muted-foreground h-5 w-5" />
                                    </div>
                                )}
                                <span className="absolute right-0 bottom-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-green-500 dark:border-neutral-950" />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="truncate font-medium">
                                    {u.name}
                                    {u.isSingle && (
                                        <span className="ml-1.5 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-950 dark:text-red-400">
                                            {t('single')}
                                        </span>
                                    )}
                                </p>
                                <p className="text-muted-foreground truncate text-xs">
                                    @{u.username}
                                    {u.city && ` · ${u.city}`}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>

                {users.last_page > 1 && (
                    <div className="flex justify-center gap-2">
                        {users.links.map((link, i) => (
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

OnlineUsers.layout = () => ({
    breadcrumbs: [
        { title: i18n.t('onlineUsers:title'), href: '/personnes-en-ligne' },
    ],
});
