import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ForestArea, ForestCountry } from '@/components/climat/types';

const SOURCE_URL = 'https://data.worldbank.org/indicator/AG.LND.FRST.K2';
const DEFAULT_ROWS = 25;

type SortKey =
    | 'name'
    | 'area'
    | 'share'
    | 'yoyPct'
    | 'avg10Pct'
    | 'changeFirst'
    | 'changeFirstPct';

// Formatage manuel (et non toLocaleString) pour que le SSR et
// l'hydratation produisent exactement le même texte.
function int(value: number, signed = false): string {
    const rounded = Math.round(Math.abs(value));
    const text = String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
    const sign = rounded === 0 ? '' : value < 0 ? '−' : signed ? '+' : '';

    return `${sign}${text}`;
}

function pct(value: number | null, decimals = 2, signed = true): string {
    if (value === null) {
        return '—';
    }

    const text = Math.abs(value).toFixed(decimals).replace('.', ',');
    const isZero = Number(text.replace(',', '.')) === 0;
    const sign = isZero ? '' : value < 0 ? '−' : signed ? '+' : '';

    return `${sign}${text} %`;
}

function tone(value: number | null): string {
    if (value === null || value === 0) {
        return '';
    }

    return value < 0 ? 'text-red-600' : 'text-green-700';
}

export default function ForestAreaSection({
    forest,
}: {
    forest: ForestArea | null;
}) {
    const { t } = useTranslation('climat');
    const [query, setQuery] = useState('');
    const [sortKey, setSortKey] = useState<SortKey>('area');
    const [descending, setDescending] = useState(true);
    const [showAll, setShowAll] = useState(false);

    const countries = forest?.countries;

    const rows = useMemo(() => {
        const list = (countries ?? []).filter((c) =>
            c.name.toLowerCase().includes(query.trim().toLowerCase()),
        );
        const direction = descending ? -1 : 1;

        return [...list].sort((a, b) => {
            const va = a[sortKey as keyof ForestCountry];
            const vb = b[sortKey as keyof ForestCountry];

            if (va === null || va === undefined) {
                return 1;
            }
            if (vb === null || vb === undefined) {
                return -1;
            }
            if (typeof va === 'string' && typeof vb === 'string') {
                return va.localeCompare(vb) * direction;
            }

            return ((va as number) - (vb as number)) * direction;
        });
    }, [countries, query, sortKey, descending]);

    const extremes = useMemo(() => {
        const withChange = (countries ?? []).filter(
            (c) => c.changeFirst !== null,
        );
        const sorted = [...withChange].sort(
            (a, b) => (a.changeFirst ?? 0) - (b.changeFirst ?? 0),
        );

        return {
            losses: sorted.slice(0, 5),
            gains: sorted.slice(-5).reverse(),
        };
    }, [countries]);

    if (!forest || forest.countries.length === 0) {
        return null;
    }

    const { world, firstYear, year } = forest;
    const latestWorld = world.series[world.series.length - 1];
    const visible = showAll || query ? rows : rows.slice(0, DEFAULT_ROWS);

    const headers: [SortKey, string][] = [
        ['name', t('forest.colCountry')],
        ['area', t('forest.colArea')],
        ['share', t('forest.colShare')],
        ['yoyPct', t('forest.colYoy')],
        ['avg10Pct', t('forest.colAvg10')],
        ['changeFirst', t('forest.colSince', { year: firstYear })],
        ['changeFirstPct', t('forest.colSincePct', { year: firstYear })],
    ];

    const sortBy = (key: SortKey) => {
        if (key === sortKey) {
            setDescending(!descending);
        } else {
            setSortKey(key);
            setDescending(key !== 'name');
        }
    };

    const cards: [string, string, string | null, string][] = [
        [
            t('forest.worldArea', { year }),
            `${int(latestWorld.area)} km²`,
            null,
            '',
        ],
        [
            t('forest.worldShare'),
            world.share === null ? '—' : pct(world.share, 1, false),
            null,
            '',
        ],
        [
            t('forest.worldSince', { year: firstYear }),
            pct(world.changeFirstPct),
            world.changeFirst === null
                ? null
                : `${int(world.changeFirst, true)} km²`,
            tone(world.changeFirstPct),
        ],
        [
            t('forest.worldAvg10'),
            pct(world.avg10Pct),
            t('forest.perYear'),
            tone(world.avg10Pct),
        ],
    ];

    const highlight = (title: string, list: ForestCountry[]) => (
        <div className="min-w-0 rounded-lg border p-3">
            <h4 className="mb-2 text-sm font-semibold">{title}</h4>
            <ol className="space-y-1 text-sm">
                {list.map((c) => (
                    <li key={c.code} className="flex justify-between gap-2">
                        <span className="truncate">{c.name}</span>
                        <span
                            className={`shrink-0 tabular-nums ${tone(c.changeFirst)}`}
                        >
                            {int(c.changeFirst ?? 0, true)} km²
                        </span>
                    </li>
                ))}
            </ol>
        </div>
    );

    return (
        <section className="space-y-6">
            <div>
                <h2 className="mb-1 text-lg font-semibold sm:text-xl">
                    {t('forest.title')}
                </h2>
                <p className="text-muted-foreground text-sm">
                    {t('forest.subtitle')}
                </p>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {cards.map(([label, value, detail, color]) => (
                    <div key={label} className="rounded-lg border p-3">
                        <p className="text-muted-foreground text-xs">{label}</p>
                        <p
                            className={`text-xl font-bold tabular-nums sm:text-2xl ${color}`}
                        >
                            {value}
                        </p>
                        {detail && (
                            <p className="text-muted-foreground text-xs">
                                {detail}
                            </p>
                        )}
                    </div>
                ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
                {highlight(
                    t('forest.topLoss', { year: firstYear }),
                    extremes.losses,
                )}
                {highlight(
                    t('forest.topGain', { year: firstYear }),
                    extremes.gains,
                )}
            </div>

            <div>
                <h3 className="mb-2 font-semibold">
                    {t('forest.worldTableTitle')}
                </h3>
                <div className="max-h-96 overflow-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted sticky top-0 text-left">
                            <tr>
                                <th className="px-3 py-2 font-medium">
                                    {t('forest.colYear')}
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    {t('forest.colArea')}
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    {t('forest.colChange')}
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    {t('forest.colChangePct')}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {[...world.series].reverse().map((row) => (
                                <tr key={row.year} className="border-t">
                                    <td className="px-3 py-2 tabular-nums">
                                        {row.year}
                                    </td>
                                    <td className="px-3 py-2 text-right tabular-nums">
                                        {int(row.area)}
                                    </td>
                                    <td
                                        className={`px-3 py-2 text-right tabular-nums ${tone(row.change)}`}
                                    >
                                        {row.change === null
                                            ? '—'
                                            : int(row.change, true)}
                                    </td>
                                    <td
                                        className={`px-3 py-2 text-right font-medium tabular-nums ${tone(row.changePct)}`}
                                    >
                                        {pct(row.changePct)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div>
                <h3 className="mb-2 font-semibold">
                    {t('forest.countryTitle')}
                </h3>
                <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t('forest.search')}
                    aria-label={t('forest.search')}
                    className="bg-background mb-3 w-full rounded-md border px-3 py-2 text-sm sm:max-w-xs"
                />
                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                {headers.map(([key, label]) => (
                                    <th
                                        key={key}
                                        className={
                                            'px-3 py-2 font-medium ' +
                                            (key === 'name' ? '' : 'text-right')
                                        }
                                        aria-sort={
                                            sortKey === key
                                                ? descending
                                                    ? 'descending'
                                                    : 'ascending'
                                                : 'none'
                                        }
                                    >
                                        <button
                                            type="button"
                                            onClick={() => sortBy(key)}
                                            className="hover:underline"
                                        >
                                            {label}
                                            {sortKey === key
                                                ? descending
                                                    ? ' ↓'
                                                    : ' ↑'
                                                : ''}
                                        </button>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {visible.map((c) => (
                                <tr key={c.code} className="border-t">
                                    <td className="px-3 py-2">{c.name}</td>
                                    <td className="px-3 py-2 text-right tabular-nums">
                                        {int(c.area)}
                                    </td>
                                    <td className="px-3 py-2 text-right tabular-nums">
                                        {c.share === null
                                            ? '—'
                                            : pct(c.share, 1, false)}
                                    </td>
                                    <td
                                        className={`px-3 py-2 text-right tabular-nums ${tone(c.yoyPct)}`}
                                    >
                                        {pct(c.yoyPct)}
                                    </td>
                                    <td
                                        className={`px-3 py-2 text-right tabular-nums ${tone(c.avg10Pct)}`}
                                    >
                                        {pct(c.avg10Pct)}
                                    </td>
                                    <td
                                        className={`px-3 py-2 text-right tabular-nums ${tone(c.changeFirst)}`}
                                    >
                                        {c.changeFirst === null
                                            ? '—'
                                            : int(c.changeFirst, true)}
                                    </td>
                                    <td
                                        className={`px-3 py-2 text-right font-medium tabular-nums ${tone(c.changeFirstPct)}`}
                                    >
                                        {pct(c.changeFirstPct)}
                                    </td>
                                </tr>
                            ))}
                            {visible.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="text-muted-foreground px-3 py-4 text-center"
                                    >
                                        {t('forest.noResult')}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                {!query && rows.length > DEFAULT_ROWS && (
                    <button
                        type="button"
                        onClick={() => setShowAll(!showAll)}
                        className="hover:bg-muted mt-3 rounded-md border px-3 py-1 text-sm"
                    >
                        {showAll
                            ? t('forest.showLess')
                            : t('forest.showAll', { count: rows.length })}
                    </button>
                )}
            </div>

            <div className="text-muted-foreground space-y-2 text-xs">
                <p>{t('forest.noteDefinition')}</p>
                <p>{t('forest.noteInterpolation')}</p>
                <p>{t('forest.noteScope')}</p>
                <p>
                    {t('forest.source')}{' '}
                    <a
                        href={SOURCE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="break-all underline underline-offset-2"
                    >
                        {SOURCE_URL}
                    </a>
                </p>
            </div>
        </section>
    );
}
