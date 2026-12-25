import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { anomalyColor } from './colors';
import type { ClimatData } from './types';

const PARIS_THRESHOLD = 1.5;
// Toujours "1.5" (jamais "1,5"), quelle que soit la locale : contrairement
// à toLocaleString(), .toFixed() ne dépend pas des données ICU du runtime,
// qui diffèrent entre le rendu serveur (Node) et le navigateur du visiteur
// — un tel écart casse l'hydratation React (texte différent SSR/client).
const PARIS_THRESHOLD_LABEL = PARIS_THRESHOLD.toFixed(1);

export default function AnomalyIndicator({
    lastRecord,
}: {
    lastRecord: ClimatData['lastRecord'];
}) {
    const { t } = useTranslation('climat');
    const value = lastRecord.anomaly18501900;
    const aboveThreshold = value >= PARIS_THRESHOLD;

    return (
        <Card className="border-2">
            <CardContent className="flex flex-col items-center gap-3 px-4 text-center sm:px-6">
                <p className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
                    {t('indicator.eyebrow')}
                </p>

                <p
                    className="text-5xl font-black tracking-tight sm:text-6xl md:text-7xl"
                    style={{ color: anomalyColor(value) }}
                >
                    {value >= 0 ? '+' : ''}
                    {value.toFixed(2)}&nbsp;°C
                </p>

                <p className="text-muted-foreground max-w-md text-sm">
                    {t('indicator.subtitle')}
                </p>

                <Badge
                    variant={aboveThreshold ? 'destructive' : 'secondary'}
                    className="h-auto max-w-full text-wrap whitespace-normal"
                >
                    {aboveThreshold
                        ? t('indicator.aboveThreshold', {
                              threshold: PARIS_THRESHOLD_LABEL,
                          })
                        : t('indicator.belowThreshold', {
                              threshold: PARIS_THRESHOLD_LABEL,
                          })}
                </Badge>

                <p className="text-muted-foreground text-xs">
                    {t('indicator.dataDate', { date: lastRecord.dateLabel })}
                </p>
                <p className="text-muted-foreground max-w-md text-xs">
                    {t('indicator.lagNote')}
                </p>
            </CardContent>
        </Card>
    );
}
