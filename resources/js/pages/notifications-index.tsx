import { Head, Link } from '@inertiajs/react';
import { Bell } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import InfiniteScrollSentinel from '@/components/infinite-scroll-sentinel';
import { useInfiniteFeed } from '@/hooks/use-infinite-feed';
import { jsonFetch } from '@/lib/csrf-fetch';
import i18n from '@/lib/i18n';
import type { FeedPage } from '@/types/post';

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

const TYPE_LABEL_KEYS: Record<string, string> = {
    message: 'notifications.types.message',
    comment: 'notifications.types.comment',
    reply: 'notifications.types.reply',
    group_comment: 'notifications.types.groupComment',
    group_reply: 'notifications.types.groupReply',
};

export default function NotificationsIndex({
    notifications,
    unreadCount,
}: {
    notifications: FeedPage<NotificationItem>;
    unreadCount: number;
}) {
    const { t } = useTranslation('common');

    const { items, hasMore, isLoading, failed, loadMore } =
        useInfiniteFeed<NotificationItem>(
            '/mes-notifications',
            notifications,
            20,
        );

    const [readIds, setReadIds] = useState<Set<string>>(new Set());
    const [unread, setUnread] = useState(unreadCount);

    const isRead = (n: NotificationItem) => !!n.readAt || readIds.has(n.id);

    const markRead = (n: NotificationItem) => {
        if (isRead(n)) return;

        setReadIds((prev) => new Set(prev).add(n.id));
        setUnread((c) => Math.max(0, c - 1));

        jsonFetch(`/notifications/${n.id}/read`, { method: 'POST' }).catch(
            () => {},
        );
    };

    const markAllRead = () => {
        setReadIds(new Set(items.map((n) => n.id)));
        setUnread(0);

        jsonFetch('/notifications/read-all', { method: 'POST' }).catch(
            () => {},
        );
    };

    return (
        <>
            <Head title={t('notifications.title')} />

            <div className="mx-auto w-full max-w-2xl px-4 py-12">
                <div className="flex items-center justify-between gap-3">
                    <h1 className="text-2xl font-semibold">
                        {t('notifications.title')}
                    </h1>

                    {unread > 0 && (
                        <button
                            type="button"
                            onClick={markAllRead}
                            className="text-primary text-sm font-medium hover:underline"
                        >
                            {t('notifications.markAllRead')}
                        </button>
                    )}
                </div>

                <div className="mt-6 space-y-2">
                    {items.length === 0 && !hasMore && (
                        <div className="text-muted-foreground flex flex-col items-center gap-2 py-16 text-center">
                            <Bell className="h-8 w-8" />
                            <p>{t('notifications.empty')}</p>
                        </div>
                    )}

                    {items.map((n) => (
                        <Link
                            key={n.id}
                            href={n.link}
                            onClick={() => markRead(n)}
                            className={`flex items-start gap-3 rounded-xl border p-3 text-sm transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900 ${
                                !isRead(n)
                                    ? 'bg-blue-50/60 dark:bg-blue-950/20'
                                    : ''
                            }`}
                        >
                            {n.avatarUrl ? (
                                <img
                                    src={n.avatarUrl}
                                    alt={n.title}
                                    className="h-10 w-10 shrink-0 rounded-full object-cover"
                                />
                            ) : (
                                <div className="bg-muted h-10 w-10 shrink-0 rounded-full" />
                            )}
                            <div className="min-w-0 flex-1">
                                <p>
                                    <span className="font-medium">
                                        {n.title}
                                    </span>{' '}
                                    <span className="text-muted-foreground">
                                        {TYPE_LABEL_KEYS[n.type]
                                            ? t(TYPE_LABEL_KEYS[n.type])
                                            : null}
                                    </span>
                                </p>
                                <p className="text-muted-foreground mt-0.5 truncate">
                                    {n.body}
                                </p>
                                <p className="text-muted-foreground mt-1 text-xs">
                                    {n.createdAt}
                                </p>
                            </div>
                            {!isRead(n) && (
                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-500" />
                            )}
                        </Link>
                    ))}
                </div>

                {items.length > 0 && (
                    <InfiniteScrollSentinel
                        hasMore={hasMore}
                        isLoading={isLoading}
                        failed={failed}
                        onLoadMore={loadMore}
                        loadingLabel={t('infiniteScroll.loadingMore')}
                        endLabel={t('infiniteScroll.endOfFeed')}
                        retryLabel={t('infiniteScroll.loadMoreFailed')}
                    />
                )}
            </div>
        </>
    );
}

NotificationsIndex.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('common:notifications.title'),
            href: '/mes-notifications',
        },
    ],
});
