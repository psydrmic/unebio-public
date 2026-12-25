import { useTranslation } from 'react-i18next';
import type { SeaLevel } from '@/components/climat/types';

const SOURCE_URL =
    'https://www.star.nesdis.noaa.gov/sod/lsa/SeaLevelRise/LSA_SLR_timeseries_global.php';

const MONTHS = [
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

const W = 800;
const H = 300;
const M = { left: 52, right: 12, top: 12, bottom: 28 };

// Formatage manuel (et non toLocaleString) pour que le SSR et
// l'hydratation produisent exactement le même texte.
function num(value: number, decimals: number, signed = false): string {
    const abs = Math.abs(value).toFixed(decimals).replace('.', ',');
    const isZero = Number(abs.replace(',', '.')) === 0;
    const sign = isZero ? '' : value < 0 ? '−' : signed ? '+' : '';

    return `${sign}${abs}`;
}

function niceStep(range: number): number {
    const target = range / 5;

    return [5, 10, 20, 25, 50, 100].find((s) => s >= target) ?? 100;
}

export default function SeaLevelSection({
    seaLevel,
}: {
    seaLevel: SeaLevel | null;
}) {
    const { t } = useTranslation('climat');

    if (!seaLevel || seaLevel.monthly.length === 0) {
        return null;
    }

    const { latest, monthly, annual } = seaLevel;
    const xMin = monthly[0][0];
    const xMax = monthly[monthly.length - 1][0];
    const values = monthly.map(([, v]) => v);
    const step = niceStep(Math.max(...values) - Math.min(...values) || 1);
    const yMin = Math.floor(Math.min(...values) / step) * step;
    const yMax = Math.ceil(Math.max(...values) / step) * step;

    const x = (v: number) =>
        M.left + ((v - xMin) / (xMax - xMin)) * (W - M.left - M.right);
    const y = (v: number) =>
        M.top + (1 - (v - yMin) / (yMax - yMin)) * (H - M.top - M.bottom);

    const yTicks: number[] = [];
    for (let v = yMin; v <= yMax + 1e-9; v += step) {
        yTicks.push(v);
    }
    const xTicks: number[] = [];
    for (let year = Math.ceil(xMin / 5) * 5; year <= xMax; year += 5) {
        xTicks.push(year);
    }

    const cards: [string, string, string][] = [
        [
            t('seaLevel.riseLabel', { year: seaLevel.baselineYear }),
            `${num(latest.level, 0, true)} mm`,
            `≈ ${num(latest.level / 10, 1, true)} cm`,
        ],
        [
            t('seaLevel.trendAllLabel', { year: seaLevel.firstYear }),
            `${num(seaLevel.trendAll, 2, true)} mm/${t('seaLevel.yearUnit')}`,
            '',
        ],
        [
            t('seaLevel.trendLast10Label'),
            `${num(seaLevel.trendLast10, 2, true)} mm/${t('seaLevel.yearUnit')}`,
            '',
        ],
    ];

    return (
        <section className="space-y-6">
            <div>
                <h2 className="mb-1 text-lg font-semibold sm:text-xl">
                    {t('seaLevel.title')}
                </h2>
                <p className="text-muted-foreground text-sm">
                    {t('seaLevel.subtitle')}
                </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {cards.map(([label, value, detail]) => (
                    <div key={label} className="rounded-lg border p-3">
                        <p className="text-muted-foreground text-xs">{label}</p>
                        <p className="text-2xl font-bold tabular-nums">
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
            <p className="text-muted-foreground -mt-3 text-xs">
                {t('seaLevel.latestPeriod', {
                    month: MONTHS[latest.endMonth - 1],
                    year: latest.endYear,
                    months: latest.months,
                })}
            </p>

            <div className="rounded-lg border p-2">
                <svg
                    viewBox={`0 0 ${W} ${H}`}
                    role="img"
                    aria-label={t('seaLevel.chartAlt')}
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
                                x={M.left - 6}
                                y={y(v) + 4}
                                textAnchor="end"
                                className="fill-current text-[11px] opacity-70"
                            >
                                {v} mm
                            </text>
                        </g>
                    ))}
                    {xTicks.map((year) => (
                        <text
                            key={year}
                            x={x(year)}
                            y={H - 8}
                            textAnchor="middle"
                            className="fill-current text-[11px] opacity-70"
                        >
                            {year}
                        </text>
                    ))}
                    <polyline
                        fill="none"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                        className="stroke-blue-600"
                        points={monthly
                            .map(
                                ([a, v]) =>
                                    `${x(a).toFixed(1)},${y(v).toFixed(1)}`,
                            )
                            .join(' ')}
                    />
                </svg>
            </div>

            <div>
                <h3 className="mb-2 font-semibold">
                    {t('seaLevel.tableTitle')}
                </h3>
                <div className="max-h-96 overflow-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted sticky top-0 text-left">
                            <tr>
                                <th className="px-3 py-2 font-medium">
                                    {t('seaLevel.colYear')}
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    {t('seaLevel.colLevel', {
                                        year: seaLevel.baselineYear,
                                    })}
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    {t('seaLevel.colChange')}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {[...annual].reverse().map((row) => (
                                <tr key={row.year} className="border-t">
                                    <td className="px-3 py-2 tabular-nums">
                                        {row.year}
                                        {row.partial
                                            ? ` ${t('seaLevel.partial')}`
                                            : ''}
                                    </td>
                                    <td className="px-3 py-2 text-right font-medium tabular-nums">
                                        {num(row.level, 1, true)}
                                    </td>
                                    <td className="px-3 py-2 text-right tabular-nums">
                                        {row.change === null
                                            ? '—'
                                            : num(row.change, 1, true)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="text-muted-foreground space-y-2 text-xs">
                <p>{t('seaLevel.noteMethod')}</p>
                <p>{t('seaLevel.noteLimits')}</p>
                <p>{t('seaLevel.acknowledgment')}</p>
                <p>
                    {t('seaLevel.source')}{' '}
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
