const IMAGES = [
    {
        fichier: 'production-petrole-2004-2024.png',
        titre: 'Production mondiale de pétrole brut et de condensats, 2004 à octobre 2024',
        alt: 'Graphique en aires empilées de la production mondiale de pétrole par pays, avec le prix du Brent en pointillés',
        source: 'Données : EIA, International Energy Statistics (graphique compilé par un tiers).',
        paragraphes: [
            'Ce graphique empile la production de chaque pays (axe de gauche, en millions de barils par jour) sur une base d’environ 51 mb/j. La ligne pointillée montre le prix du Brent en dollars américains par baril (axe de droite).',
            'La production mondiale passe d’environ 72 mb/j en 2004 à un sommet voisin de 84 mb/j vers la fin de 2018, puis chute d’environ 15 mb/j au printemps 2020 avec la pandémie. Elle remonte ensuite à environ 81 à 83 mb/j en 2023 et 2024. La croissance vient surtout des États-Unis, et aussi du Canada et de l’Irak. Les zones du Venezuela, du Mexique, du Royaume-Uni et de la Norvège rétrécissent.',
            'Le Brent atteint 132,72 $ en juillet 2008, 125,45 $ en mars 2012 (période de la guerre civile en Libye) et 122,71 $ en juin 2022.',
            'Attention : l’axe vertical commence à 50 mb/j, et non à zéro, ce qui amplifie visuellement les variations. Les valeurs sont lues sur le graphique, donc approximatives.',
        ],
    },
    {
        fichier: 'produits-baril-petrole.png',
        titre: 'Les produits issus d’un baril de pétrole',
        alt: 'Infographie des volumes de produits obtenus à partir d’un baril de 159 litres de pétrole brut',
        source: 'Infographie : 5ème Gauche pour planete-energies.com.',
        paragraphes: [
            'Un baril de pétrole brut contient 159 litres. Une raffinerie en tire en moyenne : gaz légers 7 L, gaz de pétrole liquéfié 7 L, bases pétrochimiques 4 L, essences 74 L, kérosène 15 L, gazole et mazout léger 35 L, lubrifiants 2 L, mazout lourd 9 L, asphalte 5 L et coke 7 L.',
            'Les essences représentent donc environ 47 % du volume, le gazole et le mazout léger environ 22 %, et le kérosène environ 9 %. Les produits sont classés du plus léger au plus lourd.',
            'Le total des produits (165 L) dépasse les 159 litres du baril : le volume augmente probablement pendant le raffinage. Ces valeurs sont des moyennes, qui changent selon le pétrole brut et la raffinerie.',
        ],
    },
    {
        fichier: 'acceleration-rechauffement.png',
        titre: 'Accélération du réchauffement : années de franchissement des seuils',
        alt: 'Tableau des dates de franchissement de +1,5 à +4,0 °C selon cinq jeux de données de température',
        source: 'Tableau tiré du préprint de Grant Foster et Stefan Rahmstorf (2025) ; extrapolation linéaire ajoutée par Leon Simons.',
        paragraphes: [
            'Pour cinq jeux de données (NASA, NOAA, HadCRUT, Berkeley et ERA5), le tableau donne la température finale en °C, le rythme de réchauffement en °C par décennie et l’année où chaque seuil serait franchi si ce rythme se poursuivait : +1,5, +2,0, +2,5, +3,0, +3,5 et +4,0 °C.',
            'Moyenne des cinq jeux : 1,46 °C et 0,43 °C par décennie, soit +1,5 °C en 2026, +2,0 °C en 2037, +2,5 °C en 2048, +3,0 °C en 2060, +3,5 °C en 2072 et +4,0 °C en 2084. ERA5 est le plus élevé (1,54 °C ; 0,48 °C par décennie ; +1,5 °C en 2024) et HadCRUT le plus bas (1,42 °C ; 0,39 °C par décennie).',
            'Les seuils au-delà de +1,5 °C sont une extrapolation linéaire de Leon Simons, et non un calcul des auteurs. Ce ne sont pas des prévisions : le rythme réel peut changer. L’étude publiée en 2026 donne un rythme plus faible, d’environ 0,35 °C par décennie sur les dix dernières années selon les jeux de données.',
        ],
    },
];

export default function ExtraImages() {
    return (
        <section className="space-y-8 text-sm">
            <h2 className="text-lg font-semibold">Graphiques complémentaires : pétrole et réchauffement</h2>
            {IMAGES.map((image) => (
                <figure key={image.fichier} className="space-y-2">
                    <h3 className="text-base font-semibold">{image.titre}</h3>
                    <img
                        src={`/images/observatoire/${image.fichier}`}
                        alt={image.alt}
                        loading="lazy"
                        className="mx-auto h-auto max-w-full rounded-md border"
                    />
                    <figcaption className="text-muted-foreground text-xs">{image.source}</figcaption>
                    {image.paragraphes.map((p, i) => <p key={i}>{p}</p>)}
                </figure>
            ))}
        </section>
    );
}
