// « ## » : titre, « | » : ligne de tableau (la première est l'en-tête).
const TEXTE = `
Version du 9 décembre 2026. Chaque valeur est une référence ou un exemple avec sa période, sa définition et sa source ; elles ne forment pas une photographie mondiale unique. Les études locales ne sont pas des moyennes mondiales.
## Pollution atmosphérique : valeurs guides de l'OMS (2021)
Ce sont des références sanitaires, et non des lois universelles.
|Polluant|Moyenne annuelle|Court terme
|PM2,5|5 µg/m³|15 µg/m³ sur 24 h
|PM10|15 µg/m³|45 µg/m³ sur 24 h
|NO₂|10 µg/m³|25 µg/m³ sur 24 h
|Ozone (O₃)|—|100 µg/m³ (moyenne glissante sur 8 h) ; niveau saisonnier distinct
Ne pas comparer une moyenne annuelle à une valeur guide sur 8 heures. Indicateurs à suivre : PM2,5 et PM10 (moyennes annuelles et journalières, en µg/m³), ozone, NO₂, population exposée et jours de dépassement.
## Qualité des eaux (ODD 6.3, valeurs indicatives)
|Indicateur|Valeur|Précaution
|Masses d'eau surveillées de bonne qualité|56 %|Rapport ODD 6.3.2, année 2023
|Rivières surveillées de bonne qualité|49,7 %|Sites rapportés, et non toutes les rivières du monde
|Eaux ouvertes et lacs de bonne qualité|52,2 %|Définition et couverture selon la source
|Eaux souterraines de bonne qualité|79,9 %|Données des pays participants
|Eaux usées traitées en toute sécurité|55 %|Estimation mondiale pour 2020
Les 44 % de masses d'eau non classées en bonne qualité ne sont pas toutes toxiques ou dangereuses : l'indicateur agrège plusieurs paramètres de qualité ambiante. Rivières, lacs, eaux souterraines et eaux côtières restent présentés séparément.
## Microplastiques : unités par milieu
|Milieu|Unité principale|Remarque
|Eau douce et eau de mer|particules/L|Aussi particules/m³ ; indiquer le volume filtré
|Sédiments|particules/kg de poids sec|Granulométrie et profondeur
|Sols|particules/kg de sol sec|Profondeur, type de sol et méthode d'extraction
|Organismes|particules/organisme|Espèce, tissu et protocole de digestion
|Organismes (masse)|µg/kg ou mg/kg|Pas de conversion sans données de taille et de masse
Chaque étude doit préciser les tailles minimale et maximale des particules, le polymère (PE, PP, PET, PS, PVC, autres), la méthode d'identification (FTIR, Raman, microscopie), l'échantillonnage, les blancs analytiques et l'unité d'origine.
|Étude ou milieu|Valeur rapportée|Étiquette
|Sols, synthèse de plusieurs études|Médiane : 1 167 particules/kg|Médiane d'études compilées ; protocoles hétérogènes
|Sédiments marins, réanalyse publiée en 2024|Environ 270 000 particules/kg|Estimation issue d'une réanalyse ; pas un inventaire mondial exhaustif
|Eaux, études locales|Très variable|Résultats par étude et par site, sans moyenne globale
## PFAS : détection, concentration et dépassement
Une détection n'est pas un dépassement réglementaire. Un résultat sous la limite de détection s'écrit « non détecté au-dessus de la limite de détection » et jamais « absent » ou zéro. Les références ci-dessous sont des exemples pour l'eau potable, propres à une juridiction et à une date.
|Référence|Valeur|Contexte
|Canada, somme de 25 PFAS|30 ng/L|Objectif pour l'eau potable
|États-Unis (EPA), PFOA|4 ng/L|Norme fédérale de 2024
|États-Unis (EPA), PFOS|4 ng/L|Norme fédérale de 2024
|États-Unis (EPA), PFHxS, PFNA et HFPO-DA|10 ng/L chacun|Règle de 2024 ; abrogation proposée en 2026
États-Unis, en mai 2026 : l'EPA a proposé de repousser à 2031 l'échéance de conformité pour le PFOA et le PFOS et d'abroger les normes pour le PFHxS, le PFNA, le HFPO-DA et l'indice de danger. Ces propositions n'étaient pas finalisées lors de la rédaction.
## Métaux, nutriments, pesticides et polluants organiques persistants
|Groupe|Substances prioritaires|Unité
|Métaux et métalloïdes|Plomb, mercure, arsenic, cadmium, chrome, nickel, cuivre, zinc|Eau : µg/L ; sol et sédiments : mg/kg
|Nutriments|Nitrates, nitrites, phosphates|Eau : mg/L ; sol : mg/kg
|Pesticides|Glyphosate, atrazine, chlorpyrifos, imidaclopride, DDT, lindane, paraquat, métolachlore|Eau : µg/L ; sol : µg/kg ou mg/kg
|Polluants organiques persistants|PCB, dioxines, furanes, HCB, PBDE, DDT et substances de la Convention de Stockholm|Selon la substance ; dioxines souvent en TEQ
Les valeurs guides de l'OMS pour l'eau potable ne s'appliquent pas aux sols ni aux sédiments.
## Contamination des sols
|Indicateur|Unité|Règle
|Sites contaminés recensés|Nombre|Préciser si l'inventaire est officiel, industriel ou de recherche
|Superficie recensée|km² ou ha|Pas d'extrapolation à tous les sols sans méthode
|Sites nécessitant une intervention|Nombre ou %|Définir le statut administratif ou technique
|Métaux|mg/kg de sol sec|Substance, profondeur, usage du sol
|PFAS|µg/kg ou ng/kg|Substance individuelle et méthode
|Pesticides et polluants organiques persistants|µg/kg ou mg/kg|Distinguer résidus actuels et polluants historiques
## Règles de présentation
- « Concentration mesurée » : résultat analytique.
- « Valeur guide sanitaire » : référence de l'OMS.
- « Norme réglementaire » : référence juridique liée à un territoire et à une date.
- « Dépassement de la référence sélectionnée » : on n'écrit pas « dangereux » sans évaluation appropriée.
- Taux de dépassement = observations dépassant le seuil ÷ observations évaluables × 100. Taux de détection = échantillons détectés ÷ échantillons analysés × 100.
- Sans référence comparable : « aucune référence comparable configurée », et non « conforme ».
`;

const SOURCES: [string, string][] = [
    ['OMS, base de données sur la qualité de l\u2019air', 'https://www.who.int/data/gho/data/themes/air-pollution/who-air-quality-database'],
    ['OMS, lignes directrices sur la qualité de l\u2019air (2021)', 'https://www.who.int/publications/i/item/9789240034228'],
    ['PNUE, ODD 6.3.2', 'https://www.unep.org/en/what-we-do/fresh-water/water-quality/monitoring-water-quality/sdg-632-indicator'],
    ['SDG 6 Data', 'https://www.sdg6data.org/'],
    ['PNUE, GEMS/Water', 'https://www.unep.org/explore-topics/water/what-we-do/monitoring-water-quality'],
    ['Agence européenne pour l\u2019environnement', 'https://www.eea.europa.eu/'],
    ['OCDE, microplastiques', 'https://www.oecd.org/en/publications/policies-to-reduce-microplastics-pollution-in-water_7ec7e5ef-en.html'],
    ['FAO, portail des sols', 'https://www.fao.org/soils-portal/'],
    ['Convention de Stockholm', 'https://www.pops.int/'],
    ['Santé Canada', 'https://www.canada.ca/en/health-canada.html'],
    ['US EPA', 'https://www.epa.gov/'],
];

export default function Pollution() {
    const blocs = TEXTE.trim().match(/(^\|.*$\n?)+|^.+$/gm) ?? [];

    return (
        <section className="space-y-3 text-sm">
            <h2 className="text-lg font-semibold">Pollution de l’air, de l’eau et des sols</h2>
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
            <h3 className="pt-3 text-base font-semibold">Sources</h3>
            <ul className="list-disc space-y-1 pl-5">
                {SOURCES.map(([nom, url]) => (
                    <li key={url}><a className="underline" href={url} rel="noopener noreferrer" target="_blank">{nom}</a></li>
                ))}
            </ul>
        </section>
    );
}
