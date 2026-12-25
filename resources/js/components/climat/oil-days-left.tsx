import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

// Même fin estimée que le compteur Rystad : 26 août 2039
// (14 ans après la publication du 26 août 2025).
const DEPLETION = Date.UTC(2039, 7, 26, 0, 0, 0);
const DAY_MS = 86_400_000;

// Espace insécable comme séparateur de milliers (ex. « 4 651 »).
function formatNumber(value: number): string {
    return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
}

export default function OilDaysLeft() {
    const { t } = useTranslation('climat');

    // null au rendu serveur et à l'hydratation : évite tout écart entre
    // le SSR et le client.
    const [now, setNow] = useState<number | null>(null);

    useEffect(() => {
        setNow(Date.now());
        const id = window.setInterval(() => setNow(Date.now()), 1000);

        return () => window.clearInterval(id);
    }, []);

    const days =
        now === null
            ? null
            : Math.max(0, Math.floor((DEPLETION - now) / DAY_MS));

    const categories = [
        ['row1Category', 'row1Probability'],
        ['row2Category', 'row2Probability'],
        ['row3Category', 'row3Probability'],
    ] as const;

    return (
        <section className="space-y-6">
            <div className="rounded-lg border p-6 text-center">
                <p className="text-muted-foreground mb-2 text-sm">
                    {t('oilProvenReserves.counterTitle')}
                </p>
                <p
                    role="timer"
                    className="text-4xl font-bold tabular-nums sm:text-6xl"
                >
                    {days === null ? '—' : formatNumber(days)}
                </p>
                <p className="text-muted-foreground mt-1 text-sm">
                    {t('oilProvenReserves.daysLabel')}
                </p>
            </div>

            <div className="space-y-3 text-sm">
                <h2 className="text-lg font-semibold sm:text-xl">
                    {t('oilProvenReserves.title')}
                </h2>
                <p>{t('oilProvenReserves.p1')}</p>
                <p>{t('oilProvenReserves.p2')}</p>
                <p>{t('oilProvenReserves.p3')}</p>
                <p>{t('oilProvenReserves.p4')}</p>
                <p>{t('oilProvenReserves.p5')}</p>
                <p>{t('oilProvenReserves.p6')}</p>
                <p>{t('oilProvenReserves.p7')}</p>
            </div>

            <div>
                <h3 className="mb-2 font-semibold">
                    {t('oilProvenReserves.tableTitle')}
                </h3>
                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="px-3 py-2 font-medium">
                                    {t('oilProvenReserves.colCategory')}
                                </th>
                                <th className="px-3 py-2 font-medium">
                                    {t('oilProvenReserves.colProbability')}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {categories.map(([category, probability]) => (
                                <tr key={category} className="border-t">
                                    <td className="px-3 py-2">
                                        {t(`oilProvenReserves.${category}`)}
                                    </td>
                                    <td className="px-3 py-2">
                                        {t(`oilProvenReserves.${probability}`)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <p className="text-sm">{t('oilProvenReserves.precision')}</p>
        </section>
    );
}
