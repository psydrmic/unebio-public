import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { OilPriceSeries, OilPrices } from '@/components/climat/types';

const SOURCE_URL = 'https://fred.stlouisfed.org/series/DCOILBRENTEU';

const RANGES = [
    { key: '3m', days: 90 },
    { key: '1y', days: 365 },
    { key: '2y', days: 730 },
] as const;

type RangeKey = (typeof RANGES)[number]['key'];

const MONTHS = [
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

const DAY_MS = 86_400_000;
const W = 800;
const H = 320;
const M = { left: 56, right: 12, top: 12, bottom: 28 };

function toTime(iso: string): number {
    return Date.parse(`${iso}T00:00:00Z`);
}

// Formatage manuel (et non toLocaleString) pour que le SSR et
// l'hydratation produisent exactement le même texte.
function money(value: number, signed = false): string {
    const abs = Math.abs(value).toFixed(2).replace('.', ',');
    const sign = value < 0 ? '−' : signed ? '+' : '';

    return `${sign}${abs} $`;
}

function percent(value: number): string {
    const abs = Math.abs(value).toFixed(1).replace('.', ',');

    return `${value < 0 ? '−' : '+'}${abs} %`;
}

function longDate(iso: string): string {
    const [year, month, day] = iso.split('-').map(Number);

    return `${day} ${MONTHS[month - 1]} ${year}`;
}

function tickLabel(time: number, short: boolean): string {
    const d = new Date(time);

    return short
        ? `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`
        : `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

function niceStep(range: number): number {
    const target = range / 5;
    const steps = [1, 2, 5, 10, 20, 25, 50, 100];

    return steps.find((s) => s >= target) ?? 100;
}

export default function OilPricesChart({
    prices,
}: {
    prices: OilPrices | null;
}) {
    const { t } = useTranslation('climat');
    const [range, setRange] = useState<RangeKey>('1y');

    const brent = prices?.brent;
    const wti = prices?.wti;

    if (!brent && !wti) {
        return null;
    }

    const lines: [string, OilPriceSeries, string][] = [];

    if (brent) {
        lines.push(['brent', brent, 'stroke-red-600']);
    }
    if (wti) {
        lines.push(['wti', wti, 'stroke-blue-600']);
    }

    const latestTime = Math.max(...lines.map(([, s]) => toTime(s.latest.date)));
    const days = RANGES.find((r) => r.key === range)?.days ?? 365;
    const startTime = latestTime - days * DAY_MS;

    const visible = lines.map(([key, s, cls]) => ({
        key,
        cls,
        points: s.series.filter(([d]) => toTime(d) >= startTime),
    }));

    const values = visible.flatMap((v) => v.points.map(([, p]) => p));
    const rawMin = Math.min(...values);
    const rawMax = Math.max(...values);
    const step = niceStep(rawMax - rawMin || 1);
    const yMin = Math.floor(rawMin / step) * step;
    const yMax = Math.ceil(rawMax / step) * step || step;

    const x = (time: number) =>
        M.left +
        ((time - startTime) / (latestTime - startTime)) *
            (W - M.left - M.right);
    const y = (value: number) =>
        M.top + (1 - (value - yMin) / (yMax - yMin)) * (H - M.top - M.bottom);

    const yTicks: number[] = [];
    for (let v = yMin; v <= yMax + 1e-9; v += step) {
        yTicks.push(v);
    }
    const xTicks = [0, 1, 2, 3, 4].map(
        (i) => startTime + ((latestTime - startTime) * i) / 4,
    );

    const cards = lines.map(([key, s]) => {
        const change = s.latest.value - (s.previous?.value ?? s.latest.value);
        const pct = s.previous ? (change / s.previous.value) * 100 : 0;

        return { key, s, change, pct };
    });

    const spread = brent && wti ? brent.latest.value - wti.latest.value : null;

    return (
        <section className="space-y-4">
            <div>
                <h2 className="mb-1 text-lg font-semibold sm:text-xl">
                    {t('oilPrices.title')}
                </h2>
                <p className="text-muted-foreground text-sm">
                    {t('oilPrices.subtitle')}
                </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {cards.map(({ key, s, change, pct }) => (
                    <div key={key} className="rounded-lg border p-4">
                        <p className="font-semibold">
                            {t(`oilPrices.${key}Label`)}
                        </p>
                        <p className="mt-1 text-3xl font-bold tabular-nums">
                            {money(s.latest.value)}
                        </p>
                        <p className="text-muted-foreground text-xs">
                            {t('oilPrices.dataDate', {
                                date: longDate(s.latest.date),
                            })}
                        </p>
                        {s.previous && (
                            <p className="mt-2 text-sm">
                                {t('oilPrices.dayChange', {
                                    value: money(change, true),
                                    pct: percent(pct),
                                })}
                            </p>
                        )}
                    </div>
                ))}
                {spread !== null && (
                    <div className="rounded-lg border p-4">
                        <p className="font-semibold">
                            {t('oilPrices.spreadLabel')}
                        </p>
                        <p className="mt-1 text-3xl font-bold tabular-nums">
                            {money(spread, true)}
                        </p>
                        <p className="text-muted-foreground text-xs">
                            {t('oilPrices.spreadHelp')}
                        </p>
                    </div>
                )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-4 text-xs">
                    {lines.map(([key, , cls]) => (
                        <span key={key} className="flex items-center gap-1">
                            <svg width="16" height="4" aria-hidden="true">
                                <line
                                    x1="0"
                                    y1="2"
                                    x2="16"
                                    y2="2"
                                    strokeWidth="3"
                                    className={cls}
                                />
                            </svg>
                            {t(`oilPrices.${key}Short`)}
                        </span>
                    ))}
                </div>
                <div
                    className="flex gap-1"
                    role="group"
                    aria-label={t('oilPrices.rangeLabel')}
                >
                    {RANGES.map((r) => (
                        <button
                            key={r.key}
                            type="button"
                            aria-pressed={range === r.key}
                            onClick={() => setRange(r.key)}
                            className={
                                'rounded-md border px-3 py-1 text-xs ' +
                                (range === r.key
                                    ? 'bg-primary text-primary-foreground'
                                    : 'hover:bg-muted')
                            }
                        >
                            {t(`oilPrices.range_${r.key}`)}
                        </button>
                    ))}
                </div>
            </div>

            <div className="rounded-lg border p-2">
                <svg
                    viewBox={`0 0 ${W} ${H}`}
                    role="img"
                    aria-label={t('oilPrices.chartAlt')}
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
                                {v} $
                            </text>
                        </g>
                    ))}
                    {xTicks.map((time, i) => (
                        <text
                            key={time}
                            x={x(time)}
                            y={H - 8}
                            textAnchor={
                                i === 0 ? 'start' : i === 4 ? 'end' : 'middle'
                            }
                            className="fill-current text-[11px] opacity-70"
                        >
                            {tickLabel(time, range === '3m')}
                        </text>
                    ))}
                    {visible.map((line) => (
                        <polyline
                            key={line.key}
                            fill="none"
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                            className={line.cls}
                            points={line.points
                                .map(
                                    ([d, p]) =>
                                        `${x(toTime(d)).toFixed(1)},${y(p).toFixed(1)}`,
                                )
                                .join(' ')}
                        />
                    ))}
                </svg>
            </div>

            <p className="text-muted-foreground text-xs">
                {t('oilPrices.note')}
            </p>
            <p className="text-muted-foreground text-xs">
                {t('oilPrices.source')}{' '}
                <a
                    href={SOURCE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all underline underline-offset-2"
                >
                    {SOURCE_URL}
                </a>
            </p>
        </section>
    );
}
