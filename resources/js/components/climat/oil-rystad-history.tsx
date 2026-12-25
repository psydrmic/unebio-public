import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

// Série historique reconstituée à partir de publications secondaires
// (Rystad Energy, Oil & Gas Journal, World Oil). Volumes en milliards
// de barils (Gb). Aucune donnée pour 2016.
const HISTORY: { year: number; values: [number, number, number, number] }[] = [
    { year: 2015, values: [381, 655, 1152, 2092] },
    { year: 2017, values: [388, 681, 1229, 2210] },
    { year: 2018, values: [386, 663, 1200, 2185] },
    { year: 2019, values: [373, 656, 1240, 1903] },
    { year: 2020, values: [309, 568, 1245, 1725] },
    { year: 2021, values: [298, 548, 1218, 1572] },
    { year: 2022, values: [285, 505, 1283, 1588] },
    { year: 2023, values: [449, 738, 1224, 1536] },
    { year: 2024, values: [435, 710, 1229, 1519] },
];

const LINKS = {
    flourish: 'https://flo.uri.sh/visualisation/2886695/embed',
    ogj: 'https://www.ogj.com/general-interest/economics-markets/article/14295719/rystad-global-recoverable-oil-reserves-top-1600-billion-bbl',
    worldoil:
        'https://worldoil.com/news/2025/8/15/global-recoverable-oil-has-risen-by-5-billion-bbls-despite-higher-2024-production/',
} as const;

// Espace insécable comme séparateur de milliers (ex. « 1 152 »).
function formatNumber(value: number): string {
    return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
}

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

export default function OilRystadHistory() {
    const { t } = useTranslation('climat');

    return (
        <section className="space-y-4">
            <div>
                <h2 className="mb-1 text-lg font-semibold sm:text-xl">
                    {t('oilRystadHistory.title')}
                </h2>
                <p className="text-sm">{t('oilRystadHistory.intro')}</p>
            </div>

            <div>
                <h3 className="mb-2 font-semibold">
                    {t('oilRystadHistory.seriesTitle')}
                </h3>
                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="px-3 py-2 font-medium">
                                    {t('oilRystadHistory.year')}
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    1P
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    2P
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    2PC
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    2PCX
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {HISTORY.map((row) => (
                                <tr key={row.year} className="border-t">
                                    <td className="px-3 py-2 tabular-nums">
                                        {row.year}
                                    </td>
                                    {row.values.map((value, index) => (
                                        <td
                                            key={index}
                                            className="px-3 py-2 text-right tabular-nums"
                                        >
                                            {formatNumber(value)}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="text-muted-foreground mt-2 text-xs">
                    {t('oilRystadHistory.unit')}{' '}
                    {t('oilRystadHistory.missingYears')}
                </p>
            </div>

            <p className="text-sm">{t('oilRystadHistory.important')}</p>

            <ul className="list-disc space-y-1 pl-5 text-sm">
                <li>
                    <ExternalLink href={LINKS.flourish}>
                        {t('oilRystadHistory.sourceTable')}
                    </ExternalLink>
                </li>
                <li>
                    <ExternalLink href={LINKS.ogj}>
                        {t('oilRystadHistory.sourceOgj')}
                    </ExternalLink>
                </li>
                <li>
                    <ExternalLink href={LINKS.worldoil}>
                        {t('oilRystadHistory.sourceWorldOil')}
                    </ExternalLink>
                </li>
            </ul>
        </section>
    );
}
