import { Link, router } from '@inertiajs/react';
import {
    Compass,
    MapPin,
    Newspaper,
    Search as SearchIcon,
    Tag,
    Users,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import i18n from '@/lib/i18n';
import { CANADA_CITIES } from '@/lib/canada-cities';
import SeoHead from '@/components/seo-head';
import { MemberBadge } from '@/components/member-badge';

type MemberResult = {
    id: number;
    name: string;
    username: string;
    city: string | null;
    avatarUrl: string | null;
    badge: { key: string; score: number };
};

type ClassifiedAdResult = {
    id: number;
    title: string;
    city: string | null;
    priceLabel: string | null;
    photoUrl: string | null;
};

type DiscoveryResult = {
    id: number;
    title: string;
    category: string;
    imageUrl: string | null;
};

type VillageNewsResult = {
    id: number;
    content: string | null;
    city: string | null;
    author: { name: string; username: string };
};

type SearchProps = {
    query: string;
    city: string | null;
    results: {
        members: MemberResult[];
        classifiedAds: ClassifiedAdResult[];
        discoveries: DiscoveryResult[];
        villageNews: VillageNewsResult[];
    } | null;
};

export default function Search({ query, city, results }: SearchProps) {
    const { t } = useTranslation('search');
    const [term, setTerm] = useState(query);
    const [cityInput, setCityInput] = useState(city ?? '');
    const [showCitySuggestions, setShowCitySuggestions] = useState(false);

    const citySuggestions = useMemo(() => {
        const value = cityInput.trim().toLowerCase();
        if (!value) return [];
        return CANADA_CITIES.filter((c) =>
            c.toLowerCase().includes(value),
        ).slice(0, 8);
    }, [cityInput]);

    const runSearch = (nextCity: string) => {
        router.get(
            '/recherche',
            { q: term, city: nextCity || undefined },
            { preserveState: true, replace: true },
        );
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        runSearch(cityInput);
    };

    const clearCity = () => {
        setCityInput('');
        runSearch('');
    };

    return (
        <>
            <SeoHead title={t('title')} description={t('description')} />
            <div className="mx-auto flex h-full w-full max-w-3xl flex-1 flex-col gap-6 p-4">
                <div>
                    <h1 className="text-2xl font-semibold">{t('title')}</h1>
                    <p className="text-muted-foreground text-sm">
                        {t('description')}
                    </p>
                </div>

                <form onSubmit={submit} className="flex flex-wrap gap-3">
                    <div className="relative min-w-[200px] flex-1">
                        <SearchIcon className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                        <input
                            type="text"
                            value={term}
                            onChange={(e) => setTerm(e.target.value)}
                            placeholder={t('queryPlaceholder')}
                            className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent py-2 pr-3 pl-9 text-sm outline-none"
                        />
                    </div>

                    <div className="relative min-w-[200px] flex-1">
                        <MapPin className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                        <input
                            type="text"
                            value={cityInput}
                            onChange={(e) => {
                                setCityInput(e.target.value);
                                setShowCitySuggestions(true);
                            }}
                            onFocus={() => setShowCitySuggestions(true)}
                            onBlur={() =>
                                setTimeout(
                                    () => setShowCitySuggestions(false),
                                    150,
                                )
                            }
                            placeholder={t('cityPlaceholder')}
                            className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent py-2 pr-8 pl-9 text-sm outline-none"
                        />
                        {cityInput && (
                            <button
                                type="button"
                                onClick={clearCity}
                                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                        {showCitySuggestions && citySuggestions.length > 0 && (
                            <div className="border-sidebar-border/70 dark:border-sidebar-border bg-background absolute z-10 mt-1 w-full rounded-lg border shadow-sm">
                                {citySuggestions.map((c) => (
                                    <button
                                        key={c}
                                        type="button"
                                        onMouseDown={() => {
                                            setCityInput(c);
                                            setShowCitySuggestions(false);
                                            runSearch(c);
                                        }}
                                        className="block w-full px-3 py-2 text-left text-sm transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900"
                                    >
                                        {c}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium"
                    >
                        {t('submit')}
                    </button>
                </form>

                {!results && (
                    <p className="text-muted-foreground text-sm">
                        {t('prompt')}
                    </p>
                )}

                {results && (
                    <div className="flex flex-col gap-8">
                        <section className="space-y-3">
                            <h2 className="flex items-center gap-2 text-sm font-semibold">
                                <Users className="h-4 w-4" />
                                {t('sections.members', {
                                    count: results.members.length,
                                })}
                            </h2>
                            {results.members.length === 0 ? (
                                <p className="text-muted-foreground text-sm">
                                    {t('empty')}
                                </p>
                            ) : (
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {results.members.map((member) => (
                                        <Link
                                            key={member.id}
                                            href={`/bio/${member.username}`}
                                            className="border-sidebar-border/70 dark:border-sidebar-border flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900"
                                        >
                                            {member.avatarUrl ? (
                                                <img
                                                    src={member.avatarUrl}
                                                    alt={member.name}
                                                    className="h-10 w-10 shrink-0 rounded-full object-cover"
                                                />
                                            ) : (
                                                <div className="bg-muted h-10 w-10 shrink-0 rounded-full" />
                                            )}
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium">
                                                    {member.name}
                                                </p>
                                                {member.city && (
                                                    <p className="text-muted-foreground truncate text-xs">
                                                        {member.city}
                                                    </p>
                                                )}
                                                <MemberBadge
                                                    badgeKey={member.badge.key}
                                                    className="mt-0.5"
                                                />
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="space-y-3">
                            <h2 className="flex items-center gap-2 text-sm font-semibold">
                                <Tag className="h-4 w-4" />
                                {t('sections.classifiedAds', {
                                    count: results.classifiedAds.length,
                                })}
                            </h2>
                            {results.classifiedAds.length === 0 ? (
                                <p className="text-muted-foreground text-sm">
                                    {t('empty')}
                                </p>
                            ) : (
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {results.classifiedAds.map((ad) => (
                                        <Link
                                            key={ad.id}
                                            href="/classified-ads"
                                            className="border-sidebar-border/70 dark:border-sidebar-border flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900"
                                        >
                                            {ad.photoUrl ? (
                                                <img
                                                    src={ad.photoUrl}
                                                    alt={ad.title}
                                                    className="h-10 w-10 shrink-0 rounded-lg object-cover"
                                                />
                                            ) : (
                                                <div className="bg-muted h-10 w-10 shrink-0 rounded-lg" />
                                            )}
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium">
                                                    {ad.title}
                                                </p>
                                                <p className="text-muted-foreground truncate text-xs">
                                                    {[ad.city, ad.priceLabel]
                                                        .filter(Boolean)
                                                        .join(' · ')}
                                                </p>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="space-y-3">
                            <h2 className="flex items-center gap-2 text-sm font-semibold">
                                <Compass className="h-4 w-4" />
                                {t('sections.discoveries', {
                                    count: results.discoveries.length,
                                })}
                            </h2>
                            {results.discoveries.length === 0 ? (
                                <p className="text-muted-foreground text-sm">
                                    {t('empty')}
                                </p>
                            ) : (
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {results.discoveries.map((discovery) => (
                                        <Link
                                            key={discovery.id}
                                            href="/discoveries"
                                            className="border-sidebar-border/70 dark:border-sidebar-border flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900"
                                        >
                                            {discovery.imageUrl ? (
                                                <img
                                                    src={discovery.imageUrl}
                                                    alt={discovery.title}
                                                    className="h-10 w-10 shrink-0 rounded-lg object-cover"
                                                />
                                            ) : (
                                                <div className="bg-muted h-10 w-10 shrink-0 rounded-lg" />
                                            )}
                                            <p className="truncate text-sm font-medium">
                                                {discovery.title}
                                            </p>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="space-y-3">
                            <h2 className="flex items-center gap-2 text-sm font-semibold">
                                <Newspaper className="h-4 w-4" />
                                {t('sections.villageNews', {
                                    count: results.villageNews.length,
                                })}
                            </h2>
                            {results.villageNews.length === 0 ? (
                                <p className="text-muted-foreground text-sm">
                                    {t('empty')}
                                </p>
                            ) : (
                                <div className="flex flex-col gap-3">
                                    {results.villageNews.map((post) => (
                                        <Link
                                            key={post.id}
                                            href={
                                                post.city
                                                    ? `/village-news/${encodeURIComponent(post.city)}`
                                                    : '/village-news'
                                            }
                                            className="border-sidebar-border/70 dark:border-sidebar-border rounded-lg border p-3 transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900"
                                        >
                                            <p className="line-clamp-2 text-sm">
                                                {post.content}
                                            </p>
                                            <p className="text-muted-foreground mt-1 text-xs">
                                                {post.author.name}
                                                {post.city
                                                    ? ` · ${post.city}`
                                                    : ''}
                                            </p>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                )}
            </div>
        </>
    );
}

Search.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('search:title'),
            href: '/recherche',
        },
    ],
});
