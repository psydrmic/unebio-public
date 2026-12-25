import { useEffect, useMemo, useState } from 'react';

type PopulationCounterProps = {
    /**
     * Population de départ estimée au 1er janvier 2026.
     * Remplacer cette valeur lorsque vous actualisez votre référence statistique.
     */
    basePopulation?: number;
    /** Croissance annuelle nette estimée (naissances - décès - migration nette). */
    annualGrowth?: number;
};

const DEFAULT_POPULATION_2026 = 8_300_678_395;
const DEFAULT_ANNUAL_GROWTH = 0.008;

// Compteur indicatif : interpolation linéaire d'une estimation annuelle.
// Ce n'est pas un décompte en temps réel des naissances et des décès.
export default function PopulationMondiale({
    basePopulation = DEFAULT_POPULATION_2026,
    annualGrowth = DEFAULT_ANNUAL_GROWTH,
}: PopulationCounterProps) {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 1000);
        return () => window.clearInterval(timer);
    }, []);

    const population = useMemo(() => {
        const startOfYear = new Date(new Date(now).getFullYear(), 0, 1).getTime();
        const elapsedYears = (now - startOfYear) / (365.2425 * 24 * 60 * 60 * 1000);
        const year = new Date(now).getFullYear();

        // La valeur de base correspond à 2026. Pour les années suivantes,
        // elle est projetée avec le taux annuel configuré.
        const yearsFrom2026 = year - 2026 + elapsedYears;
        return Math.round(basePopulation * Math.pow(1 + annualGrowth, yearsFrom2026));
    }, [now, basePopulation, annualGrowth]);

    const formattedPopulation = new Intl.NumberFormat('fr-CA').format(population);

    return (
        <section
            id="population-mondiale"
            className="my-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900"
            aria-labelledby="population-mondiale-title"
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2
                    id="population-mondiale-title"
                    className="text-lg font-semibold text-slate-900 dark:text-slate-100"
                >
                    Population mondiale
                </h2>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                    Estimation évolutive
                </span>
            </div>

            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                Population mondiale estimée
            </p>

            <output
                className="mt-1 block break-all text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
                aria-live="off"
                aria-atomic="true"
            >
                {formattedPopulation}
            </output>

            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                Projection indicative calculée à partir d'une population de référence
                et d'un taux annuel de croissance nette. Le chiffre évolue chaque
                seconde, mais ne représente pas un comptage instantané des personnes.
            </p>

            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Référence de départ : 1er janvier 2026 · Taux paramétré :{' '}
                {(annualGrowth * 100).toLocaleString('fr-CA', {
                    maximumFractionDigits: 2,
                })}
                % par an.
            </p>
        </section>
    );
}
