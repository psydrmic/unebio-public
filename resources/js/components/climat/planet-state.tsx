// « ## » : titre, « | » : ligne de tableau (la première est l'en-tête).
const TEXTE = `
Synthèse préparée en décembre 2026. Trois indicateurs d'ensemble sur l'état de la planète, issus de sources et de périmètres différents.
## En bref
|Indicateur|Constat|Édition
|Limites planétaires|7 limites sur 9 dépassées|2026 (confirme 2025)
|Horloge de l'Apocalypse|85 secondes avant minuit|27 janvier 2026
|Jour du dépassement du Canada|8 mars 2026 (5,5 planètes)|2026
## Les limites planétaires
Les limites planétaires délimitent l'espace dans lequel l'humanité peut agir sans compromettre la stabilité de la Terre.
Mise à jour 2026 : le bilan publié le 21 septembre 2026 par l'Institut de Potsdam (PIK) maintient que sept limites sur neuf sont dépassées, et que la pression augmente sur chacune de ces sept limites. Seules la couche d'ozone et la charge en aérosols restent dans la zone sûre.
Valeurs détaillées (édition 2025) :
|Limite|Mesure|Valeur|Seuil sûr|État
|Climat|CO₂ atmosphérique|423 ppm|350 ppm|Dépassée
|Climat|Forçage radiatif|+2,97 W/m²|+1,0 W/m²|Dépassée
|Biosphère|Extinctions (par million d'espèces-années)|Plus de 100|10|Dépassée
|Biosphère|Part de la production végétale accaparée par l'humain|30 %|10 %|Dépassée
|Sols|Couvert forestier restant|Environ 59 %|75 % minimum|Dépassée
|Eau douce|Terres où les cours d'eau sont perturbés|22,6 %|12,9 %|Dépassée
|Eau douce|Terres où l'humidité du sol est perturbée|22,0 %|12,4 %|Dépassée
|Phosphore|Apport aux sols (millions de tonnes par an)|18,2|6,2|Dépassée
|Azote|Fixation intentionnelle (millions de tonnes par an)|165|62|Dépassée
|Océans|Saturation en aragonite (une baisse indique l'acidification)|2,84|2,86 minimum|Dépassée
|Nouvelles substances|Produits synthétiques rejetés sans tests suffisants|Plus de 0 %|0 %|Dépassée
|Aérosols|Écart entre les hémisphères|0,063|0,1|Zone sûre
|Ozone|Ozone stratosphérique (unités Dobson)|285,7|277 minimum|Zone sûre
Source : Planetary Boundaries Science, Planetary Health Check 2025 (PIK), licence CC BY 4.0 ; mise à jour : communiqué du PIK, 21 septembre 2026.
## L'Horloge de l'Apocalypse
Le 27 janvier 2026, le Bulletin of the Atomic Scientists a placé l'horloge à 85 secondes avant minuit, le point le plus proche depuis sa création en 1947.
|Menace|Ce qui inquiète|Piste proposée
|Nucléaire|Conflits impliquant des puissances nucléaires, nouvelle course aux armements|Reprendre le dialogue sur les arsenaux
|Climat|Réponses politiques insuffisantes|Réduire plus vite les combustibles fossiles
|Biotechnologies|« Vie miroir », conception d'agents biologiques avec l'IA|Renforcer la Convention sur les armes biologiques
|Intelligence artificielle|Usage militaire, désinformation|Encadrer l'IA, surtout dans le commandement nucléaire
|Espace|Militarisation, projet Golden Dome|Éviter les systèmes déstabilisateurs
|Coopération|Montée du nationalisme autoritaire|Privilégier la diplomatie
À noter : le traité New START entre les États-Unis et la Russie est arrivé à échéance en février 2026.
Source : Bulletin of the Atomic Scientists, 2026 Doomsday Clock Statement, 27 janvier 2026.
## Les jours du dépassement par pays
C'est la date à laquelle le budget annuel de ressources renouvelables de la Terre serait épuisé si toute l'humanité consommait comme les habitants d'un pays donné.
|Pays|Date en 2026|Planètes nécessaires
|Qatar|4 février|10
|Luxembourg|17 février|7,7
|Singapour|23 février|6,8
|Koweït|3 mars|6
|Mongolie|5 mars|5,8
|Canada|8 mars|5,5
|Émirats arabes unis|8 mars|5,5
|Bahreïn|11 mars|5,3
|États-Unis|14 mars|5,1
|Australie|16 mars|4,9
|Danemark|20 mars|4,7
|Lituanie|23 mars|4,5
|Oman|26 mars|4,3
|Russie|28 mars|4,2
|Arabie saoudite|31 mars|4,1
|Finlande|1er avril|4,1
|Autriche|2 avril|4
|Suède|4 avril|3,9
|Turkménistan|5 avril|3,9
|Corée du Sud|9 avril|3,7
|Nouvelle-Zélande|10 avril|3,7
|Tchéquie|11 avril|3,6
|Belgique|11 avril|3,6
|Irlande|14 avril|3,5
|Malte|16 avril|3,5
|Kazakhstan|18 avril|3,4
|Monténégro|20 avril|3,3
|France|24 avril|3,2
|Croatie|25 avril|3,2
|Bosnie-Herzégovine|26 avril|3,2
|Israël|28 avril|3,1
|Pologne|28 avril|3,1
|Biélorussie|1er mai|3
|Italie|3 mai|3
|Portugal|7 mai|2,9
|Chili|7 mai|2,9
|Slovaquie|7 mai|2,9
|Malaisie|8 mai|2,9
|Bulgarie|10 mai|2,8
|Allemagne|10 mai|2,8
|Suisse|11 mai|2,8
|Japon|14 mai|2,7
|Serbie|16 mai|2,7
|Royaume-Uni|22 mai|2,6
|Chine|27 mai|2,5
|Iran|30 mai|2,4
|Grèce|4 juin|2,4
|Espagne|4 juin|2,4
|Turquie|6 juin|2,3
|Argentine|13 juin|2,2
|Géorgie|14 juin|2,2
|Roumanie|19 juin|2,1
|Hongrie|24 juin|2,1
|Arménie|3 juillet|2
|Afrique du Sud|4 juillet|2
|Fidji|12 juillet|1,9
|Viêt Nam|19 juillet|1,8
|Bolivie|23 juillet|1,8
|Mexique|31 juillet|1,7
|Costa Rica|4 août|1,7
|Thaïlande|8 août|1,7
|Pérou|12 août|1,6
|Brésil|14 août|1,6
|République dominicaine|15 août|1,6
|Azerbaïdjan|15 août|1,6
|Algérie|16 août|1,6
|Salvador|30 août|1,5
|Ouzbékistan|4 septembre|1,5
|Liban|7 septembre|1,5
|Gabon|18 septembre|1,4
|Albanie|19 septembre|1,4
|Guatemala|21 septembre|1,4
|Irak|23 septembre|1,4
|Ghana|25 septembre|1,4
|Colombie|1er octobre|1,3
|Indonésie|18 octobre|1,3
|Kirghizistan|26 octobre|1,2
|Tunisie|5 novembre|1,2
|Nicaragua|6 novembre|1,2
|Équateur|12 novembre|1,2
|Cambodge|25 novembre|1,1
|Honduras|27 novembre|1,1
Ce tableau compte 82 pays. Pour l'ensemble de l'Union européenne, la date est le 3 mai 2026.
## Pays sans jour du dépassement
Si toute l'humanité consommait comme leurs habitants, les ressources renouvelables d'une année ne seraient pas épuisées. Voici les 13 pays présentés dans le rapport.
|Pays|Part de la Terre nécessaire
|Bangladesh|46 %
|Nigeria|53 %
|Népal|55 %
|Éthiopie|60 %
|Kenya|61 %
|Tanzanie|67 %
|Côte d’Ivoire|74 %
|Inde|75 %
|Sri Lanka|81 %
|Égypte|88 %
|Jordanie|89 %
|Philippines|94 %
|Sénégal|99 %
Pays exclus faute de données fiables : Bhoutan, Botswana, Cuba, Chypre, Estonie, Guyana, Islande, Lettonie, Maurice, Maroc, Namibie, Pays-Bas, Norvège, Panama, Slovénie, Trinité-et-Tobago, Uruguay, Venezuela et quelques petits pays.
Les dates reposent principalement sur les données de 2024, en partie préliminaires.
`;

const SOURCES: [string, string][] = [
    ['Global Footprint Network : Jour du dépassement', 'https://www.overshootday.org'],
    ['Global Footprint Network', 'https://www.footprintnetwork.org'],
];

export default function EtatPlanete() {
    const blocs = TEXTE.trim().match(/(^\|.*$\n?)+|^.+$/gm) ?? [];

    return (
        <section className="space-y-3 text-sm">
            <h2 className="text-lg font-semibold">Trois indicateurs sur l’état de la planète</h2>
            {blocs.map((bloc, i) => {
                if (bloc.startsWith('## ')) return <h3 key={i} className="pt-3 text-base font-semibold">{bloc.slice(3)}</h3>;
                if (!bloc.startsWith('|')) return <p key={i}>{bloc}</p>;

                return (
                    <div key={i} className="max-h-[32rem] overflow-auto rounded-md border">
                        <table className="w-full">
                            <tbody>
                                {bloc.trim().split('\n').map((ligne, j) => (
                                    <tr key={j} className={j === 0 ? 'bg-muted sticky top-0 font-medium' : 'border-t'}>
                                        {ligne.slice(1).split('|').map((c, k) => <td key={k} className="px-3 py-1.5">{c}</td>)}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                );
            })}
            <p>
                Sources complémentaires :{' '}
                {SOURCES.map(([nom, url], i) => (
                    <span key={url}>{i > 0 && ', '}<a className="underline" href={url} rel="noopener noreferrer" target="_blank">{nom}</a></span>
                ))}
                .
            </p>
        </section>
    );
}
