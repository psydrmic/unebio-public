import { Breadcrumbs } from '@/components/breadcrumbs';
import NotificationBell from '@/components/notification-bell';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { getUserLevelKey } from '@/lib/member-level';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import {
    Compass,
    MessageCircle,
    Rss,
    Search,
    Sparkles,
    Tag,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const { t } = useTranslation('nav');
    const { t: tSearch } = useTranslation('search');
    const {
        relationsCount,
        unreadMessagesCount,
        postsCount,
        discoveriesCount,
        classifiedAdsCount,
    } = usePage().props as {
        relationsCount?: number;
        unreadMessagesCount?: number;
        postsCount?: number;
        discoveriesCount?: number;
        classifiedAdsCount?: number;
    };

    const dialogues = relationsCount ?? 0;
    const unread = unreadMessagesCount ?? 0;
    const posts = postsCount ?? 0;
    const discoveries = discoveriesCount ?? 0;
    const classifiedAds = classifiedAdsCount ?? 0;

    const [search, setSearch] = useState('');

    const submitSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/recherche', { q: search }, { preserveState: true });
    };

    return (
        <header className="border-sidebar-border/50 flex h-16 shrink-0 items-center justify-between gap-2 border-b px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-4">
            <div className="flex min-w-0 items-center gap-2">
                <SidebarTrigger className="-ml-1 shrink-0" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>

            <form
                onSubmit={submitSearch}
                className="relative hidden w-full max-w-xs shrink sm:block"
            >
                <Search className="text-muted-foreground absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2" />
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={tSearch('queryPlaceholder')}
                    className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent py-1.5 pr-2 pl-8 text-xs outline-none"
                />
            </form>

            <div className="flex min-w-0 [scrollbar-width:none] flex-wrap items-center gap-3 overflow-x-auto text-sm [-ms-overflow-style:none] md:gap-4 [&::-webkit-scrollbar]:hidden">
                <Link
                    href="/recherche"
                    className="text-muted-foreground hover:text-foreground shrink-0 sm:hidden"
                    title={tSearch('title')}
                >
                    <Search className="h-4 w-4" />
                </Link>
                <Link
                    href="/niveaux"
                    className="hidden shrink-0 items-center gap-1.5 font-medium whitespace-nowrap text-fuchsia-700 transition hover:opacity-75 lg:flex dark:text-fuchsia-400"
                    title={t('header.levelsLinkTitle')}
                >
                    <Sparkles className="h-4 w-4 shrink-0" />
                    {t('stats.level', {
                        level: t(`stats.levels.${getUserLevelKey(posts)}`),
                    })}
                </Link>
                <span className="hidden shrink-0 items-center gap-1.5 font-medium whitespace-nowrap text-neutral-900 lg:flex dark:text-neutral-100">
                    <Users className="h-4 w-4 shrink-0" />
                    {t('stats.conversations', { count: dialogues })}
                </span>
                <Link
                    href="/conversations"
                    className="flex shrink-0 items-center gap-1.5 font-medium whitespace-nowrap text-green-600 transition hover:text-green-700 dark:text-green-500 dark:hover:text-green-400"
                    title={t('header.unreadMessages', { count: unread })}
                >
                    <MessageCircle className="h-4 w-4 shrink-0" />
                    {unread}
                </Link>
                <NotificationBell />
                <span className="hidden shrink-0 items-center gap-1.5 font-medium whitespace-nowrap text-amber-700 lg:flex dark:text-amber-500">
                    <Tag className="h-4 w-4 shrink-0" />
                    {t('stats.classifiedAds', { count: classifiedAds })}
                </span>
                <span className="hidden shrink-0 items-center gap-1.5 font-medium whitespace-nowrap text-blue-900 lg:flex dark:text-blue-400">
                    <Rss className="h-4 w-4 shrink-0" />
                    {t('stats.posts', { count: posts })}
                </span>
                <span className="hidden shrink-0 items-center gap-1.5 font-medium whitespace-nowrap text-purple-700 lg:flex dark:text-purple-400">
                    <Compass className="h-4 w-4 shrink-0" />
                    {t('stats.discoveries', { count: discoveries })}
                </span>
            </div>
        </header>
    );
}
