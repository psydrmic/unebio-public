// « ## » : titre, « | » : ligne de tableau (la première est l'en-tête).
const TEXTE = `
Rapport au 8 décembre 2026. Les centres de données soutiennent l'intelligence artificielle (IA), les réseaux sociaux, l'infonuagique, les banques, les télécommunications, la recherche et le stockage. Les mesures et estimations doivent être distinguées des projections ; elles varient selon les méthodes.
## Électricité (AIE)
|Indicateur|Chiffre
|Consommation 2024|415 TWh
|Consommation 2025|485 TWh (+17 %)
|Projection 2030|950 TWh
|Part de l'électricité mondiale|Environ 1,7 % en 2025 ; environ 3 % projetée en 2030
|Croissance des centres spécialisés en IA, 2025|+50 %
## Eau (AIE, chaîne d'approvisionnement, 2025)
|Utilisation|Part|Volume
|Refroidissement direct|27 %|239 milliards L
|Production d'électricité|38 %|336 milliards L
|Fabrication et autres|35 %|310 milliards L
|Total|100 %|885 milliards L
Rystad Energy (8 septembre 2026), estimation distincte de la consommation directe :
|Scénario|Volume annuel
|Estimation 2025|222 milliards L
|2030 sans mesures d'économie|644 milliards L
|2030 avec mesures d'atténuation|388 milliards L
## Puissance et capacité (IDCA, 2026)
GW : puissance ou capacité. TWh : électricité consommée sur une période. La méthode de l'IDCA diffère de celle de l'AIE.
|Indicateur|Valeur
|Capacité mondiale estimée|67,7 GW
|Croissance sur deux ans|+36 %
|Part des États-Unis dans la consommation|43 %
|Consommation américaine|29,2 GW
## Émissions (AIE, Energy and AI, 2025)
Émissions indirectes liées à l'électricité, et non sur tout le cycle de vie.
|Indicateur|Valeur
|Émissions indirectes estimées (référence 2024)|180 Mt de CO₂
|Part des émissions mondiales de combustion|Environ 0,5 %
|Croissance projetée d'ici 2030|Près de +80 %
|Part projetée en 2030|Environ 1 %
## Matériaux (McKinsey, Global Materials Perspective 2025)
|Ressource|Quantité par MW
|Acier|59 t
|Cuivre|27 t
|Aluminium|16 t
|Zinc|169 kg
|Terres rares|28,2 kg
|Cobalt|12 kg
|Antimoine|5,5 kg
|Argent|4,9 kg
Estimations propres aux infrastructures étudiées, non universelles.
|Demande mondiale des centres de données|2024|Projection 2030
|Cuivre|291 000 t|1 075 000 t
|Aluminium|172 000 t|637 000 t
|Acier|635 000 t|2 349 000 t
Selon McKinsey, le cuivre des centres de données pourrait atteindre environ 3,3 % de la demande mondiale en 2030. L'AIE estime plutôt 250 000 à 550 000 t : les périmètres et méthodes diffèrent.
## Efficacité énergétique (PUE)
Le PUE divise l'électricité totale du centre par celle des équipements informatiques.
|PUE|Interprétation
|1,00|Efficacité théorique parfaite
|1,20|Très bonne efficacité
|1,40|Bonne efficacité
|1,54|Moyenne de l'enquête 2025 (Uptime Institute)
|1,52|Moyenne de l'enquête 2026 (Uptime Institute)
|2,00|Consommation totale double de celle des équipements
## Sources
AIE : Energy and AI (2025), Key Questions on Energy and AI (2026), World Energy Outlook 2026. Rystad Energy : Tech Thirst. McKinsey : Global Materials Perspective 2025. Uptime Institute : Global Data Center Survey. International Data Center Authority : Global Data Center Report 2026.
`;

export default function DataCenters() {
    const blocs = TEXTE.trim().match(/(^\|.*$\n?)+|^.+$/gm) ?? [];

    return (
        <section className="space-y-3 text-sm">
            <h2 className="text-lg font-semibold">Centres de données, énergie et ressources naturelles</h2>
            <p className="font-medium">Électricité consommée (TWh par année)</p>
            {([['2024', 415], ['2025', 485], ['2030 (projection)', 950]] as const).map(([an, v]) => (
                <div key={an}>
                    <p>{an} : {v} TWh</p>
                    <div className="h-3 rounded bg-orange-500" style={{ width: `${v / 10}%` }} />
                </div>
            ))}
            {blocs.map((bloc, i) => {
                if (bloc.startsWith('## ')) return <h3 key={i} className="pt-3 text-base font-semibold">{bloc.slice(3)}</h3>;
                if (!bloc.startsWith('|')) return <p key={i}>{bloc}</p>;

                return (
                    <div key={i} className="overflow-x-auto rounded-md border">
                        <table className="w-full">
                            <tbody>
                                {bloc.trim().split('\n').map((ligne, j) => (
                                    <tr key={j} className={j === 0 ? 'bg-muted font-medium' : 'border-t'}>
                                        {ligne.slice(1).split('|').map((c, k) => <td key={k} className="px-3 py-1.5">{c}</td>)}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                );
            })}
        </section>
    );
}
