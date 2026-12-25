// « ## » et « ### » : titres, « - » : puce, « | » : ligne de tableau (la première est l'en-tête), [texte](adresse) : lien.
import type { ReactNode } from 'react';

const TEXTE = `
Observatoire mondial du climat, de la pollution et de l'épuisement des ressources naturelles
Période étudiée : 1970–2025
Données compilées : décembre 2026
## Extraction mondiale de matières premières
L'extraction mondiale de matières premières comprend quatre grandes catégories :
- Biomasse.
- Combustibles fossiles.
- Minerais métalliques.
- Minéraux non métalliques.
### Évolution historique
|Année|Extraction mondiale
|1970|30,9 milliards de tonnes
|1980|Environ 38 milliards de tonnes
|1990|Environ 45 milliards de tonnes
|2000|Environ 55 milliards de tonnes
|2010|Environ 75 milliards de tonnes
|2020|95,1 milliards de tonnes
|2024|106,6 milliards de tonnes (estimation)
### Progression de l'extraction
|Période|Augmentation
|1970–2024|+244,9 %
|1970–2024|Extraction multipliée par 3,45
|2000–2012|Croissance annuelle moyenne de 3,5 %
|2012–2020|Croissance annuelle moyenne d'environ 1 %
Constat : l'extraction mondiale de matières premières a plus que triplé depuis 1970.
Source : PNUE, Global Resources Outlook 2024.
## Consommation mondiale de matériaux
La consommation mondiale de matériaux représente la pression exercée par l'économie mondiale sur les ressources naturelles.
### Indicateur : flux mondiaux de matières transformées
|Année de référence|Matières utilisées dans l'économie mondiale
|2000|56,8 milliards de tonnes
|2005|67,5 milliards de tonnes
|2010|79,3 milliards de tonnes
|2015|92,4 milliards de tonnes
|2020|106,8 milliards de tonnes
|2022|114,4 milliards de tonnes
### Variation
|Période|Augmentation
|2000–2010|+39,5 %
|2010–2020|+34,8 %
|2000–2022|+101,3 %
Constat : l'empreinte matérielle mondiale a plus que doublé entre 2000 et 2022.
Attention : l'empreinte matérielle comptabilise les matières premières nécessaires à la demande finale, y compris celles extraites à l'étranger pour fabriquer les produits importés.
## Extraction mondiale de sable et de gravier
Le sable et le gravier sont indispensables à la construction, au béton, aux infrastructures et à l'urbanisation.
|Indicateur|Valeur
|Extraction mondiale annuelle estimée|40 à 50 milliards de tonnes
|Extraction quotidienne estimée|110 à 137 millions de tonnes
|Extraction horaire estimée|4,6 à 5,7 millions de tonnes
|Multiplication de la demande sur 20 ans|Environ ×3
### Évolution de la demande
|Période|Comparaison
|Années 1990|Niveau de référence
|Années 2000|Demande en forte croissance
|Années 2010|Demande mondiale très élevée
|2019|40 à 50 milliards de tonnes par année
Constat : le sable et le gravier représentent l'une des plus importantes extractions de ressources naturelles par volume après l'eau.
Source : Programme des Nations unies pour l'environnement.
## Production mondiale de ciment
Le ciment est un matériau fondamental pour les bâtiments, les routes, les ponts et les infrastructures.
|Année|Production mondiale
|2024|3,9 milliards de tonnes
|2025|3,8 milliards de tonnes
### Variation annuelle
|Période|Variation
|2024–2025|-2,6 %
Constat : la production mondiale de ciment demeure proche de 4 milliards de tonnes par année.
Le ciment contribue également aux émissions de CO₂, notamment lors de la fabrication du clinker.
Source : USGS, Mineral Commodity Summaries 2026.
## Production mondiale d'acier
L'acier est essentiel à la construction, aux transports, aux machines, aux infrastructures énergétiques et à l'industrie.
|Année|Production mondiale
|1970|595 millions de tonnes
|1980|717 millions de tonnes
|1990|770 millions de tonnes
|2000|850 millions de tonnes
|2010|1 435 millions de tonnes
|2020|1 883 millions de tonnes
|2021|1 963 millions de tonnes
|2022|1 889 millions de tonnes
|2023|1 904 millions de tonnes
|2024|1 887 millions de tonnes
|2025|1 849 millions de tonnes
### Comparaison historique
|Période|Variation
|1970–2000|+42,9 %
|2000–2010|+68,8 %
|2010–2020|+31,2 %
|2000–2025|+117,5 %
Constat : la production mondiale d'acier a plus que doublé depuis 2000.
Source : World Steel Association, World Steel in Figures 2026.
## Production mondiale de plastique
La production de plastique est directement liée à l'utilisation de ressources fossiles, principalement le pétrole et le gaz naturel.
|Année|Production mondiale
|2000|234 millions de tonnes
|2019|460 millions de tonnes
### Progression
|Période|Variation
|2000–2019|+96,6 %
|2000–2019|Production presque multipliée par 2
### Déchets plastiques mondiaux en 2019
|Destination|Proportion
|Recyclage effectif|9 %
|Incinération|19 %
|Enfouissement contrôlé|Environ 50 %
|Rejets et mauvaise gestion|22 %
Constat : malgré les efforts de recyclage, la production mondiale de plastique a fortement augmenté et une faible proportion des déchets est effectivement recyclée.
Source : OCDE, Global Plastics Outlook.
## Taux de circularité et recyclage mondial
Le taux de circularité mesure la proportion de matières secondaires réintroduites dans l'économie mondiale.
|Année de référence|Taux de circularité
|2015|9,1 %
|2018|9,1 %
|2021|6,9 %
### Évolution
|Indicateur|Résultat
|Baisse entre 2018 et 2021|-2,2 points
|Variation relative|-24,2 %
|Matières provenant de sources secondaires en 2021|6,9 %
|Matières provenant de sources primaires en 2021|93,1 %
Constat : seulement 6,9 % des matières entrant dans l'économie mondiale provenaient de sources secondaires selon le rapport 2025 de Circle Economy.
Ce taux ne doit pas être confondu avec le taux de recyclage des déchets municipaux ou celui du plastique.
## Consommation mondiale de matières par habitant
|Année|Extraction moyenne par habitant
|1970|8,4 tonnes
|2024|13,2 tonnes
### Progression individuelle
|Indicateur|Résultat
|Augmentation absolue|+4,8 tonnes
|Augmentation relative|+57,1 %
|Multiplication de la consommation|×1,57
Constat : chaque habitant correspond aujourd'hui à une extraction moyenne de matières premières nettement supérieure à celle de 1970.
Il s'agit d'une moyenne mondiale et non d'une consommation identique pour chaque personne.
Source : Global Material Flows Database.
## Subventions mondiales aux combustibles fossiles
Les subventions aux combustibles fossiles peuvent être directes ou indirectes.
Le FMI distingue :
- Les subventions explicites : aides financières et prix inférieurs aux coûts d'approvisionnement.
- Les subventions implicites : coûts environnementaux et sanitaires qui ne sont pas intégrés aux prix.
### Estimations mondiales pour 2024
|Type de subvention|Montant
|Subventions explicites|730 milliards USD
|Subventions implicites|6 700 milliards USD
|Total estimé|7 430 milliards USD
### Répartition
|Indicateur|Pourcentage du total
|Subventions explicites|9,8 %
|Subventions implicites|90,2 %
### Évolution historique du total estimé
|Année|Montant
|2015|5 300 milliards USD
|2020|5 300 milliards USD
|2022|7 400 milliards USD
|2023|7 000 milliards USD
|2024|7 400 milliards USD
Constat : les subventions mondiales aux combustibles fossiles représentent plusieurs milliers de milliards de dollars annuellement lorsqu'on inclut les coûts environnementaux et sanitaires non intégrés aux prix.
Important : les subventions implicites ne sont pas des sommes directement versées par les gouvernements. Elles représentent une estimation économique des coûts non facturés.
Source : Fonds monétaire international, données 2025 sur les subventions énergétiques.
## Empreinte matérielle mondiale
L'empreinte matérielle mesure les ressources naturelles nécessaires pour répondre à la demande finale d'une économie.
Elle inclut notamment les matières premières utilisées à l'intérieur des frontières et celles extraites à l'étranger pour produire les biens importés.
### Évolution historique
|Année|Empreinte matérielle mondiale
|2000|56,8 milliards de tonnes
|2005|67,5 milliards de tonnes
|2010|79,3 milliards de tonnes
|2015|92,4 milliards de tonnes
|2020|106,8 milliards de tonnes
|2022|114,4 milliards de tonnes
### Indicateur par habitant
|Année|Tonnes par habitant
|2000|9,0
|2005|10,0
|2010|11,0
|2015|12,0
|2020|13,1
|2022|13,8
Constat : l'empreinte matérielle mondiale augmente continuellement, témoignant de la croissance de la demande mondiale en ressources naturelles.
## Références scientifiques et bases de données
|Organisme|Rapport ou base de données|Indicateurs
|PNUE|[Global Resources Outlook 2024](https://brasil.un.org/sites/default/files/2024-03/Global-Resource-Outlook_2024%20%281%29.pdf#page=44)|Extraction mondiale
|ONU|[Indicateurs des objectifs de développement durable 2026](https://unstats.un.org/sdgs/files/report/2026/E_2026_73_Statistical_Annex_I_and_II.pdf#page=129)|Empreinte matérielle
|PNUE|[Sand and Sustainability](https://www.unep.org/en/news-and-stories/press-release/rising-demand-sand-calls-resource-governance)|Sable et gravier
|USGS|[Mineral Commodity Summaries 2026](https://pubs.usgs.gov/periodicals/mcs2026/mcs2026_ver.1.2.pdf#page=67)|Ciment
|World Steel Association|[World Steel in Figures 2026](https://worldsteel.org/data/world-steel-in-figures/world-steel-in-figures-2026/)|Production d'acier
|OCDE|[Global Plastics Outlook](https://www.oecd.org/en/publications/global-plastics-outlook_de747aef-en.html)|Plastiques et recyclage
|Circle Economy|[Circularity Gap Report 2025](https://circulareconomy.europa.eu/platform/sites/default/files/2025-09/CGR%202025%20complete%20document.pdf#page=25)|Circularité mondiale
|FMI|[Fossil Fuel Subsidies – 2025 Update](https://www.imf.org/en/publications/wp/issues/2025/12/20/underpriced-and-overused-fossil-fuel-subsidies-data-2025-update-572729)|Subventions énergétiques
## Les cinq statistiques les plus frappantes
|Indicateur|Statistique
|Extraction mondiale de matières premières|106,6 milliards de tonnes en 2024
|Extraction par habitant|13,2 tonnes en 2024
|Extraction de sable et de gravier|40 à 50 milliards de tonnes/an
|Matières secondaires dans l'économie mondiale|Seulement 6,9 %
|Subventions fossiles explicites et implicites|7 430 milliards USD en 2024
`;

function enrichi(t: string): ReactNode[] {
    const morceaux: ReactNode[] = [];
    const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
    let dernier = 0;
    let m: RegExpExecArray | null;

    while ((m = re.exec(t)) !== null) {
        morceaux.push(t.slice(dernier, m.index));
        morceaux.push(<a key={m.index} className="underline" href={m[2]} rel="noopener noreferrer" target="_blank">{m[1]}</a>);
        dernier = m.index + m[0].length;
    }

    morceaux.push(t.slice(dernier));

    return morceaux;
}

export default function WorldEconomy() {
    const blocs = TEXTE.trim().match(/(^\|.*$\n?)+|^.+$/gm) ?? [];

    return (
        <section className="space-y-3 text-sm">
            <h2 className="text-lg font-semibold">Économie mondiale et destruction des ressources naturelles</h2>
            {blocs.map((bloc, i) => {
                if (bloc.startsWith('### ')) return <h4 key={i} className="pt-2 font-semibold">{bloc.slice(4)}</h4>;
                if (bloc.startsWith('## ')) return <h3 key={i} className="pt-3 text-base font-semibold">{bloc.slice(3)}</h3>;
                if (bloc.startsWith('- ')) return <p key={i} className="pl-4">• {enrichi(bloc.slice(2))}</p>;
                if (!bloc.startsWith('|')) return <p key={i}>{enrichi(bloc)}</p>;

                return (
                    <div key={i} className="overflow-x-auto rounded-md border">
                        <table className="w-full">
                            <tbody>
                                {bloc.trim().split('\n').map((ligne, j) => (
                                    <tr key={j} className={j === 0 ? 'bg-muted font-medium' : 'border-t'}>
                                        {ligne.slice(1).split('|').map((c, k) => <td key={k} className="px-3 py-1.5">{enrichi(c)}</td>)}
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
