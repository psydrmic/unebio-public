import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

// S&P Global Commodity Insights, « Global Hydrocarbon Liquids: Supply &
// Demand 2025 » (World Energies Summit), figure 4, p. 10. Composante
// « Liquid » des découvertes conventionnelles, en Gboe. Valeurs
// approximatives, lues sur le graphique du rapport.
const DISCOVERIES: { year: number; value: number; partial?: boolean }[] = [
    { year: 2011, value: 9 },
    { year: 2012, value: 14 },
    { year: 2013, value: 11 },
    { year: 2014, value: 9 },
    { year: 2015, value: 15 },
    { year: 2016, value: 6 },
    { year: 2017, value: 11 },
    { year: 2018, value: 6 },
    { year: 2019, value: 7 },
    { year: 2020, value: 7 },
    { year: 2021, value: 8 },
    { year: 2022, value: 10 },
    { year: 2023, value: 5 },
    { year: 2024, value: 4 },
    { year: 2025, value: 3, partial: true },
];

const MAX_VALUE = 15;

const LINKS = {
    sp: 'https://static1.squarespace.com/static/633eeff3c768197fd17fabb7/t/6908788504eb924efd6fb294/1762162821637/WES25%2BGlobal%2BHydrocarbon%2BLiquids%2BReport.pdf',
    iea: 'https://iea.blob.core.windows.net/assets/493a4f1b-c0a8-4bfc-be7b-b9c0761a3e5e/Oil2024.pdf',
    rystad: 'https://www.rystadenergy.com/insights/the-shrinking-discovery-curve-why-exploration-still-matters',
} as const;

function ExternalLink({
    href,
    children,
}: {
    href: string;
    children: ReactNode;
}) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
        >
            {children}
        </a>
    );
}

export default function OilDiscoveries() {
    const { t } = useTranslation('climat');

    return (
        <section className="space-y-6">
            <div>
                <h2 className="mb-1 text-lg font-semibold sm:text-xl">
                    {t('oilDiscoveries.title')}
                </h2>
                <p className="text-muted-foreground text-sm">
                    {t('oilDiscoveries.subtitle')}
                </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                <div className="min-w-0">
                    <div className="overflow-x-auto rounded-lg border">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left">
                                <tr>
                                    <th className="px-3 py-2 font-medium">
                                        {t('oilDiscoveries.year')}
                                    </th>
                                    <th className="px-3 py-2 text-right font-medium">
                                        {t('oilDiscoveries.discoveries')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {DISCOVERIES.map((row) => (
                                    <tr key={row.year} className="border-t">
                                        <td className="px-3 py-2 tabular-nums">
                                            {row.year}
                                            {row.partial ? '*' : ''}
                                        </td>
                                        <td className="px-3 py-2 text-right font-medium tabular-nums">
                                            {row.value}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <p className="text-muted-foreground mt-2 text-xs">
                        {t('oilDiscoveries.partialYear')}
                    </p>
                </div>

                <div className="min-w-0">
                    <h3 className="mb-3 font-semibold">
                        {t('oilDiscoveries.chartTitle')}
                    </h3>
                    <div
                        role="img"
                        aria-label={t('oilDiscoveries.chartAlt')}
                        className="rounded-lg border p-3"
                    >
                        <div className="flex h-56 items-end gap-1 sm:gap-2">
                            {DISCOVERIES.map((row) => (
                                <div
                                    key={row.year}
                                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                                >
                                    <span className="mb-1 text-[10px] tabular-nums sm:text-xs">
                                        {row.value}
                                    </span>
                                    <div
                                        className={
                                            'w-full rounded-t ' +
                                            (row.partial
                                                ? 'bg-primary/50'
                                                : 'bg-primary')
                                        }
                                        style={{
                                            height: `${(row.value / MAX_VALUE) * 85}%`,
                                        }}
                                    />
                                </div>
                            ))}
                        </div>
                        <div className="mt-1 flex gap-1 border-t pt-1 sm:gap-2">
                            {DISCOVERIES.map((row) => (
                                <span
                                    key={row.year}
                                    className="text-muted-foreground min-w-0 flex-1 text-center text-[10px] tabular-nums sm:text-xs"
                                >
                                    {String(row.year).slice(2)}
                                    {row.partial ? '*' : ''}
                                </span>
                            ))}
                        </div>
                        <p className="text-muted-foreground mt-2 text-center text-xs">
                            {t('oilDiscoveries.chartCaption')}
                        </p>
                    </div>
                </div>
            </div>

            <p className="text-muted-foreground text-xs">
                {t('oilDiscoveries.dataNote')} {t('oilDiscoveries.mainSource')}{' '}
                <ExternalLink href={LINKS.sp}>
                    {t('oilDiscoveries.mainSourceLink')}
                </ExternalLink>
            </p>

            <div className="grid gap-6 lg:grid-cols-2">
                <div className="min-w-0 text-sm">
                    <h3 className="mb-2 font-semibold">
                        {t('oilDiscoveries.trendsTitle')}
                    </h3>
                    <ol className="list-decimal space-y-2 pl-5">
                        <li>{t('oilDiscoveries.trend1')}</li>
                        <li>{t('oilDiscoveries.trend2')}</li>
                        <li>{t('oilDiscoveries.trend3')}</li>
                    </ol>
                    <p className="mt-3">
                        {t('oilDiscoveries.rystadNote')}{' '}
                        <ExternalLink href={LINKS.rystad}>
                            Rystad Energy
                        </ExternalLink>
                    </p>
                </div>

                <div className="min-w-0 text-sm">
                    <h3 className="mb-2 font-semibold">
                        {t('oilDiscoveries.sourcesTitle')}
                    </h3>
                    <ul className="list-disc space-y-2 pl-5">
                        <li>
                            <ExternalLink href={LINKS.sp}>
                                {t('oilDiscoveries.sourceSp')}
                            </ExternalLink>
                            {' : '}
                            {t('oilDiscoveries.sourceSpDesc')}
                        </li>
                        <li>
                            <ExternalLink href={LINKS.iea}>
                                {t('oilDiscoveries.sourceIea')}
                            </ExternalLink>
                            {' : '}
                            {t('oilDiscoveries.sourceIeaDesc')}
                        </li>
                        <li>
                            <ExternalLink href={LINKS.rystad}>
                                {t('oilDiscoveries.sourceRystad')}
                            </ExternalLink>
                            {' : '}
                            {t('oilDiscoveries.sourceRystadDesc')}
                        </li>
                    </ul>
                </div>
            </div>

            <div className="space-y-2 text-sm">
                <h3 className="font-semibold">
                    {t('oilDiscoveries.precisionTitle')}
                </h3>
                <p>{t('oilDiscoveries.precision')}</p>
                <p>{t('oilDiscoveries.conclusion')}</p>
            </div>
        </section>
    );
}
