// « ## » : titre, « - » : puce, « | » : ligne de tableau (la première est l'en-tête).
const TEXTE = `
Rapport au 10 décembre 2026. Les indicateurs viennent de sources et de périmètres différents (FAO, GIEC, Global Carbon Budget, AIE) : ils ne doivent pas être additionnés.
## Agriculture et systèmes agroalimentaires (FAO, 2024)
|Indicateur|Valeur
|Systèmes agroalimentaires|18,5 Gt CO₂e (35 % des émissions mondiales selon la FAO)
|Production agricole à la ferme|7,9 Gt CO₂e
|Activités avant et après la production agricole|6,5 Gt CO₂e
|Changement d'utilisation des terres|4,0 Gt CO₂e
|Élevage|4,4 Gt CO₂e
Mise à jour FAOSTAT de novembre 2026 ; chiffres arrondis. Les émissions agroalimentaires ont augmenté de 21 % de 2001 à 2024, alors que leur part dans le total est passée de 45 % à 35 %.
## Transport, industrie et électricité (GIEC, 2019)
|Secteur|Émissions 2019|Part mondiale
|Transport|8,7 Gt CO₂e|15 %
|Industrie|14 Gt CO₂e|24 % (environ 34 % si l'électricité est réattribuée aux secteurs utilisateurs)
|Électricité et chaleur|Environ 14 Gt CO₂e|Sous-secteur de l'approvisionnement énergétique
Ce sont des références sectorielles harmonisées du GIEC pour 2019, et non des estimations de 2026. Pour une actualisation, l'Agence internationale de l'énergie indique environ 38,4 Gt CO₂ d'émissions liées à l'énergie en 2025, pour tous les usages énergétiques et non seulement l'électricité.
## Déforestation (FAO, 2024)
La déforestation dans le système agroalimentaire représente environ 3,8 Gt CO₂e. Elle est incluse dans les 4,0 Gt CO₂e du changement d'utilisation des terres : il ne faut pas additionner les deux.
## Émissions par habitant (Global Carbon Budget 2025, année 2024)
Combustibles fossiles et industrie ; ne comprend pas le changement d'utilisation des terres. Valeurs de CO₂ et non de l'ensemble des gaz à effet de serre.
|Pays ou région|t C/habitant|t CO₂/habitant
|États-Unis|3,9|14,29
|Chine|2,4|8,79
|Union européenne|1,5|5,50
|Inde|0,6|2,20
|Monde|1,3|4,76
## Émissions cumulatives depuis 1850 (Global Carbon Budget 2025)
Émissions anthropiques cumulatives de 1850 à 2024 : 2 730 Gt CO₂ (incertitude de ± 240 Gt CO₂), dont 67 % pour les combustibles fossiles et le ciment et 33 % pour le changement d'utilisation des terres. Environ 71 % ont eu lieu depuis 1959 et environ 35 % depuis 2000.
|Pays ou région|Gt C|Part indiquée|Gt CO₂ (× 3,664)
|États-Unis|120|24 %|439,7
|Union européenne actuelle|80|16 %|293,1
|Chine|80|15 %|293,1
|Inde|18|4 %|65,9
Les parts indiquées ne se rapportent pas au total de 745 Gt C (2 730 Gt CO₂) : elles correspondent à l'ordre de grandeur des seules émissions fossiles et de ciment.
## Destination du carbone émis depuis 1850
|Destination|Quantité|Part
|Atmosphère|290 Gt C|39 %
|Océans|200 Gt C|27 %
|Terres et végétation, absorption nette|175 Gt C|24 %
|Déséquilibre du bilan|80 Gt C|10 %
Chiffres arrondis, incertitudes importantes.
## Tableau de synthèse
|Catégorie|Indicateur|Année|Part mondiale approximative
|Systèmes agroalimentaires|18,5 Gt CO₂e|2024|32,6 %
|Agriculture à la ferme|7,9 Gt CO₂e|2024|13,9 %
|Élevage|4,4 Gt CO₂e|2024|7,7 %
|Transport|8,7 Gt CO₂e|2019|14,7 %
|Industrie|14 Gt CO₂e|2019|23,7 %
|Électricité et chaleur|14 Gt CO₂e|2019|23,7 %
|Déforestation (système agroalimentaire)|3,8 Gt CO₂e|2024|6,7 %
|Émissions fossiles mondiales par habitant|4,76 t CO₂/habitant|2024|Non applicable
|Émissions anthropiques cumulatives|2 730 Gt CO₂|1850-2024|100 % du cumul considéré
|Émissions fossiles mondiales|38,1 Gt CO₂|2025|90,3 %
- 2024 : référence de 56,8 Gt CO₂e d'émissions mondiales.
- 2019 : référence de 59 Gt CO₂e.
- 2025 : référence de 42,2 Gt CO₂ (combustibles fossiles et changements d'utilisation des terres).
Les pourcentages du tableau reposent sur ces références ; la FAO indique 35 % pour les systèmes agroalimentaires avec sa propre base de calcul. Ce tableau rassemble des périmètres différents : les chiffres ne doivent pas être additionnés.
`;

export default function GhgEmissions() {
    const blocs = TEXTE.trim().match(/(^\|.*$\n?)+|^.+$/gm) ?? [];

    return (
        <section className="space-y-3 text-sm">
            <h2 className="text-lg font-semibold">Émissions mondiales de gaz à effet de serre</h2>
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
            <h3 className="pt-3 text-base font-semibold">Références</h3>
            <ul className="list-disc space-y-1 pl-5">
                    <li key={'https://essd.copernicus.org/articles/18/3211/2026/'}><a className="underline" href={'https://essd.copernicus.org/articles/18/3211/2026/'} rel="noopener noreferrer" target="_blank">Global Carbon Budget 2025 (Friedlingstein et collaborateurs)</a></li>
                    <li key={'https://www.fao.org/statistics/highlights-archive/highlights-detail/agrifood-systems-emissions.-global--regional-and-country-trends--2001-2024/'}><a className="underline" href={'https://www.fao.org/statistics/highlights-archive/highlights-detail/agrifood-systems-emissions.-global--regional-and-country-trends--2001-2024/'} rel="noopener noreferrer" target="_blank">FAO : émissions des systèmes agroalimentaires, 2001-2024</a></li>
                    <li key={'https://www.ipcc.ch/report/ar6/wg3/chapter/chapter-2/'}><a className="underline" href={'https://www.ipcc.ch/report/ar6/wg3/chapter/chapter-2/'} rel="noopener noreferrer" target="_blank">GIEC, AR6, chapitre 2 : tendances et moteurs des émissions</a></li>
                    <li key={'https://www.ipcc.ch/report/ar6/wg3/chapter/summary-for-policymakers/'}><a className="underline" href={'https://www.ipcc.ch/report/ar6/wg3/chapter/summary-for-policymakers/'} rel="noopener noreferrer" target="_blank">GIEC, AR6 : résumé à l’intention des décideurs</a></li>
                    <li key={'https://www.iea.org/reports/global-energy-review-2026/co2-emissions'}><a className="underline" href={'https://www.iea.org/reports/global-energy-review-2026/co2-emissions'} rel="noopener noreferrer" target="_blank">AIE, Global Energy Review 2026</a></li>
                    <li key={'https://ourworldindata.org/grapher/co-emissions-per-capita'}><a className="underline" href={'https://ourworldindata.org/grapher/co-emissions-per-capita'} rel="noopener noreferrer" target="_blank">Our World in Data : émissions de CO₂ par habitant</a></li>
                    <li key={'https://edgar.jrc.ec.europa.eu/'}><a className="underline" href={'https://edgar.jrc.ec.europa.eu/'} rel="noopener noreferrer" target="_blank">EDGAR : inventaire mondial des émissions atmosphériques</a></li>
            </ul>
        </section>
    );
}
