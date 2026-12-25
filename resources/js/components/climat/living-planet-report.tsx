import { useTranslation } from 'react-i18next';

const SOURCE_URL =
    'https://www.wwf.fr/sites/default/files/2026-10/Rapport-Planete-Vivante-2026_0.pdf';

type Tone = 'down' | 'up' | 'neutral';

type Row = {
    label: string;
    value: string;
    text: string;
    page: string;
    tone: Tone;
};

// Chiffres du Rapport Planète Vivante 2026 (WWF, avec la ZSL), version
// française. Les numéros de page sont ceux du rapport. Md$ = milliards de
// dollars américains.
const GROUPS: { key: string; rows: Row[] }[] = [
    {
        key: 'state',
        rows: [
            {
                label: 'Déclin moyen des populations de vertébrés suivies, 1970-2022',
                value: '−73,2 %',
                text: 'Variation moyenne de la taille de 35 803 populations de 5 790 espèces (mammifères, oiseaux, poissons, reptiles, amphibiens). Fourchette d’incertitude : de −78 % à −67 %.',
                page: '22',
                tone: 'down',
            },
            {
                label: 'Rythme annuel moyen du déclin',
                value: '−2,5 % par an',
                text: 'Baisse annuelle moyenne de l’indice mondial sur la période 1970-2022.',
                page: '22',
                tone: 'down',
            },
            {
                label: 'Populations stables ou en hausse',
                value: '≈ 50 %',
                text: 'Environ la moitié des populations suivies ne déclinent pas, ce qui montre que le recul n’est pas inéluctable. Mais les pertes observées ailleurs pèsent davantage dans la moyenne mondiale.',
                page: '22',
                tone: 'neutral',
            },
            {
                label: 'Populations d’eau douce',
                value: '−85 %',
                text: 'La baisse la plus forte des trois milieux, soit −3,6 % par an. Les menaces vont de la pollution et de la surexploitation aux barrages, qui bloquent les voies de migration des poissons.',
                page: '24',
                tone: 'down',
            },
            {
                label: 'Populations terrestres',
                value: '−69 %',
                text: 'Soit −2,3 % par an. Le principal moteur est la perte et la dégradation des habitats naturels, surtout à cause de l’agriculture.',
                page: '24',
                tone: 'down',
            },
            {
                label: 'Populations marines',
                value: '−59 %',
                text: 'Soit −1,7 % par an, la baisse la plus lente. Elle s’explique surtout par la meilleure gestion de stocks de poissons ; les requins et les raies, eux, continuent de reculer nettement.',
                page: '24',
                tone: 'down',
            },
            {
                label: 'Forêts perdues entre 1990 et 2020',
                value: '≈ 420 millions d’hectares',
                text: 'Superficie estimée déboisée, principalement convertie à l’agriculture. Le rythme de la déforestation a ralenti dans le monde, mais la perte se poursuit.',
                page: '24',
                tone: 'down',
            },
            {
                label: 'Rythme d’extinction des espèces',
                value: '≥ 100 fois le rythme naturel',
                text: 'Les extinctions actuelles se produisent au moins 100 fois plus vite que le taux naturel d’avant l’être humain. Les experts parlent d’une sixième extinction de masse.',
                page: '30',
                tone: 'down',
            },
        ],
    },
    {
        key: 'regions',
        rows: [
            {
                label: 'Amérique latine et Caraïbes',
                value: '−95 %',
                text: 'Le déclin le plus rapide de toutes les régions. Conversion des prairies, forêts et zones humides, barrages, surexploitation, climat et maladies s’y cumulent.',
                page: '28',
                tone: 'down',
            },
            {
                label: 'Afrique',
                value: '−80 %',
                text: 'Soit −3,1 % par an. Les poissons d’eau douce suivis sont les plus touchés, mais les données sur l’eau douce restent rares dans la région.',
                page: '30',
                tone: 'down',
            },
            {
                label: 'Asie et Pacifique',
                value: '−49 %',
                text: 'Soit −1,3 % par an. Espèces invasives sur les îles du Pacifique, surexploitation et dégradation des habitats des poissons d’eau douce, comme dans le bas Mékong.',
                page: '30',
                tone: 'down',
            },
            {
                label: 'Amérique du Nord',
                value: '−28 %',
                text: 'Soit −0,6 % par an. Les impacts majeurs étaient déjà survenus avant 1970 : la tendance est donc moins négative, avec plusieurs réussites de conservation.',
                page: '28',
                tone: 'down',
            },
            {
                label: 'Europe et Asie centrale',
                value: '−23 %',
                text: 'Soit −0,5 % par an, la baisse la plus faible. Des mammifères et des oiseaux reviennent, mais les poissons d’eau douce, amphibiens et reptiles continuent de reculer.',
                page: '28',
                tone: 'down',
            },
        ],
    },
    {
        key: 'recoveries',
        rows: [
            {
                label: 'Tigres sauvages, 2010-2025',
                value: '+70 %',
                text: 'De 3 200 individus à environ 5 700 : premier renversement avéré du déclin de l’espèce. Elle reste classée « En danger » et n’occupe que moins de 8 % de son aire historique.',
                page: '40',
                tone: 'up',
            },
            {
                label: 'Tortue verte',
                value: 'De « En danger » à « Préoccupation mineure » (2025)',
                text: 'Première tortue marine à changer de catégorie, après cinquante ans d’efforts dans près de 80 pays. Sur les sites suivis, les couvées annuelles sont passées d’environ 419 000 (2011) à près de 526 000 (2024).',
                page: '40',
                tone: 'up',
            },
            {
                label: 'Thon rouge de l’Atlantique et du Pacifique',
                value: 'Stocks reconstitués',
                text: 'En 2010, l’Atlantique avait perdu 80 % de ses effectifs et le Pacifique n’était plus qu’à 2 % de son niveau historique. Quotas, limites de taille et protection des zones de frai ont permis de les reconstituer.',
                page: '40',
                tone: 'up',
            },
            {
                label: 'Éléphants d’Afrique australe',
                value: 'Stables ou en hausse par endroits',
                text: 'La gestion communautaire de la faune donne aux habitants des droits et des bénéfices. L’espèce reste globalement « En danger » dans le reste de son aire.',
                page: '40',
                tone: 'up',
            },
            {
                label: 'Albatros de Laysan (île Guadalupe), 2014-2019',
                value: '+454 %',
                text: 'Hausse de la population après le retrait des chèvres et des chats sauvages, qui détruisaient les nids et la végétation.',
                page: '32',
                tone: 'up',
            },
            {
                label: 'Extinctions évitées depuis 1993',
                value: '≈ 32 oiseaux et 16 mammifères',
                text: 'Nombre d’espèces dont la disparition a probablement été évitée grâce aux mesures de conservation.',
                page: '32',
                tone: 'up',
            },
        ],
    },
    {
        key: 'systems',
        rows: [
            {
                label: 'Part de la perte de biodiversité due à trois facteurs',
                value: '67 %',
                text: 'Perte d’habitat (30 %), surexploitation (23 %) et changement climatique (14 %). Ce sont des parts d’impact relatif, tirées de l’évaluation mondiale de l’IPBES.',
                page: '42-43',
                tone: 'neutral',
            },
            {
                label: 'Économie dépendante de la nature (2023)',
                value: '≈ 58 000 Md$',
                text: 'Environ la moitié du PIB mondial provient d’activités qui dépendent d’une manière ou d’une autre de la nature.',
                page: '6',
                tone: 'neutral',
            },
            {
                label: 'Argent nuisible à la nature, contre argent qui la protège (2023)',
                value: '7 300 Md$ contre 220 Md$',
                text: 'Environ 7 300 Md$ ont financé des activités nuisibles à la nature, contre seulement 220 Md$ pour des activités qui la protègent ou la restaurent.',
                page: '10',
                tone: 'down',
            },
            {
                label: 'Déficit de financement de la biodiversité',
                value: '≈ 942 Md$ par an',
                text: 'Écart à combler pour financer la protection de la biodiversité.',
                page: '12',
                tone: 'down',
            },
            {
                label: 'Subventions agricoles qui dégradent l’environnement',
                value: '≈ 470 Md$ par an',
                text: 'Une partie de ces flux pourrait être réorientée, avec les quelque 7 000 Md$ consacrés aux énergies fossiles, pour modifier la dynamique économique.',
                page: '12',
                tone: 'down',
            },
            {
                label: 'Part des émissions de gaz à effet de serre liée aux énergies fossiles',
                value: '≈ 3/4',
                text: 'La combustion du charbon, du pétrole et du gaz génère près des trois quarts des émissions à l’origine du changement climatique.',
                page: '10',
                tone: 'down',
            },
            {
                label: 'Limites planétaires déjà franchies',
                value: '5 sur 9',
                text: 'Le système alimentaire est le principal responsable de cette pression. Plus de 673 millions de personnes souffrent de malnutrition, et plus d’un milliard d’obésité.',
                page: '10',
                tone: 'down',
            },
            {
                label: 'Énergie solaire',
                value: 'Capacité doublée tous les 3 ans',
                text: 'Elle est devenue la source d’électricité la moins chère dans la plupart des pays.',
                page: '10',
                tone: 'up',
            },
            {
                label: 'Véhicules électriques, 2024',
                value: '> 25 % des ventes',
                text: 'Part des véhicules électriques dans les ventes mondiales de voitures neuves.',
                page: '10',
                tone: 'up',
            },
            {
                label: 'Points de bascule positifs',
                value: 'Énergie : accélération',
                text: 'Selon le rapport, l’énergie est entrée en phase d’accélération. L’alimentation et la finance en sont encore à la phase d’amorçage et doivent basculer avant 2030.',
                page: '12',
                tone: 'neutral',
            },
            {
                label: 'Cadre mondial de la biodiversité de Kunming-Montréal (2022)',
                value: 'Objectif : 2030',
                text: 'Engagement de la quasi-totalité des pays d’enrayer et d’inverser la perte de biodiversité d’ici 2030, pour vivre en harmonie avec la nature d’ici 2050. Les mesures actuelles restent insuffisantes.',
                page: '14',
                tone: 'neutral',
            },
        ],
    },
];

function toneClass(tone: Tone): string {
    if (tone === 'down') {
        return 'text-red-600';
    }

    return tone === 'up' ? 'text-green-700' : '';
}

export default function LivingPlanetReport() {
    const { t } = useTranslation('climat');

    return (
        <section className="space-y-6">
            <div>
                <h2 className="mb-1 text-lg font-semibold sm:text-xl">
                    {t('livingPlanet.title')}
                </h2>
                <p className="text-muted-foreground text-sm">
                    {t('livingPlanet.subtitle')}
                </p>
            </div>

            {GROUPS.map((group) => (
                <div key={group.key}>
                    <h3 className="mb-2 font-semibold">
                        {t(`livingPlanet.groups.${group.key}`)}
                    </h3>
                    <div className="overflow-x-auto rounded-lg border">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left">
                                <tr>
                                    <th className="px-3 py-2 font-medium">
                                        {t('livingPlanet.colIndicator')}
                                    </th>
                                    <th className="px-3 py-2 font-medium">
                                        {t('livingPlanet.colFigure')}
                                    </th>
                                    <th className="px-3 py-2 font-medium">
                                        {t('livingPlanet.colMeaning')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {group.rows.map((row) => (
                                    <tr
                                        key={row.label}
                                        className="border-t align-top"
                                    >
                                        <td className="min-w-40 px-3 py-2 font-medium">
                                            {row.label}
                                        </td>
                                        <td
                                            className={`min-w-32 px-3 py-2 font-bold tabular-nums ${toneClass(row.tone)}`}
                                        >
                                            {row.value}
                                        </td>
                                        <td className="min-w-64 px-3 py-2">
                                            {row.text}{' '}
                                            <span className="text-muted-foreground whitespace-nowrap text-xs">
                                                (p.&nbsp;{row.page})
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ))}

            <div className="text-muted-foreground space-y-2 text-xs">
                <p>{t('livingPlanet.noteIndex')}</p>
                <p>{t('livingPlanet.noteRegions')}</p>
                <p>{t('livingPlanet.noteUnits')}</p>
                <p>
                    {t('livingPlanet.source')}{' '}
                    <a
                        href={SOURCE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="break-all underline underline-offset-2"
                    >
                        {SOURCE_URL}
                    </a>
                </p>
            </div>
        </section>
    );
}
