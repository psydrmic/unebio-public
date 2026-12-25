// « ## » et « ### » : titres, « - » : puce, « | » : ligne de tableau (la première est l'en-tête), [texte](adresse) : lien.
import type { ReactNode } from 'react';

const TEXTE = `
État des espèces animales et évolution des populations mondiales — 1970 à 2026
## Taux d'extinction des espèces
Il faut distinguer les extinctions officiellement recensées du taux réel d'extinction. Beaucoup d'espèces disparaissent sans même avoir été découvertes ou décrites scientifiquement.
### Tableau historique des extinctions recensées
|Indicateur|Valeur
|Espèces officiellement éteintes depuis 1500|935
|Espèces éteintes à l'état sauvage|81
|Moyenne historique d'extinctions recensées depuis 1500|1,78 par année
|Vitesse d'extinction par rapport au taux naturel|Au moins 100 fois supérieure
La moyenne annuelle de 1,78 est un calcul historique sur environ 526 ans. Ce n'est pas une estimation du nombre réel d'extinctions actuelles par année.
Les scientifiques estiment que le rythme contemporain d'extinction dépasse largement le rythme naturel. [Our World in Data](https://ourworldindata.org/grapher/extinct-species-since-1500?tab=table)
Références :
- [Our World in Data – Extinctions recensées depuis 1500](https://ourworldindata.org/grapher/extinct-species-since-1500?tab=table)
- [Royal Society – Past and future decline and extinction of species](https://www.royalsociety.org/news-resources/projects/biodiversity/decline-and-extinction/)
- [IPBES – Rapport mondial sur la biodiversité](https://ibok.ipbes.net/en/report?chapter=http://ontology.ipbes.net/report/ch/GA119ch2-2&report=http://ontology.ipbes.net/report/GA119&subchapter=http://ontology.ipbes.net/report/sch/GA119-2.2.5.2.4)
## Espèces menacées d'extinction – Liste rouge de l'UICN
Voici l'évolution du nombre d'espèces classées dans les catégories suivantes :
- CR : En danger critique.
- EN : En danger.
- VU : Vulnérable.
### Comparaison historique
|Année|Espèces menacées recensées|Variation depuis la période précédente
|2000|11 046|—
|2010|18 351|+66,1 %
|2020|35 765|+94,9 %
|2025|48 646|+36,0 %
|2026|50 633|+4,1 %
Situation en décembre 2026 :
|Indicateur|Valeur
|Espèces évaluées par l'UICN|180 090
|Espèces menacées|50 633
|Proportion menacée parmi les espèces évaluées|28,1 %
La proportion de 2026 est calculée à partir des deux nombres précédents.
Attention méthodologique : l'augmentation du nombre d'espèces inscrites ne signifie pas nécessairement que les extinctions augmentent dans les mêmes proportions. L'UICN ajoute constamment de nouvelles espèces à ses évaluations et révise les classifications existantes. [nc.iucnredlist.org](https://nc.iucnredlist.org/redlist/content/attachment_files/2025-2_RL_Table1b.pdf#page=1)
Références :
- [UICN – Statistiques de la Liste rouge](https://nrl.iucnredlist.org/resources/summary-statistics)
- [UICN – Mise à jour du 3 décembre 2026](https://iucn.org/press-release/202612/sei-whale-and-arabian-oryx-recoveries-highlight-conservation-wins-iucn-red?language=en)
## Déclin des populations animales – Indice Planète Vivante
Le WWF et la Zoological Society of London suivent des dizaines de milliers de populations animales à travers le monde.
### Évolution mondiale de l'indice
|Année de référence|Indice de population
|1970|100
|2022|26,8
|Déclin moyen sur la période|-73,2 %
|Déclin annuel moyen|-2,5 %
Données du rapport Planète Vivante 2026 : 35 803 populations suivies appartenant à 5 790 espèces de vertébrés. [World Wildlife Fund](https://assets.worldwildlife.org/www-prd/documents/2026.LPR.Full_Report.9.23.26.pdf#page=23)
### Comparaison par écosystème
|Écosystème|Période|Déclin
|Eau douce|1970–2022|-85 %
|Terrestre|1970–2022|-69 %
|Marin|1970–2022|-59 %
|Ensemble des populations suivies|1970–2022|-73,2 %
Interprétation importante : le recul de 73,2 % ne signifie pas que 73,2 % des animaux ont disparu de la planète. Il représente la diminution moyenne de l'abondance relative des populations suivies.
Référence :
- [WWF – Rapport Planète Vivante 2026](https://www.worldwildlife.org/publications/2026-living-planet-report/)
- [Living Planet Index – Base de données scientifique](https://stats.livingplanetindex.org/lpi)
## Déclin des insectes
Les insectes sont essentiels à la pollinisation, à la fertilité des sols et au fonctionnement des écosystèmes.
Une méta-analyse publiée en 2020 a examiné 166 études à long terme couvrant 1 676 sites.
### Évolution des populations d'insectes
|Catégorie|Évolution estimée par décennie
|Insectes terrestres|-9 %
|Insectes d'eau douce|+11 %
Précision : ces résultats ne représentent pas une moyenne mondiale universelle. Les tendances varient fortement selon les régions et les espèces. De plus, cette publication a fait l'objet d'une expression de préoccupation scientifique en janvier 2026. Ces chiffres sont donc à considérer comme des résultats d'étude, et non comme une mesure officielle mondiale. [PubMed](https://pubmed.ncbi.nlm.nih.gov/32327596/)
Référence :
- [Science – Meta-analysis reveals declines in terrestrial but increases in freshwater insect abundances](https://pubmed.ncbi.nlm.nih.gov/32327596/)
## Déclin des oiseaux
Les oiseaux constituent un excellent indicateur de la santé des écosystèmes.
L'UICN a signalé en octobre 2025 que plus de la moitié des espèces d'oiseaux dans le monde étaient en déclin. [IUCN](https://iucn.org/press-release/202510/arctic-seals-threatened-climate-change-birds-decline-globally-iucn-red-list)
### État des populations d'oiseaux
|Indicateur|Valeur
|Espèces d'oiseaux menacées recensées en 2025|1 256
|Espèces évaluées par l'UICN en 2025|11 185
|Proportion menacée parmi les espèces évaluées|11,2 %
|Proportion des populations suivies en déclin (LPI 2026)|51,7 %
|Proportion des populations stables|7,2 %
|Proportion des populations en augmentation|41,1 %
Les trois derniers chiffres proviennent du Living Planet Index 2026 et concernent les populations suivies, pas le nombre total d'espèces. [nc.iucnredlist.org](https://nc.iucnredlist.org/redlist/content/attachment_files/2025-2_RL_Table1b.pdf#page=1)
Référence :
- [UICN – Les oiseaux connaissent un déclin mondial](https://iucn.org/press-release/202510/arctic-seals-threatened-climate-change-birds-decline-globally-iucn-red-list)
- [Living Planet Index 2026 – Supplément technique](https://www.livingplanetindex.org/documents/LPR2026_Technical_Supplement.pdf#page=13)
## Déclin des amphibiens
Les amphibiens sont particulièrement sensibles aux changements environnementaux, à la pollution, à la destruction des habitats et aux maladies.
Une étude publiée dans la revue Nature en 2023 a comparé l'évolution du risque d'extinction des amphibiens.
### Évolution du pourcentage d'amphibiens menacés
|Année de référence|Espèces menacées|Proportion menacée
|1980|2 681|37,9 %
|2004|2 788|39,4 %
|2022|2 873|40,7 %
### Évolution entre les périodes
|Période|Augmentation du nombre d'espèces menacées
|1980–2004|+4,0 %
|2004–2022|+3,1 %
|1980–2022|+7,2 %
Ces valeurs représentent des estimations historiques reconstruites à partir des évaluations mondiales, et non trois recensements indépendants effectués exactement ces années-là. [Nature](https://www.nature.com/articles/s41586-023-06578-4)
### Situation des populations suivies en 2026
|Indicateur|Pourcentage
|Populations en déclin|56,7 %
|Populations stables|6,1 %
|Populations en augmentation|37,2 %
Référence scientifique :
- [Nature – Ongoing declines for the world's amphibians in the face of emerging threats](https://www.nature.com/articles/s41586-023-06578-4)
## Déclin des poissons
Il faut distinguer deux phénomènes :
- Le déclin des populations de poissons suivies scientifiquement.
- La diminution de la proportion des stocks de poissons exploités à des niveaux biologiquement durables.
Les deux indicateurs sont complémentaires.
### A. Évolution des stocks mondiaux de poissons marins
|Année|Stocks biologiquement durables|Stocks surexploités
|1974|90,0 %|10,0 %
|2019|64,6 %|35,4 %
|2021|62,3 %|37,7 %
### Variation historique
|Indicateur|Variation 1974–2021
|Stocks biologiquement durables|-27,7 points
|Stocks surexploités|+27,7 points
En 2021, seulement 62,3 % des stocks mondiaux de poissons marins évalués par la FAO étaient exploités à des niveaux biologiquement durables. [maring.org](https://maring.org/wp-content/uploads/2024/06/FAO-Report-The-State-of-World-Fisheries-and-Aquaculture-2024.pdf#page=72)
### B. État des populations de poissons suivies
|Indicateur LPI 2026|Pourcentage
|Populations en déclin|50,7 %
|Populations stables|4,6 %
|Populations en augmentation|44,7 %
Références :
- [FAO – The State of World Fisheries and Aquaculture 2024](https://maring.org/wp-content/uploads/2024/06/FAO-Report-The-State-of-World-Fisheries-and-Aquaculture-2024.pdf#page=72)
- [Living Planet Index 2026 – Tendances des populations de poissons](https://www.livingplanetindex.org/documents/LPR2026_Technical_Supplement.pdf#page=13)
## Tableau récapitulatif
|Indicateur|Période|Résultat
|Extinctions recensées|Depuis 1500|935 espèces
|Espèces menacées|2026|50 633
|Déclin moyen des populations animales|1970–2022|-73,2 %
|Déclin des populations terrestres|1970–2022|-69 %
|Déclin des populations marines|1970–2022|-59 %
|Déclin des populations d'eau douce|1970–2022|-85 %
|Déclin des insectes terrestres|Par décennie (étude 2020)|-9 %
|Oiseaux : populations suivies en déclin|2026|51,7 %
|Amphibiens menacés|2022|40,7 %
|Amphibiens : populations suivies en déclin|2026|56,7 %
|Stocks de poissons marins durables|2021|62,3 %
|Stocks de poissons marins surexploités|2021|37,7 %
|Poissons : populations suivies en déclin|2026|50,7 %
## Sources de données
|Organisme|Données disponibles|Utilisation
|UICN|Liste rouge, espèces menacées, extinctions|Données sur les espèces
|WWF|Rapport Planète Vivante|Déclin des populations
|FAO|Stocks de poissons|Surexploitation
|Zoological Society of London|Living Planet Index|Séries historiques
|IPBES|Évaluations mondiales de la biodiversité|Extinction et écosystèmes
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

export default function Biodiversity() {
    const blocs = TEXTE.trim().match(/(^\|.*$\n?)+|^.+$/gm) ?? [];

    return (
        <section className="space-y-3 text-sm">
            <h2 className="text-lg font-semibold">Biodiversité mondiale et extinction du vivant</h2>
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
