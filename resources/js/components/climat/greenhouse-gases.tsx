import { useTranslation } from 'react-i18next';
import type { GreenhouseGas } from '@/components/climat/types';

const SOURCE_URL = 'https://gml.noaa.gov/ccgg/trends/';

// Formatage manuel (et non toLocaleString) pour que le SSR et
// l'hydratation produisent exactement le même texte.
function format(value: number, signed: boolean): string {
    const abs = Math.abs(value).toFixed(2).replace('.', ',');
    const sign = value < 0 ? '−' : signed ? '+' : '';

    return `${sign}${abs}`;
}

export default function GreenhouseGases({ gases }: { gases: GreenhouseGas[] }) {
    const { t } = useTranslation('climat');

    if (gases.length === 0) {
        return null;
    }

    return (
        <section className="space-y-4">
            <div>
                <h2 className="mb-1 text-lg font-semibold sm:text-xl">
                    {t('gases.title')}
                </h2>
                <p className="text-muted-foreground text-sm">
                    {t('gases.subtitle')}
                </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {gases.map((gas) => {
                    const change =
                        gas.previousYear === null
                            ? null
                            : gas.value - gas.previousYear;

                    return (
                        <div key={gas.id} className="rounded-lg border p-4">
                            <p className="font-semibold">
                                {t(`gases.${gas.id}.name`)}
                            </p>
                            <p className="text-muted-foreground text-xs">
                                {t(`gases.${gas.id}.scope`)}
                            </p>
                            <p className="mt-2 text-3xl font-bold tabular-nums">
                                {format(gas.value, false)}{' '}
                                <span className="text-lg font-semibold">
                                    {gas.unit}
                                </span>
                            </p>
                            <p className="text-muted-foreground mt-1 text-xs">
                                {t('gases.dataDate', { date: gas.periodLabel })}
                            </p>
                            {change !== null && (
                                <p className="mt-2 text-sm">
                                    {t('gases.yearChange', {
                                        value: format(change, true),
                                        unit: gas.unit,
                                    })}
                                </p>
                            )}
                        </div>
                    );
                })}
            </div>

            <p className="text-muted-foreground text-xs">{t('gases.note')}</p>
            <p className="text-muted-foreground text-xs">
                {t('gases.source')}{' '}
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
