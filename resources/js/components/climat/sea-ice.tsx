import { useTranslation } from 'react-i18next';
import type { SeaIce, SeaIcePole } from '@/components/climat/types';

const SOURCE_URL = 'https://nsidc.org/data/g02135';

const MONTHS_FULL = [
    'janvier',
    'février',
    'mars',
    'avril',
    'mai',
    'juin',
    'juillet',
    'août',
    'septembre',
    'octobre',
    'novembre',
    'décembre',
];
const MONTHS_SHORT = [
    'janv.',
    'févr.',
    'mars',
    'avr.',
    'mai',
    'juin',
    'juil.',
    'août',
    'sept.',
    'oct.',
    'nov.',
    'déc.',
];
// Premier jour de chaque mois dans une année bissextile (1 à 366).
const MONTH_START = [1, 32, 61, 92, 122, 153, 183, 214, 245, 275, 306, 336];

const W = 400;
const H = 260;
const M = { left: 44, right: 10, top: 10, bottom: 24 };

// Formatage manuel (et non toLocaleString) pour que le SSR et
// l'hydratation produisent exactement le même texte.
function int(value: number, signed = false): string {
    const rounded = Math.round(Math.abs(value));
    const text = String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
    const sign = rounded === 0 ? '' : value < 0 ? '−' : signed ? '+' : '';

    return `${sign}${text}`;
}

function pct(value: number): string {
    const text = Math.abs(value).toFixed(1).replace('.', ',');
    const isZero = Number(text.replace(',', '.')) === 0;

    return `${isZero ? '' : value < 0 ? '−' : '+'}${text} %`;
}

function longDate(iso: string): string {
    const [year, month, day] = iso.split('-').map(Number);

    return `${day} ${MONTHS_FULL[month - 1]} ${year}`;
}

function shortDate(iso: string): string {
    const [, month, day] = iso.split('-').map(Number);

    return `${day} ${MONTHS_SHORT[month - 1]}`;
}

function tone(value: number | null): string {
    if (value === null || value === 0) {
        return '';
    }

    return value < 0 ? 'text-red-600' : 'text-green-700';
}

// Découpe une courbe en segments continus (les valeurs absentes sont null).
function segments(values: (number | null)[]): [number, number][][] {
    const result: [number, number][][] = [];
    let current: [number, number][] = [];

    values.forEach((v, i) => {
        if (v === null) {
            if (current.length > 0) {
                result.push(current);
                current = [];
            }
        } else {
            current.push([i + 1, v]);
        }
    });
    if (current.length > 0) {
        result.push(current);
    }

    return result;
}

function PoleChart({ pole, label }: { pole: SeaIcePole; label: string }) {
    const { t } = useTranslation('climat');
    const { current, previous, average, year } = pole.chart;

    const all = [...current, ...previous, ...average].filter(
        (v): v is number => v !== null,
    );
    const yMin = Math.floor(Math.min(...all) / 2e6) * 2e6;
    const yMax = Math.ceil(Math.max(...all) / 2e6) * 2e6;

    const x = (i: number) => M.left + ((i - 1) / 365) * (W - M.left - M.right);
    const y = (v: number) =>
        M.top + (1 - (v - yMin) / (yMax - yMin)) * (H - M.top - M.bottom);

    const yTicks: number[] = [];
    for (let v = yMin; v <= yMax; v += 2e6) {
        yTicks.push(v);
    }

    const lines: [string, (number | null)[], string, string][] = [
        ['average', average, 'stroke-current opacity-60', '4 3'],
        ['previous', previous, 'stroke-blue-500', ''],
        ['current', current, 'stroke-red-600', ''],
    ];

    return (
        <div className="min-w-0 rounded-lg border p-3">
            <h4 className="mb-1 text-sm font-semibold">{label}</h4>
            <svg
                viewBox={`0 0 ${W} ${H}`}
                role="img"
                aria-label={t('seaIce.chartAlt', { pole: label, year })}
                className="h-auto w-full"
            >
                {yTicks.map((v) => (
                    <g key={v}>
                        <line
                            x1={M.left}
                            x2={W - M.right}
                            y1={y(v)}
                            y2={y(v)}
                            className="stroke-current opacity-15"
                        />
                        <text
                            x={M.left - 5}
                            y={y(v) + 4}
                            textAnchor="end"
                            className="fill-current text-[10px] opacity-70"
                        >
                            {v / 1e6} M
                        </text>
                    </g>
                ))}
                {MONTH_START.map((start, i) => (
                    <text
                        key={start}
                        x={x(start)}
                        y={H - 8}
                        className="fill-current text-[10px] opacity-70"
                    >
                        {i % 2 === 0 ? MONTHS_SHORT[i] : ''}
                    </text>
                ))}
                {lines.map(([key, values, cls, dash]) =>
                    segments(values).map((segment, index) => (
                        <polyline
                            key={`${key}-${index}`}
                            fill="none"
                            strokeWidth={key === 'current' ? 2.2 : 1.4}
                            strokeLinejoin="round"
                            strokeDasharray={dash || undefined}
                            className={cls}
                            points={segment
                                .map(
                                    ([i, v]) =>
                                        `${x(i).toFixed(1)},${y(v).toFixed(1)}`,
                                )
                                .join(' ')}
                        />
                    )),
                )}
            </svg>
        </div>
    );
}

export default function SeaIceSection({ seaIce }: { seaIce: SeaIce | null }) {
    const { t } = useTranslation('climat');

    const poles = (
        [
            ['arctic', t('seaIce.arctic')],
            ['antarctic', t('seaIce.antarctic')],
        ] as const
    ).flatMap(([key, label]) => {
        const pole = seaIce?.[key];

        return pole ? [{ key, label, pole }] : [];
    });

    if (poles.length === 0) {
        return null;
    }

    const years = Array.from(
        new Set(poles.flatMap((p) => p.pole.annual.map((a) => a.year))),
    ).sort((a, b) => b - a);

    return (
        <section className="space-y-6">
            <div>
                <h2 className="mb-1 text-lg font-semibold sm:text-xl">
                    {t('seaIce.title')}
                </h2>
                <p className="text-muted-foreground text-sm">
                    {t('seaIce.subtitle')}
                </p>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
                {poles.map(({ key, label, pole }) => {
                    const l = pole.latest;

                    return (
                        <div key={key} className="rounded-lg border p-4">
                            <p className="font-semibold">{label}</p>
                            <p className="mt-1 text-2xl font-bold tabular-nums sm:text-3xl">
                                {int(l.value)} km²
                            </p>
                            <p className="text-muted-foreground text-xs">
                                {t('seaIce.dataDate', {
                                    date: longDate(l.date),
                                })}
                            </p>
                            <dl className="mt-3 space-y-1 text-sm">
                                {l.diff !== null && l.diffPct !== null && (
                                    <div>
                                        <dt className="text-muted-foreground inline">
                                            {t('seaIce.vsAverage')} :{' '}
                                        </dt>
                                        <dd
                                            className={`inline font-medium tabular-nums ${tone(l.diff)}`}
                                        >
                                            {int(l.diff, true)} km² (
                                            {pct(l.diffPct)})
                                        </dd>
                                    </div>
                                )}
                                {l.yearAgo !== null && (
                                    <div>
                                        <dt className="text-muted-foreground inline">
                                            {t('seaIce.vsLastYear')} :{' '}
                                        </dt>
                                        <dd
                                            className={`inline font-medium tabular-nums ${tone(l.value - l.yearAgo)}`}
                                        >
                                            {int(l.value - l.yearAgo, true)} km²
                                        </dd>
                                    </div>
                                )}
                                <div>
                                    <dt className="text-muted-foreground inline">
                                        {t('seaIce.rank')} :{' '}
                                    </dt>
                                    <dd className="inline font-medium tabular-nums">
                                        {t('seaIce.rankValue', {
                                            rank: l.rank,
                                            count: l.rankOf,
                                        })}
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    );
                })}
            </div>

            <div>
                <div className="grid gap-3 md:grid-cols-2">
                    {poles.map(({ key, label, pole }) => (
                        <PoleChart key={key} pole={pole} label={label} />
                    ))}
                </div>
                <div className="text-muted-foreground mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                    <span className="flex items-center gap-1">
                        <svg width="16" height="4" aria-hidden="true">
                            <line
                                x1="0"
                                y1="2"
                                x2="16"
                                y2="2"
                                strokeWidth="3"
                                className="stroke-red-600"
                            />
                        </svg>
                        {t('seaIce.legendCurrent')}
                    </span>
                    <span className="flex items-center gap-1">
                        <svg width="16" height="4" aria-hidden="true">
                            <line
                                x1="0"
                                y1="2"
                                x2="16"
                                y2="2"
                                strokeWidth="2"
                                className="stroke-blue-500"
                            />
                        </svg>
                        {t('seaIce.legendPrevious')}
                    </span>
                    <span className="flex items-center gap-1">
                        <svg width="16" height="4" aria-hidden="true">
                            <line
                                x1="0"
                                y1="2"
                                x2="16"
                                y2="2"
                                strokeWidth="2"
                                strokeDasharray="4 3"
                                className="stroke-current opacity-60"
                            />
                        </svg>
                        {t('seaIce.legendAverage')}
                    </span>
                    <span>{t('seaIce.chartCaption')}</span>
                </div>
            </div>

            <div>
                <h3 className="mb-2 font-semibold">{t('seaIce.tableTitle')}</h3>
                <div className="max-h-96 overflow-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted sticky top-0 text-left">
                            <tr>
                                <th className="px-3 py-2 font-medium">
                                    {t('seaIce.colYear')}
                                </th>
                                {poles.flatMap(({ key, label }) => [
                                    <th
                                        key={`${key}-min`}
                                        className="px-3 py-2 text-right font-medium"
                                    >
                                        {label} — {t('seaIce.colMin')}
                                    </th>,
                                    <th
                                        key={`${key}-max`}
                                        className="px-3 py-2 text-right font-medium"
                                    >
                                        {label} — {t('seaIce.colMax')}
                                    </th>,
                                ])}
                            </tr>
                        </thead>
                        <tbody>
                            {years.map((year) => (
                                <tr key={year} className="border-t">
                                    <td className="px-3 py-2 tabular-nums">
                                        {year}
                                    </td>
                                    {poles.flatMap(({ key, pole }) => {
                                        const row = pole.annual.find(
                                            (a) => a.year === year,
                                        );

                                        return [
                                            <td
                                                key={`${key}-min`}
                                                className="px-3 py-2 text-right tabular-nums"
                                            >
                                                {row ? (
                                                    <>
                                                        {int(row.min)}
                                                        <span className="text-muted-foreground block text-xs">
                                                            {shortDate(
                                                                row.minDate,
                                                            )}
                                                            {row.partial
                                                                ? ` ${t('seaIce.partial')}`
                                                                : ''}
                                                        </span>
                                                    </>
                                                ) : (
                                                    '—'
                                                )}
                                            </td>,
                                            <td
                                                key={`${key}-max`}
                                                className="px-3 py-2 text-right tabular-nums"
                                            >
                                                {row ? (
                                                    <>
                                                        {int(row.max)}
                                                        <span className="text-muted-foreground block text-xs">
                                                            {shortDate(
                                                                row.maxDate,
                                                            )}
                                                            {row.partial
                                                                ? ` ${t('seaIce.partial')}`
                                                                : ''}
                                                        </span>
                                                    </>
                                                ) : (
                                                    '—'
                                                )}
                                            </td>,
                                        ];
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="text-muted-foreground mt-2 text-xs">
                    {t('seaIce.tableUnit')}
                </p>
            </div>

            <div className="text-muted-foreground space-y-2 text-xs">
                <p>{t('seaIce.noteExtent')}</p>
                <p>{t('seaIce.noteAverage')}</p>
                <p>{t('seaIce.noteRounding')}</p>
                <p>
                    {t('seaIce.source')}{' '}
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
