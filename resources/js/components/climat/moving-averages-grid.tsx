import { useTranslation } from 'react-i18next';
import { Card, CardContent } from '@/components/ui/card';
import { anomalyColor } from './colors';
import type { MovingAverage } from './types';

export default function MovingAveragesGrid({
    movingAverages,
}: {
    movingAverages: MovingAverage[];
}) {
    const { t } = useTranslation('climat');

    return (
        <section>
            <h2 className="mb-1 text-lg font-semibold">
                {t('movingAverages.title')}
            </h2>
            <p className="text-muted-foreground mb-4 text-sm">
                {t('movingAverages.subtitle')}
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {movingAverages.map((average) => (
                    <Card key={average.days} className="py-4">
                        <CardContent className="px-4">
                            <p className="text-muted-foreground text-xs font-medium">
                                {average.label}
                            </p>
                            <p
                                className="mt-1 text-2xl font-bold"
                                style={{
                                    color: anomalyColor(
                                        average.anomaly18501900,
                                    ),
                                }}
                            >
                                {average.anomaly18501900 >= 0 ? '+' : ''}
                                {average.anomaly18501900.toFixed(2)}&nbsp;°C
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </section>
    );
}
