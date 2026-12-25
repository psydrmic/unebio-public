type Ligne = { month: string; net: number; net12: number | null };
export type DonneesEei = {
    energyImbalance?: {
        rows: Ligne[];
        latest12: number | null;
        previous12: number | null;
        decades: { label: string; mean: number; months: number }[];
        first: string;
        last: string;
    } | null;
};

const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const W = 800, H = 320, L = 44, R = 12, T = 12, B = 30;
const fr = (v: number) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(2).replace('.', ',')}`;
const nom = (m: string) => `${MOIS[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}`;

export default function EnergyImbalance({ donnees = null }: { donnees?: DonneesEei | null }) {
    const e = donnees?.energyImbalance;

    if (!e || e.rows.length < 24) {
        return null;
    }

    const n = e.rows.length;
    const valeurs = e.rows.map((r) => r.net);
    const ymin = Math.floor(Math.min(...valeurs) / 2) * 2;
    const ymax = Math.ceil(Math.max(...valeurs) / 2) * 2;
    const x = (i: number) => L + (i / (n - 1)) * (W - L - R);
    const y = (v: number) => T + (1 - (v - ymin) / (ymax - ymin)) * (H - T - B);
    const mensuel = e.rows.map((r, i) => `${x(i).toFixed(1)},${y(r.net).toFixed(1)}`).join(' ');
    const lisse = e.rows.flatMap((r, i) => (r.net12 === null ? [] : [`${x(i).toFixed(1)},${y(r.net12).toFixed(1)}`])).join(' ');
    const graduations = Array.from({ length: (ymax - ymin) / 2 + 1 }, (_, k) => ymin + k * 2);

    return (
        <section className="space-y-3 text-sm">
            <h2 className="text-lg font-semibold">Déséquilibre énergétique de la Terre</h2>
            <p>
                Le déséquilibre énergétique est la différence entre l’énergie solaire absorbée par la Terre et l’énergie qu’elle renvoie vers l’espace sous forme de rayonnement infrarouge. Une valeur positive signifie que la planète accumule de la chaleur.
            </p>
            {e.latest12 !== null && (
                <p>
                    Moyenne des 12 derniers mois (jusqu’en {nom(e.last)}) : <strong>{fr(e.latest12)} W/m²</strong>
                    {e.previous12 !== null && <> contre {fr(e.previous12)} W/m² pour les 12 mois précédents</>}.
                </p>
            )}
            <svg viewBox={`0 0 ${W} ${H}`} role="img" className="w-full" aria-label="Déséquilibre énergétique mensuel de la Terre et moyenne sur 12 mois, en W/m²">
                {graduations.map((v) => (
                    <g key={v}>
                        <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="currentColor" opacity={v === 0 ? 0.6 : 0.15} />
                        <text x={L - 6} y={y(v) + 4} textAnchor="end" fontSize="11" fill="currentColor">{v}</text>
                    </g>
                ))}
                <polyline points={mensuel} fill="none" stroke="currentColor" strokeWidth="1" opacity={0.35} />
                <polyline points={lisse} fill="none" stroke="#f97316" strokeWidth="2.5" />
                {e.rows.map((r, i) => (r.month.endsWith('-01') && Number(r.month.slice(0, 4)) % 4 === 0 ? (
                    <text key={r.month} x={x(i)} y={H - 10} textAnchor="middle" fontSize="11" fill="currentColor">{r.month.slice(0, 4)}</text>
                ) : null))}
            </svg>
            <p className="text-muted-foreground text-xs">
                Trait fin : valeur mensuelle. Trait orange : moyenne sur 12 mois. Unité : W/m², ciel réel (all-sky), au sommet de l’atmosphère. La variation d’un mois à l’autre est surtout saisonnière.
            </p>
            <div className="overflow-x-auto rounded-md border">
                <table className="w-full">
                    <thead className="bg-muted text-left">
                        <tr><th className="px-3 py-2">Période</th><th className="px-3 py-2">Déséquilibre moyen (W/m²)</th><th className="px-3 py-2">Mois</th></tr>
                    </thead>
                    <tbody>
                        {e.decades.map((d) => (
                            <tr key={d.label} className="border-t">
                                <td className="px-3 py-1.5">{d.label}</td>
                                <td className="px-3 py-1.5 font-mono">{fr(d.mean)}</td>
                                <td className="px-3 py-1.5">{d.months}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className="text-muted-foreground text-xs">
                Source : NASA CERES EBAF-TOA, édition 4.2.1 (Loeb et collaborateurs, 2018, doi:10.1175/JCLI-D-17-0208.1). Les moyennes mondiales mensuelles sont issues du fichier préparé par le projet earthindicators (github.com/tsjuri/earthindicators). Moyennes sur 12 mois et par période calculées par l’observatoire. Données de {nom(e.first)} à {nom(e.last)}.
            </p>
        </section>
    );
}
