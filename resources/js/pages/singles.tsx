import { useEffect, useMemo, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Loader2, MessageCircle, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '@/lib/i18n';

type Member = {
    id: number;
    name: string;
    username: string;
    avatarUrl: string | null;
};

type MembersPage = {
    data: Member[];
    current_page: number;
    last_page: number;
};

type City = {
    name: string;
    count: number;
};

type SinglesProps = {
    cities: City[];
    mainCity: string | null;
};

const MAX_EXTRA_CITIES = 2;

export default function Singles({ cities, mainCity }: SinglesProps) {
    const { t } = useTranslation('singles');
    const { t: tCommon } = useTranslation('common');
    const { auth } = usePage().props as { auth: { user: { id: number } } };

    const [extraCities, setExtraCities] = useState<string[]>([]);
    const [search, setSearch] = useState('');
    const [membersByCity, setMembersByCity] = useState<
        Record<string, MembersPage>
    >({});
    const [loadingCity, setLoadingCity] = useState<string | null>(null);

    const citiesByName = useMemo(
        () => new Map(cities.map((c) => [c.name, c])),
        [cities],
    );

    const sectionsToShow = useMemo(
        () => [...(mainCity ? [mainCity] : []), ...extraCities],
        [mainCity, extraCities],
    );

    const loadMembers = async (cityName: string, page: number) => {
        setLoadingCity(cityName);
        try {
            const res = await fetch(
                `/singles/${encodeURIComponent(cityName)}/members?page=${page}`,
                { headers: { Accept: 'application/json' } },
            );
            const json: MembersPage = await res.json();

            setMembersByCity((prev) => {
                const existing = prev[cityName];
                return {
                    ...prev,
                    [cityName]: {
                        ...json,
                        data:
                            page === 1
                                ? json.data
                                : [...(existing?.data ?? []), ...json.data],
                    },
                };
            });
        } finally {
            setLoadingCity(null);
        }
    };

    // Charge la première page de chaque ville affichée (ville principale + ajoutées).
    useEffect(() => {
        sectionsToShow.forEach((cityName) => {
            if (
                (citiesByName.get(cityName)?.count ?? 0) > 0 &&
                !membersByCity[cityName]
            ) {
                void loadMembers(cityName, 1);
            }
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sectionsToShow]);

    const searchResults = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return [];

        return cities
            .filter((c) => c.name.toLowerCase().includes(term))
            .filter((c) => c.name !== mainCity && !extraCities.includes(c.name))
            .slice(0, 8);
    }, [search, cities, mainCity, extraCities]);

    const addCity = (name: string) => {
        if (extraCities.length >= MAX_EXTRA_CITIES) return;
        setExtraCities([...extraCities, name]);
        setSearch('');
    };

    const removeCity = (name: string) => {
        setExtraCities(extraCities.filter((c) => c !== name));
        setMembersByCity((prev) => {
            const next = { ...prev };
            delete next[name];
            return next;
        });
    };

    const startConversation = (userId: number) => {
        router.post('/conversations', { user_id: userId });
    };

    return (
        <>
            <Head title={t('title')} />
            <div className="flex h-full flex-1 flex-col gap-8 p-4">
                <div>
                    <h1 className="text-2xl font-semibold">{t('title')}</h1>
                    <p className="text-muted-foreground text-sm">
                        {t('subtitle', { count: MAX_EXTRA_CITIES })}
                    </p>
                </div>

                <div>
                    <div className="relative max-w-sm">
                        <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            disabled={extraCities.length >= MAX_EXTRA_CITIES}
                            placeholder={
                                extraCities.length >= MAX_EXTRA_CITIES
                                    ? t('maxCitiesReached')
                                    : t('addCityPlaceholder')
                            }
                            className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent py-2 pr-3 pl-9 text-sm outline-none disabled:opacity-50"
                        />

                        {searchResults.length > 0 && (
                            <div className="border-sidebar-border/70 dark:border-sidebar-border bg-background absolute z-10 mt-1 w-full rounded-lg border shadow-sm">
                                {searchResults.map((city) => (
                                    <button
                                        key={city.name}
                                        type="button"
                                        onClick={() => addCity(city.name)}
                                        className="flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900"
                                    >
                                        <span>{city.name}</span>
                                        <span className="text-muted-foreground text-xs">
                                            {t('memberCount', {
                                                count: city.count,
                                            })}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {extraCities.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                            {extraCities.map((city) => (
                                <span
                                    key={city}
                                    className="border-sidebar-border/70 dark:border-sidebar-border flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium"
                                >
                                    {city}
                                    <button
                                        type="button"
                                        onClick={() => removeCity(city)}
                                        aria-label={t('removeCity', { city })}
                                        className="text-muted-foreground hover:text-foreground"
                                    >
                                        <X className="h-3 w-3" />
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {!mainCity && (
                    <div className="border-sidebar-border/70 dark:border-sidebar-border rounded-xl border p-6 text-center">
                        <p className="text-muted-foreground text-sm">
                            {t('noCity.text')}
                        </p>
                        <Link
                            href="/bio/edit"
                            className="mt-3 inline-block text-sm font-medium underline"
                        >
                            {t('noCity.editProfile')}
                        </Link>
                    </div>
                )}

                {sectionsToShow.map((cityName) => {
                    const cityMeta = citiesByName.get(cityName);
                    const page = membersByCity[cityName];
                    const isLoading = loadingCity === cityName;
                    const isMain = cityName === mainCity;
                    const totalCount = cityMeta?.count ?? 0;

                    return (
                        <div key={cityName}>
                            <div className="mb-3 flex items-center justify-between">
                                <h2 className="flex items-center gap-2 text-lg font-semibold">
                                    {cityName}
                                    {isMain && (
                                        <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                                            {t('yourCity')}
                                        </span>
                                    )}
                                </h2>
                                <span className="text-muted-foreground text-xs">
                                    {t('memberCount', { count: totalCount })}
                                </span>
                            </div>

                            {totalCount === 0 ? (
                                <p className="text-muted-foreground text-sm">
                                    {t('emptyCity', { city: cityName })}
                                </p>
                            ) : (
                                <>
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                                        {(page?.data ?? []).map((member) => (
                                            <div
                                                key={member.id}
                                                className="border-sidebar-border/70 dark:border-sidebar-border flex flex-col items-center gap-2 rounded-xl border p-3 text-center transition-colors hover:border-neutral-400"
                                            >
                                                <Link
                                                    href={`/bio/${member.username}`}
                                                    className="flex flex-col items-center gap-2"
                                                >
                                                    {member.avatarUrl ? (
                                                        <img
                                                            src={
                                                                member.avatarUrl
                                                            }
                                                            alt={member.name}
                                                            className="h-[120px] w-[120px] rounded-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="bg-muted h-[120px] w-[120px] rounded-full" />
                                                    )}
                                                    <div>
                                                        <p className="text-xs leading-tight font-medium">
                                                            {member.name}
                                                        </p>
                                                        <p className="text-muted-foreground text-xs">
                                                            @{member.username}
                                                        </p>
                                                    </div>
                                                </Link>

                                                {member.id !== auth.user.id && (
                                                    <button
                                                        onClick={() =>
                                                            startConversation(
                                                                member.id,
                                                            )
                                                        }
                                                        className="mt-1 inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900"
                                                    >
                                                        <MessageCircle className="h-3 w-3" />
                                                        {t('write')}
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>

                                    {isLoading && !page && (
                                        <div className="flex justify-center py-4">
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        </div>
                                    )}

                                    {page &&
                                        page.current_page < page.last_page && (
                                            <div className="flex justify-center pt-3">
                                                <button
                                                    onClick={() =>
                                                        loadMembers(
                                                            cityName,
                                                            page.current_page +
                                                                1,
                                                        )
                                                    }
                                                    disabled={isLoading}
                                                    className="rounded-lg border px-3 py-1.5 text-xs font-medium disabled:opacity-50"
                                                >
                                                    {isLoading
                                                        ? tCommon(
                                                              'actions.loading',
                                                          )
                                                        : t('loadMore')}
                                                </button>
                                            </div>
                                        )}
                                </>
                            )}
                        </div>
                    );
                })}
            </div>
        </>
    );
}

Singles.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('singles:title'),
            href: '/singles',
        },
    ],
});
