import { useEffect, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { Bell } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import echo from '@/echo';

type NotificationItem = {
    id: string;
    type: string;
    title: string;
    body: string;
    link: string;
    avatarUrl: string | null;
    readAt: string | null;
    createdAt: string;
};

export default function NotificationBell() {
    const { t } = useTranslation('common');
    const { auth } = usePage().props as { auth?: { user?: { id: number } } };
    const userId = auth?.user?.id;

    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Charge le compte initial au montage (badge visible dès l'arrivée,
    // sans attendre un clic).
    useEffect(() => {
        if (!userId) return;

        fetch('/notifications')
            .then((r) => r.json())
            .then((data) => {
                setNotifications(data.notifications);
                setUnreadCount(data.unreadCount);
            })
            .catch(() => {});
    }, [userId]);

    // Écoute les nouvelles notifications en temps réel.
    useEffect(() => {
        if (!userId || !echo) return;

        const channel = echo.private(`user.${userId}`);

        channel.listen(
            '.NotificationCreated',
            (e: { notification: NotificationItem; unreadCount: number }) => {
                setNotifications((prev) =>
                    [e.notification, ...prev].slice(0, 15),
                );
                setUnreadCount(e.unreadCount);
            },
        );

        return () => {
            echo.leaveChannel(`user.${userId}`);
        };
    }, [userId]);

    // Ferme le menu si on clique en dehors.
    useEffect(() => {
        if (!open) return;

        const onClickOutside = (e: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(e.target as Node)
            ) {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', onClickOutside);
        return () => document.removeEventListener('mousedown', onClickOutside);
    }, [open]);

    const toggleOpen = () => {
        if (!open) {
            setLoading(true);
            fetch('/notifications')
                .then((r) => r.json())
                .then((data) => {
                    setNotifications(data.notifications);
                    setUnreadCount(data.unreadCount);
                })
                .catch(() => {})
                .finally(() => setLoading(false));
        }
        setOpen((v) => !v);
    };

    const markAllRead = () => {
        router.post(
            '/notifications/read-all',
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setUnreadCount(0);
                    setNotifications((prev) =>
                        prev.map((n) => ({
                            ...n,
                            readAt: new Date().toISOString(),
                        })),
                    );
                },
            },
        );
    };

    const openNotification = (n: NotificationItem) => {
        if (!n.readAt) {
            router.post(
                `/notifications/${n.id}/read`,
                {},
                { preserveScroll: true, preserveState: true },
            );
            setUnreadCount((c) => Math.max(0, c - 1));
        }
        setOpen(false);
    };

    if (!userId) return null;

    return (
        <div ref={containerRef} className="relative shrink-0">
            {open && (
                <div className="border-sidebar-border/70 dark:border-sidebar-border absolute top-full right-0 z-50 mt-2 w-80 max-w-[calc(100vw-3rem)] overflow-hidden rounded-xl border bg-white shadow-xl dark:bg-neutral-900">
                    <div className="flex items-center justify-between border-b px-4 py-3">
                        <span className="text-sm font-semibold">
                            {t('notifications.title')}
                        </span>
                        {unreadCount > 0 && (
                            <button
                                type="button"
                                onClick={markAllRead}
                                className="text-primary text-xs font-medium hover:underline"
                            >
                                {t('notifications.markAllRead')}
                            </button>
                        )}
                    </div>

                    <div className="max-h-96 overflow-y-auto">
                        {loading && (
                            <p className="text-muted-foreground p-4 text-center text-sm">
                                {t('notifications.loading')}
                            </p>
                        )}

                        {!loading && notifications.length === 0 && (
                            <p className="text-muted-foreground p-4 text-center text-sm">
                                {t('notifications.empty')}
                            </p>
                        )}

                        {!loading &&
                            notifications.map((n) => (
                                <Link
                                    key={n.id}
                                    href={n.link}
                                    onClick={() => openNotification(n)}
                                    className={`flex items-start gap-2.5 border-b px-4 py-3 text-sm transition-colors last:border-b-0 hover:bg-neutral-50 dark:hover:bg-neutral-800 ${
                                        !n.readAt
                                            ? 'bg-blue-50/60 dark:bg-blue-950/20'
                                            : ''
                                    }`}
                                >
                                    {n.avatarUrl ? (
                                        <img
                                            src={n.avatarUrl}
                                            alt={n.title}
                                            className="h-8 w-8 shrink-0 rounded-full object-cover"
                                        />
                                    ) : (
                                        <div className="bg-muted h-8 w-8 shrink-0 rounded-full" />
                                    )}
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate">
                                            <span className="font-medium">
                                                {n.title}
                                            </span>{' '}
                                            <span className="text-muted-foreground">
                                                {n.type === 'message' &&
                                                    t(
                                                        'notifications.types.message',
                                                    )}
                                                {n.type === 'comment' &&
                                                    t(
                                                        'notifications.types.comment',
                                                    )}
                                                {n.type === 'reply' &&
                                                    t(
                                                        'notifications.types.reply',
                                                    )}
                                                {n.type === 'group_comment' &&
                                                    t(
                                                        'notifications.types.groupComment',
                                                    )}
                                                {n.type === 'group_reply' &&
                                                    t(
                                                        'notifications.types.groupReply',
                                                    )}
                                            </span>
                                        </p>
                                        <p className="text-muted-foreground truncate text-xs">
                                            {n.body}
                                        </p>
                                        <p className="text-muted-foreground mt-0.5 text-xs">
                                            {n.createdAt}
                                        </p>
                                    </div>
                                    {!n.readAt && (
                                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-500" />
                                    )}
                                </Link>
                            ))}
                    </div>

                    <Link
                        href="/mes-notifications"
                        onClick={() => setOpen(false)}
                        className="text-primary block border-t px-4 py-2.5 text-center text-sm font-medium hover:underline"
                    >
                        {t('notifications.viewAll')}
                    </Link>
                </div>
            )}

            <button
                type="button"
                onClick={toggleOpen}
                title={t('notifications.title')}
                className="relative flex shrink-0 items-center gap-1.5 font-medium whitespace-nowrap text-red-600 transition hover:text-red-700 dark:text-red-500 dark:hover:text-red-400"
            >
                <Bell className="h-4 w-4 shrink-0" />
                <span className="text-red-600 tabular-nums dark:text-red-500">
                    {unreadCount > 99 ? '99+' : unreadCount}
                </span>
            </button>
        </div>
    );
}
