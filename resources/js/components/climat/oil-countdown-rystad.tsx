import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

// Rystad Energy (publié le 26 août 2025, données de 2024) : les réserves
// prouvées (P1) couvrent environ 14 ans de production au rythme actuel.
const DEPLETION = Date.UTC(2039, 7, 26, 0, 0, 0);

const SOURCE_URL = 'https://dieselnet.com/news/2025/08rystad.php';

type Remaining = {
    years: number;
    months: number;
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
};

function remaining(now: number, target: number): Remaining {
    if (target <= now) {
        return {
            years: 0,
            months: 0,
            days: 0,
            hours: 0,
            minutes: 0,
            seconds: 0,
        };
    }

    const a = new Date(now);
    const b = new Date(target);

    let years = b.getUTCFullYear() - a.getUTCFullYear();
    let months = b.getUTCMonth() - a.getUTCMonth();
    let days = b.getUTCDate() - a.getUTCDate();
    let hours = b.getUTCHours() - a.getUTCHours();
    let minutes = b.getUTCMinutes() - a.getUTCMinutes();
    let seconds = b.getUTCSeconds() - a.getUTCSeconds();

    if (seconds < 0) {
        seconds += 60;
        minutes -= 1;
    }
    if (minutes < 0) {
        minutes += 60;
        hours -= 1;
    }
    if (hours < 0) {
        hours += 24;
        days -= 1;
    }
    if (days < 0) {
        days += new Date(
            Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), 0),
        ).getUTCDate();
        months -= 1;
    }
    if (months < 0) {
        months += 12;
        years -= 1;
    }

    return { years, months, days, hours, minutes, seconds };
}

export default function OilCountdownRystad() {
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
                    {t('oilCountdownRystad.title')}
                </h2>
                <p className="text-muted-foreground text-sm">
                    {t('oilCountdownRystad.subtitle')}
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
                {t('oilCountdownRystad.estimate', {
                    year: new Date(DEPLETION).getUTCFullYear(),
                })}
            </p>
            <p className="text-sm">{t('oilCountdownRystad.discoveries')}</p>
            <p className="text-muted-foreground text-xs">
                {t('oilCountdownRystad.method')}{' '}
                <a
                    href={SOURCE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all underline underline-offset-2"
                >
                    {SOURCE_URL}
                </a>
            </p>
            <p className="text-muted-foreground text-xs">
                {t('oilCountdownRystad.caveat')}
            </p>
        </section>
    );
}
