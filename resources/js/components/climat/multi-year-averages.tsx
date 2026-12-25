import { useTranslation } from 'react-i18next';
import type { MultiYearAverage } from '@/components/climat/types';

// Formatage manuel (et non toLocaleString) pour que le SSR et
// l'hydratation produisent exactement le même texte.
function formatAnomaly(value: number): string {
    const abs = Math.abs(value).toFixed(3).replace('.', ',');

    return `${value >= 0 ? '+' : '−'}${abs} °C`;
}

export default function MultiYearAverages({
    averages,
}: {
    averages: MultiYearAverage[];
}) {
    const { t } = useTranslation('climat');

    if (averages.length === 0) {
        return null;
    }

    return (
        <section>
            <h2 className="mb-1 text-lg font-semibold sm:text-xl">
                {t('multiYear.title')}
            </h2>
            <p className="text-muted-foreground mb-4 text-sm">
                {t('multiYear.subtitle')}
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {averages.map((average) => (
                    <div key={average.years} className="rounded-lg border p-3">
                        <p className="text-muted-foreground text-xs">
                            {t('multiYear.label', { years: average.years })}
                        </p>
                        <p className="text-xl font-semibold tabular-nums">
                            {formatAnomaly(average.anomaly18501900)}
                        </p>
                    </div>
                ))}
            </div>
        </section>
    );
}
