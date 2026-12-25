import { Link, router, usePage } from '@inertiajs/react';
import {
    Bell,
    Building2,
    CalendarDays,
    Compass,
    FlaskConical,
    Heart,
    Home,
    LayoutGrid,
    MessageCircle,
    Newspaper,
    Pin,
    Rss,
    ShoppingCart,
    Sparkles,
    Tag,
    Thermometer,
    UserPlus,
    UserRound,
    Users,
    Video,
    Wifi,
    Radio,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import AppLogo from '@/components/app-logo';
import LanguageSwitcher from '@/components/language-switcher';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { getUserLevelKey } from '@/lib/member-level';
import type { NavItem } from '@/types';

type RecentBioView = {
    id: number;
    name: string;
    username: string;
    avatarUrl: string | null;
    pinned: boolean;
};

export function AppSidebar() {
    const { t } = useTranslation('nav');
    const { t: tCommon } = useTranslation('common');
    const {
        auth,
        recentBioViews,
        relationsCount,
        postsCount,
        discoveriesCount,
        classifiedAdsCount,
        healthPoints,
        manaPoints,
    } = usePage().props as {
        auth: { user: { username: string } | null };
        recentBioViews?: RecentBioView[];
        relationsCount?: number;
        postsCount?: number;
        discoveriesCount?: number;
        classifiedAdsCount?: number;
        healthPoints?: number | null;
        manaPoints?: number | null;
    };

    const pinnedCount = recentBioViews?.filter((p) => p.pinned).length ?? 0;
    const dialogues = relationsCount ?? 0;
    const posts = postsCount ?? 0;
    const discoveries = discoveriesCount ?? 0;
    const classifiedAds = classifiedAdsCount ?? 0;

    const togglePin = (userId: number) => {
        router.post(`/bio-views/${userId}/pin`, {}, { preserveScroll: true });
    };

    const socialItems: NavItem[] = [
        {
            title: t('items.feed'),
            href: '/dashboard',
            icon: Rss,
        },
        {
            title: t('items.findRelations'),
            href: '/relations',
            icon: Users,
        },
        {
            title: t('items.onlineUsers'),
            href: '/personnes-en-ligne',
            icon: Wifi,
        },
        {
            title: t('items.conversations'),
            href: '/conversations',
            icon: MessageCircle,
        },
        {
            title: t('items.nearbyPeople'),
            href: '/voisins',
            icon: LayoutGrid,
        },
        {
            title: t('items.discoveries'),
            href: '/discoveries',
            icon: Compass,
        },
        {
            title: t('items.newMembers'),
            href: '/new-members',
            icon: UserPlus,
        },
        {
            title: t('items.singles'),
            href: '/singles',
            icon: Heart,
        },
    ];

    const communityItems: NavItem[] = [
        {
            title: t('items.groupFeed'),
            href: '/feed-groupe',
            icon: Newspaper,
        },
        {
            title: t('items.createGroup'),
            href: '/groupes/creer',
            icon: Building2,
        },
        {
            title: t('items.villageNews'),
            href: '/village-news',
            icon: Home,
        },
        {
            title: t('items.events'),
            href: '/evenements',
            icon: CalendarDays,
        },
    ];

    const contentItems: NavItem[] = [
        {
            title: t('items.videos'),
            href: '/videos',
            icon: Video,
        },
        {
            title: t('items.live'),
            href: '/live',
            icon: Radio,
        },
        {
            title: t('items.climat'),
            href: '/climat',
            icon: Thermometer,
        },
    ];

    const serviceItems: NavItem[] = [
        {
            title: t('items.classifiedAds'),
            href: '/classified-ads',
            icon: ShoppingCart,
        },
    ];

    const mySpaceItems: NavItem[] = [
        {
            title: t('items.bio'),
            href: auth.user?.username
                ? `/bio/${auth.user.username}`
                : '/complete-profile',
            icon: UserRound,
        },
        {
            title: t('items.notifications'),
            href: '/mes-notifications',
            icon: Bell,
        },
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            {(typeof healthPoints === 'number' ||
                typeof manaPoints === 'number') && (
                <div className="bg-sidebar sticky top-0 z-10 flex flex-col gap-1.5 border-b px-4 py-2 group-data-[collapsible=icon]:hidden">
                    {typeof healthPoints === 'number' && (
                        <Link
                            href="/points-de-vie-et-mana"
                            className="flex items-center gap-1.5 rounded text-xs transition-opacity hover:opacity-75"
                            title={t('header.healthPoints')}
                        >
                            <FlaskConical className="h-3.5 w-3.5 shrink-0 text-red-600 dark:text-red-500" />
                            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-red-100 dark:bg-red-950">
                                <span
                                    className="block h-full rounded-full bg-red-600 transition-all dark:bg-red-500"
                                    style={{ width: `${healthPoints}%` }}
                                />
                            </span>
                            <span className="font-medium whitespace-nowrap text-red-700 dark:text-red-400">
                                {healthPoints}%
                            </span>
                        </Link>
                    )}
                    {typeof manaPoints === 'number' && (
                        <Link
                            href="/points-de-vie-et-mana"
                            className="flex items-center gap-1.5 rounded text-xs transition-opacity hover:opacity-75"
                            title={t('header.manaPoints')}
                        >
                            <FlaskConical className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-blue-100 dark:bg-blue-950">
                                <span
                                    className="block h-full rounded-full bg-blue-600 transition-all dark:bg-blue-400"
                                    style={{ width: `${manaPoints}%` }}
                                />
                            </span>
                            <span className="font-medium whitespace-nowrap text-blue-700 dark:text-blue-400">
                                {manaPoints}%
                            </span>
                        </Link>
                    )}
                </div>
            )}

            <SidebarContent>
                <NavMain label={t('groups.social')} items={socialItems} />
                <NavMain label={t('groups.community')} items={communityItems} />
                <NavMain label={t('groups.content')} items={contentItems} />
                <NavMain label={t('groups.services')} items={serviceItems} />
                <NavMain label={t('groups.mySpace')} items={mySpaceItems} />

                {/* Stats affichées uniquement sur mobile — visibles dans le header à partir de lg */}
                <SidebarGroup className="lg:hidden">
                    <SidebarGroupLabel>{t('stats.title')}</SidebarGroupLabel>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild>
                                <Link
                                    href="/niveaux"
                                    className="flex items-center gap-2 px-2 py-1.5 text-sm font-medium text-fuchsia-700 dark:text-fuchsia-400"
                                >
                                    <Sparkles className="h-4 w-4 shrink-0" />
                                    <span className="truncate">
                                        {t('stats.level', {
                                            level: t(
                                                `stats.levels.${getUserLevelKey(posts)}`,
                                            ),
                                        })}
                                    </span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <div className="flex items-center gap-2 px-2 py-1.5 text-sm font-medium text-neutral-900 dark:text-neutral-100">
                                <Users className="h-4 w-4 shrink-0" />
                                <span className="truncate">
                                    {t('stats.conversations', {
                                        count: dialogues,
                                    })}
                                </span>
                            </div>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <div className="flex items-center gap-2 px-2 py-1.5 text-sm font-medium text-amber-700 dark:text-amber-500">
                                <Tag className="h-4 w-4 shrink-0" />
                                <span className="truncate">
                                    {t('stats.classifiedAds', {
                                        count: classifiedAds,
                                    })}
                                </span>
                            </div>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <div className="flex items-center gap-2 px-2 py-1.5 text-sm font-medium text-blue-900 dark:text-blue-400">
                                <Rss className="h-4 w-4 shrink-0" />
                                <span className="truncate">
                                    {t('stats.posts', { count: posts })}
                                </span>
                            </div>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <div className="flex items-center gap-2 px-2 py-1.5 text-sm font-medium text-purple-700 dark:text-purple-400">
                                <Compass className="h-4 w-4 shrink-0" />
                                <span className="truncate">
                                    {t('stats.discoveries', {
                                        count: discoveries,
                                    })}
                                </span>
                            </div>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroup>

                {recentBioViews && recentBioViews.length > 0 && (
                    <SidebarGroup>
                        <SidebarGroupLabel>
                            {t('recentBioViews.title', {
                                pinned: pinnedCount,
                            })}
                        </SidebarGroupLabel>
                        <SidebarMenu>
                            {recentBioViews.map((profile) => (
                                <SidebarMenuItem key={profile.id}>
                                    <div className="flex items-center gap-1">
                                        <SidebarMenuButton asChild>
                                            <Link
                                                href={`/bio/${profile.username}`}
                                                className="flex items-center gap-2"
                                            >
                                                {profile.avatarUrl ? (
                                                    <img
                                                        src={profile.avatarUrl}
                                                        alt={profile.name}
                                                        className="h-5 w-5 shrink-0 rounded-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="bg-muted h-5 w-5 shrink-0 rounded-full" />
                                                )}
                                                <span className="truncate">
                                                    {profile.name}
                                                </span>
                                            </Link>
                                        </SidebarMenuButton>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                togglePin(profile.id)
                                            }
                                            disabled={
                                                !profile.pinned &&
                                                pinnedCount >= 5
                                            }
                                            title={
                                                profile.pinned
                                                    ? t('recentBioViews.unpin')
                                                    : pinnedCount >= 5
                                                      ? t(
                                                            'recentBioViews.pinMax',
                                                        )
                                                      : t('recentBioViews.pin')
                                            }
                                            className={`shrink-0 rounded p-1 transition-colors disabled:opacity-30 ${
                                                profile.pinned
                                                    ? 'text-amber-600 dark:text-amber-500'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            <Pin
                                                className="h-3.5 w-3.5"
                                                fill={
                                                    profile.pinned
                                                        ? 'currentColor'
                                                        : 'none'
                                                }
                                            />
                                        </button>
                                    </div>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                )}
            </SidebarContent>

            <SidebarFooter>
                <LanguageSwitcher className="mx-auto mb-1" />
                <div className="text-muted-foreground flex flex-wrap justify-center gap-x-2 gap-y-1 px-2 pb-1 text-[11px]">
                    <Link
                        href="/politique-de-confidentialite"
                        className="hover:underline"
                    >
                        {tCommon('footer.privacy')}
                    </Link>
                    <span aria-hidden>·</span>
                    <Link
                        href="/conditions-generales"
                        className="hover:underline"
                    >
                        {tCommon('footer.terms')}
                    </Link>
                    <span aria-hidden>·</span>
                    <Link href="/cookies" className="hover:underline">
                        {tCommon('footer.cookies')}
                    </Link>
                    <span aria-hidden>·</span>
                    <Link href="/licences-donnees" className="hover:underline">
                        {tCommon('footer.dataLicenses')}
                    </Link>
                    <span aria-hidden>·</span>
                    <Link
                        href="/regles-utilisation"
                        className="hover:underline"
                    >
                        {tCommon('footer.usageRules')}
                    </Link>
                </div>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
