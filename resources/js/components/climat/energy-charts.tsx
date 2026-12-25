import { useTranslation } from 'react-i18next';

const REGIONS: [string, number][] = [
    ['asiaPacificOther', 239],
    ['northAmerica', 114],
    ['europe', 72],
    ['southAsia', 45],
    ['middleEast', 42],
    ['cis', 41],
    ['centralSouthAmerica', 26],
    ['africa', 21],
];

const CATEGORIES = ['cat1', 'cat2', 'cat3', 'cat4', 'cat5'] as const;
const PERIODS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'] as const;
const COMPARE_ROWS = ['row1', 'row2', 'row3', 'row4', 'row5'] as const;
const NOTES = ['n1', 'n2', 'n3', 'n4', 'n5'] as const;

export default function EnergyCharts() {
    const { t } = useTranslation('climat');

    return (
        <section className="space-y-12">
            {/* 1. Répartition régionale (2025) */}
            <div className="space-y-4 text-sm">
                <h2 className="text-lg font-semibold sm:text-xl">
                    {t('energy.regional.title')}
                </h2>
                <p>{t('energy.regional.intro')}</p>
                <p>
                    {t('energy.regional.scaleBefore')}{' '}
                    <strong>{t('energy.regional.scaleValue')}</strong>.
                </p>

                <figure>
                    <img
                        src="/images/energie/repartition-regionale-2025.webp"
                        alt={t('energy.regional.imageAlt')}
                        width={926}
                        height={870}
                        loading="lazy"
                        decoding="async"
                        className="mx-auto h-auto w-full max-w-3xl rounded-lg border bg-white"
                    />
                    <figcaption className="text-muted-foreground mt-2 text-center text-xs">
                        {t('energy.regional.caption')}
                    </figcaption>
                </figure>

                <p>{t('energy.regional.dimensionsIntro')}</p>
                <ul className="list-disc space-y-1 pl-5">
                    <li>
                        <strong>{t('energy.regional.heightLabel')}</strong>{' '}
                        {t('energy.regional.heightText')}
                    </li>
                    <li>
                        <strong>{t('energy.regional.lengthLabel')}</strong>{' '}
                        {t('energy.regional.lengthText')}
                    </li>
                </ul>

                <h3 className="pt-2 font-semibold">
                    {t('energy.regional.tableTitle')}
                </h3>
                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="px-3 py-2 font-medium">
                                    {t('energy.regional.colRegion')}
                                </th>
                                <th className="px-3 py-2 text-right font-medium">
                                    {t('energy.regional.colSupply')}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {REGIONS.map(([key, value]) => (
                                <tr key={key} className="border-t">
                                    <td className="px-3 py-2">
                                        {t(`energy.regional.regions.${key}`)}
                                    </td>
                                    <td className="px-3 py-2 text-right tabular-nums">
                                        {value} EJ
                                    </td>
                                </tr>
                            ))}
                            <tr className="bg-muted border-t font-bold">
                                <td className="px-3 py-2">
                                    {t('energy.regional.total')}
                                </td>
                                <td className="px-3 py-2 text-right tabular-nums">
                                    600 EJ
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <h3 className="pt-2 font-semibold">
                    {t('energy.regional.revealsTitle')}
                </h3>
                <p>{t('energy.regional.reveal1')}</p>
                <p>{t('energy.regional.reveal2')}</p>
                <p>{t('energy.regional.reveal3')}</p>
                <p>{t('energy.regional.reveal4')}</p>
                <p>
                    <strong>{t('energy.regional.watchLabel')}</strong>{' '}
                    {t('energy.regional.watchText')}
                </p>
            </div>

            {/* 2. Évolution par décennie (1966-2025) */}
            <div className="space-y-4 text-sm">
                <h2 className="text-lg font-semibold sm:text-xl">
                    {t('energy.decades.title')}
                </h2>
                <p>{t('energy.decades.intro1')}</p>
                <p>{t('energy.decades.intro2')}</p>
                <p>{t('energy.decades.categoriesIntro')}</p>
                <ul className="list-disc space-y-1 pl-5">
                    {CATEGORIES.map((key) => (
                        <li key={key}>{t(`energy.decades.${key}`)}</li>
                    ))}
                </ul>
                <p>{t('energy.decades.valuesNote')}</p>

                <figure>
                    <img
                        src="/images/energie/evolution-par-decennie.webp"
                        alt={t('energy.decades.imageAlt')}
                        width={1560}
                        height={817}
                        loading="lazy"
                        decoding="async"
                        className="mx-auto h-auto w-full rounded-lg border bg-white"
                    />
                    <figcaption className="text-muted-foreground mt-2 text-center text-xs">
                        {t('energy.decades.caption')}
                    </figcaption>
                </figure>

                <h3 className="pt-2 font-semibold">
                    {t('energy.decades.periodsTitle')}
                </h3>
                <div className="space-y-3">
                    {PERIODS.map((key) => (
                        <div key={key}>
                            <h4 className="font-semibold">
                                {t(`energy.decades.${key}Title`)}
                            </h4>
                            <p>{t(`energy.decades.${key}Text`)}</p>
                        </div>
                    ))}
                </div>

                <h3 className="pt-2 font-semibold">
                    {t('energy.decades.whyTitle')}
                </h3>
                <p>{t('energy.decades.why1')}</p>
                <p>{t('energy.decades.why2')}</p>
                <p>
                    <strong>{t('energy.decades.watchLabel')}</strong>{' '}
                    {t('energy.decades.watchText')}
                </p>
            </div>

            {/* 3. Comparaison et notes */}
            <div className="space-y-4 text-sm">
                <h3 className="font-semibold">{t('energy.compare.title')}</h3>
                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="px-3 py-2 font-medium">
                                    {t('energy.compare.colIndicator')}
                                </th>
                                <th className="px-3 py-2 font-medium">
                                    {t('energy.compare.colFirst')}
                                </th>
                                <th className="px-3 py-2 font-medium">
                                    {t('energy.compare.colSecond')}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {COMPARE_ROWS.map((key) => (
                                <tr key={key} className="border-t">
                                    <td className="px-3 py-2 font-medium">
                                        {t(`energy.compare.${key}Label`)}
                                    </td>
                                    <td className="px-3 py-2">
                                        {t(`energy.compare.${key}A`)}
                                    </td>
                                    <td className="px-3 py-2">
                                        {t(`energy.compare.${key}B`)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="text-muted-foreground space-y-2 text-xs">
                    {NOTES.map((key) => (
                        <p key={key}>{t(`energy.notes.${key}`)}</p>
                    ))}
                </div>
            </div>
        </section>
    );
}
