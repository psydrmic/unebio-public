import React, { useEffect, useMemo, useState } from "react";

/**
 * Observatoire mondial — populations, langues, revenus, pauvreté,
 * inégalités, alimentation et mortalité.
 *
 * Les données nationales sont chargées depuis l'API publique de la Banque
 * mondiale. Les valeurs absentes restent absentes : elles ne sont jamais
 * remplacées par zéro ni estimées artificiellement.
 */

type IndicatorKey =
  | "population" | "gni" | "poverty" | "mpi" | "gini"
  | "top10" | "bottom10" | "slums" | "undernourishment"
  | "foodInsecurity" | "stunting" | "wasting"
  | "infantMortality" | "under5Mortality" | "neonatalMortality"
  | "maternalMortality" | "lifeExpectancy";

type CountryRow = {
  id: string;
  name: string;
  region?: string;
  [key: string]: string | number | undefined;
};

type Observation = { value: number; year: string };

const WB = "https://api.worldbank.org/v2";

const INDICATORS: Record<IndicatorKey, { code: string; label: string; unit: string }> = {
  population: { code: "SP.POP.TOTL", label: "Population totale", unit: "personnes" },
  gni: { code: "NY.GNP.PCAP.CD", label: "RNB par habitant", unit: "dollars US courants" },
  poverty: { code: "SI.POV.DDAY", label: "Pauvreté internationale", unit: "% de la population" },
  mpi: { code: "SI.POV.MPWB", label: "Pauvreté multidimensionnelle", unit: "% de la population" },
  gini: { code: "SI.POV.GINI", label: "Indice de Gini", unit: "indice (0 à 100)" },
  top10: { code: "SI.DST.10TH.10", label: "Part du revenu détenue par les 10 % les plus riches", unit: "% du revenu" },
  bottom10: { code: "SI.DST.FRST.10", label: "Part du revenu détenue par les 10 % les plus pauvres", unit: "% du revenu" },
  slums: { code: "EN.POP.SLUM.UR.ZS", label: "Population urbaine vivant dans des bidonvilles", unit: "% de la population urbaine" },
  undernourishment: { code: "SN.ITK.DEFC.ZS", label: "Sous-alimentation", unit: "% de la population" },
  foodInsecurity: { code: "SN.ITK.MSFI.ZS", label: "Insécurité alimentaire modérée ou grave", unit: "% de la population" },
  stunting: { code: "SH.STA.STNT.ZS", label: "Retard de croissance chez les enfants", unit: "% des enfants de moins de 5 ans" },
  wasting: { code: "SH.STA.WAST.ZS", label: "Émaciation chez les enfants", unit: "% des enfants de moins de 5 ans" },
  infantMortality: { code: "SP.DYN.IMRT.IN", label: "Mortalité infantile", unit: "décès pour 1 000 naissances vivantes" },
  under5Mortality: { code: "SH.DYN.MORT", label: "Mortalité des moins de 5 ans", unit: "décès pour 1 000 naissances vivantes" },
  neonatalMortality: { code: "SH.DYN.NMRT", label: "Mortalité néonatale", unit: "décès pour 1 000 naissances vivantes" },
  maternalMortality: { code: "SH.STA.MMRT", label: "Ratio de mortalité maternelle", unit: "décès pour 100 000 naissances vivantes" },
  lifeExpectancy: { code: "SP.DYN.LE00.IN", label: "Espérance de vie à la naissance", unit: "années" },
};

const SOURCES = [
  { name: "Banque mondiale — API des indicateurs", url: "https://datahelpdesk.worldbank.org/knowledgebase/articles/889392-about-the-indicators-api", detail: "Accès aux séries nationales et aux métadonnées des indicateurs." },
  { name: "Banque mondiale — World Development Indicators", url: "https://databank.worldbank.org/source/world-development-indicators", detail: "Population, RNB par habitant, santé, nutrition, pauvreté et conditions de vie." },
  { name: "Banque mondiale — Poverty and Inequality Platform", url: "https://pip.worldbank.org/", detail: "Estimations de pauvreté et d'inégalités; seuils monétaires et parités de pouvoir d'achat." },
  { name: "PNUD — Indice de pauvreté multidimensionnelle", url: "https://hdr.undp.org/mpi", detail: "Privations simultanées en santé, éducation et niveau de vie; rapports et profils nationaux." },
  { name: "OPHI — Oxford Poverty and Human Development Initiative", url: "https://ophi.org.uk/", detail: "Méthodologie et données de pauvreté multidimensionnelle." },
  { name: "ONU — World Population Prospects", url: "https://population.un.org/wpp/", detail: "Population, structure par âge, âge médian et projections démographiques." },
  { name: "UNICEF — pauvreté des enfants", url: "https://www.unicef.org/social-policy/child-poverty", detail: "Pauvreté monétaire et privations multidimensionnelles des enfants." },
  { name: "UNICEF / OMS / Banque mondiale — malnutrition", url: "https://data.unicef.org/topic/nutrition/malnutrition/", detail: "Retard de croissance, émaciation et surpoids chez les enfants." },
  { name: "FAO — statistiques alimentaires", url: "https://www.fao.org/faostat/en/#data", detail: "Sous-alimentation, disponibilité alimentaire et sécurité alimentaire." },
  { name: "OMS — observatoire mondial de la santé", url: "https://www.who.int/data/gho", detail: "Mortalité infantile, néonatale, maternelle et indicateurs sanitaires." },
  { name: "ONU-Habitat — logement", url: "https://unhabitat.org/topic/housing", detail: "Logement adéquat, bidonvilles et exclusion résidentielle." },
  { name: "UNESCO — Atlas des langues en danger", url: "https://www.unesco.org/en/languages-atlas", detail: "Diversité linguistique et langues menacées." },
  { name: "Ethnologue — langues du monde", url: "https://www.ethnologue.com/", detail: "Estimations du nombre de langues et de locuteurs; certaines données sont sous licence." },
  { name: "OIT — statistiques du travail", url: "https://ilostat.ilo.org/data/", detail: "Emploi, chômage, salaires et indicateurs du marché du travail." },
  { name: "Stack Overflow — Developer Survey", url: "https://survey.stackoverflow.co/", detail: "Enquêtes annuelles sur les technologies utilisées par les répondants développeurs; échantillon volontaire et non représentatif de toute la population." },
];

const LANGUAGES = [
  ["Anglais", "environ 1,5 milliard", "Estimation du total des locuteurs, langue seconde comprise."],
  ["Chinois mandarin", "environ 1,1 milliard", "Les chiffres varient selon le périmètre linguistique."],
  ["Hindi", "environ 600 millions", "Les estimations dépendent du regroupement des variétés."],
  ["Espagnol", "environ 560 millions", "Locuteurs natifs et non natifs."],
  ["Arabe", "environ 330 millions", "Les méthodes de regroupement des variétés diffèrent."],
  ["Français", "environ 320 millions", "Estimation de l'OIF, selon son périmètre de compétence."],
  ["Bengali", "environ 280 millions", "Locuteurs natifs et seconde langue."],
  ["Portugais", "environ 260 millions", "Principalement Brésil, Portugal et pays lusophones."],
  ["Russe", "environ 255 millions", "Locuteurs natifs et seconde langue."],
  ["Ourdou", "environ 230 millions", "Estimation variable selon les sources."],
] as const;

const PROGRAMMING_LANGUAGES = [
  ["JavaScript", "Enquête Stack Overflow", "Part des répondants ayant déclaré utiliser la technologie; consulter l'édition annuelle et son échantillon."],
  ["Python", "Enquête Stack Overflow", "Même précaution : ce n'est pas une part de marché mondiale."],
  ["SQL", "Enquête Stack Overflow", "Langage de requête; catégorie distincte des langages généralistes."],
  ["TypeScript", "Enquête Stack Overflow", "Résultat dépendant de l'année et du profil des répondants."],
  ["Java", "Enquête Stack Overflow", "Résultat dépendant de l'année et du profil des répondants."],
  ["C#", "Enquête Stack Overflow", "Résultat dépendant de l'année et du profil des répondants."],
  ["C++", "Enquête Stack Overflow", "Résultat dépendant de l'année et du profil des répondants."],
  ["PHP", "Enquête Stack Overflow", "Résultat dépendant de l'année et du profil des répondants."],
  ["Go", "Enquête Stack Overflow", "Résultat dépendant de l'année et du profil des répondants."],
  ["Rust", "Enquête Stack Overflow", "Résultat dépendant de l'année et du profil des répondants."],
] as const;

const fmt = (n?: number, digits = 0) =>
  n == null || !Number.isFinite(n) ? "—" : new Intl.NumberFormat("fr-CA", { maximumFractionDigits: digits }).format(n);
const pct = (n?: number) => n == null ? "—" : `${fmt(n, 1)} %`;

async function fetchIndicator(code: string): Promise<Map<string, Observation>> {
  const url = `${WB}/country/all/indicator/${code}?format=json&per_page=20000`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Erreur API Banque mondiale (${code}) : ${response.status}`);
  const payload = await response.json();
  const rows = (payload?.[1] ?? []) as Array<any>;
  const result = new Map<string, Observation>();
  // L'API renvoie normalement les années de la plus récente à la plus ancienne.
  // On conserve la première observation non nulle par code pays.
  for (const row of rows) {
    const id = row.countryiso3code;
    if (id && row.value != null && !result.has(id)) {
      result.set(id, { value: Number(row.value), year: String(row.date) });
    }
  }
  return result;
}

async function fetchCountries(): Promise<CountryRow[]> {
  const keys = Object.keys(INDICATORS) as IndicatorKey[];
  const series = await Promise.all(keys.map(key => fetchIndicator(INDICATORS[key].code)));
  const response = await fetch(`${WB}/country?format=json&per_page=400`);
  if (!response.ok) throw new Error(`Impossible de charger la liste des pays : ${response.status}`);
  const payload = await response.json();
  const meta = (payload?.[1] ?? []).filter((c: any) => c.region?.value !== "Aggregates");
  return meta.map((c: any) => {
    const row: CountryRow = { id: c.id, name: c.name, region: c.region?.value };
    keys.forEach((key, index) => {
      const observation = series[index].get(c.id);
      row[key] = observation?.value;
      row[`${key}Year`] = observation?.year;
    });
    return row;
  }).sort((a: CountryRow, b: CountryRow) => a.name.localeCompare(b.name, "fr"));
}

const Card = ({ title, value, note }: { title: string; value: string; note?: string }) => (
  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
    <div className="text-sm text-slate-500">{title}</div>
    <div className="mt-1 text-2xl font-semibold text-slate-900">{value}</div>
    {note && <div className="mt-1 text-xs text-slate-500">{note}</div>}
  </div>
);

const INDICATOR_GROUPS: Array<{ title: string; keys: IndicatorKey[] }> = [
  { title: "Revenus et inégalités", keys: ["gni", "gini", "top10", "bottom10"] },
  { title: "Pauvreté et logement", keys: ["poverty", "mpi", "slums"] },
  { title: "Alimentation et nutrition", keys: ["undernourishment", "foodInsecurity", "stunting", "wasting"] },
  { title: "Mortalité et santé", keys: ["infantMortality", "under5Mortality", "neonatalMortality", "maternalMortality", "lifeExpectancy"] },
];

export default function ObservatoirePopulationsLanguesPauvrete() {
  const [countries, setCountries] = useState<CountryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("Toutes les régions");
  const [sort, setSort] = useState<IndicatorKey>("population");
  const [tab, setTab] = useState<"pays" | "indicateurs" | "langues" | "informatique" | "methodologie">("pays");

  useEffect(() => {
    let active = true;
    fetchCountries()
      .then(rows => { if (active) setCountries(rows); })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : "Erreur de chargement des données."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const regions = useMemo(() =>
    ["Toutes les régions", ...Array.from(new Set(countries.map(c => c.region).filter(Boolean) as string[])).sort()],
  [countries]);

  const filtered = useMemo(() => countries
    .filter(c => c.name.toLocaleLowerCase("fr").includes(query.toLocaleLowerCase("fr")))
    .filter(c => region === "Toutes les régions" || c.region === region)
    .sort((a, b) => (Number(b[sort] ?? -Infinity)) - (Number(a[sort] ?? -Infinity))),
  [countries, query, region, sort]);

  const totalPopulation = countries.reduce((sum, c) => sum + (Number(c.population) || 0), 0);
  const countriesWithPopulation = countries.filter(c => c.population != null).length;
  const tabs = [
    ["pays", "Pays & population"],
    ["indicateurs", "Pauvreté, nutrition & santé"],
    ["langues", "Langues parlées"],
    ["informatique", "Langages informatiques"],
    ["methodologie", "Méthodologie & sources"],
  ] as const;

  const valueFor = (country: CountryRow, key: IndicatorKey) => {
    const value = country[key];
    if (value == null) return "—";
    if (key === "population" || key === "gni") return fmt(Number(value));
    if (key === "gini" || key === "poverty" || key === "mpi" || key === "top10" || key === "bottom10" ||
        key === "slums" || key === "undernourishment" || key === "foodInsecurity" || key === "stunting" || key === "wasting") return pct(Number(value));
    return `${fmt(Number(value), 1)}`;
  };

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 text-slate-800 md:p-8">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-sky-700">Observatoire mondial</p>
        <h1 className="text-2xl font-bold md:text-3xl">Populations, langues, revenus, pauvreté et santé</h1>
        <p className="max-w-4xl text-sm text-slate-600">
          Comparaison internationale des populations et des indicateurs sociaux, économiques,
          nutritionnels et sanitaires. Les dernières années disponibles peuvent varier d'un indicateur à l'autre.
        </p>
      </header>

      <section className="grid gap-3 sm:grid-cols-2">
        <Card title="Population totale des pays chargés" value={fmt(totalPopulation)} note="Somme des dernières observations nationales disponibles; peut différer des estimations démographiques de l'ONU." />
        <Card title="Pays et territoires chargés" value={fmt(countriesWithPopulation)} note="Pays disposant d'une observation de population." />
      </section>

      <nav className="flex flex-wrap gap-2" aria-label="Sections de l'observatoire">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" onClick={() => setTab(key)}
            className={`rounded-lg px-3 py-2 text-sm font-medium ${tab === key ? "bg-sky-700 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
            {label}
          </button>
        ))}
      </nav>

      {tab === "pays" && <section className="space-y-4">
        <h2 className="text-xl font-semibold">Population et comparaison par pays</h2>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Rechercher un pays…"
            aria-label="Rechercher un pays" className="w-full rounded-lg border border-slate-300 px-3 py-2 sm:max-w-xs" />
          <select value={region} onChange={e => setRegion(e.target.value)} aria-label="Filtrer par région"
            className="rounded-lg border border-slate-300 px-3 py-2">
            {regions.map(r => <option key={r}>{r}</option>)}
          </select>
          <select value={sort} onChange={e => setSort(e.target.value as IndicatorKey)} aria-label="Trier les pays"
            className="rounded-lg border border-slate-300 px-3 py-2">
            <option value="population">Trier : population</option>
            <option value="gni">Trier : RNB par habitant</option>
            <option value="poverty">Trier : pauvreté internationale</option>
            <option value="infantMortality">Trier : mortalité infantile</option>
            <option value="lifeExpectancy">Trier : espérance de vie</option>
          </select>
        </div>
        {loading && <p role="status">Chargement des données de la Banque mondiale…</p>}
        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-800">{error} Vérifiez la connexion réseau et réessayez.</div>}
        {!loading && !error && <p className="text-xs text-slate-500">{filtered.length} pays ou territoires affichés.</p>}
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>{["Pays / territoire", "Région", "Population", "RNB/hab. ($ US)", "Pauvreté internationale (%)", "Mortalité infantile / 1 000", "Espérance de vie (ans)", "Année population"].map(h => <th key={h} className="whitespace-nowrap px-3 py-3">{h}</th>)}</tr>
            </thead>
            <tbody>{filtered.map(c => <tr key={c.id} className="border-t border-slate-100 hover:bg-slate-50">
              <td className="whitespace-nowrap px-3 py-2 font-medium">{c.name}</td>
              <td className="px-3 py-2">{c.region ?? "—"}</td>
              <td className="px-3 py-2">{fmt(Number(c.population))}</td>
              <td className="px-3 py-2">{fmt(c.gni == null ? undefined : Number(c.gni))}</td>
              <td className="px-3 py-2">{pct(c.poverty == null ? undefined : Number(c.poverty))}</td>
              <td className="px-3 py-2">{fmt(c.infantMortality == null ? undefined : Number(c.infantMortality), 1)}</td>
              <td className="px-3 py-2">{fmt(c.lifeExpectancy == null ? undefined : Number(c.lifeExpectancy), 1)}</td>
              <td className="px-3 py-2">{String(c.populationYear ?? "—")}</td>
            </tr>)}</tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          La pauvreté internationale dépend du seuil et de la base PPA utilisés. La série Banque mondiale
          SI.POV.DDAY est affichée selon les métadonnées actuellement publiées; vérifier la définition avant
          toute comparaison temporelle ou internationale. Une cellule « — » indique une donnée indisponible.
        </p>
      </section>}

      {tab === "indicateurs" && <section className="space-y-5">
        <h2 className="text-xl font-semibold">Pauvreté, inégalités, nutrition et mortalité</h2>
        <p className="text-sm text-slate-600">
          Les cartes ci-dessous présentent les dernières observations disponibles par pays. Les années
          peuvent différer et les séries ne couvrent pas nécessairement tous les pays.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Filtrer les pays…"
            className="rounded-lg border border-slate-300 px-3 py-2" />
          <select value={region} onChange={e => setRegion(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2">
            {regions.map(r => <option key={r}>{r}</option>)}
          </select>
        </div>
        {INDICATOR_GROUPS.map(group => <div key={group.title} className="space-y-3">
          <h3 className="text-lg font-semibold">{group.title}</h3>
          <div className="grid gap-3 md:grid-cols-2">
            {group.keys.map(key => <article key={key} className="rounded-xl border bg-white p-4">
              <h4 className="font-semibold">{INDICATORS[key].label}</h4>
              <p className="mt-1 text-xs text-slate-500">{INDICATORS[key].unit} · code Banque mondiale : {INDICATORS[key].code}</p>
              <div className="mt-3 overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead><tr className="text-left text-xs text-slate-500"><th className="py-1 pr-3">Pays</th><th className="py-1 pr-3">Valeur</th><th className="py-1">Année</th></tr></thead>
                  <tbody>{filtered.slice(0, 12).map(c => <tr key={c.id} className="border-t">
                    <td className="py-1 pr-3">{c.name}</td>
                    <td className="py-1 pr-3 font-medium">{valueFor(c, key)}</td>
                    <td className="py-1 text-slate-500">{String(c[`${key}Year`] ?? "—")}</td>
                  </tr>)}</tbody>
                </table>
              </div>
              <p className="mt-2 text-xs text-slate-500">Aperçu des 12 premiers pays selon le tri courant; utilisez la recherche et le filtre de région.</p>
            </article>)}
          </div>
        </div>)}
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <strong>Limites importantes :</strong> l'indice de Gini mesure les inégalités de revenus ou de consommation
          selon les enquêtes nationales; la part des 10 % supérieurs et inférieurs est une mesure de distribution.
          La pauvreté multidimensionnelle n'est pas toujours publiée annuellement. Les données de malnutrition
          concernent généralement les enfants de moins de cinq ans. Les indicateurs d'itinérance et de pauvreté
          infantile ne sont pas harmonisés mondialement au point de permettre un classement fiable unique.
        </div>
      </section>}

      {tab === "langues" && <section className="space-y-4">
        <h2 className="text-xl font-semibold">Langues les plus parlées</h2>
        <p className="text-sm text-slate-600">Ordres de grandeur indicatifs du nombre total de locuteurs (langue maternelle et seconde langue). Il ne s'agit pas d'un recensement mondial annuel uniforme.</p>
        <div className="overflow-x-auto rounded-xl border bg-white"><table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left"><tr><th className="px-4 py-3">Langue</th><th className="px-4 py-3">Locuteurs estimés</th><th className="px-4 py-3">Précision</th></tr></thead>
          <tbody>{LANGUAGES.map(([name, count, note]) => <tr key={name} className="border-t"><td className="px-4 py-3 font-medium">{name}</td><td className="px-4 py-3">{count}</td><td className="px-4 py-3 text-slate-600">{note}</td></tr>)}</tbody>
        </table></div>
        <p className="text-sm text-amber-800">Pour un classement exhaustif, choisir une édition et une méthode uniques : locuteurs natifs ou total, niveau de compétence et regroupement des variétés linguistiques.</p>
      </section>}

      {tab === "informatique" && <section className="space-y-4">
        <h2 className="text-xl font-semibold">Langages et technologies informatiques</h2>
        <p className="text-sm text-slate-600">Cette section renvoie à l'enquête annuelle Stack Overflow. Les résultats exacts doivent être chargés ou saisis à partir de l'édition retenue : ils ne sont pas présentés ici comme des chiffres permanents.</p>
        <div className="grid gap-3 md:grid-cols-2">{PROGRAMMING_LANGUAGES.map(([name, source, note]) => <div key={name} className="rounded-xl border bg-white p-4">
          <h3 className="font-semibold">{name}</h3><p className="mt-1 text-sm text-sky-700">{source}</p><p className="mt-2 text-xs text-slate-500">{note}</p>
        </div>)}</div>
        <p className="text-sm text-amber-800">Les résultats d'une enquête volontaire ne représentent pas nécessairement tous les développeurs. Plusieurs réponses sont possibles; ne pas additionner les pourcentages.</p>
      </section>}

      {tab === "methodologie" && <section className="space-y-4">
        <h2 className="text-xl font-semibold">Méthodologie, définitions et références</h2>
        <p className="text-sm text-slate-600">Les données sont les dernières observations non nulles renvoyées par l'API pour chaque pays et chaque indicateur. Elles ne correspondent donc pas nécessairement à une même année. Pour chaque valeur, l'année de référence est indiquée.</p>
        <div className="space-y-3">{SOURCES.map(s => <article key={s.name} className="rounded-xl border bg-white p-4">
          <a className="font-semibold text-sky-700 underline" href={s.url} target="_blank" rel="noreferrer">{s.name}</a>
          <p className="mt-1 text-sm text-slate-600">{s.detail}</p>
        </article>)}</div>
        <h3 className="font-semibold">Définitions et précautions d'interprétation</h3>
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-600">
          <li><strong>Population :</strong> estimation nationale de population totale; la somme des pays peut différer des agrégats ONU.</li>
          <li><strong>RNB par habitant :</strong> revenu national brut divisé par la population, méthode Atlas, dollars US courants. Ce n'est ni un salaire moyen ni le revenu médian d'une personne.</li>
          <li><strong>Pauvreté monétaire :</strong> part de la population sous un seuil défini en PPA. Le seuil international et sa base de prix doivent être indiqués avec chaque série.</li>
          <li><strong>Pauvreté multidimensionnelle :</strong> mesure des privations simultanées, notamment en santé, éducation et niveau de vie; les méthodes peuvent différer entre sources.</li>
          <li><strong>Gini :</strong> mesure synthétique des inégalités; une valeur plus élevée indique une distribution plus inégalitaire. Les enquêtes et concepts de revenu/consommation diffèrent.</li>
          <li><strong>Part des 10 % :</strong> part du revenu national attribuée au décile supérieur ou inférieur; elle ne décrit pas à elle seule toute la distribution de richesse patrimoniale.</li>
          <li><strong>Bidonvilles :</strong> l'indicateur urbain ne couvre pas toutes les formes d'itinérance. Les définitions de sans-abrisme varient selon les pays.</li>
          <li><strong>Sous-alimentation :</strong> estimation de la prévalence de l'apport énergétique alimentaire insuffisant; à distinguer de l'insécurité alimentaire déclarée.</li>
          <li><strong>Retard de croissance et émaciation :</strong> mesures anthropométriques des enfants de moins de cinq ans, selon les normes de croissance OMS.</li>
          <li><strong>Mortalité infantile :</strong> décès avant un an pour 1 000 naissances vivantes. <strong>Néonatale :</strong> décès durant les 28 premiers jours. <strong>Moins de cinq ans :</strong> décès avant le cinquième anniversaire.</li>
          <li><strong>Mortalité maternelle :</strong> décès maternels pour 100 000 naissances vivantes; l'estimation peut être modélisée et révisée.</li>
          <li><strong>Âge médian au décès :</strong> différent de l'espérance de vie à la naissance. Il faut une distribution des décès par âge et par année pour le calculer correctement.</li>
          <li><strong>Pauvreté des enfants et itinérance :</strong> utiliser des sources nationales ou UNICEF/ONU-Habitat en affichant définition, année, couverture et méthode; ne pas mélanger les dénombrements non comparables.</li>
        </ul>
        <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">Note technique : si une série renvoie une erreur API, le chargement global peut échouer. Si la Banque mondiale ne publie aucune observation pour un pays, la cellule reste « — ». Les codes d'indicateur sont affichés afin de faciliter la vérification.</p>
      </section>}

      <footer className="border-t pt-4 text-xs text-slate-500">
        Sources de données : API Banque mondiale et références institutionnelles indiquées ci-dessus.
        Consultation : {new Date().toLocaleDateString("fr-CA")}. Les données peuvent être révisées par leurs producteurs.
      </footer>
    </main>
  );
}
