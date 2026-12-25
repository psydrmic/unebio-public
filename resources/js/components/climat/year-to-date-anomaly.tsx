import { useTranslation } from 'react-i18next';
import type { YearToDate } from '@/components/climat/types';

// Même notation que l'indicateur d'anomalie du dessus (point décimal).
function format(value: number): string {
    const abs = Math.abs(value).toFixed(2);
    const sign = value < 0 ? '−' : '+';

    return `${sign}${abs} °C`;
}

export default function YearToDateAnomaly({
    yearToDate,
}: {
    yearToDate: YearToDate | null;
}) {
    const { t } = useTranslation('climat');

    if (!yearToDate) {
        return null;
    }

    const color = yearToDate.mean >= 0 ? 'text-red-600' : 'text-blue-600';

    return (
        <section className="rounded-xl border p-6 text-center shadow-sm">
            <p className="text-muted-foreground mb-2 text-sm tracking-wide uppercase">
                {t('yearToDate.eyebrow', { year: yearToDate.year })}
            </p>
            <p
                className={`text-4xl font-bold tabular-nums sm:text-5xl ${color}`}
            >
                {format(yearToDate.mean)}
            </p>
            <p className="text-muted-foreground mx-auto mt-3 max-w-md text-sm">
                {t('yearToDate.subtitle', {
                    from: yearToDate.fromLabel,
                    to: yearToDate.toLabel,
                    days: yearToDate.days,
                })}
            </p>
            {yearToDate.previousYear && (
                <p className="mt-3 text-sm">
                    {t('yearToDate.previousYear', {
                        year: yearToDate.previousYear.year,
                        value: format(yearToDate.previousYear.mean),
                    })}
                </p>
            )}
            <p className="text-muted-foreground mx-auto mt-3 max-w-md text-xs">
                {t('yearToDate.partialNote')}
            </p>
        </section>
    );
}
