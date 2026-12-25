import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { remaining } from '@/components/climat/countdown-utils';
import type { Remaining } from '@/components/climat/countdown-utils';

// Réserves 2P (prouvées + probables) : 656 milliards de barils.
// Production de 2024 selon Rystad Energy : 30,1 milliards de barils par an.
// Le compteur part du 26 août 2025 (publication de l'étude Rystad).
const RESERVES_2P_GB = 656;
const PRODUCTION_GB_PER_YEAR = 30.1;
const DAY_MS = 86_400_000;

const REFERENCE = Date.UTC(2025, 7, 26, 0, 0, 0);
const YEARS_AT_CURRENT_RATE = RESERVES_2P_GB / PRODUCTION_GB_PER_YEAR;
const DEPLETION = REFERENCE + YEARS_AT_CURRENT_RATE * 365 * DAY_MS;

export default function OilCountdown2P() {
    const { t } = useTranslation('climat');

    // null au rendu serveur et à l'hydratation : évite tout écart entre
    // le SSR et le client, puisque le temps restant change chaque seconde.
    const [now, setNow] = useState<number | null>(null);

    useEffect(() => {
        setNow(Date.now());
        const id = window.setInterval(() => setNow(Date.now()), 1000);

        return () => window.clearInterval(id);
    }, []);

    const left = now === null ? null : remaining(now, DEPLETION);

    const units: [keyof Remaining, string][] = [
        ['years', 'oilCountdown.years'],
        ['months', 'oilCountdown.months'],
        ['days', 'oilCountdown.days'],
        ['hours', 'oilCountdown.hours'],
        ['minutes', 'oilCountdown.minutes'],
        ['seconds', 'oilCountdown.seconds'],
    ];

    return (
        <section className="space-y-4">
            <div>
                <h2 className="mb-1 text-lg font-semibold sm:text-xl">
                    {t('oilCountdown2P.title')}
                </h2>
                <p className="text-muted-foreground text-sm">
                    {t('oilCountdown2P.subtitle')}
                </p>
            </div>

            <div role="timer" className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                {units.map(([key, label]) => (
                    <div
                        key={key}
                        className="rounded-lg border p-3 text-center"
                    >
                        <p className="text-2xl font-bold tabular-nums sm:text-3xl">
                            {left === null ? '—' : left[key]}
                        </p>
                        <p className="text-muted-foreground text-xs">
                            {t(label)}
                        </p>
                    </div>
                ))}
            </div>

            <p className="text-sm">
                {t('oilCountdown2P.estimate', {
                    years: YEARS_AT_CURRENT_RATE.toFixed(1).replace('.', ','),
                    year: new Date(DEPLETION).getUTCFullYear(),
                })}
            </p>
            <p className="text-muted-foreground text-xs">
                {t('oilCountdown2P.method')}
            </p>
            <p className="text-muted-foreground text-xs">
                {t('oilCountdown2P.caveat')}
            </p>

            <div className="space-y-2 pt-2 text-sm">
                <h3 className="font-semibold">
                    {t('oilCountdown2P.explainTitle')}
                </h3>
                <p>{t('oilCountdown2P.explainIntro')}</p>
                <ul className="list-disc space-y-1 pl-5">
                    <li>
                        <strong>{t('oilCountdown2P.provenLabel')}</strong>
                        {' : '}
                        {t('oilCountdown2P.provenText')}
                    </li>
                    <li>
                        <strong>{t('oilCountdown2P.probableLabel')}</strong>
                        {' : '}
                        {t('oilCountdown2P.probableText')}
                    </li>
                </ul>
                <p>{t('oilCountdown2P.explainConclusion')}</p>
            </div>
        </section>
    );
}
