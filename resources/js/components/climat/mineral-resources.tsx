// « ## » : titre, « - » : puce, « | » : ligne de tableau (la première est l'en-tête).
const TEXTE = `
État des connaissances : décembre 2026.
## Introduction
Les ressources naturelles constituent le fondement de l'économie mondiale : infrastructures, véhicules, électronique, énergie, agriculture et technologie.
Leur exploitation croissante soulève des enjeux majeurs : diminution des réserves économiquement exploitables, dégradation des écosystèmes, pollution des sols et de l'eau, émissions de gaz à effet de serre et dépendance envers un nombre limité de pays producteurs.
Les batteries, les véhicules électriques, le solaire, l'éolien, les réseaux électriques et les centres informatiques augmentent l'importance de plusieurs métaux stratégiques.
## Principales ressources minérales
|Ressource|Production 2025|Réserves estimées
|Fer (contenu en fer)|1,6 milliard t|87 milliards t
|Cuivre|23 millions t|980 millions t
|Nickel|3,9 millions t|140 millions t
|Cobalt|310 000 t|12 millions t
|Lithium|290 000 t|37 millions t
|Terres rares|390 000 t|Plus de 85 millions t
|Graphite naturel|1,8 million t|310 millions t
|Bauxite|440 millions t|29 milliards t
Source principale : USGS, Mineral Commodity Summaries 2026. Ordres de grandeur ; les définitions diffèrent selon les matières. Les réserves ne représentent pas toutes les ressources géologiques, mais les quantités identifiées économiquement exploitables.
## L'acier
En 2025, la production mondiale d'acier brut a atteint 1 851 millions de tonnes, contre 850 millions en 2000.
|Pays|Production 2025
|Chine|960,8 millions t
|Inde|165,6 millions t
|États-Unis|81,9 millions t
|Japon|80,7 millions t
|Russie|67,9 millions t
|Corée du Sud|62,2 millions t
|Canada|11,5 millions t
La Chine représente environ 51,9 % du total. Filières : haut-fourneau et convertisseur à oxygène, 69,4 % ; four électrique, 30,3 %. L'acier de four électrique ne provient pas nécessairement en totalité de matières recyclées.
## Ressources stratégiques et transition énergétique
- Lithium : surtout utilisé dans les batteries. L'Agence internationale de l'énergie (AIE) constate une forte progression de la demande et une hausse importante des prix en 2025 et au début de 2026.
- Cobalt : batteries, superalliages et industrie. La production est fortement concentrée en République démocratique du Congo, ce qui rend l'approvisionnement vulnérable.
- Nickel : acier inoxydable, alliages et batteries. L'Indonésie domine l'extraction et le raffinage.
- Terres rares : 17 éléments utilisés dans les aimants, les moteurs et l'électronique. La Chine domine l'extraction et surtout la transformation.
- Cuivre : essentiel aux réseaux électriques et aux télécommunications. L'AIE estime que l'offre anticipée pourrait être inférieure d'environ 25 % à la demande projetée en 2035. C'est une projection, pas une pénurie constatée.
## Concentration géographique
Un pays peut posséder d'importantes réserves sans pouvoir transformer le minerai. Selon l'AIE, en 2025, les principaux pays raffineurs représentaient en moyenne 72 % de l'approvisionnement raffiné des minéraux énergétiques étudiés, hors terres rares.
La concentration est particulièrement importante pour le nickel, le graphite, le lithium, le cobalt, les terres rares et le manganèse. Elle peut provoquer des difficultés d'approvisionnement, des hausses de prix et des perturbations industrielles.
## Le recyclage
Selon les projections de l'AIE, les matières secondaires pourraient passer d'environ 10 % à près de 20 % de l'approvisionnement des principaux minéraux énergétiques en 2040.
|Matière|Potentiel de récupération
|Acier, aluminium|Très important
|Cuivre, nickel, cobalt|Important
|Lithium, terres rares|En développement
|Plomb|Filière établie
|Or|Récupération industrielle
Le recyclage ne supprime pas les besoins miniers : il dépend de la durée de vie des produits, de la collecte et des procédés de récupération.
## Durée théorique des réserves au rythme actuel de production
Formule : réserves mondiales ÷ production annuelle. Pour le cuivre : 980 millions t ÷ 23 millions t par an = environ 42,6 années.
Cela ne signifie pas que le cuivre sera épuisé dans 43 ans. L'estimation change avec les découvertes, les technologies, la demande, les prix, les coûts de l'énergie, le recyclage, les restrictions environnementales et les critères économiques d'exploitation.
## Ressources à suivre
|Catégorie|Ressources
|Métaux industriels|Aluminium, zinc, plomb, étain
|Métaux stratégiques|Manganèse, vanadium, niobium, tungstène
|Métaux précieux|Or, argent, platine, palladium
|Électronique|Gallium, germanium, indium, tantale
|Énergie|Uranium, thorium, lithium, graphite
|Construction|Sable, gravier, calcaire, gypse
|Agriculture|Phosphate, potasse, soufre
|Ressources naturelles|Eau douce, bois, biomasse
Le sable, le gravier et les granulats représentent des volumes d'extraction considérables.
## Indicateurs de suivi
|Indicateur|Unité
|Réserves et ressources géologiques|Tonnes
|Production et consommation annuelles|Tonnes/an
|Production quotidienne|Tonnes/jour
|Durée théorique des réserves|Années
|Production par habitant|kg/habitant/an
|Variation annuelle de production|%
|Part du premier et des trois premiers producteurs|%
|Part du premier pays raffineur|%
|Taux de recyclage|%
|Demande de matières secondaires|Tonnes/an
|Émissions associées à la production|Tonnes de CO₂e
## Conclusion
L'industrie, l'électrification des transports, le numérique et les besoins énergétiques exercent une forte pression sur les chaînes d'approvisionnement minérales. La quantité disponible n'est pas le seul enjeu : la concentration des gisements, le raffinage, l'environnement et le recyclage comptent aussi.
Un suivi permanent doit permettre de mesurer notre dépendance aux matières premières, notre rythme d'exploitation et notre capacité à préserver les ressources.
## Sources
- USGS : Mineral Commodity Summaries 2026 et données statistiques 2026.
- AIE : Global Critical Minerals Outlook 2026 et son résumé.
- World Steel Association : World Steel in Figures 2026 et production annuelle d'acier.
Les chiffres sont des estimations arrondies. Les ratios de durée ne sont pas des dates d'épuisement.
`;

export default function MineralResources() {
    const blocs = TEXTE.trim().match(/(^\|.*$\n?)+|^.+$/gm) ?? [];

    return (
        <section className="space-y-3 text-sm">
            <h2 className="text-lg font-semibold">Ressources naturelles et réserves minérales</h2>
            {blocs.map((bloc, i) => {
                if (bloc.startsWith('## ')) return <h3 key={i} className="pt-3 text-base font-semibold">{bloc.slice(3)}</h3>;
                if (bloc.startsWith('- ')) return <p key={i} className="pl-4">• {bloc.slice(2)}</p>;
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
