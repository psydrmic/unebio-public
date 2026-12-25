// « ## » : titre. Chaque bloc de texte est un paragraphe.
const TEXTE = `
Le pétrole sert aussi de matière première, pas seulement de carburant. Si ses flux se raréfiaient, l'essence et le kérosène ne seraient pas les seuls touchés : de nombreux produits dérivés, matériaux et intrants industriels deviendraient plus coûteux, plus difficiles à produire ou, dans certains cas, indisponibles. Cette analyse décrit des risques, et non des prévisions ; les alternatives existent mais sont souvent limitées en volume et plus coûteuses.
## Voirie et construction : bitume et asphalte
Le bitume est un produit lourd du raffinage et le liant essentiel des routes, des pistes d'atterrissage et des toitures. Sans approvisionnement suffisant, l'entretien rapide des réseaux routier et aéroportuaire serait compromis. Des liants alternatifs, comme les bitumes biosourcés, existent en volumes limités.
Conséquences possibles : coûts d'entretien en hausse, routes plus souvent en mauvais état, transports moins fiables et plus coûteux.
## Plastiques et emballages (PET, PE, PP, PVC, etc.)
Les plastiques viennent du naphta, de l'éthane et du propane, issus du pétrole et du gaz. Ils servent aux contenants alimentaires, bouteilles, films, tuyaux, revêtements, textiles synthétiques et pièces automobiles.
Conséquences possibles : pénuries d'emballages alimentaires, ruptures dans la chaîne du froid, hausse du gaspillage, substitution par du verre ou du métal, plus lourds, et pression sur un recyclage incapable de remplacer rapidement la matière neuve.
## PVC, tuyauterie, câblage et revêtements
Le PVC est fabriqué à partir d'éthylène, issu du naphta ou de l'éthane, et de chlore. Il sert aux tuyaux, aux revêtements de sol, aux cadres de fenêtres et à l'isolation électrique. De nombreux isolants de câbles dépendent aussi de polymères pétrochimiques.
Conséquences possibles : construction plus coûteuse, chantiers ralentis, entretien plus difficile des réseaux d'électricité et d'eau.
## Engrais azotés (ammoniac, nitrate)
L'ammoniac est produit par le procédé Haber-Bosch, qui repose surtout sur le gaz naturel, pour l'hydrogène et l'énergie du procédé. Si le gaz et le pétrole se raréfiaient ou voyaient leur prix s'envoler, les engrais azotés deviendraient plus chers et plus volatils. Les alternatives bas carbone, comme l'hydrogène vert, ont encore une capacité marginale.
Conséquences possibles : hausse des prix agricoles, baisse des rendements, insécurité alimentaire accrue et pression pour cultiver de nouvelles terres.
## Médicaments, dispositifs médicaux et hygiène
Les poches IV, seringues jetables, tubulures, cathéters et emballages stériles sont en plastique ou intègrent des polymères dérivés des hydrocarbures. Une pénurie fragiliserait ces consommables à usage unique, et obligerait à rationner ou à investir dans des solutions réutilisables, qui posent leurs propres défis de stérilisation.
Conséquences possibles : pression sur les systèmes de santé, coûts accrus et, si la réutilisation est mal gérée, risques d'infection.
## Caoutchouc synthétique et pneus
Les pneus combinent caoutchouc naturel et caoutchouc synthétique, fabriqué à partir de monomères pétrochimiques. Courroies, joints et pièces d'étanchéité en dépendent aussi.
Conséquences possibles : transport routier et aérien plus coûteux, perturbations de la logistique et de la mobilité.
## Solvants, peintures, colles, textiles synthétiques et cosmétiques
Beaucoup de solvants, peintures industrielles, adhésifs et fibres (nylon, polyester) viennent de dérivés pétrochimiques, comme de nombreux cosmétiques et détergents. Les substituts biosourcés existent à petite échelle et ne suffiraient pas à court terme.
Conséquences possibles : hausse du prix des biens manufacturés, textiles bon marché plus rares, ralentissement industriel.
## Électronique et équipement industriel
Même si les métaux restent essentiels, de nombreux composants et boîtiers dépendent d'encapsulants, d'isolants et de résines plastiques.
Conséquences possibles : délais de réparation plus longs, appareils plus chers, pression accrue sur le reconditionnement.
## Intrants agricoles : films, irrigation et pesticides
Les films de paillage, les gaines d'irrigation, les éléments de serre et certains pesticides dépendent de polymères et de produits pétrochimiques.
Conséquences possibles : cultures protégées moins efficaces et plus grande vulnérabilité aux aléas climatiques.
## Sources
Analyse tirée de publications du département de l'Énergie des États-Unis, de l'Agence internationale de l'énergie, de la Régie de l'énergie du Canada et d'autres sources techniques. À compléter avec les références précises.
`;

export default function OilDependence() {
    const blocs = TEXTE.trim().match(/^.+$/gm) ?? [];

    return (
        <section className="space-y-3 text-sm">
            <h2 className="text-lg font-semibold">Ce qui manquerait en premier sans pétrole</h2>
            {blocs.map((bloc, i) =>
                bloc.startsWith('## ') ? (
                    <h3 key={i} className="pt-3 text-base font-semibold">{bloc.slice(3)}</h3>
                ) : (
                    <p key={i}>{bloc}</p>
                ),
            )}
        </section>
    );
}
