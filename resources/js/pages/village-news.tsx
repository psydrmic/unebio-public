import { Link } from '@inertiajs/react';
import { Newspaper, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import i18n from '@/lib/i18n';
import { CANADA_CITIES } from '@/lib/canada-cities';
import SeoHead from '@/components/seo-head';

type City = {
    name: string;
    count: number;
};

type VillageNewsProps = {
    cities: City[];
    myCity: string | null;
};

function cityAvatarUrl(city: string): string {
    return `https://api.dicebear.com/7.x/shapes/svg?seed=${encodeURIComponent(city)}`;
}

export default function VillageNews({ cities, myCity }: VillageNewsProps) {
    const { t } = useTranslation('villageNews');
    const [search, setSearch] = useState('');

    const searchResults = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return [];

        return CANADA_CITIES.filter((city) =>
            city.toLowerCase().includes(term),
        ).slice(0, 8);
    }, [search]);

    return (
        <>
            <SeoHead title={t('title')} description={t('description')} />
            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold">{t('title')}</h1>
                        <p className="text-muted-foreground text-sm">
                            {t('description')}
                        </p>
                    </div>

                    {myCity && (
                        <Link
                            href={`/village-news/${encodeURIComponent(myCity)}`}
                            className="bg-primary text-primary-foreground flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-opacity hover:opacity-90"
                        >
                            <Newspaper className="h-4 w-4" />
                            {t('publishFor', { city: myCity })}
                        </Link>
                    )}
                </div>

                <div className="relative max-w-sm">
                    <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder={t('searchPlaceholder')}
                        className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent py-2 pr-3 pl-9 text-sm outline-none"
                    />

                    {searchResults.length > 0 && (
                        <div className="border-sidebar-border/70 dark:border-sidebar-border bg-background absolute z-10 mt-1 w-full rounded-lg border shadow-sm">
                            {searchResults.map((city) => (
                                <Link
                                    key={city}
                                    href={`/village-news/${encodeURIComponent(city)}`}
                                    className="block px-3 py-2 text-sm transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900"
                                >
                                    {city}
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {!myCity && (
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

                {cities.length === 0 ? (
                    <p className="text-muted-foreground text-sm">
                        {t('empty')}
                    </p>
                ) : (
                    <div className="flex flex-wrap gap-6">
                        {cities.map((city) => (
                            <Link
                                key={city.name}
                                href={`/village-news/${encodeURIComponent(city.name)}`}
                                className="flex w-[110px] flex-col items-center gap-2 text-center"
                            >
                                <img
                                    src={cityAvatarUrl(city.name)}
                                    alt={city.name}
                                    className="border-sidebar-border/70 dark:border-sidebar-border h-[100px] w-[100px] rounded-full border object-cover transition-transform hover:scale-105"
                                />
                                <div>
                                    <p className="text-xs leading-tight font-medium">
                                        {city.name}
                                    </p>
                                    <p className="text-muted-foreground text-[11px]">
                                        {t('newsCount', {
                                            count: city.count,
                                        })}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}

VillageNews.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('villageNews:title'),
            href: '/village-news',
        },
    ],
});
