export type Ligne = {
    month: string;
    observed: number | null;
    median: number | null;
    p05: number | null;
    p25: number | null;
    p75: number | null;
    p95: number | null;
};
export type Plume = { fileDate: string | null; rows: Ligne[] };

const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const W = 800, H = 340, L = 44, R = 12, T = 12, B = 36;

const fr = (v: number | null) => (v === null ? '—' : `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(2).replace('.', ',')}`);
const nom = (m: string) => `${MOIS[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}`;

export default function Nino34Plume({ plume }: { plume: Plume | null }) {
    const rows = plume?.rows ?? [];

    if (rows.length < 2) {
        return null;
    }

    const n = rows.length;
    const valeurs = rows.flatMap((r) => [r.observed, r.median, r.p05, r.p95]).filter((v): v is number => v !== null);
    const ymin = Math.floor(Math.min(-1, ...valeurs));
    const ymax = Math.ceil(Math.max(1, ...valeurs));
    const x = (i: number) => L + (i / (n - 1)) * (W - L - R);
    const y = (v: number) => T + (1 - (v - ymin) / (ymax - ymin)) * (H - T - B);

    const ligne = (cle: 'observed' | 'median') =>
        rows.flatMap((r, i) => (r[cle] === null ? [] : [`${x(i).toFixed(1)},${y(r[cle] as number).toFixed(1)}`])).join(' ');

    const bande = (bas: 'p05' | 'p25', haut: 'p95' | 'p75') => {
        const idx = rows.map((r, i) => i).filter((i) => rows[i][bas] !== null && rows[i][haut] !== null);
        const dessus = idx.map((i) => `${x(i).toFixed(1)},${y(rows[i][haut] as number).toFixed(1)}`);
        const dessous = [...idx].reverse().map((i) => `${x(i).toFixed(1)},${y(rows[i][bas] as number).toFixed(1)}`);

        return `M${[...dessus, ...dessous].join(' L')} Z`;
    };

    const observes = rows.filter((r) => r.observed !== null);
    const dernier = observes[observes.length - 1];
    const prevus = rows.filter((r) => r.median !== null);
    const sommet = prevus.length ? prevus.reduce((a, b) => ((b.median as number) > (a.median as number) ? b : a)) : null;
    const graduations = Array.from({ length: ymax - ymin + 1 }, (_, k) => ymin + k);

    return (
        <section className="space-y-3 text-sm">
            <h2 className="text-lg font-semibold">Tendance et prévisions d’El Niño (Niño 3.4, indice ONI)</h2>
            <p>
                {dernier && <>Dernière valeur observée : <strong>{fr(dernier.observed)} °C</strong> ({nom(dernier.month)}). </>}
                {sommet && <>Le sommet de la prévision médiane est de <strong>{fr(sommet.median)} °C</strong> ({nom(sommet.month)}), avec un intervalle de {fr(sommet.p05)} à {fr(sommet.p95)} °C (5e au 95e percentile).</>}
            </p>
            <svg viewBox={`0 0 ${W} ${H}`} role="img" className="w-full" aria-label="Graphique de l’indice ONI observé et prévu pour Niño 3.4">
                {graduations.map((v) => (
                    <g key={v}>
                        <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="currentColor" opacity={v === 0 ? 0.5 : 0.15} />
                        <text x={L - 6} y={y(v) + 4} textAnchor="end" fontSize="11" fill="currentColor">{v}</text>
                    </g>
                ))}
                {[0.5, -0.5].map((v) => (
                    <line key={v} x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="currentColor" strokeDasharray="5 4" opacity={0.5} />
                ))}
                <text x={W - R - 4} y={y(0.5) - 4} textAnchor="end" fontSize="10" fill="currentColor">Seuil El Niño +0,5</text>
                <text x={W - R - 4} y={y(-0.5) + 12} textAnchor="end" fontSize="10" fill="currentColor">Seuil La Niña −0,5</text>
                <path d={bande('p05', 'p95')} fill="#f97316" opacity={0.15} />
                <path d={bande('p25', 'p75')} fill="#f97316" opacity={0.3} />
                <polyline points={ligne('median')} fill="none" stroke="#f97316" strokeWidth="2.5" strokeDasharray="6 3" />
                <polyline points={ligne('observed')} fill="none" stroke="currentColor" strokeWidth="2.5" />
                {rows.map((r, i) => (i % 3 === 0 ? (
                    <text key={r.month} x={x(i)} y={H - 14} textAnchor="middle" fontSize="11" fill="currentColor">{nom(r.month)}</text>
                ) : null))}
            </svg>
            <p className="text-muted-foreground text-xs">
                Trait plein : indice observé. Pointillés orange : médiane des modèles. Bandes orange : 25e-75e percentile (foncée) et 5e-95e percentile (claire). Les modèles ont un poids égal, quelle que soit la taille de leur ensemble, et les mois couverts par moins de 4 modèles sont exclus.
            </p>
            <details>
                <summary className="cursor-pointer font-medium">Afficher les valeurs</summary>
                <div className="mt-2 max-h-96 overflow-auto rounded-md border">
                    <table className="w-full">
                        <thead className="bg-muted sticky top-0 text-left">
                            <tr>
                                {['Mois', 'Observé', 'Médiane', '5e', '25e', '75e', '95e'].map((t) => <th key={t} className="px-3 py-2">{t}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((r) => (
                                <tr key={r.month} className="border-t">
                                    <td className="px-3 py-1.5">{nom(r.month)}</td>
                                    {[r.observed, r.median, r.p05, r.p25, r.p75, r.p95].map((v, k) => <td key={k} className="px-3 py-1.5 font-mono">{fr(v)}</td>)}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </details>
            <p className="text-muted-foreground text-xs">
                Source : Climate Dashboard (hausfath/climate-dashboard), fichier enso_plume_oni.csv{plume?.fileDate ? `, généré le ${plume.fileDate}` : ''}. Valeurs en °C ; l’ONI est une moyenne sur 3 mois, différente de la valeur quotidienne de la carte Niño 3.4 plus haut.
            </p>
        </section>
    );
}
