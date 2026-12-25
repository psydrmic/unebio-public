import { useEffect, useState } from 'react';

const DEPART = Date.UTC(2026, 11, 8, 5); // 8 décembre 2026, 0 h (heure de l'Est)
const AN = 365.25 * 86400000;

const GROUPES: [string, [string, number][]][] = [
    ['Principales ressources', [
        ['Fer', 54], ['Cuivre', 43], ['Nickel', 36], ['Cobalt', 39], ['Lithium', 128],
        ['Terres rares', 218], ['Graphite naturel', 172], ['Bauxite (aluminium)', 66],
        ['Phosphate naturel', 296], ['Potasse', 120],
    ]],
    ['Autres ressources à surveiller', [
        ['Or*', 20], ['Argent*', 25], ['Plomb', 27], ['Zinc', 20], ['Manganèse', 60],
        ['Tungstène', 55], ['Uranium', 65], ['Étain', 20], ['Antimoine', 25], ['Charbon', 100],
    ]],
];

function reste(annees: number, maintenant: number) {
    const ms = Math.max(0, DEPART + annees * AN - maintenant);
    const s = Math.floor((ms % 86400000) / 1000);

    return `${Math.floor(ms / AN)} ans ${Math.floor((ms % AN) / 86400000)} j ${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min ${s % 60} s`;
}

export default function ReserveCountdowns() {
    const [maintenant, setMaintenant] = useState(DEPART);

    useEffect(() => {
        const minuterie = setInterval(() => setMaintenant(Date.now()), 1000);

        return () => clearInterval(minuterie);
    }, []);

    return (
        <section className="space-y-4 text-sm">
            <h2 className="text-lg font-semibold">Durée théorique des réserves naturelles</h2>
            <p>Compteurs établis au 8 décembre 2026 à partir de ratios réserves ÷ production annuelle (référence 2025). Ce ne sont pas des dates prévues d’épuisement.</p>
            {GROUPES.map(([titre, lignes]) => (
                <div key={titre} className="overflow-x-auto rounded-md border">
                    <table className="w-full">
                        <thead className="bg-muted text-left">
                            <tr><th className="px-3 py-2">{titre}</th><th className="px-3 py-2">Durée</th><th className="px-3 py-2">Compteur</th></tr>
                        </thead>
                        <tbody>
                            {lignes.map(([nom, annees]) => (
                                <tr key={nom} className="border-t">
                                    <td className="px-3 py-1.5">{nom}</td>
                                    <td className="px-3 py-1.5 whitespace-nowrap">≈ {annees} ans</td>
                                    <td className="px-3 py-1.5 font-mono whitespace-nowrap tabular-nums">{reste(annees, maintenant)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ))}
            <p>* Ordres de grandeur dépendant des estimations de réserves retenues. La précision à la seconde est illustrative : les découvertes, les technologies, les prix et le recyclage changent ces durées.</p>
            <p><strong>Réserves</strong> : quantités connues économiquement exploitables. <strong>Ressources</strong> : quantités géologiques identifiées, exploitables ou non actuellement. L’acier n’a pas de réserves propres : il est fabriqué à partir de minerai de fer et de matières recyclées.</p>
            <p className="text-muted-foreground text-xs">Sources : USGS, Mineral Commodity Summaries 2026 et statistiques de production 2025 ; Geoscience Australia, tableau 6 ; Our World in Data, production minière 1900-2025.</p>
        </section>
    );
}
