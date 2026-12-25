// « ## » : titre, « | » : ligne de tableau (la première est l'en-tête).
const TEXTE = `
Rapport au 8 décembre 2026. La cryosphère regroupe glaciers, calottes, banquise, neige, pergélisol et glaces de lacs et rivières. Une gigatonne (Gt) de glace fondue donne environ 1 km³ d'eau. Les valeurs ont des périodes de référence différentes et ne sont pas des mesures du jour.
## Glaciers mondiaux (Copernicus, OMM, Nature, WGMS)
|Indicateur|Valeur
|Nombre, superficie, volume|≈ 220 000 glaciers ; ≈ 700 000 km² ; ≈ 158 000 km³
|Perte 2000-2023|6 542 Gt (≈ 5 %), soit 273 Gt/an
|Hausse du niveau marin 2000-2023|18 mm (0,75 mm/an)
|Perte depuis 1975|9 583 ± 1 211 Gt (26,4 ± 3,3 mm)
|Perte 1976-1995|Moins de 100 Gt/an
|Perte 1996-2015|≈ 230 Gt/an
|Perte 2016-2025|≈ 390 Gt/an
|Perte 2023|548 ± 120 Gt
|Perte 2025 (année hydrologique)|408 ± 132 Gt
La superficie de référence est de 705 738 km² (vers 1999) ; la réduction historique estimée de 0,32 % par an n'est pas une mesure annuelle actualisée.
|Région (jusqu'en 2024)|Amincissement cumulé depuis le milieu du XXe siècle
|Alaska|Plus de 38 m équivalent-eau
|Scandinavie arctique|Plus de 32 m
|Islande|≈ 29 m
|Svalbard|≈ 27 m
|Arctique canadien|≈ 16 m
## Calottes du Groenland et de l'Antarctique (Copernicus, NOAA, IMBIE)
|Indicateur|Groenland|Antarctique
|Perte cumulée|5 747 ± 467 Gt (depuis 1972)|4 876 ± 530 Gt (depuis 1979)
|Hausse du niveau marin|16,0 ± 1,3 mm|13,5 ± 1,5 mm
|Moyenne sur la période|107 Gt/an|105 Gt/an
|Années 1980|60 Gt/an|48 Gt/an
|Années 1990|45 Gt/an|63 Gt/an
|Années 2000|164 Gt/an|136 Gt/an
|Années 2010|242 Gt/an|201 Gt/an
|Récent|139 ± 79 Gt (2024-2025)|56 Gt (2023) ; 82 Gt (2024)
|Potentiel en cas de fonte intégrale|7,4 m|57,9 m
La fonte intégrale (≈ 65,3 m au total) est hypothétique, et non une prévision. Le Groenland a un bilan négatif chaque année depuis 1996. En Antarctique, les pertes viennent surtout de l'ouest.
## Banquise en 2025 (NOAA, NSIDC)
La banquise flotte déjà : sa fonte ne contribue pas directement à la hausse du niveau marin.
|Indicateur|Arctique|Antarctique
|Maximum|14,31 millions km² (mars)|17,81 millions km² (17 septembre ; 3e plus faible)
|Minimum|4,60 millions km² (septembre ; 10e plus faible)|1,98 million km² (1er mars ; 2e plus faible à égalité)
Le maximum arctique 2025 est le plus faible de la série satellitaire. Moyennes mensuelles : 14,12 millions km² en mars (normale 1991-2020 : 15,03) et 4,75 en septembre (normale : 5,58). Recul de 1979 à 2025 : ≈ 40 300 km²/an pour le maximum et 76 900 km²/an pour le minimum. La glace arctique de plus de quatre ans a diminué de plus de 95 % depuis les années 1980.
## Pergélisol
Sol ou roche à 0 °C ou moins pendant au moins deux années consécutives.
|Couche active (modèle, hémisphère Nord ; ESSD, 2026)|Épaisseur
|2000|110,60 cm
|2005|114,00 cm
|2024|120,28 cm (+9,68 cm, soit ≈ 8,7 %)
En 2025, 15 sites sur 24 ont atteint un record de température, dont 11 sites sur 19 en Amérique du Nord. Réchauffement par décennie : 0,4 à 0,8 °C dans le secteur Beaufort-Tchouktches, jusqu'à 1 °C dans des régions de l'Arctique canadien et 0,7 °C au Svalbard.
## Couverture neigeuse de l'hémisphère Nord, 2025 (Rutgers, NOAA)
Moyenne annuelle : 23,7 millions km², contre 24,9 en 1991-2020 (−1,2 million) ; 3e année la moins enneigée.
|Mois|Millions km²
|Janvier|45,01
|Février|45,48
|Mars|37,93
|Avril|27,82
|Mai|17,26
|Juin|6,56
|Juillet|2,89
|Août|2,91
|Septembre|5,75
|Octobre|17,99
|Novembre|33,13
|Décembre|41,88
## Sources
Glaciers : WGMS, Copernicus, Nature. Calottes : Copernicus, NASA, IMBIE. Banquise : NSIDC, NOAA Arctic Report Card, PIOMAS. Pergélisol : GTN-P, ESA, Gouvernement du Canada, ESSD. Neige : Rutgers Global Snow Lab, NOAA, OMM.
`;

export default function Cryosphere() {
    const blocs = TEXTE.trim().match(/(^\|.*$\n?)+|^.+$/gm) ?? [];

    return (
        <section className="space-y-3 text-sm">
            <h2 className="text-lg font-semibold">Cryosphère et changements physiques</h2>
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
