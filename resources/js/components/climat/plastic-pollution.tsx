import { useTranslation } from 'react-i18next';

const SOURCE_URL =
    'https://wedocs.unep.org/items/55ef106c-e065-4709-a5d5-429dc4557762';

type Tone = 'down' | 'neutral';

type Row = {
    label: string;
    value: string;
    text: string;
    page: string;
    tone: Tone;
};

// Chiffres de l'évaluation « From Pollution to Solution » (PNUE, 2021),
// d'après sa Synthèse. Les numéros de page sont ceux de la Synthèse.
// Mt = millions de tonnes ; Md$ = milliards de dollars américains.
const GROUPS: { key: string; rows: Row[] }[] = [
    {
        key: 'oceans',
        rows: [
            {
                label: 'Plastique accumulé dans les océans',
                value: '75 à 199 Mt',
                text: 'Estimation du stock de plastique déjà présent dans les océans. La fourchette est large parce que les études reposent sur des méthodes différentes.',
                page: '3 ; 14',
                tone: 'down',
            },
            {
                label: 'Part du plastique dans les déchets marins',
                value: '≥ 85 %',
                text: 'Le plastique est la fraction la plus abondante, la plus nocive et la plus persistante des déchets marins.',
                page: '3',
                tone: 'down',
            },
            {
                label: 'Déchets plastiques entrant dans les milieux aquatiques, 2016',
                value: '9 à 14 Mt par an',
                text: 'Estimation modélisée des rejets d’origine terrestre. Une autre méthode donne 19 à 23 Mt par an pour 2016.',
                page: '3 ; 14',
                tone: 'down',
            },
            {
                label: 'Projection pour 2040 (sans action supplémentaire)',
                value: '23 à 37 Mt par an',
                text: 'Les rejets pourraient presque tripler, soit environ 50 kg de plastique par mètre de côte dans le monde. Selon l’autre méthode, ils atteindraient environ 53 Mt par an dès 2030.',
                page: '3 ; 14',
                tone: 'down',
            },
            {
                label: 'Plastique arrivant à la mer par les fleuves (2015)',
                value: '0,8 à 2,7 Mt par an',
                text: 'Estimation fondée sur plus de 1 000 cours d’eau, calibrée avec des observations de terrain.',
                page: '14',
                tone: 'down',
            },
            {
                label: 'Fuites de macroplastiques venant de déchets non contrôlés',
                value: '≈ 60 %',
                text: 'La plupart des déchets marins viennent de la terre : agriculture, stations d’épuration, construction, transport, emballages et produits de soins.',
                page: '14',
                tone: 'down',
            },
            {
                label: 'Engins de pêche perdus ou abandonnés',
                value: '10 % des débris flottants',
                text: 'Part des débris flottants dans le monde qui sont des engins de pêche perdus ou jetés en mer.',
                page: '17',
                tone: 'down',
            },
            {
                label: 'Âge du plastique dans certains gyres océaniques',
                value: '> 50 % datent d’avant 2000',
                text: 'Plus de la moitié du plastique flottant dans certains gyres a été produit dans les années 1990 ou avant : les déchets s’accumulent pendant des décennies.',
                page: '4',
                tone: 'neutral',
            },
            {
                label: 'Zones les plus exposées',
                value: '3 points chauds',
                text: 'La Méditerranée (mer fermée), l’Arctique (milieu encore préservé) et l’Asie de l’Est et du Sud-Est (beaucoup de déchets non gérés près de très fortes populations).',
                page: '4',
                tone: 'neutral',
            },
        ],
    },
    {
        key: 'production',
        rows: [
            {
                label: 'Production cumulée de plastiques, 1950-2017',
                value: '9 200 Mt',
                text: 'Environ 7 000 Mt sont devenues des déchets, dont les trois quarts ont été jetés, mis en décharge, abandonnés ou perdus dans des flux de déchets mal gérés, y compris en mer.',
                page: '4 ; 14',
                tone: 'down',
            },
            {
                label: 'Production cumulée prévue, 1950-2050',
                value: '34 000 Mt',
                text: 'Production mondiale cumulée attendue d’ici 2050, d’où l’urgence de réduire la production de plastique neuf et les flux de déchets.',
                page: '4',
                tone: 'down',
            },
            {
                label: 'Production mondiale sur quatre décennies',
                value: 'Plus que quadruplée',
                text: 'La demande continue de croître. Le marché mondial du plastique est estimé à environ 580 Md$ en 2020, contre environ 502 Md$ en 2016.',
                page: '5 ; 22',
                tone: 'down',
            },
            {
                label: 'Recyclage',
                value: '< 10 %',
                text: 'Part des plastiques jamais produits qui a été recyclée, bien en dessous du recyclage d’autres matières. Le manque d’information sur la composition des produits explique en partie ce faible taux.',
                page: '5 ; 22',
                tone: 'down',
            },
            {
                label: 'Valeur perdue des emballages plastiques au tri',
                value: '80 à 120 Md$ par an',
                text: 'Perte de valeur due au seul tri et au traitement des déchets d’emballage plastique.',
                page: '5 ; 22',
                tone: 'down',
            },
            {
                label: 'Coût mondial de la gestion des déchets municipaux',
                value: '38 Md$ (2019) → 61 Md$ (2040)',
                text: 'Hausse attendue du coût de gestion des déchets solides municipaux, dans un scénario sans changement.',
                page: '5 ; 22',
                tone: 'down',
            },
            {
                label: 'Personnes sans collecte organisée des déchets en 2040',
                value: '≈ 4 milliards',
                text: 'Projection dans un scénario sans changement.',
                page: '12',
                tone: 'down',
            },
            {
                label: 'Part de la collecte pour recyclage faite par des ramasseurs informels (2016)',
                value: '55 à 64 %',
                text: 'Les ramasseurs informels collectent plus de la moitié des plastiques destinés au recyclage dans le monde.',
                page: '12',
                tone: 'neutral',
            },
        ],
    },
    {
        key: 'climate',
        rows: [
            {
                label: 'Émissions de gaz à effet de serre des plastiques fossiles, 2015',
                value: '1,7 GtCO₂e',
                text: 'Émissions liées à la production, à l’utilisation et à l’élimination des plastiques issus des combustibles fossiles.',
                page: '5 ; 22',
                tone: 'down',
            },
            {
                label: 'Projection pour 2050',
                value: '≈ 6,5 GtCO₂e',
                text: 'Soit environ 15 % du budget carbone mondial. Une autre approche prévoit environ 2,1 GtCO₂e dès 2040, soit 19 % de ce budget.',
                page: '5 ; 22',
                tone: 'down',
            },
            {
                label: 'Microplastiques respirés par une personne',
                value: '26 à 130 particules par jour',
                text: 'Estimation de l’inhalation de microplastiques présents dans l’air. Ils peuvent aussi entrer dans le corps par l’alimentation et la peau, et s’accumuler dans des organes, dont le placenta.',
                page: '9 ; 10',
                tone: 'down',
            },
            {
                label: 'Maladies des coraux au contact des plastiques',
                value: 'De 5 % à 89 %',
                text: 'Le taux de maladie observé chez des coraux passe de 5 % à 89 % lorsqu’ils sont en contact avec des plastiques.',
                page: '7',
                tone: 'down',
            },
            {
                label: 'Espèces recensées sur des débris flottants',
                value: '380 taxons',
                text: 'Les débris peuvent transporter des espèces vers des milieux éloignés et favoriser des invasions, avec des dégâts pour les récifs coralliens.',
                page: '7',
                tone: 'down',
            },
            {
                label: 'Plastiques dits biodégradables dans les océans',
                value: 'Plusieurs années',
                text: 'Hors des conditions de compostage contrôlées, certains peuvent persister des années en mer sans se dégrader et présenter les mêmes risques que les plastiques classiques.',
                page: '4 ; 9',
                tone: 'neutral',
            },
        ],
    },
    {
        key: 'costs',
        rows: [
            {
                label: 'Coût annuel de la pollution plastique marine, 2018',
                value: '≥ 6 à 19 Md$',
                text: 'Impacts sur le tourisme, la pêche et l’aquaculture, plus les nettoyages. Ce chiffre n’inclut ni la santé humaine ni les écosystèmes marins.',
                page: '4 ; 11',
                tone: 'down',
            },
            {
                label: 'Risque financier pour les entreprises en 2040',
                value: '≈ 100 Md$ par an',
                text: 'Risque annuel si les gouvernements exigent des entreprises qu’elles couvrent les coûts de gestion des déchets aux volumes et à la recyclabilité attendus.',
                page: '4 ; 12',
                tone: 'down',
            },
            {
                label: 'Perte de valeur du capital naturel marin',
                value: '500 à 2 500 Md$ par an',
                text: 'Estimation de la réduction de la valeur des écosystèmes marins due aux plastiques, jugée imprécise par les auteurs.',
                page: '12',
                tone: 'down',
            },
            {
                label: 'Pertes annuelles en Méditerranée',
                value: '≈ 696 M$',
                text: 'Pertes cumulées de la pêche et de l’aquaculture, du transport maritime et du tourisme, dont environ 150 M$ pour la pêche seule.',
                page: '12',
                tone: 'down',
            },
            {
                label: 'Coûts des déchets marins dans les pays de l’APEC',
                value: '1,26 Md$ (2008) → 10,8 Md$ (2015)',
                text: 'Coût annuel estimé dans la région Asie-Pacifique, en hausse avec la production mondiale de plastique.',
                page: '12',
                tone: 'down',
            },
            {
                label: 'Objectif mondial contraignant',
                value: 'Aucun (en 2021)',
                text: 'Aucune politique internationale adoptée depuis 2000 ne fixe de cible mondiale contraignante, précise et mesurable pour limiter la pollution plastique, d’où les appels à un instrument mondial.',
                page: '5 ; 23',
                tone: 'neutral',
            },
            {
                label: 'Programmes de suivi des déchets marins',
                value: '15 programmes majeurs',
                text: 'Programmes opérationnels de coordination, de collecte de données et de portails, mais dont les données restent largement déconnectées.',
                page: '5 ; 20',
                tone: 'neutral',
            },
        ],
    },
];

export default function PlasticPollution() {
    const { t } = useTranslation('climat');

    return (
        <section className="space-y-6">
            <div>
                <h2 className="mb-1 text-lg font-semibold sm:text-xl">
                    {t('plasticPollution.title')}
                </h2>
                <p className="text-muted-foreground text-sm">
                    {t('plasticPollution.subtitle')}
                </p>
            </div>

            {GROUPS.map((group) => (
                <div key={group.key}>
                    <h3 className="mb-2 font-semibold">
                        {t(`plasticPollution.groups.${group.key}`)}
                    </h3>
                    <div className="overflow-x-auto rounded-lg border">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left">
                                <tr>
                                    <th className="px-3 py-2 font-medium">
                                        {t('plasticPollution.colIndicator')}
                                    </th>
                                    <th className="px-3 py-2 font-medium">
                                        {t('plasticPollution.colFigure')}
                                    </th>
                                    <th className="px-3 py-2 font-medium">
                                        {t('plasticPollution.colMeaning')}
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
                                            className={`min-w-32 px-3 py-2 font-bold tabular-nums ${row.tone === 'down' ? 'text-red-600' : ''}`}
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
                <p>{t('plasticPollution.noteScenario')}</p>
                <p>{t('plasticPollution.noteUnits')}</p>
                <p>{t('plasticPollution.noteDate')}</p>
                <p>
                    {t('plasticPollution.source')}{' '}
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
