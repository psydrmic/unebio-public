import { useEffect, useState } from 'react';

export type DonneesCo2 = {
    greenhouseGases?: { id: string; value: number; year: number; month: number; day: number | null }[];
    co2Annual?: { decades?: { avgChange: number }[] } | null;
};

const AN = 365.25 * 86400000;
const nombre2 = (v: number) => v.toFixed(2).replace('.', ',');

type Jauge = {
    titre: string;
    unite: string;
    min: number;
    max: number;
    limite: number;
    risque: number;
    valeur: number;
};

const JAUGES: Jauge[] = [
    { titre: 'Concentration atmosphérique de CO₂', unite: 'ppm', min: 280, max: 600, limite: 350, risque: 450, valeur: 423 },
    { titre: 'Forçage radiatif anthropique total au sommet de l’atmosphère', unite: 'W/m²', min: 0, max: 4, limite: 1, risque: 1.5, valeur: 2.97 },
];

const fr = (v: number) => String(v).replace('.', ',');

function JaugeSimple({ j }: { j: Jauge }) {
    const pct = (v: number) => `${((v - j.min) / (j.max - j.min)) * 100}%`;

    return (
        <div className="space-y-1">
            <p className="font-medium">{j.titre} ({j.unite})</p>
            <div className="relative pt-4 pb-1">
                <div
                    className="h-5 rounded-full"
                    role="img"
                    aria-label={`${j.titre} : ${fr(j.valeur)} ${j.unite} en 2025, limite planétaire ${fr(j.limite)}, seuil de haut risque ${fr(j.risque)}`}
                    style={{ background: 'linear-gradient(to right,#0f6b3a,#7cc242 22%,#facc15 38%,#f97316 52%,#b91c1c 68%,#7a1f5c 86%,#3b1d6b)' }}
                />
                <span className="absolute top-3 h-7 w-1 -translate-x-1/2 bg-green-700" style={{ left: pct(j.limite) }} />
                <span className="absolute top-3 h-7 w-1 -translate-x-1/2 bg-orange-600" style={{ left: pct(j.risque) }} />
                <span className="absolute top-0 -translate-x-1/2 text-[11px] font-semibold text-green-700" style={{ left: pct(j.limite) }}>{fr(j.limite)}</span>
                <span className="absolute top-0 -translate-x-1/2 text-[11px] font-semibold text-orange-600" style={{ left: pct(j.risque) }}>{fr(j.risque)}</span>
                <span className="absolute top-[1.15rem] size-3.5 -translate-x-1/2 rounded-full border-2 border-gray-800 bg-white" style={{ left: pct(j.valeur) }} />
            </div>
            <p className="text-xs">
                <span className="text-green-700">▍</span> Limite planétaire : {fr(j.limite)} {j.unite} ·{' '}
                <span className="text-orange-600">▍</span> Seuil de haut risque : {fr(j.risque)} {j.unite} ·{' '}
                ○ Valeur 2025 : <strong>{fr(j.valeur)} {j.unite}</strong>
            </p>
        </div>
    );
}

export default function Co2RiskThreshold({ donnees = null }: { donnees?: DonneesCo2 | null }) {
    const co2 = donnees?.greenhouseGases?.find((g) => g.id === 'co2');
    const decennies = donnees?.co2Annual?.decades ?? [];
    const valeur = co2?.value ?? 430.85;
    const depart = co2?.day ? Date.UTC(co2.year, co2.month - 1, co2.day) : Date.UTC(2026, 11, 9);
    const hausse = decennies.length ? decennies[decennies.length - 1].avgChange : 2.62;
    const cible = depart + ((450 - valeur) / hausse) * AN;
    const [maintenant, setMaintenant] = useState(depart);

    useEffect(() => {
        const minuterie = setInterval(() => setMaintenant(Date.now()), 1000);

        return () => clearInterval(minuterie);
    }, []);

    const ms = Math.max(0, cible - maintenant);
    const s = Math.floor((ms % 86400000) / 1000);
    const cases = [
        { v: Math.floor(ms / AN), l: 'années' },
        { v: Math.floor((ms % AN) / 86400000), l: 'jours' },
        { v: Math.floor(s / 3600), l: 'heures' },
        { v: Math.floor((s % 3600) / 60), l: 'minutes' },
        { v: s % 60, l: 'secondes' },
    ];
    const dateTexte = new Date(cible).toLocaleDateString('fr-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
    const dateMesure = new Date(depart).toLocaleDateString('fr-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

    return (
        <section className="space-y-3 text-sm">
            <h2 className="text-lg font-semibold">Seuil de haut risque climatique : 450 ppm de CO₂ atmosphérique</h2>
            <p>
                Le seuil de 450 ppm constitue une limite supérieure de la zone d’incertitude associée à la limite planétaire du changement climatique. Son franchissement placerait la concentration atmosphérique de CO₂ dans une zone de risque particulièrement préoccupante pour la stabilité du système terrestre.
            </p>
            <p>
                Les conséquences potentielles comprennent l’aggravation des vagues de chaleur, les perturbations agricoles, l’acidification des océans, la fonte des glaces, l’élévation du niveau marin et la déstabilisation de certains écosystèmes.
            </p>
            <p>
                Il ne s’agit pas d’un seuil instantané d’effondrement planétaire, mais d’un indicateur scientifique de risque croissant.
            </p>
            {JAUGES.map((j) => <JaugeSimple key={j.unite} j={j} />)}
            <div className="space-y-2 rounded-md border p-4">
                <p className="font-medium">Compteur : temps restant avant 450 ppm au rythme actuel</p>
                <div className="grid grid-cols-5 gap-2 text-center">
                    {cases.map(({ v, l }) => (
                        <div key={l}>
                            <p className="font-mono text-2xl font-bold tabular-nums">{v}</p>
                            <p className="text-muted-foreground text-xs">{l}</p>
                        </div>
                    ))}
                </div>
                <p>Date estimée : <strong>{dateTexte}</strong>.</p>
                <p className="text-muted-foreground text-xs">
                    Calcul : (450 ppm − {nombre2(valeur)} ppm) ÷ {nombre2(hausse)} ppm par an, à partir du {dateMesure}. Les {nombre2(valeur)} ppm sont la moyenne quotidienne de Mauna Loa (Hawaï) ; {nombre2(hausse)} ppm par an est la hausse moyenne de la dernière période de ton tableau annuel. C’est une extrapolation linéaire, et non une prévision : la hausse varie d’une année à l’autre (de +1,75 ppm en 2011 à +3,53 ppm en 2024), et le calcul ne tient pas compte du cycle saisonnier.
                </p>
            </div>
            <p className="text-muted-foreground text-xs">
                Les échelles des jauges sont schématiques : seules les positions relatives des valeurs sont à lire. Source : Planetary Health Check 2025, Institut de Potsdam (PIK), licence CC BY 4.0.
            </p>
        </section>
    );
}
