import { useTranslation } from 'react-i18next';
import type { Co2Annual } from '@/components/climat/types';

const SOURCE_URL = 'https://gml.noaa.gov/ccgg/trends/data.html';

// Formatage manuel (et non toLocaleString) pour que le SSR et
// l'hydratation produisent exactement le même texte.
function num(value: number, decimals: number, signed = false): string {
    const abs = Math.abs(value).toFixed(decimals).replace('.', ',');
    const sign = value < 0 ? '−' : signed ? '+' : '';

    return `${sign}${abs}`;
}

export default function Co2AnnualAnalysis({
    analysis,
}: {
    analysis: Co2Annual | null;
}) {
    const { t } = useTranslation('climat');

    if (!analysis || analysis.series.length === 0) {
        return null;
    }

    const withChange = analysis.series.filter((e) => e.changePct !== null);
    const maxPct = Math.max(...withChange.map((e) => e.changePct ?? 0));
    const recent = [...analysis.series].reverse().slice(0, 15);
    const first = withChange[0];
    const last = withChange[withChange.length - 1];

    const cards: [string, string, string][] = [
        [
            t('co2Annual.latestLabel', { year: analysis.latest.year }),
            `${num(analysis.latest.changePct ?? 0, 2, true)} %`,
            `${num(analysis.latest.change ?? 0, 2, true)} ppm`,
        ],
        [
            t('co2Annual.avgLast10Label'),
            `${num(analysis.avgPctLast10, 2, true)} %`,
            `${num(analysis.avgChangeLast10, 2, true)} ppm / ${t('co2Annual.perYear')}`,
        ],
        [
            t('co2Annual.maxLabel', { year: analysis.max.year }),
            `${num(analysis.max.changePct ?? 0, 2, true)} %`,
            `${num(analysis.max.change ?? 0, 2, true)} ppm`,
        ],
        [
            t('co2Annual.minLabel', { year: analysis.min.year }),
            `${num(analysis.min.changePct ?? 0, 2, true)} %`,
            `${num(analysis.min.change ?? 0, 2, true)} ppm`,
        ],
    ];

    return (
        <section className="space-y-6">
            <div>
                <h2 className="mb-1 text-lg font-semibold sm:text-xl">
                    {t('co2Annual.title')}
                </h2>
                <p className="text-muted-foreground text-sm">
                    {t('co2Annual.subtitle')}
                </p>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {cards.map(([label, value, detail]) => (
                    <div key={label} className="rounded-lg border p-3">
                        <p className="text-muted-foreground text-xs">{label}</p>
                        <p className="text-2xl font-bold tabular-nums">
                            {value}
                        </p>
                        <p className="text-muted-foreground text-xs">
                            {detail}
                        </p>
                    </div>
                ))}
            </div>

            <div>
                <h3 className="mb-2 font-semibold">
                    {t('co2Annual.chartTitle')}
                </h3>
                <div
                    role="img"
                    aria-label={t('co2Annual.chartAlt', {
                        first: first.year,
                        last: last.year,
                    })}
                    className="rounded-lg border p-3"
                >
                    <div className="flex h-40 items-end gap-px">
                        {withChange.map((entry) => (
                            <div
                                key={entry.year}
                                title={`${entry.year} : ${num(entry.changePct ?? 0, 2, true)} %`}
                                className="bg-primary min-w-0 flex-1 rounded-t-sm"
                                style={{
                                    height: `${((entry.changePct ?? 0) / maxPct) * 100}%`,
                                }}
                            />
                        ))}
                    </div>
                    <div className="text-muted-foreground mt-1 flex justify-between border-t pt-1 text-xs tabular-nums">
                        <span>{first.year}</span>
                        <span>{t('co2Annual.chartCaption')}</span>
                        <span>{last.year}</span>
                    </div>
                </div>
            </div>

            <div>
                <h3 className="mb-2 font-semibold">
                    {t('co2Annual.decadesTitle')}
                </h3>
                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="px-3 py-2 font-medium">
                                    {t('co2Annual.period')}
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    {t('co2Annual.avgChange')}
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    {t('co2Annual.avgPct')}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {analysis.decades.map((d) => (
                                <tr key={d.start} className="border-t">
                                    <td className="px-3 py-2 tabular-nums">
                                        {d.start}–{d.end}
                                    </td>
                                    <td className="px-3 py-2 text-right tabular-nums">
                                        {num(d.avgChange, 2, true)}
                                    </td>
                                    <td className="px-3 py-2 text-right font-medium tabular-nums">
                                        {num(d.avgPct, 2, true)} %
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div>
                <h3 className="mb-2 font-semibold">
                    {t('co2Annual.tableTitle')}
                </h3>
                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="px-3 py-2 font-medium">
                                    {t('co2Annual.year')}
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    {t('co2Annual.mean')}
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    {t('co2Annual.change')}
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    {t('co2Annual.changePct')}
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    {t('co2Annual.accelPct')}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {recent.map((e) => (
                                <tr key={e.year} className="border-t">
                                    <td className="px-3 py-2 tabular-nums">
                                        {e.year}
                                    </td>
                                    <td className="px-3 py-2 text-right tabular-nums">
                                        {num(e.mean, 2)}
                                    </td>
                                    <td className="px-3 py-2 text-right tabular-nums">
                                        {e.change === null
                                            ? ''
                                            : num(e.change, 2, true)}
                                    </td>
                                    <td className="px-3 py-2 text-right font-medium tabular-nums">
                                        {e.changePct === null
                                            ? ''
                                            : `${num(e.changePct, 2, true)} %`}
                                    </td>
                                    <td className="px-3 py-2 text-right tabular-nums">
                                        {e.accelPct === null
                                            ? ''
                                            : `${num(e.accelPct, 0, true)} %`}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="text-muted-foreground space-y-2 text-xs">
                <p>{t('co2Annual.method')}</p>
                <p>{t('co2Annual.caveat')}</p>
                <p>
                    {t('co2Annual.source')}{' '}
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
