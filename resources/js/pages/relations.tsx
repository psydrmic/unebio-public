import { useMemo, useRef, useState } from 'react';
import { Search, Loader2, MessageCircle } from 'lucide-react';
import { Link, router, usePage, Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import i18n from '@/lib/i18n';
import { CANADA_CITIES } from '@/lib/canada-cities';

type Member = {
    id: number;
    name: string;
    username: string;
    avatarUrl: string | null;
    isSingle: boolean | null;
};

type MembersPage = {
    data: Member[];
    current_page: number;
    last_page: number;
    total: number;
};

export default function Relations() {
    const { t } = useTranslation('relations');
    const { t: tCommon } = useTranslation('common');
    const { auth } = usePage().props as { auth: { user: { id: number } } };

    const [citySearch, setCitySearch] = useState('');
    const [showCitySuggestions, setShowCitySuggestions] = useState(false);
    const cityBlurTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);

    const [selectedCity, setSelectedCity] = useState<string | null>(null);
    const [membersPage, setMembersPage] = useState<MembersPage | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const citySuggestions = useMemo(() => {
        const term = citySearch.trim().toLowerCase();
        if (!term) return [];

        return CANADA_CITIES.filter((city) =>
            city.toLowerCase().includes(term),
        ).slice(0, 8);
    }, [citySearch]);

    const loadMembers = async (city: string, page: number) => {
        setIsLoading(true);
        try {
            const res = await fetch(
                `/relations/${encodeURIComponent(city)}/members?page=${page}`,
                { headers: { Accept: 'application/json' } },
            );
            const json: MembersPage = await res.json();

            setMembersPage((prev) => ({
                ...json,
                data:
                    page === 1
                        ? json.data
                        : [...(prev?.data ?? []), ...json.data],
            }));
        } finally {
            setIsLoading(false);
        }
    };

    const selectCity = (city: string) => {
        setCitySearch(city);
        setShowCitySuggestions(false);
        setSelectedCity(city);
        setMembersPage(null);
        void loadMembers(city, 1);
    };

    const startConversation = (userId: number) => {
        router.post('/conversations', { user_id: userId });
    };

    return (
        <>
            <Head title={t('title')} />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div>
                    <h1 className="text-2xl font-semibold">{t('title')}</h1>
                    <p className="text-muted-foreground text-sm">
                        {t('subtitle')}
                    </p>
                </div>

                <div className="relative max-w-sm">
                    <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                    <input
                        type="text"
                        autoComplete="off"
                        value={citySearch}
                        onChange={(e) => {
                            setCitySearch(e.target.value);
                            setShowCitySuggestions(true);
                        }}
                        onFocus={() => setShowCitySuggestions(true)}
                        onBlur={() => {
                            cityBlurTimeout.current = setTimeout(
                                () => setShowCitySuggestions(false),
                                150,
                            );
                        }}
                        placeholder={t('searchPlaceholder')}
                        className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent py-2 pr-3 pl-9 text-sm outline-none"
                    />

                    {showCitySuggestions && citySuggestions.length > 0 && (
                        <div className="border-sidebar-border/70 dark:border-sidebar-border bg-background absolute z-10 mt-1 w-full rounded-lg border shadow-sm">
                            {citySuggestions.map((city) => (
                                <button
                                    key={city}
                                    type="button"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => {
                                        clearTimeout(cityBlurTimeout.current);
                                        selectCity(city);
                                    }}
                                    className="block w-full px-3 py-2 text-left text-sm transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900"
                                >
                                    {city}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {selectedCity && (
                    <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-medium">
                                {selectedCity}
                            </h2>
                            {membersPage && (
                                <span className="text-muted-foreground text-xs">
                                    {t('memberCount', {
                                        count: membersPage.total,
                                    })}
                                </span>
                            )}
                        </div>

                        {isLoading && !membersPage ? (
                            <div className="flex justify-center py-8">
                                <Loader2 className="h-5 w-5 animate-spin" />
                            </div>
                        ) : membersPage && membersPage.total === 0 ? (
                            <p className="text-muted-foreground text-xs">
                                {t('noOneInCity', { city: selectedCity })}
                            </p>
                        ) : (
                            membersPage && (
                                <>
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                                        {membersPage.data.map((member) => (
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
                                                            className="h-[200px] w-[200px] rounded-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="bg-muted h-[200px] w-[200px] rounded-full" />
                                                    )}
                                                    <div>
                                                        <p className="text-xs leading-tight font-medium">
                                                            {member.name}
                                                        </p>
                                                        <p className="text-muted-foreground text-xs">
                                                            @{member.username}
                                                        </p>
                                                        {member.isSingle && (
                                                            <p className="mt-0.5 text-[11px] font-medium text-rose-500">
                                                                Célibataire
                                                            </p>
                                                        )}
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

                                    {membersPage.current_page <
                                        membersPage.last_page && (
                                        <div className="flex justify-center pt-3">
                                            <button
                                                onClick={() =>
                                                    loadMembers(
                                                        selectedCity,
                                                        membersPage.current_page +
                                                            1,
                                                    )
                                                }
                                                disabled={isLoading}
                                                className="rounded-lg border px-3 py-1.5 text-xs font-medium disabled:opacity-50"
                                            >
                                                {isLoading
                                                    ? tCommon('actions.loading')
                                                    : t('loadMore')}
                                            </button>
                                        </div>
                                    )}
                                </>
                            )
                        )}
                    </div>
                )}
            </div>
        </>
    );
}

Relations.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('relations:title'),
            href: '/relations',
        },
    ],
});
