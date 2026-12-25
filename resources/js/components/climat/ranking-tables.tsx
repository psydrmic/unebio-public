import { useTranslation } from 'react-i18next';
import type {
    HottestDay,
    RecentMonthlyAverage,
} from '@/components/climat/types';

// Formatage manuel (et non toLocaleString) pour que le SSR et
// l'hydratation produisent exactement le même texte.
function formatAnomaly(value: number): string {
    const abs = Math.abs(value).toFixed(3).replace('.', ',');

    return `${value >= 0 ? '+' : '−'}${abs} °C`;
}

export default function RankingTables({
    hottestDays,
    recentMonths,
}: {
    hottestDays: HottestDay[];
    recentMonths: RecentMonthlyAverage[];
}) {
    const { t } = useTranslation('climat');

    if (hottestDays.length === 0 && recentMonths.length === 0) {
        return null;
    }

    return (
        <section className="grid gap-8 lg:grid-cols-2">
            {hottestDays.length > 0 && (
                <div className="min-w-0">
                    <h2 className="mb-1 text-lg font-semibold sm:text-xl">
                        {t('tables.hottestDaysTitle')}
                    </h2>
                    <p className="text-muted-foreground mb-3 text-sm">
                        {t('tables.hottestDaysSubtitle')}
                    </p>
                    <div className="overflow-x-auto rounded-lg border">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left">
                                <tr>
                                    <th className="px-3 py-2 font-medium">
                                        {t('tables.rank')}
                                    </th>
                                    <th className="px-3 py-2 font-medium">
                                        {t('tables.date')}
                                    </th>
                                    <th className="px-3 py-2 text-right font-medium">
                                        {t('tables.anomaly')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {hottestDays.map((day) => (
                                    <tr key={day.date} className="border-t">
                                        <td className="px-3 py-2 tabular-nums">
                                            {day.rank}
                                        </td>
                                        <td className="px-3 py-2">
                                            {day.dateLabel}
                                        </td>
                                        <td className="px-3 py-2 text-right font-medium tabular-nums">
                                            {formatAnomaly(day.anomaly18501900)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {recentMonths.length > 0 && (
                <div className="min-w-0">
                    <h2 className="mb-1 text-lg font-semibold sm:text-xl">
                        {t('tables.recentMonthsTitle')}
                    </h2>
                    <p className="text-muted-foreground mb-3 text-sm">
                        {t('tables.recentMonthsSubtitle')}
                    </p>
                    <div className="overflow-x-auto rounded-lg border">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left">
                                <tr>
                                    <th className="px-3 py-2 font-medium">
                                        {t('tables.month')}
                                    </th>
                                    <th className="px-3 py-2 text-right font-medium">
                                        {t('tables.anomaly')}
                                    </th>
                                    <th className="px-3 py-2 text-right font-medium">
                                        {t('tables.daysOfData')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentMonths.map((month) => (
                                    <tr
                                        key={`${month.year}-${month.month}`}
                                        className="border-t"
                                    >
                                        <td className="px-3 py-2 capitalize">
                                            {month.label}
                                        </td>
                                        <td className="px-3 py-2 text-right font-medium tabular-nums">
                                            {formatAnomaly(
                                                month.anomaly18501900,
                                            )}
                                        </td>
                                        <td className="px-3 py-2 text-right tabular-nums">
                                            {month.days}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </section>
    );
}
