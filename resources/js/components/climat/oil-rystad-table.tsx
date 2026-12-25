import { useTranslation } from 'react-i18next';

type Row = {
    country: string;
    values: [number, number, number, number];
    added: number | null;
    kind?: 'subtotal' | 'total';
};

// Source : Rystad Energy, « Global recoverable oil reserves outlook »,
// en milliards de barils de pétrole.
const ROWS: Row[] = [
    { country: 'États-Unis', values: [34, 46, 124, 244], added: -49 },
    { country: 'Russie', values: [47, 74, 109, 159], added: -31 },
    { country: 'Canada', values: [19, 35, 100, 148], added: -14 },
    { country: 'Brésil', values: [9, 14, 38, 85], added: -15 },
    { country: 'Chine', values: [17, 32, 41, 76], added: -7 },
    { country: 'Mexique', values: [4, 6, 15, 38], added: -14 },
    { country: 'Kazakhstan', values: [10, 14, 27, 36], added: -6 },
    { country: 'Qatar', values: [7, 10, 34, 39], added: -1 },
    { country: 'Australie', values: [1, 1, 3, 21], added: -8 },
    { country: 'Norvège', values: [4, 8, 13, 20], added: -7 },
    { country: 'Indonésie', values: [1, 2, 5, 16], added: -8 },
    { country: 'Argentine', values: [1, 2, 5, 14], added: -2 },
    { country: 'Royaume-Uni', values: [1, 2, 9, 12], added: -3 },
    { country: 'Azerbaïdjan', values: [3, 4, 6, 12], added: -3 },
    { country: 'Oman', values: [3, 6, 8, 12], added: -2 },
    { country: 'Inde', values: [2, 3, 4, 10], added: -3 },
    { country: 'Guyana', values: [0, 0, 7, 9], added: 3 },
    {
        country: 'Autres pays hors OPEP',
        values: [11, 20, 54, 158],
        added: null,
    },
    {
        country: 'Total hors OPEP',
        values: [174, 279, 603, 1110],
        added: -261,
        kind: 'subtotal',
    },
    { country: 'Arabie saoudite', values: [102, 188, 259, 299], added: 25 },
    { country: 'Iran', values: [22, 44, 84, 112], added: -18 },
    { country: 'Irak', values: [17, 41, 89, 117], added: 6 },
    { country: 'Venezuela', values: [4, 10, 28, 48], added: -21 },
    { country: 'Émirats arabes unis', values: [22, 40, 69, 74], added: 11 },
    { country: 'Koweït', values: [19, 33, 52, 58], added: 3 },
    { country: 'Nigeria', values: [4, 6, 21, 26], added: -6 },
    { country: 'Libye', values: [3, 6, 14, 23], added: -4 },
    { country: 'Algérie', values: [3, 5, 7, 14], added: -7 },
    { country: 'Angola', values: [2, 4, 10, 14], added: -4 },
    { country: 'Congo', values: [0, 0, 2, 5], added: -2 },
    { country: 'Gabon', values: [0, 1, 1, 3], added: -2 },
    { country: 'Guinée équatoriale', values: [0, 0, 1, 1], added: -1 },
    {
        country: 'Total OPEP',
        values: [199, 377, 638, 793],
        added: -21,
        kind: 'subtotal',
    },
    {
        country: 'Total mondial',
        values: [373, 656, 1240, 1903],
        added: -282,
        kind: 'total',
    },
];

function formatAdded(value: number | null): string {
    if (value === null) {
        return '';
    }

    return value > 0 ? `+${value}` : value < 0 ? `−${Math.abs(value)}` : '0';
}

export default function OilRystadTable() {
    const { t } = useTranslation('climat');

    return (
        <section className="space-y-4">
            <div>
                <h2 className="mb-1 text-lg font-semibold sm:text-xl">
                    {t('oilRystadTable.title')}
                </h2>
                <p className="text-muted-foreground text-sm">
                    {t('oilRystadTable.subtitle')}
                </p>
            </div>

            <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-sm">
                    <thead className="bg-muted/50 text-left">
                        <tr>
                            <th className="px-3 py-2 font-medium">
                                {t('oilRystadTable.country')}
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
                            <th className="px-3 py-2 text-right font-medium">
                                Added
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {ROWS.map((row) => (
                            <tr
                                key={row.country}
                                className={
                                    'border-t ' +
                                    (row.kind === 'total'
                                        ? 'bg-muted font-bold'
                                        : row.kind === 'subtotal'
                                          ? 'bg-muted/50 font-semibold'
                                          : '')
                                }
                            >
                                <td className="px-3 py-2">{row.country}</td>
                                {row.values.map((value, index) => (
                                    <td
                                        key={index}
                                        className="px-3 py-2 text-right tabular-nums"
                                    >
                                        {value}
                                    </td>
                                ))}
                                <td className="px-3 py-2 text-right tabular-nums">
                                    {formatAdded(row.added)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <dl className="space-y-1 text-sm">
                <div>
                    <dt className="inline font-semibold">1P : </dt>
                    <dd className="inline">{t('oilRystadTable.def1P')}</dd>
                </div>
                <div>
                    <dt className="inline font-semibold">2P : </dt>
                    <dd className="inline">{t('oilRystadTable.def2P')}</dd>
                </div>
                <div>
                    <dt className="inline font-semibold">2PC : </dt>
                    <dd className="inline">{t('oilRystadTable.def2PC')}</dd>
                </div>
                <div>
                    <dt className="inline font-semibold">2PCX : </dt>
                    <dd className="inline">{t('oilRystadTable.def2PCX')}</dd>
                </div>
            </dl>

            <p className="text-muted-foreground text-xs">
                {t('oilRystadTable.source')} {t('oilRystadTable.note')}
            </p>
        </section>
    );
}
