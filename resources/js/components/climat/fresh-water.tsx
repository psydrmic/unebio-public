// « ## » : titre, « | » : ligne de tableau (la première est l'en-tête).
const TEXTE = `
## Répartition de l'eau sur Terre (USGS)
|Ressource|Volume estimé|Part de l'eau mondiale
|Eau totale|1 386 000 000 km³|100 %
|Océans|1 338 000 000 km³|96,54 %
|Eau douce|Environ 35 000 000 km³|2,5 %
|Autres eaux salées|Environ 12 000 000 km³|0,9 %
|Réserve d'eau douce|Volume|Part de l'eau douce
|Glaciers, calottes et neiges permanentes|24 064 000 km³|68,7 %
|Eaux souterraines douces|10 530 000 km³|30,1 %
|Surface et autres réserves|Environ 420 000 km³|1,2 %
|Eaux de surface et autres|Volume
|Glaces souterraines et pergélisol|300 000 km³
|Lacs d'eau douce|91 000 km³
|Humidité des sols|16 500 km³
|Atmosphère|12 900 km³
|Marécages et marais|11 470 km³
|Rivières|2 120 km³
|Organismes vivants|1 120 km³
## Prélèvements d'eau douce (ONU, UNESCO)
|Secteur|Tous prélèvements (2022)|Eaux souterraines
|Agriculture|72 %|69 %
|Industrie|15 %|9 %
|Usages municipaux ou domestiques|13 %|22 %
Les nappes fournissent environ 25 % de l'eau d'irrigation, 50 % de l'eau domestique prélevée et alimenteraient près de 50 % de la population urbaine.
## Stress hydrique (FAO, UNESCO)
|Indicateur|Valeur
|Stress hydrique mondial|Environ 17,1 % (2015), 18,6 % (2021), 17,6 % (2023)
|Population en grave pénurie une partie de l'année|Environ 50 %
|Population de pays en stress élevé ou critique (2021)|Environ 10 %
Les séries peuvent être révisées. L'Afrique du Nord et l'Asie occidentale sont parmi les régions les plus touchées.
## Accès à l'eau potable et à l'hygiène
|Population concernée|Nombre|Année
|Sans eau potable gérée en toute sécurité|2,2 milliards|2024
|Sans assainissement géré en toute sécurité|3,4 milliards|2024
|Sans hygiène de base à domicile|1,7 milliard|2024
|Enfants sans eau potable de base à l'école|447 millions|2023
|Défécation à l'air libre|419 millions|2022
## Eaux usées et pollution (ONU-Eau, 2022)
|Eaux usées|Produites|Traitées|Traitées en toute sécurité
|Domestiques|268 milliards m³|—|155 milliards m³ (58 %)
|Industrielles|36 milliards m³|8 milliards m³|3 milliards m³
La couverture des déclarations nationales est limitée. Contaminants à surveiller : nitrates, phosphates, mercure, plomb, arsenic, cadmium, PFAS, microplastiques, pesticides, résidus pharmaceutiques et E. coli.
## Nappes phréatiques
Les eaux souterraines totalisent environ 23,4 millions km³, dont 10,53 millions km³ d'eau douce. À suivre : recharge, extraction, niveau, stockage, déplétion et salinisation, notamment avec les satellites GRACE et GRACE-FO de la NASA.
## Lacs et réservoirs (Science, 2023)
|Indicateur (1992-2020)|Résultat
|Grands lacs étudiés|1 972
|Lacs dont le stockage diminue significativement|53 %
|Population dans un bassin de lac en assèchement|Environ 25 %
|Part de l'eau douce liquide de surface dans les lacs|87 %
Facteurs : réchauffement, évaporation et prélèvements ; la sédimentation compte aussi pour les réservoirs.
## Zones humides (Ramsar, Global Wetland Outlook 2025)
|Indicateur|Valeur
|Superficie actuelle|1,425 à 1,8 milliard ha
|Disparues depuis 1970|411 millions ha (22 %)
|Diminution annuelle moyenne|0,52 %
|En mauvais état écologique|Environ 25 %
|Valeur annuelle des services écosystémiques|Jusqu'à 39 000 milliards USD
|Principales pertes par écosystème|Superficie
|Marais intérieurs et marécages|177 millions ha
|Lacs|122,85 millions ha
|Tourbières|80,04 millions ha
|Herbiers marins|6,98 millions ha
|Vasières|3,86 millions ha
|Mangroves|2,02 millions ha
|Forêts de varech|1,58 million ha
|Marais salants|0,86 million ha
## Prélèvements annuels par pays (FAO AQUASTAT, 2017-2022)
|Pays|Milliards m³
|Inde|648
|Chine|568
|États-Unis|444
|Indonésie|223
|Pakistan|179
|Iran|93
|Philippines|91
|Mexique|89,8
|Vietnam|81,9
|Japon|79,7
|Égypte|77,5
|Brésil|67,9
|Russie|64,8
|Turquie|64,5
|Thaïlande|57,3
Un volume élevé ne signifie pas à lui seul qu'un pays manque d'eau.
## Sources
FAO AQUASTAT ; UNESCO (WWDR) ; ONU (ODD 6) ; ONU-Eau ; NASA GRACE ; USGS ; OMS ; Convention de Ramsar ; Our World in Data.
`;

export default function FreshWater() {
    const blocs = TEXTE.trim().match(/(^\|.*$\n?)+|^.+$/gm) ?? [];

    return (
        <section className="space-y-3 text-sm">
            <h2 className="text-lg font-semibold">Eau douce et ressources hydriques</h2>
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
