import React, { useMemo, useState } from "react";

/**
 * Observatoire — Guerres, conflits armés et coût de la violence
 * Fichier autonome, sans dépendance graphique externe.
 *
 * Intégration suggérée dans resources/js/pages/climat.tsx :
 *   import GuerresConflits from "../components/climat/GuerresConflits";
 *   puis <GuerresConflits />
 *
 * IMPORTANT :
 * Les chiffres sont des instantanés publiés par les organismes cités, pas un
 * compteur temps réel. Les définitions et périodes diffèrent selon les sources.
 * Mettre à jour les jeux de données lors de chaque révision de l'observatoire.
 */

type Conflict = {
    name: string;
    region: string;
    category: string;
    sides: string;
    status: string;
    note: string;
    source: string;
};

const conflicts: Conflict[] = [
    {
        name: "Russie – Ukraine",
        region: "Europe",
        category: "Conflit interétatique",
        sides: "Fédération de Russie ↔ Ukraine",
        status: "Guerre active dans la période de référence 2025–2026",
        note: "Invasion à grande échelle, occupation de territoires, frappes et soutien militaire extérieur à différents degrés.",
        source: "SIPRI / UCDP / IISS",
    },
    {
        name: "Israël – Palestine / Gaza",
        region: "Moyen-Orient",
        category: "Conflit asymétrique et territorial",
        sides: "Israël ↔ Hamas et autres groupes armés palestiniens; conflit israélo-palestinien plus large",
        status: "Conflit majeur; situation et cessez-le-feu à vérifier à chaque mise à jour",
        note: "Distinguer les affrontements armés, l'occupation, les opérations militaires et la crise humanitaire.",
        source: "SIPRI / UCDP / ONU / ACLED",
    },
    {
        name: "Soudan",
        region: "Afrique",
        category: "Guerre civile",
        sides: "Forces armées soudanaises (SAF) ↔ Forces de soutien rapide (RSF), avec groupes armés et acteurs locaux",
        status: "Conflit majeur documenté en 2025–2026",
        note: "Effondrement des services, déplacements massifs, famine et violences contre les civils.",
        source: "UCDP / IISS / ONU / ACLED",
    },
    {
        name: "Myanmar",
        region: "Asie",
        category: "Guerre civile / conflit multipartite",
        sides: "Junte et forces gouvernementales ↔ forces de résistance et organisations armées ethniques",
        status: "Conflit actif documenté en 2025–2026",
        note: "Conflit fragmenté impliquant de nombreux groupes armés; les alliances varient selon les régions.",
        source: "ACLED / UCDP / IISS",
    },
    {
        name: "Yémen",
        region: "Moyen-Orient",
        category: "Guerre civile internationalisée",
        sides: "Houthis (Ansar Allah) ↔ gouvernement yéménite reconnu et forces alliées; interventions et frappes d'acteurs étrangers selon les périodes",
        status: "Conflit persistant; escalades régionales à surveiller",
        note: "La guerre yéménite s'inscrit dans des rivalités régionales et une crise humanitaire prolongée.",
        source: "ACLED / ONU / IISS",
    },
    {
        name: "République démocratique du Congo – Est",
        region: "Afrique",
        category: "Conflit interne internationalisé",
        sides: "Forces congolaises et alliés ↔ M23 et autres groupes armés; accusations et implications régionales, notamment concernant le Rwanda",
        status: "Conflit actif documenté en 2025–2026",
        note: "Ne pas confondre les groupes armés présents dans l'est du pays avec une guerre officiellement déclarée entre États.",
        source: "SIPRI / ONU / ACLED",
    },
    {
        name: "Sahel central",
        region: "Afrique",
        category: "Insurrection et conflit interne",
        sides: "Forces nationales du Mali, du Burkina Faso et du Niger et partenaires ↔ groupes jihadistes armés, dont JNIM et État islamique au Sahel",
        status: "Violence armée persistante",
        note: "Théâtre régional transfrontalier; acteurs, alliances et intensité varient selon le pays et la période.",
        source: "ACLED / UCDP / IISS",
    },
    {
        name: "Somalie",
        region: "Afrique",
        category: "Insurrection",
        sides: "Gouvernement fédéral somalien et forces partenaires ↔ Al-Shabaab; opérations contre l'État islamique en Somalie",
        status: "Conflit actif",
        note: "Insurrection prolongée, attaques contre les civils et dépendance à l'aide internationale.",
        source: "ACLED / ONU / UCDP",
    },
    {
        name: "Nigeria et bassin du lac Tchad",
        region: "Afrique",
        category: "Insurrection et violences armées",
        sides: "Forces nigérianes et pays voisins ↔ Boko Haram, État islamique en Afrique de l'Ouest et autres groupes armés; autres violences locales",
        status: "Violence armée persistante",
        note: "Plusieurs conflits distincts coexistent; ne pas les agréger comme une seule guerre homogène.",
        source: "ACLED / UCDP / IISS",
    },
    {
        name: "Haïti",
        region: "Amériques",
        category: "Violence de groupes armés",
        sides: "Institutions et forces de sécurité haïtiennes ↔ coalitions de gangs et groupes armés",
        status: "Crise de violence extrême; classification variable selon les bases",
        note: "La violence des gangs n'est pas automatiquement comptabilisée comme une guerre interétatique ou une guerre civile.",
        source: "ACLED / ONU",
    },
    {
        name: "Afghanistan – Pakistan",
        region: "Asie",
        category: "Confrontation interétatique / transfrontalière",
        sides: "Afghanistan sous administration talibane ↔ Pakistan",
        status: "Confrontations recensées dans les données 2025",
        note: "Les tensions frontalières, frappes et affrontements doivent être distingués d'une guerre continue à grande échelle.",
        source: "SIPRI Yearbook 2026",
    },
    {
        name: "Inde – Pakistan",
        region: "Asie",
        category: "Conflit interétatique",
        sides: "Inde ↔ Pakistan",
        status: "Conflit interétatique recensé en 2025",
        note: "Rivalité historique, différend du Cachemire et risque d'escalade entre deux États dotés de l'arme nucléaire.",
        source: "SIPRI Yearbook 2026 / UCDP",
    },
    {
        name: "Cambodge – Thaïlande",
        region: "Asie",
        category: "Conflit interétatique",
        sides: "Cambodge ↔ Thaïlande",
        status: "Conflit interétatique recensé en 2025",
        note: "Tensions frontalières et affrontements; suivre les développements diplomatiques et militaires.",
        source: "SIPRI Yearbook 2026",
    },
    {
        name: "Iran – Israël / États-Unis",
        region: "Moyen-Orient",
        category: "Conflit interétatique et régional",
        sides: "Iran ↔ Israël; implication militaire des États-Unis dans les épisodes recensés",
        status: "Confrontations recensées en 2025; situation évolutive en 2026",
        note: "Les relations entre États, les opérations directes et les conflits par acteurs alliés doivent être comptés séparément.",
        source: "SIPRI Yearbook 2026 / ACLED",
    },
];

const sources = [
    {
        name: "UCDP – Uppsala Conflict Data Program",
        url: "https://ucdp.uu.se/",
        description: "Données de référence sur les conflits organisés, les acteurs et les décès liés aux conflits.",
    },
    {
        name: "SIPRI – Yearbook 2026",
        url: "https://www.sipri.org/yearbook/2026",
        description: "Tendances mondiales des conflits armés, armements, dépenses et sécurité internationale.",
    },
    {
        name: "ACLED – Conflict Index",
        url: "https://acleddata.com/series/acled-conflict-index",
        description: "Événements de violence politique, danger pour les civils, diffusion géographique et groupes armés.",
    },
    {
        name: "Institute for Economics & Peace – Global Peace Index 2026",
        url: "https://www.economicsandpeace.org/",
        description: "Coût économique mondial de la violence, paix, dépenses militaires et indicateurs comparatifs.",
    },
    {
        name: "UNHCR – Tendances à mi-année 2026",
        url: "https://www.unhcr.org/mid-year-trends",
        description: "Réfugiés, demandeurs d'asile et personnes déplacées à l'intérieur de leur pays.",
    },
    {
        name: "PRIO – Conflict Trends 1946–2025",
        url: "https://www.prio.org/publications/14802",
        description: "Analyse historique des conflits armés à partir des données UCDP.",
    },
    {
        name: "ONU – Bureau de la coordination des affaires humanitaires",
        url: "https://www.unocha.org/",
        description: "Crises humanitaires, besoins, appels de fonds et populations affectées.",
    },
    {
        name: "CICR – Comité international de la Croix-Rouge",
        url: "https://www.icrc.org/",
        description: "Droit international humanitaire, protection des civils et conséquences des conflits.",
    },
    {
        name: "SIPRI – Military Expenditure Database",
        url: "https://www.sipri.org/databases/milex",
        description: "Dépenses militaires nationales et comparaisons historiques.",
    },
    {
        name: "UNODA – Désarmement des Nations Unies",
        url: "https://disarmament.unoda.org/",
        description: "Armes nucléaires, désarmement, contrôle des armements et traités.",
    },
];

const money = (value: number) =>
    new Intl.NumberFormat("fr-CA", { maximumFractionDigits: 1 }).format(value);

const sections = [
    ["synthese", "Vue d’ensemble"],
    ["conflits", "Qui combat qui?"],
    ["cout", "Coût économique"],
    ["humain", "Coût humain"],
    ["depenses", "Dépenses militaires"],
    ["armes", "Armements et nucléaire"],
    ["environnement", "Environnement"],
    ["mecanismes", "Comprendre les guerres"],
    ["sources", "Sources et méthodologie"],
];

function Card({
    label,
    value,
    detail,
}: {
    label: string;
    value: string;
    detail: string;
}) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</div>
            <div className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{value}</div>
            <p className="mt-2 text-sm leading-5 text-slate-600 dark:text-slate-300">{detail}</p>
        </div>
    );
}

function SectionTitle({ children, subtitle }: { children: React.ReactNode; subtitle?: string }) {
    return (
        <div className="mb-5">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{children}</h2>
            {subtitle && <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600 dark:text-slate-300">{subtitle}</p>}
        </div>
    );
}

export default function GuerresConflits() {
    const [query, setQuery] = useState("");
    const [region, setRegion] = useState("Toutes");
    const [category, setCategory] = useState("Toutes");
    const [expanded, setExpanded] = useState<string | null>(null);

    const regions = useMemo(
        () => ["Toutes", ...Array.from(new Set(conflicts.map((item) => item.region))).sort()],
        [],
    );
    const categories = useMemo(
        () => ["Toutes", ...Array.from(new Set(conflicts.map((item) => item.category))).sort()],
        [],
    );

    const filtered = conflicts.filter((item) => {
        const haystack = `${item.name} ${item.sides} ${item.note} ${item.status}`.toLocaleLowerCase("fr");
        return (
            haystack.includes(query.toLocaleLowerCase("fr")) &&
            (region === "Toutes" || item.region === region) &&
            (category === "Toutes" || item.category === category)
        );
    });

    return (
        <section className="bg-slate-50 py-8 text-slate-800 dark:bg-slate-950 dark:text-slate-100">
            <div className="container mx-auto max-w-7xl px-4">
                <header className="overflow-hidden rounded-2xl bg-slate-950 px-6 py-9 text-white shadow-lg sm:px-10">
                    <div className="text-xs font-semibold uppercase tracking-[0.22em] text-red-300">
                        Observatoire mondial
                    </div>
                    <h2 className="mt-3 max-w-4xl text-3xl font-black leading-tight sm:text-4xl">
                        Guerres, conflits armés et coût de la violence
                    </h2>
                    <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-300 sm:text-base">
                        Mesurer les conflits, comprendre les acteurs, documenter les conséquences humaines,
                        économiques, militaires et environnementales.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-2 text-xs">
                        <span className="rounded-full border border-slate-700 px-3 py-1.5">Données de référence : 2025–2026</span>
                        <span className="rounded-full border border-slate-700 px-3 py-1.5">Montants en dollars américains</span>
                        <span className="rounded-full border border-slate-700 px-3 py-1.5">Indicateurs documentés par source</span>
                    </div>
                </header>

                <nav aria-label="Navigation dans la section" className="my-6 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Dans cette section</div>
                    <div className="flex flex-wrap gap-2">
                        {sections.map(([id, label]) => (
                            <a key={id} href={`#guerres-${id}`} className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
                                {label}
                            </a>
                        ))}
                    </div>
                </nav>

                <section id="guerres-synthese" className="scroll-mt-24">
                    <SectionTitle subtitle="Les indicateurs ne mesurent pas tous la même réalité. Un conflit impliquant un État, une guerre au sens statistique et un événement de violence politique sont des catégories différentes.">
                        Vue d’ensemble mondiale
                    </SectionTitle>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <Card label="Conflits impliquant des États" value="65" detail="Conflits recensés en 2025 par l’UCDP, impliquant un État sur au moins un des deux camps." />
                        <Card label="Pays concernés" value="35" detail="Pays touchés par les 65 conflits étatiques recensés dans l’analyse PRIO des données UCDP pour 2025." />
                        <Card label="Guerres au sens UCDP" value="13" detail="Conflits ayant atteint au moins 1 000 morts liés aux combats pendant l’année 2025." />
                        <Card label="Personnes déplacées de force" value="118,2 M" detail="Estimation mondiale à la fin de juin 2026, toutes causes couvertes par l’UNHCR." />
                    </div>
                    <div className="mt-5 grid gap-4 lg:grid-cols-2">
                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900 dark:bg-amber-950/30">
                            <h3 className="font-bold text-amber-950 dark:text-amber-200">Pourquoi plusieurs nombres de guerres?</h3>
                            <p className="mt-2 text-sm leading-6 text-amber-900 dark:text-amber-100">
                                L’UCDP, le SIPRI, ACLED et les instituts de recherche n’utilisent pas exactement les mêmes
                                seuils, périodes, unités d’analyse ni définitions. Certains comptent les conflits entre
                                États, d’autres les conflits internes, les groupes armés ou chaque événement violent.
                                Les chiffres ne doivent donc pas être additionnés.
                            </p>
                        </div>
                        <div className="rounded-xl border border-sky-200 bg-sky-50 p-5 dark:border-sky-900 dark:bg-sky-950/30">
                            <h3 className="font-bold text-sky-950 dark:text-sky-200">Une guerre n’est pas toujours déclarée</h3>
                            <p className="mt-2 text-sm leading-6 text-sky-900 dark:text-sky-100">
                                Le droit international humanitaire distingue notamment les conflits armés internationaux
                                et non internationaux. Une déclaration officielle de guerre n’est pas nécessaire pour
                                qu’un conflit soit soumis aux règles applicables du droit de la guerre.
                            </p>
                        </div>
                    </div>
                </section>

                <section id="guerres-conflits" className="mt-12 scroll-mt-24">
                    <SectionTitle subtitle="Répertoire de grands théâtres de violence armée et de confrontations recensés dans les sources internationales. La liste est indicative, non exhaustive, et doit être actualisée avant toute publication comme état de situation du jour.">
                        Qui combat qui?
                    </SectionTitle>
                    <div className="mb-4 grid gap-3 md:grid-cols-[1fr_220px_260px]">
                        <input
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Rechercher un pays, un acteur ou un conflit…"
                            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                            aria-label="Rechercher un conflit"
                        />
                        <select value={region} onChange={(event) => setRegion(event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900">
                            {regions.map((item) => <option key={item}>{item}</option>)}
                        </select>
                        <select value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900">
                            {categories.map((item) => <option key={item}>{item}</option>)}
                        </select>
                    </div>
                    <div className="mb-3 text-sm text-slate-500">{filtered.length} entrée(s) affichée(s) sur {conflicts.length}</div>
                    <div className="space-y-3">
                        {filtered.map((item) => (
                            <article key={item.name} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <button type="button" onClick={() => setExpanded(expanded === item.name ? null : item.name)} className="flex w-full flex-col gap-2 p-4 text-left sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <div className="font-bold text-slate-900 dark:text-white">{item.name}</div>
                                        <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">{item.sides}</div>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold dark:bg-slate-800">{item.region}</span>
                                        <span className="text-xs font-semibold text-red-700 dark:text-red-300">{expanded === item.name ? "− Fermer" : "+ Détails"}</span>
                                    </div>
                                </button>
                                {expanded === item.name && (
                                    <div className="border-t border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                                        <div className="grid gap-3 sm:grid-cols-2">
                                            <div><div className="text-xs font-bold uppercase text-slate-500">Type</div><p className="mt-1 text-sm">{item.category}</p></div>
                                            <div><div className="text-xs font-bold uppercase text-slate-500">État documenté</div><p className="mt-1 text-sm">{item.status}</p></div>
                                            <div className="sm:col-span-2"><div className="text-xs font-bold uppercase text-slate-500">Contexte</div><p className="mt-1 text-sm leading-6">{item.note}</p></div>
                                            <div><div className="text-xs font-bold uppercase text-slate-500">Sources à consulter</div><p className="mt-1 text-sm">{item.source}</p></div>
                                        </div>
                                    </div>
                                )}
                            </article>
                        ))}
                        {filtered.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">Aucun conflit ne correspond à cette recherche.</p>}
                    </div>
                    <p className="mt-4 text-xs leading-5 text-slate-500">
                        Précaution éditoriale : la présence d’un acteur dans une fiche ne signifie pas que tous les membres
                        d’une population, d’une religion ou d’une nationalité soutiennent ses actions. Les responsabilités
                        doivent être attribuées aux acteurs documentés, pas aux populations civiles.
                    </p>
                </section>

                <section id="guerres-cout" className="mt-12 scroll-mt-24">
                    <SectionTitle subtitle="Le coût de la violence dépasse largement les budgets militaires : pertes de production, destruction du capital, soins, déplacements, sécurité intérieure et conséquences à long terme.">
                        Coût économique mondial de la violence
                    </SectionTitle>
                    <div className="grid gap-4 md:grid-cols-3">
                        <Card label="Impact économique mondial" value="21 800 G$ US" detail="Estimation IEP pour 2025, en parité de pouvoir d’achat constante." />
                        <Card label="Part du PIB mondial" value="10,5 %" detail="Poids estimé de l’impact économique de la violence dans l’économie mondiale en 2025." />
                        <Card label="Coût moyen par personne" value="2 657 $ US" detail="Estimation mondiale par habitant, en parité de pouvoir d’achat." />
                    </div>
                    <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                        <div className="border-b border-slate-200 p-4 dark:border-slate-800"><h3 className="font-bold">Ce que le coût de la violence englobe</h3></div>
                        <div className="grid gap-0 sm:grid-cols-2">
                            {[
                                ["Dépenses militaires", "Budgets des forces armées, équipements, opérations et personnel."],
                                ["Sécurité intérieure", "Police, sécurité, prisons et dispositifs de protection liés à la violence."],
                                ["Pertes économiques indirectes", "Activités interrompues, investissements perdus, commerce perturbé et fuite des capitaux."],
                                ["Coûts humains", "Décès, blessures, traumatismes, perte de revenus et besoins de santé."],
                                ["Destructions matérielles", "Logements, routes, ponts, réseaux électriques, écoles et hôpitaux."],
                                ["Déplacements et aide", "Hébergement, alimentation, soins, protection et réinstallation des populations."],
                            ].map(([title, desc]) => (
                                <div key={title} className="border-b border-slate-100 p-4 last:border-b-0 sm:odd:border-r dark:border-slate-800">
                                    <h4 className="font-semibold">{title}</h4><p className="mt-1 text-sm leading-5 text-slate-600 dark:text-slate-300">{desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="mt-4 rounded-lg bg-slate-100 p-4 text-sm leading-6 dark:bg-slate-900">
                        <strong>À ne pas confondre :</strong> les 21 800 milliards $ représentent une estimation de l’impact
                        économique de la violence au sens large selon la méthodologie de l’IEP. Ce montant n’est pas une
                        facture annuelle directement payable, ni le seul coût des guerres.
                    </div>
                </section>

                <section id="guerres-humain" className="mt-12 scroll-mt-24">
                    <SectionTitle subtitle="Les victimes ne se limitent pas aux personnes tuées au combat. Les civils, les blessés, les familles séparées et les générations privées d’éducation subissent des conséquences durables.">
                        Le coût humain
                    </SectionTitle>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <Card label="Déplacés de force" value="118,2 M" detail="Monde, fin juin 2026 : réfugiés, déplacés internes et autres personnes relevant des catégories UNHCR." />
                        <Card label="Réfugiés" value="41,7 M" detail="Personnes réfugiées recensées à la fin de juin 2026 selon les catégories présentées par l’UNHCR." />
                        <Card label="Déplacés internes" value="69,4 M" detail="Personnes contraintes de fuir leur domicile sans franchir une frontière internationale, estimation mi-2026." />
                        <Card label="Demandeurs d’asile" value="8,6 M" detail="Demandes d’asile en attente d’une décision à la fin de juin 2026." />
                    </div>
                    <div className="mt-5 grid gap-4 lg:grid-cols-2">
                        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                            <h3 className="font-bold">Conséquences pour les populations</h3>
                            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-600 dark:text-slate-300">
                                <li>Morts, blessures, handicaps et disparition de proches.</li>
                                <li>Violences sexuelles, torture, détentions arbitraires et recrutement forcé.</li>
                                <li>Insécurité alimentaire, malnutrition et accès réduit à l’eau potable.</li>
                                <li>Fermeture d’écoles, interruption des études et perte de perspectives.</li>
                                <li>Traumatismes psychologiques et destruction des liens communautaires.</li>
                                <li>Effondrement des systèmes de santé et difficultés d’accès aux médicaments.</li>
                            </ul>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                            <h3 className="font-bold">Comment mesurer les victimes?</h3>
                            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                                Il faut séparer les morts au combat, les civils tués directement, les décès indirects
                                (maladies, faim, absence de soins), les blessés, les disparus et les personnes déplacées.
                                Les bilans sont souvent incomplets, contestés ou révisés. Toute statistique doit afficher
                                sa période, sa définition, son organisme producteur et son niveau d’incertitude.
                            </p>
                        </div>
                    </div>
                </section>

                <section id="guerres-depenses" className="mt-12 scroll-mt-24">
                    <SectionTitle subtitle="Les dépenses militaires sont un indicateur de ressources mobilisées pour la défense et la sécurité. Elles ne sont pas équivalentes au coût total des conflits.">
                        Dépenses militaires mondiales
                    </SectionTitle>
                    <div className="grid gap-4 md:grid-cols-3">
                        <Card label="Dépenses militaires mondiales" value="2 900 G$ US" detail="Estimation mondiale pour 2025 publiée dans le Global Peace Index 2026." />
                        <Card label="Hausse annuelle" value="+5,8 %" detail="Augmentation mondiale estimée en 2025 dans le rapport GPI 2026." />
                        <Card label="Paix et maintien de la paix" value="49,2 G$ US" detail="Dépenses estimées de peacebuilding et peacekeeping en 2025, selon l’IEP." />
                    </div>
                    <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                        <h3 className="font-bold">Questions à suivre dans les prochaines mises à jour</h3>
                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                            {[
                                "Dépenses militaires par pays et par habitant",
                                "Dépenses militaires en pourcentage du PIB",
                                "Évolution sur 5, 10 et 20 ans",
                                "Aide militaire étrangère annoncée et livrée",
                                "Part des dépenses consacrée aux armes nucléaires",
                                "Comparaison défense, santé, éducation et aide humanitaire",
                            ].map((item) => <div key={item} className="rounded-lg bg-slate-50 p-3 text-sm dark:bg-slate-800">{item}</div>)}
                        </div>
                    </div>
                </section>

                <section id="guerres-armes" className="mt-12 scroll-mt-24">
                    <SectionTitle subtitle="Les arsenaux, les transferts d’armes et les nouvelles technologies influencent la durée, l’intensité et les risques d’escalade des conflits.">
                        Armements, industrie et risque nucléaire
                    </SectionTitle>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        <Card label="Armes conventionnelles" value="Suivi mondial" detail="Chars, artillerie, avions, navires, missiles, drones et munitions." />
                        <Card label="Armes nucléaires" value="9 États" detail="États généralement considérés comme possédant l’arme nucléaire; arsenaux et doctrines à documenter par source." />
                        <Card label="Commerce des armes" value="Transferts" detail="Exportations, importations, licences, livraisons et risques de détournement." />
                    </div>
                    <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-5 dark:border-red-950 dark:bg-red-950/30">
                        <h3 className="font-bold text-red-950 dark:text-red-200">Les risques nucléaires</h3>
                        <p className="mt-2 text-sm leading-6 text-red-900 dark:text-red-100">
                            Une escalade nucléaire pourrait provoquer des pertes humaines massives, des destructions
                            durables, des contaminations radioactives et des perturbations climatiques et agricoles.
                            Le suivi doit couvrir les stocks estimés, les ogives déployées, les traités, les alertes,
                            les doctrines et les mécanismes de réduction des risques. Les chiffres d’arsenal sont des
                            estimations, pas des inventaires publics complets.
                        </p>
                    </div>
                    <h3 className="mt-6 font-bold">Technologies qui transforment la guerre</h3>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {[
                            ["Drones", "Reconnaissance, frappes, saturation et guerre d’attrition."],
                            ["Intelligence artificielle", "Analyse de données, aide à la décision et ciblage; enjeux de contrôle humain."],
                            ["Cyberattaques", "Perturbation de réseaux électriques, communications, banques et services publics."],
                            ["Missiles et défense aérienne", "Frappe à distance, interception et protection des infrastructures."],
                            ["Guerre électronique", "Brouillage, leurrage et perturbation des communications et systèmes de navigation."],
                            ["Systèmes autonomes", "Questions de responsabilité, de distinction et de supervision humaine."],
                        ].map(([title, desc]) => (
                            <div key={title} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                                <h4 className="font-semibold">{title}</h4><p className="mt-1 text-sm leading-5 text-slate-600 dark:text-slate-300">{desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <section id="guerres-environnement" className="mt-12 scroll-mt-24">
                    <SectionTitle subtitle="Les conflits détruisent des écosystèmes, contaminent les sols et l’eau, perturbent les réseaux énergétiques et peuvent générer des émissions importantes pendant et après les combats.">
                        Guerres et environnement
                    </SectionTitle>
                    <div className="grid gap-4 md:grid-cols-2">
                        {[
                            ["Émissions de gaz à effet de serre", "Carburant des avions, navires et véhicules, explosions, incendies, production d’armes et reconstruction."],
                            ["Destruction des écosystèmes", "Incendies, déforestation, fragmentation des habitats, pollution des sols et perte de biodiversité."],
                            ["Eau et contamination", "Réseaux d’eau détruits, eaux usées non traitées, hydrocarbures, métaux lourds et substances toxiques."],
                            ["Agriculture et alimentation", "Terres abandonnées, récoltes détruites, infrastructures d’irrigation endommagées et accès réduit aux marchés."],
                            ["Industrie et infrastructures", "Raffineries, centrales, mines, usines chimiques, barrages et réseaux électriques endommagés."],
                            ["Munitions et déchets", "Mines, sous-munitions, résidus explosifs, débris de guerre et contamination à long terme."],
                        ].map(([title, desc]) => (
                            <div key={title} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                                <h3 className="font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{desc}</p>
                            </div>
                        ))}
                    </div>
                    <div className="mt-4 rounded-lg bg-slate-100 p-4 text-sm leading-6 dark:bg-slate-900">
                        <strong>Indicateurs recommandés :</strong> émissions militaires estimées (tCO₂e), hectares brûlés,
                        surfaces agricoles perdues, sites industriels endommagés, incidents de pollution, accès à l’eau,
                        zones contaminées par des explosifs et coûts de dépollution. Les données doivent distinguer
                        émissions directes, chaîne d’approvisionnement et reconstruction.
                    </div>
                </section>

                <section id="guerres-mecanismes" className="mt-12 scroll-mt-24">
                    <SectionTitle subtitle="Une guerre résulte rarement d’une cause unique. Les facteurs se combinent et évoluent avec le temps.">
                        Comprendre les guerres
                    </SectionTitle>
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {[
                            ["Territoire et frontières", "Contrôle de territoires, frontières contestées, occupations et accès stratégique."],
                            ["Pouvoir politique", "Lutte pour le gouvernement, coups d’État, exclusion politique et effondrement institutionnel."],
                            ["Ressources naturelles", "Pétrole, gaz, minerais, eau, terres agricoles, routes commerciales et revenus de contrebande."],
                            ["Identités et tensions sociales", "Nationalisme, discriminations, persécutions et instrumentalisation des identités."],
                            ["Rivalités géopolitiques", "Compétition entre puissances, alliances, bases militaires et zones d’influence."],
                            ["Faiblesse institutionnelle", "Corruption, impunité, absence de justice et incapacité à assurer les services essentiels."],
                            ["Facteurs climatiques", "Sécheresses, stress hydrique et chocs agricoles peuvent aggraver des tensions préexistantes; ils ne déclenchent pas automatiquement une guerre."],
                            ["Économie de guerre", "Financement par ressources, taxes illégales, trafics, extorsion et soutien extérieur."],
                            ["Échec de la diplomatie", "Négociations interrompues, garanties insuffisantes, méfiance et absence de mécanismes de vérification."],
                        ].map(([title, desc]) => (
                            <div key={title} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                                <h3 className="font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{desc}</p>
                            </div>
                        ))}
                    </div>
                    <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-950 dark:bg-emerald-950/30">
                        <h3 className="font-bold text-emerald-950 dark:text-emerald-200">Prévention, paix et reconstruction</h3>
                        <p className="mt-2 text-sm leading-6 text-emerald-900 dark:text-emerald-100">
                            La prévention comprend la médiation, les mécanismes d’alerte précoce, la protection des civils,
                            le contrôle des armes, la lutte contre l’impunité, l’accès humanitaire, la participation des
                            femmes aux processus de paix et la reconstruction des institutions. Un accord de cessez-le-feu
                            ne garantit pas à lui seul une paix durable.
                        </p>
                    </div>
                </section>

                <section id="guerres-sources" className="mt-12 scroll-mt-24">
                    <SectionTitle subtitle="Les données de cette page doivent rester traçables. Les liens ci-dessous donnent accès aux bases et rapports des organismes producteurs.">
                        Sources et méthodologie
                    </SectionTitle>
                    <div className="grid gap-3 md:grid-cols-2">
                        {sources.map((source) => (
                            <a key={source.name} href={source.url} target="_blank" rel="noreferrer" className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-400 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-600">
                                <div className="font-semibold text-sky-700 dark:text-sky-300">{source.name} ↗</div>
                                <p className="mt-1 text-sm leading-5 text-slate-600 dark:text-slate-300">{source.description}</p>
                            </a>
                        ))}
                    </div>
                    <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                        <h3 className="font-bold">Règles de qualité des données</h3>
                        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-600 dark:text-slate-300">
                            <li>Afficher la date de publication et la période couverte pour chaque chiffre.</li>
                            <li>Ne jamais additionner des catégories qui se chevauchent ou des méthodologies différentes.</li>
                            <li>Distinguer les données observées, les estimations, les projections et les chiffres revendiqués par les parties.</li>
                            <li>Préciser si les morts sont des morts au combat, des civils tués directement ou des décès indirects.</li>
                            <li>Ne pas présenter la liste des conflits comme exhaustive ni comme un état en temps réel.</li>
                            <li>Conserver les séries historiques et noter les révisions méthodologiques des organismes.</li>
                        </ol>
                        <p className="mt-4 border-t border-slate-200 pt-4 text-xs leading-5 text-slate-500 dark:border-slate-700">
                            Mise en place initiale : décembre 2026. Les chiffres intégrés sont des références publiées
                            pour 2025 et le premier semestre 2026. Ils doivent être actualisés à partir des publications
                            officielles avant chaque nouvelle date de mise à jour de l’observatoire.
                        </p>
                    </div>
                </section>
            </div>
        </section>
    );
}
