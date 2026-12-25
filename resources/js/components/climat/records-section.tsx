import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { anomalyColor } from './colors';
import type { ClimatData } from './types';

export default function RecordsSection({
    records,
}: {
    records: ClimatData['records'];
}) {
    const { t } = useTranslation('climat');

    return (
        <section>
            <h2 className="mb-1 text-lg font-semibold">{t('records.title')}</h2>
            <p className="text-muted-foreground mb-4 text-sm">
                {t('records.subtitle')}
            </p>

            <div className="grid gap-4 sm:grid-cols-3">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm">
                            {t('records.hottestMonths')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ol className="space-y-2 text-sm">
                            {records.hottestMonthsLast5Years.map((month) => (
                                <li
                                    key={`${month.year}-${month.month}`}
                                    className="flex items-baseline justify-between gap-2"
                                >
                                    <span>
                                        {month.rank}. {month.label}
                                    </span>
                                    <span
                                        className="font-mono font-semibold"
                                        style={{
                                            color: anomalyColor(
                                                month.anomaly18501900,
                                            ),
                                        }}
                                    >
                                        {month.anomaly18501900 >= 0 ? '+' : ''}
                                        {month.anomaly18501900.toFixed(2)}
                                        &nbsp;°C
                                    </span>
                                </li>
                            ))}
                        </ol>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm">
                            {t('records.hottestDays')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ol className="space-y-2 text-sm">
                            {records.hottestDaysAllTime.map((day) => (
                                <li
                                    key={day.date}
                                    className="flex items-baseline justify-between gap-2"
                                >
                                    <span>
                                        {day.rank}. {day.dateLabel}
                                    </span>
                                    <span
                                        className="font-mono font-semibold"
                                        style={{
                                            color: anomalyColor(
                                                day.anomaly18501900,
                                            ),
                                        }}
                                    >
                                        {day.anomaly18501900 >= 0 ? '+' : ''}
                                        {day.anomaly18501900.toFixed(2)}
                                        &nbsp;°C
                                    </span>
                                </li>
                            ))}
                        </ol>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm">
                            {t('records.coldestDay')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {records.coldestDayLast365Days ? (
                            <p className="flex items-baseline justify-between gap-2 text-sm">
                                <span>
                                    {records.coldestDayLast365Days.dateLabel}
                                </span>
                                <span
                                    className="font-mono font-semibold"
                                    style={{
                                        color: anomalyColor(
                                            records.coldestDayLast365Days
                                                .anomaly18501900,
                                        ),
                                    }}
                                >
                                    {records.coldestDayLast365Days
                                        .anomaly18501900 >= 0
                                        ? '+'
                                        : ''}
                                    {records.coldestDayLast365Days.anomaly18501900.toFixed(
                                        2,
                                    )}
                                    &nbsp;°C
                                </span>
                            </p>
                        ) : (
                            <p className="text-muted-foreground text-sm">
                                {t('records.noData')}
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </section>
    );
}
