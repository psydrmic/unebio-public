import { useTranslation } from 'react-i18next';

const LINKS = {
    iea: 'https://www.iea.org/reports/global-energy-review-2026/oil',
    opec: 'https://www.statista.com/statistics/271823/dailyglobal-crude-oil-demand-since-2006/',
    eia: 'https://www.eia.gov/outlooks/steo/tables/pdf/3atab.pdf',
} as const;

function ExternalLink({ href }: { href: string }) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all underline underline-offset-2"
        >
            {href}
        </a>
    );
}

export default function OilConsumption() {
    const { t } = useTranslation('climat');

    const rows = [
        ['rowConsumption', 'rowConsumptionValue', 'eiSource'],
        ['rowAnnual', 'rowAnnualValue', 'rowAnnualSource'],
        ['rowLiquids', 'rowLiquidsValue', 'eiSource'],
        ['rowChange', 'rowChangeValue', 'eiSource'],
    ] as const;

    return (
        <section className="space-y-6">
            <div>
                <h2 className="mb-1 text-lg font-semibold sm:text-xl">
                    {t('oilConsumption.title')}
                </h2>
                <p className="text-sm">{t('oilConsumption.summary')}</p>
            </div>

            <div>
                <h3 className="mb-2 font-semibold">
                    {t('oilConsumption.keyFiguresTitle')}
                </h3>
                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="px-3 py-2 font-medium">
                                    {t('oilConsumption.indicator')}
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    {t('oilConsumption.value')}
                                </th>
                                <th className="px-3 py-2 font-medium">
                                    {t('oilConsumption.source')}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map(([label, value, source]) => (
                                <tr key={label} className="border-t">
                                    <td className="px-3 py-2">
                                        {t(`oilConsumption.${label}`)}
                                    </td>
                                    <td className="px-3 py-2 text-right font-medium tabular-nums">
                                        {t(`oilConsumption.${value}`)}
                                    </td>
                                    <td className="text-muted-foreground px-3 py-2">
                                        {t(`oilConsumption.${source}`)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <div className="min-w-0 space-y-3 text-sm">
                    <div>
                        <h3 className="mb-1 font-semibold">
                            {t('oilConsumption.mainSourceTitle')}
                        </h3>
                        <p>{t('oilConsumption.mainSource')}</p>
                    </div>
                    <div>
                        <h3 className="mb-1 font-semibold">
                            {t('oilConsumption.definitionsTitle')}
                        </h3>
                        <p>{t('oilConsumption.definitions')}</p>
                    </div>
                </div>

                <div className="min-w-0 text-sm">
                    <h3 className="mb-1 font-semibold">
                        {t('oilConsumption.otherSourcesTitle')}
                    </h3>
                    <ul className="list-disc space-y-3 pl-5">
                        <li>
                            {t('oilConsumption.iea')}
                            <br />
                            <ExternalLink href={LINKS.iea} />
                        </li>
                        <li>
                            {t('oilConsumption.opec')}
                            <br />
                            <ExternalLink href={LINKS.opec} />
                        </li>
                        <li>
                            {t('oilConsumption.eia')}
                            <br />
                            <ExternalLink href={LINKS.eia} />
                        </li>
                    </ul>
                </div>
            </div>

            <p className="text-muted-foreground text-xs">
                {t('oilConsumption.consulted')}
            </p>
        </section>
    );
}
