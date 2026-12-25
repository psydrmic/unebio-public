import { useTranslation } from 'react-i18next';
import type { Nino34 } from '@/components/climat/types';

const SOURCE_URL = 'https://github.com/hausfath/climate-dashboard';

// Formatage manuel (et non toLocaleString) pour que le SSR et
// l'hydratation produisent exactement le même texte.
function format(value: number, signed: boolean): string {
    const abs = Math.abs(value).toFixed(2).replace('.', ',');
    const sign = value < 0 ? '−' : signed ? '+' : '';

    return `${sign}${abs} °C`;
}

export default function Nino34Card({ nino34 }: { nino34: Nino34 | null }) {
    const { t } = useTranslation('climat');

    if (!nino34 || nino34.anomaly === null) {
        return null;
    }

    const weekChange =
        nino34.anomalyWeekAgo === null
            ? null
            : nino34.anomaly - nino34.anomalyWeekAgo;

    const stats: [string, string | null][] = [
        [
            'nino34.sstLabel',
            nino34.sst === null ? null : format(nino34.sst, false),
        ],
        [
            'nino34.roniLabel',
            nino34.roni === null ? null : format(nino34.roni, true),
        ],
        [
            'nino34.weekChangeLabel',
            weekChange === null ? null : format(weekChange, true),
        ],
    ];

    return (
        <section className="space-y-4">
            <div>
                <h2 className="mb-1 text-lg font-semibold sm:text-xl">
                    {t('nino34.title')}
                </h2>
                <p className="text-muted-foreground text-sm">
                    {t('nino34.subtitle')}
                </p>
            </div>

            <div className="rounded-lg border p-6 text-center">
                <p className="text-muted-foreground mb-2 text-sm">
                    {t('nino34.anomalyLabel')}
                </p>
                <p
                    className={
                        'text-4xl font-bold tabular-nums sm:text-6xl ' +
                        (nino34.anomaly >= 0 ? 'text-red-600' : 'text-blue-600')
                    }
                >
                    {format(nino34.anomaly, true)}
                </p>
                <p className="text-muted-foreground mt-2 text-xs">
                    {t('nino34.dataDate', { date: nino34.dateLabel })}
                </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {stats.map(([label, value]) =>
                    value === null ? null : (
                        <div
                            key={label}
                            className="rounded-lg border p-3 text-center"
                        >
                            <p className="text-muted-foreground text-xs">
                                {t(label)}
                            </p>
                            <p className="text-xl font-semibold tabular-nums">
                                {value}
                            </p>
                        </div>
                    ),
                )}
            </div>

            <p className="text-muted-foreground text-xs">{t('nino34.note')}</p>
            <p className="text-muted-foreground text-xs">
                {t('nino34.source')}{' '}
                <a
                    href={SOURCE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all underline underline-offset-2"
                >
                    {SOURCE_URL}
                </a>
            </p>
        </section>
    );
}
