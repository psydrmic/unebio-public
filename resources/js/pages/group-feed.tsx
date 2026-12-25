import { Head, Link } from '@inertiajs/react';
import { Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '@/lib/i18n';
import GroupPostItem, {
    type GroupPostItemData,
} from '@/components/group-post-item';
import InfiniteScrollSentinel from '@/components/infinite-scroll-sentinel';
import { useInfiniteFeed } from '@/hooks/use-infinite-feed';
import type { FeedPage } from '@/types/post';

type GroupFeedPostItem = GroupPostItemData & {
    group: {
        id: number;
        slug: string;
        name: string;
        avatarUrl: string | null;
    };
};

export default function GroupFeed({
    posts,
    hasFollowedGroups,
}: {
    posts: FeedPage<GroupFeedPostItem>;
    hasFollowedGroups: boolean;
}) {
    const { t } = useTranslation('groups');
    const { t: tCommon } = useTranslation('common');

    const { items, hasMore, isLoading, failed, loadMore } =
        useInfiniteFeed<GroupFeedPostItem>('/feed-groupe', posts, 5);

    return (
        <>
            <Head title={t('feed.title')} />
            <div className="mx-auto flex h-full max-w-2xl flex-1 flex-col gap-6 p-4">
                <div>
                    <h1 className="text-2xl font-semibold">
                        {t('feed.title')}
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        {t('feed.subtitle')}
                    </p>
                </div>

                {!hasFollowedGroups && (
                    <div className="border-sidebar-border/70 dark:border-sidebar-border rounded-xl border p-6 text-center">
                        <Users className="text-muted-foreground mx-auto mb-2 h-8 w-8" />
                        <p className="mb-3 text-sm">
                            {t('feed.emptyFollowText')}
                        </p>
                        <Link
                            href="/groupes/creer"
                            className="bg-primary text-primary-foreground inline-block rounded-lg px-4 py-2 text-sm font-medium hover:opacity-90"
                        >
                            {t('feed.emptyFollowCta')}
                        </Link>
                    </div>
                )}

                <div className="space-y-4">
                    {items.map((p) => (
                        <div key={p.id} className="space-y-2">
                            <Link
                                href={`/groupes/${p.group.slug}`}
                                className="flex w-fit items-center gap-2"
                            >
                                {p.group.avatarUrl ? (
                                    <img
                                        src={p.group.avatarUrl}
                                        alt={p.group.name}
                                        className="h-6 w-6 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="bg-muted h-6 w-6 rounded-full" />
                                )}
                                <span className="text-muted-foreground text-xs font-medium">
                                    {p.group.name}
                                </span>
                            </Link>

                            <GroupPostItem post={p} canDelete={false} />
                        </div>
                    ))}

                    {hasFollowedGroups && items.length === 0 && (
                        <p className="text-muted-foreground text-sm">
                            {t('feed.emptyPosts')}
                        </p>
                    )}
                </div>

                {items.length > 0 && (
                    <InfiniteScrollSentinel
                        hasMore={hasMore}
                        isLoading={isLoading}
                        failed={failed}
                        onLoadMore={loadMore}
                        loadingLabel={tCommon('infiniteScroll.loadingMore')}
                        endLabel={tCommon('infiniteScroll.endOfFeed')}
                        retryLabel={tCommon('infiniteScroll.loadMoreFailed')}
                    />
                )}
            </div>
        </>
    );
}

GroupFeed.layout = () => ({
    breadcrumbs: [{ title: i18n.t('groups:feed.title'), href: '/feed-groupe' }],
});
