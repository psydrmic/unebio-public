import { useTranslation } from 'react-i18next';

// Source : OPEC Annual Statistical Bulletin 2026 (Table 31),
// données au 31 décembre 2025. Valeurs en milliards de barils.
const RESERVES: { country: string; gbarils: number }[] = [
    { country: 'Venezuela', gbarils: 303.7 },
    { country: 'Arabie saoudite', gbarils: 267.2 },
    { country: 'Iran', gbarils: 208.6 },
    { country: 'Irak', gbarils: 140.0 },
    { country: 'Émirats arabes unis', gbarils: 120.0 },
    { country: 'Koweït', gbarils: 101.5 },
    { country: 'Russie', gbarils: 80.0 },
    { country: 'Libye', gbarils: 48.4 },
    { country: 'États-Unis', gbarils: 41.9 },
    { country: 'Nigeria', gbarils: 37.0 },
    { country: 'Chine', gbarils: 34.5 },
    { country: 'Kazakhstan', gbarils: 30.0 },
    { country: 'Qatar', gbarils: 25.2 },
    { country: 'Brésil', gbarils: 16.8 },
    { country: 'Algérie', gbarils: 12.2 },
    { country: 'Équateur', gbarils: 8.3 },
    { country: 'Azerbaïdjan', gbarils: 7.0 },
    { country: 'Norvège', gbarils: 5.9 },
    { country: 'Mexique', gbarils: 5.1 },
    { country: 'Canada', gbarils: 5.1 },
];

// Formatage manuel (et non toLocaleString) pour que le SSR et
// l'hydratation produisent exactement le même texte.
function formatGbarils(value: number): string {
    return value.toFixed(1).replace('.', ',');
}

export default function OilReserves() {
    const { t } = useTranslation('climat');

    const worldRows = [
        ['oil.worldTotal', 'oil.worldTotalValue'],
        ['oil.worldTop20', 'oil.worldTop20Value'],
        ['oil.worldShare', 'oil.worldShareValue'],
        ['oil.worldOthers', 'oil.worldOthersValue'],
    ] as const;

    return (
        <section className="space-y-6">
            <div>
                <h2 className="mb-1 text-lg font-semibold sm:text-xl">
                    {t('oil.title')}
                </h2>
                <p className="text-muted-foreground text-sm">
                    {t('oil.subtitle')}
                </p>
            </div>

            <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-sm">
                    <thead className="bg-muted/50 text-left">
                        <tr>
                            <th className="px-3 py-2 font-medium">
                                {t('oil.rank')}
                            </th>
                            <th className="px-3 py-2 font-medium">
                                {t('oil.country')}
                            </th>
                            <th className="px-3 py-2 text-right font-medium">
                                {t('oil.reserves')}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {RESERVES.map((row, index) => (
                            <tr key={row.country} className="border-t">
                                <td className="px-3 py-2 tabular-nums">
                                    {index + 1}
                                </td>
                                <td className="px-3 py-2">{row.country}</td>
                                <td className="px-3 py-2 text-right font-medium tabular-nums">
                                    {formatGbarils(row.gbarils)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <div className="min-w-0">
                    <h3 className="mb-2 font-semibold">
                        {t('oil.worldTitle')}
                    </h3>
                    <div className="overflow-x-auto rounded-lg border">
                        <table className="w-full text-sm">
                            <tbody>
                                {worldRows.map(([label, value], index) => (
                                    <tr
                                        key={label}
                                        className={index > 0 ? 'border-t' : ''}
                                    >
                                        <td className="px-3 py-2">
                                            {t(label)}
                                        </td>
                                        <td className="px-3 py-2 text-right font-medium tabular-nums">
                                            {t(value)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="min-w-0">
                    <h3 className="mb-2 font-semibold">
                        {t('oil.highlightsTitle')}
                    </h3>
                    <ul className="list-disc space-y-1 pl-5 text-sm">
                        <li>{t('oil.highlight1')}</li>
                        <li>{t('oil.highlight2')}</li>
                        <li>{t('oil.highlight3')}</li>
                        <li>{t('oil.highlight4')}</li>
                        <li>{t('oil.highlight5')}</li>
                    </ul>
                </div>
            </div>

            <div className="text-muted-foreground space-y-1 text-xs">
                <h3 className="text-foreground mb-1 text-sm font-semibold">
                    {t('oil.sourceTitle')}
                </h3>
                <ul className="list-disc space-y-0.5 pl-5">
                    <li>{t('oil.source')}</li>
                    <li>{t('oil.publication')}</li>
                    <li>{t('oil.table')}</li>
                    <li>{t('oil.referenceDate')}</li>
                    <li>{t('oil.originalUnit')}</li>
                    <li>{t('oil.displayUnit')}</li>
                    <li>{t('oil.declared')}</li>
                </ul>
                <p className="pt-2">{t('oil.canadaNote')}</p>
            </div>
        </section>
    );
}
