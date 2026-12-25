import { useMemo, useState } from "react";

/* ==========================================================================
   OBSERVATOIRE MONDIAL — indicateurs complémentaires (sections A à H)
   Composant autonome : aucune dépendance autre que React.
   Les graphiques sont dessinés en SVG.

   Niveaux de fiabilité affichés sur chaque fiche :
     m = donnée mesurée / statistique officielle
     e = estimation ou modélisation publiée
     o = ordre de grandeur (sources divergentes ou absence de série harmonisée)

   Pour mettre à jour : modifier les objets dans SECTIONS (val, annee, serie).
   Une valeur de série peut être marquée comme projection : [2050, 3.8, true].
   ========================================================================== */

type Pt = [number | string, number, boolean?];
type Fiab = "m" | "e" | "o";

interface Indic {
  id: string;
  titre: string;
  val: string;
  unite: string;
  annee: string;
  fiab: Fiab;
  src: string[];
  ref?: string;
  note?: string;
  serie?: Pt[];
  uniteSerie?: string;
  decimales?: number;
  sansVar?: boolean;
  varAbs?: boolean;
  graphe?: "ligne" | "barres";
  parts?: { titre: string; items: [string, number][] };
  table?: { titre?: string; cols: string[]; rows: string[][] };
}

interface Section {
  id: string;
  titre: string;
  intro: string;
  items: Indic[];
}

const DATE_COMPILATION = "décembre 2026";

/* --------------------------------------------------------------------------
   SOURCES
   -------------------------------------------------------------------------- */
const SRC: Record<string, { n: string; u: string }> = {
  faostat: { n: "FAO – FAOSTAT", u: "https://www.fao.org/faostat/" },
  fao_cereal: { n: "FAO – Bilan céréalier mondial (Cereal Supply and Demand Brief)", u: "https://www.fao.org/worldfoodsituation/csdb/" },
  fao_ffpi: { n: "FAO – Indice des prix des produits alimentaires", u: "https://www.fao.org/worldfoodsituation/foodpricesindex/" },
  fao_sofia: { n: "FAO – La situation mondiale des pêches et de l’aquaculture (SOFIA)", u: "https://www.fao.org/publications/home/fao-flagship-publications/the-state-of-world-fisheries-and-aquaculture" },
  fao_loss: { n: "FAO – Plateforme sur les pertes et gaspillages alimentaires", u: "https://www.fao.org/platform-food-loss-waste/" },
  fao_soil: { n: "FAO / Partenariat mondial sur les sols – État des ressources en sols", u: "https://www.fao.org/global-soil-partnership/" },
  fao_forest: { n: "FAO – Statistiques des produits forestiers", u: "https://www.fao.org/forestry/statistics/" },
  sofi: { n: "FAO et al. – L’état de la sécurité alimentaire et de la nutrition (SOFI)", u: "https://www.fao.org/publications/home/fao-flagship-publications/the-state-of-food-security-and-nutrition-in-the-world" },
  unep_fwi: { n: "PNUE – Food Waste Index Report 2024", u: "https://www.unep.org/resources/publication/food-waste-index-report-2024" },
  ifa: { n: "IFA – International Fertilizer Association (IFASTAT)", u: "https://www.ifastat.org/" },
  unccd: { n: "UNCCD – Convention des Nations Unies sur la lutte contre la désertification", u: "https://www.unccd.int/" },
  ipbes: { n: "IPBES – Évaluation de la dégradation et de la restauration des terres (2018)", u: "https://www.ipbes.net/assessment-reports/ldra" },
  borrelli17: { n: "Borrelli et al. (2017), Nature Communications", u: "https://doi.org/10.1038/s41467-017-02142-7" },
  borrelli20: { n: "Borrelli et al. (2020), PNAS", u: "https://doi.org/10.1073/pnas.2001403117" },
  sanderman: { n: "Sanderman et al. (2017), PNAS – Soil carbon debt", u: "https://doi.org/10.1073/pnas.1706103114" },
  ghsl: { n: "Copernicus / JRC – Global Human Settlement Layer", u: "https://human-settlement.emergency.copernicus.eu/" },
  wb_waste: { n: "Banque mondiale – What a Waste 2.0", u: "https://datatopics.worldbank.org/what-a-waste/" },
  gwmo: { n: "PNUE – Global Waste Management Outlook 2024", u: "https://www.unep.org/resources/global-waste-management-outlook-2024" },
  gem: { n: "UNITAR / UIT – Global E-waste Monitor 2024", u: "https://ewastemonitor.info/" },
  basel: { n: "Convention de Bâle (PNUE)", u: "https://www.basel.int/" },
  emf: { n: "Fondation Ellen MacArthur – A New Textiles Economy (2017)", u: "https://www.ellenmacarthurfoundation.org/a-new-textiles-economy" },
  who_hcw: { n: "OMS – Déchets liés aux soins de santé", u: "https://www.who.int/news-room/fact-sheets/detail/health-care-waste" },
  ei: { n: "Energy Institute – Statistical Review of World Energy", u: "https://www.energyinst.org/statistical-review" },
  iea: { n: "AIE – Données et statistiques", u: "https://www.iea.org/data-and-statistics" },
  ember: { n: "Ember – Global Electricity Review", u: "https://ember-energy.org/data/" },
  iaea: { n: "AIEA – PRIS (réacteurs nucléaires)", u: "https://pris.iaea.org/" },
  wna: { n: "World Nuclear Association", u: "https://world-nuclear.org/" },
  copernicus: { n: "Copernicus Marine Service – Ocean State Report", u: "https://marine.copernicus.eu/" },
  noaa_pmel: { n: "NOAA PMEL – Acidification des océans", u: "https://www.pmel.noaa.gov/co2/" },
  schmidtko: { n: "Schmidtko et al. (2017), Nature – Désoxygénation de l’océan", u: "https://doi.org/10.1038/nature21399" },
  iucn_o2: { n: "UICN – Ocean deoxygenation (2019)", u: "https://iucn.org/resources/issues-brief/ocean-deoxygenation" },
  cheng: { n: "Cheng et al. – Ocean heat content (Advances in Atmospheric Sciences)", u: "https://link.springer.com/journal/376" },
  noaa_crw: { n: "NOAA – Coral Reef Watch", u: "https://coralreefwatch.noaa.gov/" },
  gcrmn: { n: "GCRMN – Status of Coral Reefs of the World: 2020", u: "https://gcrmn.net/" },
  allen: { n: "Allen Coral Atlas", u: "https://allencoralatlas.org/" },
  gmw: { n: "Global Mangrove Watch", u: "https://www.globalmangrovewatch.org/" },
  waycott: { n: "Waycott et al. (2009), PNAS – Herbiers marins", u: "https://doi.org/10.1073/pnas.0905620106" },
  soga: { n: "HEI / IHME – State of Global Air", u: "https://www.stateofglobalair.org/" },
  who_air: { n: "OMS – Pollution de l’air ambiant", u: "https://www.who.int/health-topics/air-pollution" },
  edgar: { n: "Commission européenne (JRC) – EDGAR", u: "https://edgar.jrc.ec.europa.eu/" },
  ceds: { n: "CEDS – Hoesly et al. (2018), inventaire des émissions", u: "https://github.com/JGCRI/CEDS" },
  bond: { n: "Bond et al. (2013), J. Geophys. Res. – Carbone noir", u: "https://doi.org/10.1002/jgrd.50171" },
  usgs: { n: "USGS – Mineral Commodity Summaries", u: "https://www.usgs.gov/centers/national-minerals-information-center/mineral-commodity-summaries" },
  nea: { n: "OCDE-AEN / AIEA – Uranium Red Book", u: "https://www.oecd-nea.org/jcms/pl_28/uranium" },
  irp: { n: "PNUE – Panel international des ressources, Global Resources Outlook 2024", u: "https://www.resourcepanel.org/reports/global-resources-outlook-2024" },
  iai: { n: "International Aluminium Institute", u: "https://international-aluminium.org/statistics/" },
  chatham: { n: "Chatham House – Making Concrete Change (2018)", u: "https://www.chathamhouse.org/2018/06/making-concrete-change-innovation-low-carbon-cement-and-concrete" },
  emdat: { n: "EM-DAT – CRED / UCLouvain", u: "https://www.emdat.be/" },
  undrr: { n: "UNDRR / CRED – The Human Cost of Disasters 2000–2019", u: "https://www.undrr.org/publication/human-cost-disasters-2000-2019" },
  gwis: { n: "GWIS – Global Wildfire Information System", u: "https://gwis.jrc.ec.europa.eu/" },
  andela: { n: "Andela et al. (2017), Science – Superficies brûlées", u: "https://doi.org/10.1126/science.aal4108" },
  munich: { n: "Munich Re – NatCat Service", u: "https://www.munichre.com/en/solutions/for-industry-clients/natcatservice.html" },
  ipcc: { n: "GIEC – AR6, Groupe de travail I", u: "https://www.ipcc.ch/report/ar6/wg1/" },
  wmo: { n: "OMM – État du climat mondial", u: "https://wmo.int/" },
  idmc: { n: "IDMC – Global Report on Internal Displacement (GRID)", u: "https://www.internal-displacement.org/" },
};

/* --------------------------------------------------------------------------
   DONNÉES
   -------------------------------------------------------------------------- */
const SECTIONS: Section[] = [
  /* ============================ A. AGRICULTURE ============================ */
  {
    id: "A",
    titre: "Agriculture et alimentation",
    intro: "Ce que la planète produit, ce qu’elle y met pour le produire, et ce qu’elle en perd.",
    items: [
      { id: "a01", titre: "Production mondiale de céréales", val: "2 990", unite: "Mt", annee: "2024", fiab: "e", src: ["fao_cereal", "faostat"],
        serie: [[2000, 2060], [2010, 2470], [2015, 2630], [2020, 2790], [2022, 2780], [2023, 2840], [2024, 2990]],
        note: "Blé, céréales secondaires et riz (équivalent usiné). Le chiffre de la dernière année est une estimation révisée à chaque bulletin de la FAO." },
      { id: "a02", titre: "Production mondiale de riz", val: "800", unite: "Mt (paddy)", annee: "2023", fiab: "m", src: ["faostat"],
        serie: [[2000, 599], [2010, 701], [2015, 740], [2020, 787], [2022, 776], [2023, 800]],
        note: "Riz paddy (avant décorticage). Plus de 85 % de la production est asiatique." },
      { id: "a03", titre: "Production mondiale de blé", val: "799", unite: "Mt", annee: "2023", fiab: "m", src: ["faostat"],
        serie: [[2000, 586], [2010, 641], [2015, 735], [2020, 761], [2022, 808], [2023, 799]] },
      { id: "a04", titre: "Production mondiale de maïs", val: "1 230", unite: "Mt", annee: "2023", fiab: "m", src: ["faostat"],
        serie: [[2000, 592], [2010, 852], [2015, 1040], [2020, 1162], [2022, 1163], [2023, 1230]],
        note: "Première céréale mondiale en tonnage, largement destinée à l’alimentation animale et aux agrocarburants." },
      { id: "a05", titre: "Production mondiale de viande", val: "364", unite: "Mt", annee: "2023", fiab: "m", src: ["faostat"],
        serie: [[2000, 233], [2010, 295], [2015, 325], [2020, 337], [2022, 358], [2023, 364]],
        parts: { titre: "Répartition par type de viande (2022, environ)", items: [["Volaille", 39], ["Porc", 34], ["Bovins", 20], ["Ovins et caprins", 5], ["Autres", 2]] } },
      { id: "a06", titre: "Production mondiale de poissons d’élevage", val: "94", unite: "Mt d’animaux aquatiques", annee: "2022", fiab: "m", src: ["fao_sofia"],
        serie: [[2000, 32], [2010, 59], [2015, 76], [2020, 87], [2022, 94]],
        parts: { titre: "Production d’animaux aquatiques, 2022", items: [["Aquaculture", 51], ["Pêche de capture", 49]] },
        note: "En 2022, l’aquaculture a dépassé la pêche de capture pour la première fois." },
      { id: "a07", titre: "Superficie mondiale des terres agricoles", val: "4,78", unite: "milliards d’ha", annee: "2021", fiab: "m", src: ["faostat"],
        serie: [[2000, 4.93], [2010, 4.88], [2015, 4.85], [2020, 4.79], [2021, 4.78]], decimales: 2,
        parts: { titre: "Usage des terres agricoles, 2021", items: [["Prairies et pâturages permanents", 67], ["Terres cultivées", 33]] },
        note: "Environ 37 % des terres émergées." },
      { id: "a08", titre: "Évolution des terres arables", val: "1,39", unite: "milliard d’ha", annee: "2021", fiab: "m", src: ["faostat"],
        serie: [[2000, 1.37], [2010, 1.39], [2015, 1.4], [2021, 1.39]], decimales: 2,
        table: { titre: "Terres arables par habitant", cols: ["Année", "ha par personne"], rows: [["2000", "0,22"], ["2010", "0,20"], ["2021", "0,18"]] },
        note: "La superficie arable est stable, mais la population croît : la surface par habitant diminue." },
      { id: "a09", titre: "Consommation mondiale d’engrais azotés", val: "108", unite: "Mt d’azote (N)", annee: "2022", fiab: "e", src: ["faostat", "ifa"],
        serie: [[2000, 82], [2010, 103], [2015, 108], [2020, 109], [2021, 111], [2022, 108]],
        note: "Le recul de 2022 coïncide avec la flambée du prix des engrais." },
      { id: "a10", titre: "Consommation mondiale de phosphates agricoles", val: "44", unite: "Mt de P₂O₅", annee: "2022", fiab: "e", src: ["faostat", "ifa"],
        serie: [[2000, 33], [2010, 41], [2015, 45], [2020, 47], [2022, 44]] },
      { id: "a11", titre: "Consommation mondiale de pesticides", val: "3,7", unite: "Mt de matière active", annee: "2022", fiab: "e", src: ["faostat"],
        serie: [[2000, 2.7], [2010, 3.2], [2020, 3.5], [2021, 3.5], [2022, 3.7]], decimales: 1,
        note: "Pesticides agricoles, toutes catégories (herbicides, insecticides, fongicides)." },
      { id: "a12", titre: "Gaspillage alimentaire mondial", val: "1,05", unite: "milliard de t", annee: "2022", fiab: "e", src: ["unep_fwi", "sofi"],
        parts: { titre: "Où se produit le gaspillage (2022)", items: [["Ménages", 60], ["Restauration", 28], ["Commerce de détail", 12]] },
        table: { cols: ["Secteur", "Mt gaspillées"], rows: [["Ménages", "631"], ["Restauration", "290"], ["Commerce de détail", "131"], ["Total", "1 052"]] },
        note: "≈ 19 % des aliments disponibles pour les consommateurs, soit ≈ 132 kg par habitant et par an. En parallèle, ≈ 733 M de personnes ont souffert de la faim en 2023 (SOFI 2024)." },
      { id: "a13", titre: "Pertes alimentaires après récolte", val: "13,2", unite: "% de la production", annee: "2021", fiab: "e", src: ["fao_loss"],
        serie: [[2016, 13.9], [2018, 13.8], [2020, 13.2], [2021, 13.2]], uniteSerie: "% de la production", decimales: 1,
        note: "Indice des pertes alimentaires (ODD 12.3.1a) : de l’exploitation jusqu’au détail, hors vente au détail." },
      { id: "a14", titre: "Rendement agricole mondial (céréales)", val: "4 200", unite: "kg/ha", annee: "2022", fiab: "m", src: ["faostat"],
        serie: [[2000, 3070], [2010, 3650], [2015, 3990], [2020, 4160], [2022, 4200]] },
      { id: "a15", titre: "Évolution des prix alimentaires mondiaux", val: "127", unite: "indice (2014-2016 = 100)", annee: "2025 (moyenne)", fiab: "m", src: ["fao_ffpi"],
        serie: [[2010, 95], [2015, 93], [2020, 98], [2021, 126], [2022, 144], [2023, 124], [2024, 122], [2025, 127]],
        note: "Moyennes annuelles de l’indice FAO. Le pic de 2022 suit l’invasion de l’Ukraine. Ajouter les moyennes 2026 à la prochaine mise à jour." },
    ],
  },

  /* ============================ B. SOLS ============================ */
  {
    id: "B",
    titre: "Dégradation des sols",
    intro: "Le sol est une ressource qui se reconstitue en siècles. Il se perd en saisons.",
    items: [
      { id: "b01", titre: "Érosion mondiale des sols", val: "≈ 36", unite: "Gt/an (érosion hydrique)", annee: "2012", fiab: "e", src: ["borrelli17", "borrelli20", "fao_soil"],
        serie: [[2001, 35.9], [2012, 36.4]], graphe: "barres", decimales: 1,
        note: "Modélisation de l’érosion hydrique seulement (l’érosion éolienne s’ajoute). La hausse de 2,5 % entre 2001 et 2012 est attribuée aux changements d’usage des terres." },
      { id: "b02", titre: "Progression de la désertification", val: "≈ 12", unite: "Mha/an perdus", annee: "récent", fiab: "e", src: ["unccd", "wmo"],
        parts: { titre: "Part des terres émergées", items: [["Zones arides", 41], ["Autres zones", 59]] },
        table: { cols: ["Indicateur", "Valeur"], rows: [["Zones arides", "≈ 41 % des terres émergées"], ["Population des zones arides", "> 2 milliards de personnes"], ["Sécheresses depuis 2000", "≈ +29 % en nombre et en durée (OMM, 2021)"]] },
        note: "Chiffre UNCCD : ≈ 12 millions d’hectares perdus chaque année à cause de la sécheresse et de la désertification." },
      { id: "b03", titre: "Dégradation mondiale des terres", val: "≈ 100", unite: "Mha/an dégradés", annee: "2015–2019", fiab: "e", src: ["unccd", "ipbes"],
        table: { cols: ["Indicateur", "Valeur"], rows: [["Terres émergées dégradées", "20 à 40 % selon la méthode"], ["Population touchée", "≈ 3,2 milliards de personnes (IPBES, 2018)"], ["Coût économique", "≈ 10 % du PIB mondial perdu chaque année (IPBES, 2018)"]] },
        note: "La fourchette large reflète des définitions différentes de la dégradation." },
      { id: "b04", titre: "Salinisation des terres agricoles", val: "833", unite: "Mha de sols salins", annee: "2021", fiab: "e", src: ["fao_soil"],
        parts: { titre: "Sols affectés par le sel", items: [["Sols affectés par le sel", 8.7], ["Autres sols", 91.3]] },
        note: "≈ 8,7 % de la surface terrestre. Environ 20 % des terres irriguées sont touchées ; ≈ 1,5 Mha de terres cultivées sortent de production chaque année." },
      { id: "b05", titre: "Perte de matière organique des sols", val: "133", unite: "Gt de carbone perdu", annee: "cumul agricole", fiab: "e", src: ["sanderman"],
        table: { cols: ["Indicateur", "Valeur"], rows: [["Carbone perdu des sols (0–2 m) depuis l’agriculture", "≈ 133 Gt C"], ["Stock de carbone du sol (0–1 m)", "≈ 1 500 Gt C"]] },
        note: "Perte cumulée sur environ 12 000 ans d’usage agricole, accélérée au cours des deux derniers siècles." },
      { id: "b06", titre: "Artificialisation des sols", val: "≈ 1", unite: "million de km² bâtis", annee: "≈ 2020", fiab: "o", src: ["ghsl"],
        table: { cols: ["Indicateur", "Valeur"], rows: [["Surface bâtie mondiale", "0,7 à 1,5 M km² selon le produit"], ["Part des terres émergées", "≈ 0,5 à 1 %"], ["Évolution depuis 1975", "plus que doublée"]] },
        note: "Les produits satellitaires (GHSL, ESA WorldCover, etc.) donnent des écarts importants. À préciser avec la dernière édition GHSL." },
      { id: "b07", titre: "Perte de terres fertiles", val: "≈ 24", unite: "Gt/an de sol fertile", annee: "récent", fiab: "o", src: ["unccd"],
        table: { cols: ["Indicateur", "Valeur"], rows: [["Sol fertile perdu chaque année", "≈ 24 Gt"], ["Terres productives perdues", "≈ 12 Mha/an"], ["Production céréalière équivalente", "≈ 20 Mt/an"]] },
        note: "Chiffres de communication de l’UNCCD, fréquemment repris." },
    ],
  },

  /* ============================ C. DÉCHETS ============================ */
  {
    id: "C",
    titre: "Déchets et recyclage",
    intro: "Ce qui est produit, où cela finit, et la part réellement récupérée.",
    items: [
      { id: "c01", titre: "Production mondiale totale de déchets", val: "≈ 2,1", unite: "Md t de déchets municipaux", annee: "2020", fiab: "e", src: ["gwmo", "wb_waste"],
        serie: [[2016, 2.01], [2020, 2.1], [2050, 3.8, true]], uniteSerie: "milliards de t", decimales: 2,
        note: "Tous types de déchets confondus (industriels, construction, agricoles…), la Banque mondiale évoque 7 à 10 Md t par an. Projection 2050 : 3,8 Md t (PNUE)." },
      { id: "c02", titre: "Déchets municipaux par habitant", val: "0,74", unite: "kg/hab/jour", annee: "2016", fiab: "e", src: ["wb_waste"],
        table: { cols: ["Indicateur", "Valeur"], rows: [["Moyenne mondiale", "0,74 kg/hab/jour"], ["Minimum selon les pays", "0,11 kg/hab/jour"], ["Maximum selon les pays", "4,54 kg/hab/jour"], ["Pays à revenu élevé", "≈ 16 % de la population, ≈ 34 % des déchets"]] } },
      { id: "c03", titre: "Déchets industriels mondiaux", val: "n.d.", unite: "pas de série mondiale harmonisée", annee: "—", fiab: "o", src: ["wb_waste", "gwmo"],
        table: { cols: ["Catégorie", "Ordre de grandeur"], rows: [["Déchets municipaux", "≈ 2,0 à 2,1 Md t/an"], ["Tous déchets confondus", "7 à 10 Md t/an"], ["Industriels, construction et agricoles", "le solde, soit plusieurs Md t/an"]] },
        note: "Les définitions varient d’un pays à l’autre. Aucun inventaire mondial consolidé n’existe." },
      { id: "c04", titre: "Déchets électroniques mondiaux", val: "62", unite: "Mt", annee: "2022", fiab: "m", src: ["gem"],
        serie: [[2010, 34], [2014, 44], [2019, 53.6], [2022, 62], [2030, 82, true]], decimales: 1,
        parts: { titre: "Devenir des déchets électroniques, 2022", items: [["Collectés et recyclés (documenté)", 22.3], ["Sort non documenté", 77.7]] },
        note: "≈ 7,8 kg par habitant. +82 % depuis 2010." },
      { id: "c05", titre: "Déchets dangereux", val: "≈ 400", unite: "Mt/an", annee: "récent", fiab: "o", src: ["basel", "gwmo"],
        note: "Estimation fréquemment citée. Les quantités déclarées à la Convention de Bâle sont nettement inférieures, car beaucoup de pays ne déclarent pas." },
      { id: "c06", titre: "Déchets textiles", val: "≈ 92", unite: "Mt/an", annee: "récent", fiab: "e", src: ["emf"],
        parts: { titre: "Devenir des textiles après usage (Ellen MacArthur, 2017)", items: [["Enfouis ou incinérés", 73], ["Recyclés en autres produits", 12], ["Pertes et autres", 14], ["Recyclés en nouveaux vêtements", 1]] },
        note: "Moins de 1 % des vêtements sont recyclés en vêtements neufs." },
      { id: "c07", titre: "Déchets médicaux", val: "≈ 15", unite: "% sont dangereux", annee: "récent", fiab: "e", src: ["who_hcw"],
        parts: { titre: "Déchets de soins de santé", items: [["Non dangereux (assimilables aux ordures ménagères)", 85], ["Dangereux (infectieux, tranchants, chimiques, radioactifs)", 15]] },
        table: { cols: ["Indicateur", "Valeur"], rows: [["Injections administrées par an", "≈ 16 milliards"], ["EPI COVID-19 acheminés via l’ONU (mars 2020 – nov. 2021)", "≈ 87 000 t"], ["Établissements sans moyens de gestion adaptés", "≈ 1 sur 3 (OMS, 2022)"]] } },
      { id: "c08", titre: "Quantité mondiale de déchets enfouis", val: "≈ 1,4", unite: "Md t (décharges + décharges sauvages)", annee: "2016", fiab: "e", src: ["wb_waste", "gwmo"],
        parts: { titre: "Traitement des déchets municipaux (monde, 2016)", items: [["Décharges sauvages", 33], ["Enfouissement", 37], ["Incinération", 11], ["Recyclage", 13.5], ["Compostage", 5.5]] },
        table: { cols: ["Traitement", "Md t (sur 2,01)"], rows: [["Décharges sauvages", "0,66"], ["Enfouissement", "0,74"], ["Incinération", "0,22"], ["Recyclage", "0,27"], ["Compostage", "0,11"]] },
        note: "Selon le PNUE, ≈ 38 % des déchets municipaux (≈ 540 Mt) étaient mal gérés en 2020 (rejetés ou brûlés à l’air libre)." },
      { id: "c09", titre: "Quantité mondiale incinérée", val: "≈ 0,22", unite: "Md t", annee: "2016", fiab: "e", src: ["wb_waste"],
        parts: { titre: "Part des déchets municipaux incinérés", items: [["Incinération", 11], ["Autres traitements", 89]] },
        note: "Avec ou sans récupération d’énergie. L’incinération est surtout pratiquée par les pays à revenu élevé." },
      { id: "c10", titre: "Taux global de recyclage des déchets", val: "≈ 19", unite: "% (recyclage + compostage)", annee: "2016", fiab: "e", src: ["wb_waste", "gwmo"],
        parts: { titre: "Déchets municipaux valorisés", items: [["Recyclage", 13.5], ["Compostage", 5.5], ["Non valorisés", 81]] },
        note: "Pour les plastiques seuls, le taux de recyclage mondial se situe autour de 9 % (OCDE)." },
      { id: "c11", titre: "Évolution annuelle de la production de déchets", val: "+70 à +80", unite: "% d’ici 2050", annee: "projection", fiab: "e", src: ["wb_waste", "gwmo"],
        serie: [[2016, 2.01], [2030, 2.59, true], [2050, 3.4, true]], uniteSerie: "milliards de t", decimales: 2, sansVar: true,
        note: "Trajectoire de la Banque mondiale (3,4 Md t en 2050). Le PNUE (2024) projette 3,8 Md t, soit +80 % par rapport à 2020." },
    ],
  },

  /* ============================ D. ÉNERGIE ============================ */
  {
    id: "D",
    titre: "Énergie : combustibles et production",
    intro: "Combustibles fossiles, électricité et filières bas carbone, du puits à la prise.",
    items: [
      { id: "d01", titre: "Production mondiale de charbon", val: "8,8", unite: "Gt", annee: "2024", fiab: "m", src: ["ei", "iea"],
        serie: [[2000, 4.7], [2010, 7.3], [2014, 8.1], [2020, 7.7], [2022, 8.4], [2023, 8.7], [2024, 8.8]], decimales: 1,
        parts: { titre: "Principaux producteurs, 2024 (environ)", items: [["Chine", 53], ["Inde", 12], ["Indonésie", 9], ["États-Unis", 6], ["Australie", 5], ["Autres", 15]] } },
      { id: "d02", titre: "Réserves mondiales de charbon", val: "1 074", unite: "Gt", annee: "2020", fiab: "m", src: ["ei"],
        serie: [[2010, 861], [2013, 891], [2017, 1035], [2020, 1074]],
        parts: { titre: "Répartition des réserves, 2020", items: [["États-Unis", 23.2], ["Russie", 15.1], ["Australie", 14], ["Chine", 13.3], ["Inde", 10.3], ["Autres", 24.1]] },
        note: "Environ 139 ans de production au rythme actuel (rapport R/P)." },
      { id: "d03", titre: "Consommation mondiale de charbon", val: "165", unite: "EJ", annee: "2024", fiab: "m", src: ["ei", "iea"],
        serie: [[2000, 100], [2010, 146], [2014, 158], [2020, 151], [2022, 160], [2023, 164], [2024, 165]],
        parts: { titre: "Consommation par pays, 2024 (environ)", items: [["Chine", 56], ["Inde", 13], ["États-Unis", 5], ["Autres", 26]] },
        note: "Niveau record. 1 EJ = 10¹⁸ joules." },
      { id: "d04", titre: "Production mondiale de gaz naturel", val: "4 120", unite: "Gm³", annee: "2024", fiab: "m", src: ["ei"],
        serie: [[2000, 2500], [2010, 3300], [2015, 3570], [2020, 3820], [2022, 4040], [2023, 4050], [2024, 4120]],
        parts: { titre: "Principaux producteurs, 2024 (environ)", items: [["États-Unis", 25], ["Russie", 14], ["Iran", 6], ["Chine", 6], ["Canada", 5], ["Autres", 44]] } },
      { id: "d05", titre: "Réserves mondiales de gaz naturel", val: "188", unite: "Tm³", annee: "2020", fiab: "m", src: ["ei"],
        serie: [[2000, 154], [2010, 187], [2020, 188]],
        parts: { titre: "Répartition des réserves, 2020 (environ)", items: [["Russie", 20], ["Iran", 17], ["Qatar", 13], ["Turkménistan", 7], ["États-Unis", 7], ["Autres", 36]] },
        note: "Environ 49 ans de production au rythme actuel." },
      { id: "d06", titre: "Consommation mondiale de gaz naturel", val: "4 130", unite: "Gm³", annee: "2024", fiab: "m", src: ["ei", "iea"],
        serie: [[2000, 2520], [2010, 3310], [2015, 3560], [2020, 3820], [2022, 3990], [2023, 4000], [2024, 4130]] },
      { id: "d07", titre: "Production mondiale d’électricité", val: "30 850", unite: "TWh", annee: "2024", fiab: "m", src: ["ember", "ei"],
        serie: [[2000, 15400], [2010, 21600], [2015, 24400], [2020, 26800], [2022, 28900], [2023, 29700], [2024, 30850]],
        parts: { titre: "Mix de production, 2024 (environ)", items: [["Charbon", 34], ["Gaz", 22], ["Hydroélectricité", 14], ["Nucléaire", 9], ["Éolien", 8], ["Solaire", 7], ["Pétrole, bioénergie, autres", 6]] },
        note: "Plus de 40 % de l’électricité mondiale est désormais bas carbone." },
      { id: "d08", titre: "Consommation mondiale d’électricité", val: "≈ 28 400", unite: "TWh", annee: "2024", fiab: "o", src: ["iea", "ember"],
        serie: [[2000, 14200], [2010, 19900], [2015, 22400], [2020, 24700], [2022, 26600], [2023, 27300], [2024, 28400]],
        note: "Consommation finale approximée : production moins pertes de réseau et autoconsommation (≈ 8 %). À remplacer par la série AIE de consommation finale." },
      { id: "d09", titre: "Production nucléaire mondiale", val: "2 667", unite: "TWh", annee: "2024", fiab: "m", src: ["iaea", "wna"],
        serie: [[2000, 2447], [2006, 2661], [2012, 2346], [2019, 2657], [2020, 2553], [2022, 2545], [2023, 2602], [2024, 2667]],
        note: "≈ 9 % de l’électricité mondiale. Le creux de 2012 suit l’arrêt du parc japonais après Fukushima." },
      { id: "d10", titre: "Production solaire mondiale", val: "2 131", unite: "TWh", annee: "2024", fiab: "m", src: ["ember", "ei"],
        serie: [[2010, 32], [2015, 253], [2020, 850], [2022, 1330], [2023, 1630], [2024, 2131]],
        note: "≈ 6,9 % de l’électricité mondiale en 2024." },
      { id: "d11", titre: "Production éolienne mondiale", val: "≈ 2 500", unite: "TWh", annee: "2024", fiab: "e", src: ["ember", "ei"],
        serie: [[2010, 342], [2015, 830], [2020, 1590], [2022, 2100], [2023, 2300], [2024, 2500]],
        note: "≈ 8 % de l’électricité mondiale." },
      { id: "d12", titre: "Production hydroélectrique mondiale", val: "≈ 4 300", unite: "TWh", annee: "2024", fiab: "m", src: ["ember", "ei"],
        serie: [[2000, 2600], [2010, 3500], [2015, 3950], [2020, 4300], [2022, 4300], [2023, 4200], [2024, 4300]],
        note: "La production varie d’une année à l’autre avec les sécheresses et les précipitations." },
    ],
  },

  /* ============================ E. OCÉANS ============================ */
  {
    id: "E",
    titre: "Océans et écosystèmes marins",
    intro: "Chimie, oxygène, chaleur et écosystèmes côtiers. Les températures, le niveau marin et les glaces sont traités ailleurs dans l’observatoire.",
    items: [
      { id: "e01", titre: "Acidification des océans (pH)", val: "8,05", unite: "pH de surface", annee: "≈ 2023", fiab: "e", src: ["copernicus", "noaa_pmel"],
        serie: [[1985, 8.11], [1995, 8.09], [2005, 8.07], [2015, 8.06], [2023, 8.05]], uniteSerie: "pH de surface", varAbs: true, decimales: 2,
        note: "Environ −0,1 unité depuis l’ère préindustrielle (≈ 8,2), soit ≈ +30 % d’acidité, car l’échelle de pH est logarithmique." },
      { id: "e02", titre: "Évolution de la concentration en oxygène océanique", val: "−2", unite: "% depuis 1960", annee: "1960–2010", fiab: "e", src: ["schmidtko", "iucn_o2"],
        serie: [[1960, 100], [2010, 98]], uniteSerie: "indice (1960 = 100)", graphe: "ligne", decimales: 0,
        note: "≈ 77 Gt d’oxygène perdus. La baisse est plus marquée dans les couches intermédiaires et les eaux tropicales." },
      { id: "e03", titre: "Désoxygénation des océans", val: "> 700", unite: "sites côtiers à faible oxygène", annee: "2019", fiab: "e", src: ["iucn_o2"],
        serie: [[1960, 45], [2019, 700]], graphe: "barres",
        note: "Contre ≈ 45 sites dans les années 1960. Les zones à minimum d’oxygène s’étendent aussi en haute mer." },
      { id: "e04", titre: "Contenu thermique des océans", val: "+16", unite: "ZJ gagnés en 2024 (0–2 000 m)", annee: "2024", fiab: "e", src: ["cheng"],
        table: { cols: ["Grandeur", "Valeur"], rows: [["Gain de chaleur 2024 vs 2023", "≈ 16 ZJ"], ["En joules", "≈ 1,6 × 10²² J"], ["Équivalent", "≈ 150 fois la production mondiale d’électricité"], ["Part de l’excès de chaleur absorbée par l’océan", "≈ 90 %"]] },
        note: "1 ZJ (zettajoule) = 10²¹ J. Les analyses (IAP/CAS, NOAA, Copernicus) donnent des valeurs proches mais pas identiques." },
      { id: "e05", titre: "Blanchissement mondial des coraux", val: "≈ 84", unite: "% des récifs touchés", annee: "2023–2025", fiab: "e", src: ["noaa_crw", "gcrmn"],
        parts: { titre: "Récifs exposés à un stress thermique de blanchissement", items: [["Touchés", 84], ["Non touchés", 16]] },
        table: { titre: "Épisodes mondiaux de blanchissement", cols: ["Épisode", "Période"], rows: [["1er", "1998"], ["2e", "2010"], ["3e", "2014–2017"], ["4e", "depuis 2023"]] },
        note: "Quatrième épisode mondial, le plus étendu jamais observé. Mettre à jour avec le bilan NOAA 2026." },
      { id: "e06", titre: "Superficie mondiale des récifs coralliens", val: "≈ 348 000", unite: "km²", annee: "2024", fiab: "e", src: ["allen", "gcrmn"],
        serie: [[2009, 100], [2019, 86]], uniteSerie: "indice de couverture en coraux durs (2009 = 100)", graphe: "ligne",
        note: "Environ 0,1 % du fond océanique, mais habitat d’environ un quart des espèces marines. Entre 2009 et 2019, ≈ 14 % des coraux durs ont disparu (GCRMN)." },
      { id: "e07", titre: "Évolution des mangroves", val: "14,7", unite: "Mha", annee: "2020", fiab: "e", src: ["gmw"],
        serie: [[1996, 15.2], [2010, 14.9], [2020, 14.7]], decimales: 1,
        table: { cols: ["Indicateur", "Valeur"], rows: [["Perte nette 1996–2020", "≈ −3,4 %"], ["1980 → 2005 (FAO)", "18,8 → 15,2 Mha, soit ≈ −20 %"]] },
        note: "Le rythme des pertes a ralenti depuis les années 1980, mais la conversion (aquaculture, agriculture) se poursuit." },
      { id: "e08", titre: "Évolution des herbiers marins", val: "−29", unite: "% depuis 1879", annee: "à 2009", fiab: "o", src: ["waycott"],
        table: { cols: ["Indicateur", "Valeur"], rows: [["Déclin avant 1940", "≈ 0,9 %/an"], ["Déclin depuis 1990", "≈ 7 %/an"], ["Superficie estimée", "160 000 à 300 000 km² (cartographie partielle)"]] },
        note: "Les herbiers sont de très importants puits de carbone côtiers. La cartographie mondiale reste incomplète." },
      { id: "e09", titre: "Évolution des stocks de poissons par région", val: "37,7", unite: "% de stocks surexploités", annee: "2021", fiab: "m", src: ["fao_sofia"],
        serie: [[1974, 10], [1990, 26], [2000, 27], [2008, 31], [2015, 33], [2019, 35], [2021, 38]], uniteSerie: "% de stocks surexploités", decimales: 0,
        table: { titre: "Régions les plus touchées (environ, données SOFIA 2022)", cols: ["Région FAO", "% de stocks surexploités"], rows: [["Méditerranée et mer Noire", "≈ 63"], ["Pacifique Sud-Est", "≈ 55"], ["Atlantique Sud-Ouest", "≈ 53"]] },
        note: "≈ 77 % des débarquements proviennent de stocks gérés durablement. Vérifier le tableau régional dans la dernière édition de SOFIA." },
    ],
  },

  /* ============================ F. POLLUTION ATMOSPHÉRIQUE ============================ */
  {
    id: "F",
    titre: "Pollution atmosphérique",
    intro: "Concentrations, exposition de la population et émissions des principaux polluants.",
    items: [
      { id: "f01", titre: "Concentration mondiale moyenne de PM2,5", val: "≈ 35", unite: "µg/m³ (moyenne pondérée par la population)", annee: "≈ 2021", fiab: "o", src: ["soga", "who_air"],
        table: { cols: ["Repère", "µg/m³"], rows: [["Ligne directrice OMS (2021)", "5"], ["Cible intermédiaire 4", "10"], ["Cible intermédiaire 3", "15"], ["Cible intermédiaire 1", "35"], ["Moyenne mondiale (≈)", "35"]] },
        note: "Selon les produits (satellites, modèles, stations), la moyenne mondiale se situe entre 35 et 42 µg/m³." },
      { id: "f02", titre: "Population mondiale exposée aux PM2,5", val: "99", unite: "% de la population", annee: "2021", fiab: "m", src: ["who_air", "soga"],
        parts: { titre: "Population respirant un air au-dessus des lignes directrices OMS", items: [["Au-dessus des lignes directrices", 99], ["En dessous", 1]] } },
      { id: "f03", titre: "Décès attribuables à la pollution atmosphérique", val: "8,1", unite: "millions de décès", annee: "2021", fiab: "e", src: ["soga"],
        table: { cols: ["Source d’exposition", "Décès (M)"], rows: [["Air extérieur (PM₂,₅)", "≈ 4,7"], ["Air domestique (cuisson aux combustibles solides)", "≈ 3,1"], ["Ozone", "≈ 0,5"]] },
        note: "Les catégories se chevauchent et ne s’additionnent pas exactement. ≈ 700 000 décès d’enfants de moins de 5 ans sont inclus." },
      { id: "f04", titre: "Émissions mondiales de SO₂", val: "≈ 85", unite: "Mt/an", annee: "≈ 2019", fiab: "o", src: ["ceds", "edgar"],
        serie: [[1990, 135], [2000, 120], [2010, 110], [2019, 85]],
        note: "Baisse liée aux politiques de désulfuration, surtout en Europe, en Amérique du Nord puis en Chine. Valeurs à caler sur la dernière version de CEDS ou d’EDGAR." },
      { id: "f05", titre: "Émissions mondiales de NOx", val: "≈ 140", unite: "Mt/an (en NO₂)", annee: "≈ 2019", fiab: "o", src: ["ceds", "edgar"],
        serie: [[1990, 115], [2000, 125], [2010, 142], [2019, 140]],
        note: "Plateau mondial : la baisse en Europe et en Amérique du Nord est compensée par la hausse ailleurs. À caler sur CEDS ou EDGAR." },
      { id: "f06", titre: "Émissions mondiales de particules fines", val: "40–50", unite: "Mt/an de PM₂,₅", annee: "≈ 2019", fiab: "o", src: ["ceds", "edgar"],
        note: "Fourchette large : le total change beaucoup selon que l’on inclut ou non les feux de biomasse, la poussière de route et la combustion résidentielle." },
      { id: "f07", titre: "Émissions mondiales de carbone noir", val: "≈ 7,5", unite: "Mt/an", annee: "≈ 2000", fiab: "e", src: ["bond"],
        note: "Valeur centrale de Bond et al. (2013), avec une incertitude très large (≈ 2 à 29 Mt/an). Sources : feux de biomasse, diesel, combustion résidentielle." },
      { id: "f08", titre: "Émissions mondiales de composés organiques volatils", val: "≈ 140", unite: "Mt/an (COVNM d’origine humaine)", annee: "≈ 2019", fiab: "o", src: ["ceds", "edgar"],
        note: "Les inventaires donnent entre 130 et 160 Mt/an. Les émissions naturelles (végétation) sont plusieurs fois supérieures." },
    ],
  },

  /* ============================ G. RESSOURCES ============================ */
  {
    id: "G",
    titre: "Ressources naturelles supplémentaires",
    intro: "Engrais minéraux, uranium, bois, biomasse et matériaux de construction.",
    items: [
      { id: "g01", titre: "Production mondiale de phosphate", val: "240", unite: "Mt de roche", annee: "2024", fiab: "m", src: ["usgs"],
        serie: [[2000, 138], [2010, 176], [2015, 223], [2020, 223], [2022, 220], [2024, 240]],
        parts: { titre: "Principaux producteurs, 2024 (environ)", items: [["Chine", 43], ["Maroc", 14], ["États-Unis", 8], ["Russie", 6], ["Autres", 29]] } },
      { id: "g02", titre: "Réserves mondiales de phosphate", val: "74", unite: "Gt", annee: "2024", fiab: "e", src: ["usgs"],
        parts: { titre: "Répartition des réserves (environ)", items: [["Maroc (et Sahara occidental)", 68], ["Chine", 5], ["Égypte", 4], ["Autres", 23]] },
        note: "≈ 300 ans de production au rythme actuel, mais la concentration géographique est très forte." },
      { id: "g03", titre: "Production mondiale de potasse", val: "43", unite: "Mt de K₂O", annee: "2024", fiab: "e", src: ["usgs"],
        serie: [[2000, 27], [2010, 33], [2015, 39], [2020, 42], [2022, 41], [2024, 43]],
        parts: { titre: "Principaux producteurs (environ)", items: [["Canada", 31], ["Russie", 20], ["Biélorussie", 18], ["Chine", 13], ["Autres", 18]] } },
      { id: "g04", titre: "Production mondiale d’uranium", val: "≈ 60 000", unite: "t d’uranium", annee: "2024", fiab: "m", src: ["wna", "nea"],
        serie: [[2000, 36000], [2010, 53700], [2016, 63200], [2020, 47700], [2022, 49400], [2023, 54000], [2024, 60200]],
        parts: { titre: "Principaux producteurs, 2024 (environ)", items: [["Kazakhstan", 39], ["Canada", 24], ["Namibie", 12], ["Ouzbékistan", 7], ["Autres", 18]] } },
      { id: "g05", titre: "Réserves mondiales d’uranium", val: "≈ 7,9", unite: "Mt d’uranium (ressources identifiées)", annee: "Red Book 2022", fiab: "o", src: ["nea", "wna"],
        table: { cols: ["Indicateur", "Valeur"], rows: [["Ressources identifiées (total)", "≈ 7,9 Mt U"], ["Dont à moins de 130 USD/kgU", "≈ 6 Mt U"], ["Autonomie au rythme de production actuel", "≈ 130 ans"]] },
        note: "Les volumes dépendent du prix considéré. Vérifier la dernière édition du Red Book (2024)." },
      { id: "g06", titre: "Production mondiale de bois", val: "4,0", unite: "Md m³ de bois rond", annee: "2022", fiab: "m", src: ["fao_forest"],
        serie: [[2000, 3.4], [2010, 3.4], [2015, 3.7], [2020, 3.9], [2022, 4.0]], decimales: 1,
        parts: { titre: "Usage du bois rond, 2022 (environ)", items: [["Bois d’énergie", 49], ["Bois industriel", 51]] },
        note: "Près de la moitié du bois récolté sert encore de combustible, surtout en Afrique et en Asie du Sud." },
      { id: "g07", titre: "Extraction mondiale de biomasse", val: "≈ 24", unite: "Gt/an", annee: "2017–2020", fiab: "e", src: ["irp"],
        serie: [[1970, 9], [1990, 14], [2000, 16], [2010, 21], [2020, 24]],
        parts: { titre: "Extraction mondiale de matières, 2017", items: [["Minéraux non métalliques", 48], ["Biomasse", 26], ["Combustibles fossiles", 16], ["Métaux", 10]] },
        note: "Extraction totale de matières : ≈ 27 Gt en 1970, ≈ 100 Gt en 2020." },
      { id: "g08", titre: "Extraction mondiale de calcaire et de gypse", val: "≈ 150", unite: "Mt de gypse brut", annee: "2024", fiab: "o", src: ["usgs"],
        table: { cols: ["Matériau", "Ordre de grandeur"], rows: [["Gypse brut", "≈ 150 Mt/an"], ["Chaux (vive et éteinte)", "≈ 430 Mt/an"], ["Calcaire consommé par le ciment seul", "≈ 4,5 à 6 Gt/an"]] },
        note: "Il n’existe pas de statistique mondiale harmonisée pour le calcaire, qui est le plus souvent agrégé aux granulats." },
      { id: "g09", titre: "Production mondiale de ciment", val: "4,1", unite: "Gt", annee: "2024", fiab: "m", src: ["usgs", "chatham"],
        serie: [[2000, 1.66], [2010, 3.3], [2015, 4.1], [2020, 4.1], [2021, 4.4], [2022, 4.2], [2024, 4.1]], decimales: 2,
        parts: { titre: "Principaux producteurs, 2024 (environ)", items: [["Chine", 45], ["Inde", 10], ["Autres", 45]] },
        note: "Le ciment représente ≈ 7 à 8 % des émissions mondiales de CO₂." },
      { id: "g10", titre: "Production mondiale d’aluminium", val: "≈ 73", unite: "Mt d’aluminium primaire", annee: "2024", fiab: "m", src: ["iai", "usgs"],
        serie: [[2000, 24], [2010, 41], [2015, 58], [2020, 65], [2022, 69], [2023, 71], [2024, 73]],
        parts: { titre: "Principaux producteurs, 2024 (environ)", items: [["Chine", 59], ["Inde", 6], ["Russie", 5], ["Canada", 4], ["Émirats arabes unis", 4], ["Autres", 22]] } },
    ],
  },

  /* ============================ H. CONSÉQUENCES CLIMATIQUES ============================ */
  {
    id: "H",
    titre: "Conséquences climatiques",
    intro: "Sécheresses, feux, inondations, coûts humains et économiques, et ce que dit le GIEC de l’intensification des extrêmes.",
    items: [
      { id: "h01", titre: "Nombre annuel de sécheresses majeures", val: "16,6", unite: "épisodes par an", annee: "2000–2019", fiab: "e", src: ["emdat", "undrr"],
        serie: [["1980–1999", 13.2], ["2000–2019", 16.6]], uniteSerie: "épisodes par an", decimales: 1,
        note: "Moyennes sur 20 ans (263 puis 332 épisodes). EM-DAT ne retient que les événements dépassant des seuils de dégâts, et une meilleure couverture récente gonfle en partie la hausse." },
      { id: "h02", titre: "Superficie mondiale brûlée par les incendies", val: "350–450", unite: "Mha/an", annee: "récent", fiab: "o", src: ["gwis", "andela"],
        serie: [[1998, 100], [2015, 76]], uniteSerie: "indice (1998 = 100)", graphe: "ligne",
        note: "Environ 80 % de la surface brûlée est de la savane africaine. La baisse de ≈ 24 % entre 1998 et 2015 (Andela et al., 2017) reflète la conversion de savanes en terres agricoles. Les feux de forêt extrêmes, eux, progressent." },
      { id: "h03", titre: "Nombre annuel d’inondations majeures", val: "162,7", unite: "inondations par an", annee: "2000–2019", fiab: "e", src: ["emdat", "undrr"],
        serie: [["1980–1999", 69.5], ["2000–2019", 162.7]], uniteSerie: "inondations par an", decimales: 1,
        note: "1 389 puis 3 254 événements sur chaque période de 20 ans. Même réserve que pour les sécheresses sur la couverture des bases de données." },
      { id: "h04", titre: "Nombre de personnes touchées par les catastrophes climatiques", val: "4,2", unite: "milliards (cumul 2000–2019)", annee: "2000–2019", fiab: "e", src: ["undrr", "emdat"],
        serie: [["1980–1999", 3.25], ["2000–2019", 4.2]], uniteSerie: "milliards de personnes (cumul, comptées par événement)", decimales: 2,
        parts: { titre: "Personnes touchées selon le type (2000–2019, environ)", items: [["Inondations", 39], ["Sécheresses", 34], ["Tempêtes", 17], ["Autres", 10]] },
        note: "Une même personne peut être comptée plusieurs fois." },
      { id: "h05", titre: "Pertes économiques annuelles liées aux catastrophes", val: "320", unite: "Md US$", annee: "2024", fiab: "e", src: ["munich", "undrr"],
        serie: [[2017, 330], [2018, 160], [2019, 150], [2020, 210], [2021, 280], [2022, 270], [2023, 270], [2024, 320]], uniteSerie: "milliards de dollars US courants",
        table: { cols: ["Indicateur", "Valeur"], rows: [["Pertes 2024 assurées", "≈ 140 Md US$ (≈ 44 %)"], ["Cumul 2000–2019 (UNDRR)", "≈ 2,97 billions US$"], ["Cumul 1980–1999 (UNDRR)", "≈ 1,63 billion US$"]] },
        note: "Valeurs arrondies, en dollars courants, pour les catastrophes naturelles (pas seulement climatiques)." },
      { id: "h06", titre: "Évolution mondiale des précipitations extrêmes", val: "×1,3", unite: "fréquence d’un épisode décennal à +1 °C", annee: "GIEC AR6", fiab: "m", src: ["ipcc"],
        serie: [["+1,0 °C", 6.7], ["+1,5 °C", 10.5], ["+2,0 °C", 14], ["+4,0 °C", 30.2]], uniteSerie: "% d’intensité supplémentaire (épisode décennal sur 1 jour)", decimales: 1,
        table: { titre: "Épisode de précipitation décennal sur 1 jour", cols: ["Réchauffement", "Fréquence", "Intensité"], rows: [["+1,0 °C", "×1,3", "+6,7 %"], ["+1,5 °C", "×1,5", "+10,5 %"], ["+2,0 °C", "×1,7", "+14,0 %"], ["+4,0 °C", "×2,7", "+30,2 %"]] },
        note: "Réchauffement par rapport à 1850–1900. Environ +7 % de vapeur d’eau dans l’atmosphère par °C." },
      { id: "h07", titre: "Évolution des vagues de chaleur", val: "×2,8", unite: "fréquence d’une chaleur extrême décennale à +1 °C", annee: "GIEC AR6", fiab: "m", src: ["ipcc", "wmo"],
        serie: [["+1,0 °C", 2.8], ["+1,5 °C", 4.1], ["+2,0 °C", 5.6], ["+4,0 °C", 9.4]], uniteSerie: "× plus fréquent (épisode décennal)", decimales: 1,
        table: { titre: "Chaleur extrême décennale", cols: ["Réchauffement", "Fréquence", "Intensité"], rows: [["+1,0 °C", "×2,8", "+1,2 °C"], ["+1,5 °C", "×4,1", "+1,9 °C"], ["+2,0 °C", "×5,6", "+2,6 °C"], ["+4,0 °C", "×9,4", "+5,1 °C"]] },
        note: "2024 a été la première année calendaire au-dessus de +1,5 °C (≈ +1,55 °C) selon l’OMM." },
      { id: "h08", titre: "Déplacements de populations liés aux catastrophes climatiques", val: "45,8", unite: "millions de déplacements", annee: "2024", fiab: "m", src: ["idmc"],
        serie: [[2018, 17.2], [2019, 24.9], [2020, 30.7], [2021, 23.7], [2022, 32.6], [2023, 26.4], [2024, 45.8]], decimales: 1, uniteSerie: "millions de déplacements internes",
        note: "Nouveaux déplacements internes dus aux catastrophes (inondations, tempêtes, sécheresses). Chiffre record en 2024. Une même personne peut être déplacée plusieurs fois." },
    ],
  },
];

/* --------------------------------------------------------------------------
   OUTILS
   -------------------------------------------------------------------------- */
const fmtN = (v: number, d = 0) =>
  v.toLocaleString("fr-CA", { minimumFractionDigits: d, maximumFractionDigits: d });

const norm = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function niceTicks(min: number, max: number, count = 4) {
  if (min === max) max = min + 1;
  const raw = (max - min) / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / mag;
  const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag;
  const lo = Math.floor(min / step + 1e-9) * step;
  const hi = Math.ceil(max / step - 1e-9) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Number(v.toFixed(10)));
  const dec = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
  return { ticks, lo: ticks[0], hi: ticks[ticks.length - 1], dec };
}

const PALETTE = ["#0f6b7a", "#b87d00", "#7a4e9e", "#b3402f", "#4f7f3a", "#2f5fa8", "#7b8a94"];

const FIAB_LABEL: Record<Fiab, { t: string; d: string }> = {
  m: { t: "Donnée mesurée", d: "Statistique officielle ou mesure publiée." },
  e: { t: "Estimation", d: "Estimation ou modélisation publiée ; peut être révisée." },
  o: { t: "Ordre de grandeur", d: "Sources divergentes ou absence de série harmonisée ; à utiliser avec prudence." },
};

/* --------------------------------------------------------------------------
   GRAPHIQUE SVG (barres ou ligne)
   -------------------------------------------------------------------------- */
function Chart({ titre, serie, unite, mode, decimales }: {
  titre: string; serie: Pt[]; unite: string; mode?: "ligne" | "barres"; decimales?: number;
}) {
  const [hov, setHov] = useState<number | null>(null);
  const W = 560, H = 230, L = 58, R = 14, T = 28, B = 30;
  const n = serie.length;
  const categorical = serie.some((p) => typeof p[0] === "string");
  const bars = mode === "barres" || categorical || (n <= 2 && mode !== "ligne");
  const vals = serie.map((p) => p[1]);
  const vmax = Math.max(...vals);
  const vmin = Math.min(...vals);
  const zero = bars || vmin <= 0.5 * vmax;
  const { ticks, lo, hi, dec } = zero ? niceTicks(0, vmax) : niceTicks(vmin, vmax);
  const vd = decimales ?? (vals.every((v) => Number.isInteger(v)) ? 0 : Math.abs(vmax) < 10 ? 2 : 1);
  const band = (W - L - R) / n;
  const xnum = serie.map((p) => Number(p[0]));
  const xmin = Math.min(...xnum);
  const xmax = Math.max(...xnum);
  const px = (i: number) =>
    bars ? L + band * (i + 0.5) : L + 8 + (W - L - R - 16) * ((xnum[i] - xmin) / (xmax - xmin || 1));
  const py = (v: number) => T + (H - T - B) * (1 - (v - lo) / (hi - lo || 1));
  let lastReal = -1;
  serie.forEach((p, i) => { if (!p[2]) lastReal = i; });
  const cur = hov ?? (lastReal >= 0 ? lastReal : n - 1);
  const real = serie.map((p, i) => ({ p, i })).filter((o) => !o.p[2]);
  const d1 = real.map((o, k) => `${k ? "L" : "M"}${px(o.i).toFixed(1)},${py(o.p[1]).toFixed(1)}`).join(" ");
  const projIdx = serie.map((_, i) => i).filter((i) => serie[i][2]);
  const d2 = projIdx.length && lastReal >= 0
    ? `M${px(lastReal).toFixed(1)},${py(serie[lastReal][1]).toFixed(1)} ` +
      projIdx.map((i) => `L${px(i).toFixed(1)},${py(serie[i][1]).toFixed(1)}`).join(" ")
    : "";
  const every = Math.ceil(n / 7);
  const showX = (i: number) => (i % every === 0 && (n - 1 - i >= every || i === n - 1)) || i === n - 1;
  const bw = Math.min(band * 0.62, 58);
  const p = serie[cur];

  return (
    <svg className="om-chart" viewBox={`0 0 ${W} ${H}`} role="img"
      aria-label={`Graphique : ${titre}, ${serie.map((q) => `${q[0]} : ${fmtN(q[1], vd)}`).join(" ; ")} (${unite})`}>
      <text x={L} y={16} className="om-tip">
        {String(p[0])} : {fmtN(p[1], vd)} {unite}{p[2] ? " (projection)" : ""}
      </text>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={py(t)} y2={py(t)} className="om-grid" />
          <text x={L - 8} y={py(t) + 4} textAnchor="end" className="om-axis">{fmtN(t, dec)}</text>
        </g>
      ))}
      {bars ? serie.map((q, i) => (
        <rect key={i} x={px(i) - bw / 2} y={py(q[1])} width={bw} height={Math.max(0, py(lo) - py(q[1]))}
          className={q[2] ? "om-bar om-proj" : "om-bar"} opacity={hov === null || hov === i ? 1 : 0.55} />
      )) : (
        <>
          <path d={d1} className="om-line" />
          {d2 && <path d={d2} className="om-line om-dash" />}
          {serie.map((q, i) => (
            <circle key={i} cx={px(i)} cy={py(q[1])} r={i === cur ? 4.5 : 3}
              className={q[2] ? "om-dot om-dotproj" : "om-dot"} />
          ))}
        </>
      )}
      {serie.map((q, i) => showX(i) && (
        <text key={`x${i}`} x={px(i)} y={H - 10} textAnchor="middle" className="om-axis">{String(q[0])}</text>
      ))}
      {serie.map((_, i) => (
        <rect key={`h${i}`} x={bars ? px(i) - band / 2 : px(i) - (W - L - R) / n / 2} y={T} width={bars ? band : (W - L - R) / n}
          height={H - T - B} fill="transparent"
          onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)} onClick={() => setHov(i)} />
      ))}
    </svg>
  );
}

/* --------------------------------------------------------------------------
   RÉPARTITION EN POURCENTAGES
   -------------------------------------------------------------------------- */
function Parts({ titre, items }: { titre: string; items: [string, number][] }) {
  const total = items.reduce((a, [, v]) => a + v, 0);
  return (
    <div className="om-parts">
      <p className="om-sub">{titre}</p>
      <div className="om-stack" role="img"
        aria-label={`${titre} : ${items.map(([l, v]) => `${l} ${fmtN(v, Number.isInteger(v) ? 0 : 1)} %`).join(", ")}`}>
        {items.map(([l, v], i) => (
          <span key={l} style={{ width: `${(v / total) * 100}%`, background: PALETTE[i % PALETTE.length] }} title={`${l} : ${fmtN(v, Number.isInteger(v) ? 0 : 1)} %`} />
        ))}
      </div>
      <ul className="om-legend">
        {items.map(([l, v], i) => (
          <li key={l}>
            <i style={{ background: PALETTE[i % PALETTE.length] }} />
            <span>{l}</span>
            <b>{fmtN(v, Number.isInteger(v) ? 0 : 1)} %</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* --------------------------------------------------------------------------
   FICHE D’INDICATEUR
   -------------------------------------------------------------------------- */
function Card({ it }: { it: Indic }) {
  const trend = useMemo(() => {
    if (!it.serie || it.sansVar) return null;
    const real = it.serie.filter((p) => !p[2]);
    if (real.length < 2) return null;
    const a = real[0], b = real[real.length - 1];
    const diff = b[1] - a[1];
    const arrow = diff > 0 ? "▲" : diff < 0 ? "▼" : "■";
    if (it.varAbs) {
      const d = it.decimales ?? 2;
      return `${arrow} ${diff > 0 ? "+" : "−"}${fmtN(Math.abs(diff), d)} depuis ${a[0]}`;
    }
    if (a[1] === 0) return null;
    const pct = (diff / Math.abs(a[1])) * 100;
    const d = Math.abs(pct) < 10 ? 1 : 0;
    const since = typeof a[0] === "string" ? `vs ${a[0]}` : `depuis ${a[0]}`;
    return `${arrow} ${pct > 0 ? "+" : "−"}${fmtN(Math.abs(pct), d)} % ${since}`;
  }, [it]);

  const f = FIAB_LABEL[it.fiab];
  const serieRows = it.serie
    ? it.serie.map((p) => [String(p[0]) + (p[2] ? " (projection)" : ""), fmtN(p[1], it.decimales ?? (Number.isInteger(p[1]) ? 0 : Math.abs(p[1]) < 10 ? 2 : 1))])
    : null;
  const hasTable = !!serieRows || !!it.table;

  return (
    <article className="om-card" id={it.id}>
      <header>
        <h3>{it.titre}</h3>
        <div className="om-value">
          <span className="om-num">{it.val}</span>
          <span className="om-unit">{it.unite}</span>
        </div>
        <div className="om-meta">
          <span className="om-year">{it.annee}</span>
          {trend && <span className="om-trend">{trend}</span>}
          <span className={`om-fiab om-fiab-${it.fiab}`} title={f.d}>{f.t}</span>
        </div>
      </header>

      {it.serie && (
        <figure>
          <figcaption>{it.uniteSerie ?? it.unite}</figcaption>
          <Chart titre={it.titre} serie={it.serie} unite={it.uniteSerie ?? it.unite} mode={it.graphe} decimales={it.decimales} />
        </figure>
      )}

      {it.parts && <Parts titre={it.parts.titre} items={it.parts.items} />}

      {it.note && <p className="om-note">{it.note}</p>}

      {hasTable && (
        <details className="om-details">
          <summary>Voir le tableau</summary>
          {serieRows && (
            <div className="om-tablewrap">
              <table>
                <thead><tr><th>{typeof it.serie![0][0] === "string" ? "Période" : "Année"}</th><th>{it.uniteSerie ?? it.unite}</th></tr></thead>
                <tbody>{serieRows.map((r) => <tr key={r[0]}><td>{r[0]}</td><td className="om-r">{r[1]}</td></tr>)}</tbody>
              </table>
            </div>
          )}
          {it.table && (
            <div className="om-tablewrap">
              {it.table.titre && <p className="om-sub">{it.table.titre}</p>}
              <table>
                <thead><tr>{it.table.cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
                <tbody>{it.table.rows.map((r, i) => (
                  <tr key={i}>{r.map((c, j) => <td key={j} className={j > 0 && it.table!.cols.length > 2 ? "om-r" : ""}>{c}</td>)}</tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </details>
      )}

      <footer className="om-src">
        <span>Sources : </span>
        {it.src.map((k, i) => SRC[k] ? (
          <span key={k}>
            <a href={SRC[k].u} target="_blank" rel="noopener noreferrer">{SRC[k].n}</a>
            {i < it.src.length - 1 ? " ; " : ""}
          </span>
        ) : null)}
        {it.ref && <span> — {it.ref}</span>}
      </footer>
    </article>
  );
}

/* --------------------------------------------------------------------------
   PAGE
   -------------------------------------------------------------------------- */
export default function ObservatoireMondial() {
  const [sec, setSec] = useState<string>("all");
  const [q, setQ] = useState("");

  const total = SECTIONS.reduce((a, s) => a + s.items.length, 0);

  const visible = useMemo(() => {
    const nq = norm(q.trim());
    return SECTIONS
      .filter((s) => sec === "all" || s.id === sec)
      .map((s) => ({ ...s, items: s.items.filter((it) => !nq || norm(it.titre).includes(nq)) }))
      .filter((s) => s.items.length > 0);
  }, [sec, q]);

  const shown = visible.reduce((a, s) => a + s.items.length, 0);

  return (
    <div className="om">
      <style>{CSS}</style>

      <header className="om-top">
        <h1>Observatoire mondial</h1>
        <p className="om-lead">
          {total} indicateurs sur l’alimentation, les sols, les déchets, l’énergie, les océans, l’air, les ressources et les conséquences climatiques.
          Chaque fiche indique l’année de la donnée, sa fiabilité et ses sources.
        </p>

        <div className="om-tools">
          <label className="om-search">
            <span className="om-sr">Rechercher un indicateur</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher : charbon, corail, PM2,5…" />
          </label>
          <nav className="om-tabs" aria-label="Sections">
            <button type="button" aria-pressed={sec === "all"} onClick={() => setSec("all")}>Toutes ({total})</button>
            {SECTIONS.map((s) => (
              <button key={s.id} type="button" aria-pressed={sec === s.id} onClick={() => setSec(s.id)} title={s.titre}>
                {s.id}. {s.titre.split(" ")[0]} ({s.items.length})
              </button>
            ))}
          </nav>
        </div>

        <dl className="om-key">
          <dt>Lecture des fiches</dt>
          <dd><span className="om-fiab om-fiab-m">Donnée mesurée</span> statistique officielle</dd>
          <dd><span className="om-fiab om-fiab-e">Estimation</span> modélisation publiée, révisable</dd>
          <dd><span className="om-fiab om-fiab-o">Ordre de grandeur</span> sources divergentes</dd>
        </dl>
      </header>

      <main>
        {shown === 0 && <p className="om-empty">Aucun indicateur ne correspond à « {q} ». Essayez un autre mot, par exemple « gaz », « sols » ou « récifs ».</p>}
        {visible.map((s) => (
          <section key={s.id} className="om-section" aria-labelledby={`sec-${s.id}`}>
            <h2 id={`sec-${s.id}`}>{s.id}. {s.titre}</h2>
            <p className="om-intro">{s.intro}</p>
            <div className="om-grid-cards">
              {s.items.map((it) => <Card key={it.id} it={it} />)}
            </div>
          </section>
        ))}
      </main>

      <footer className="om-foot">
        <p>
          Compilation : {DATE_COMPILATION}. Les valeurs sont arrondies et correspondent à la dernière année disponible lors de la compilation.
          Les sources publient des révisions régulières : avant publication, vérifiez chaque chiffre sur le site de la source citée,
          surtout pour les fiches marquées « Estimation » ou « Ordre de grandeur ».
        </p>
        <p>Abréviations : Mt = million de tonnes ; Gt = milliard de tonnes ; Md = milliard ; Mha = million d’hectares ; TWh = térawattheure ; EJ = exajoule ; ZJ = zettajoule.</p>
      </footer>
    </div>
  );
}

/* --------------------------------------------------------------------------
   STYLES
   -------------------------------------------------------------------------- */
const CSS = `
.om{--ink:#12303a;--muted:#4f646c;--bg:#f2f5f5;--card:#fff;--line:#d3dcde;--accent:#0f6b7a;--accent-soft:#dcebee;--warn:#b3402f;--amber:#8a5d00;
  font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:var(--bg);line-height:1.5;padding:clamp(16px,4vw,40px);max-width:1280px;margin:0 auto;box-sizing:border-box}
.om *{box-sizing:border-box}
.om h1,.om h2,.om h3{font-family:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;font-weight:700;margin:0;letter-spacing:-.01em}
.om h1{font-size:clamp(2rem,5vw,3rem);line-height:1.05}
.om h2{font-size:1.6rem;margin-bottom:.25rem;scroll-margin-top:12px}
.om h3{font-size:1.08rem;line-height:1.25}
.om-lead{max-width:68ch;color:var(--muted);margin:.75rem 0 1.25rem;font-size:1.02rem}
.om-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.om-tools{display:flex;flex-direction:column;gap:12px}
.om-search input{width:100%;max-width:520px;padding:10px 12px;border:1px solid var(--line);border-radius:6px;font:inherit;background:#fff;color:var(--ink)}
.om-search input:focus-visible,.om-tabs button:focus-visible,.om-details summary:focus-visible,.om-src a:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.om-tabs{display:flex;flex-wrap:wrap;gap:8px}
.om-tabs button{font:inherit;font-size:.9rem;padding:7px 12px;border:1px solid var(--line);background:#fff;color:var(--ink);border-radius:6px;cursor:pointer}
.om-tabs button[aria-pressed="true"]{background:var(--ink);color:#fff;border-color:var(--ink)}
.om-key{display:flex;flex-wrap:wrap;gap:6px 18px;margin:18px 0 0;font-size:.85rem;color:var(--muted)}
.om-key dt{font-weight:600;color:var(--ink)}
.om-key dd{margin:0}
.om-section{margin-top:44px}
.om-intro{color:var(--muted);margin:0 0 18px;max-width:70ch}
.om-grid-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr));gap:18px;align-items:start}
.om-card{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:18px;display:flex;flex-direction:column;gap:14px}
.om-value{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 10px;margin-top:8px}
.om-num{font-family:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;font-size:2rem;font-weight:700;line-height:1;white-space:nowrap;color:var(--accent)}
.om-unit{font-size:.92rem;color:var(--muted)}
.om-meta{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;margin-top:8px;font-size:.82rem}
.om-year{color:var(--muted)}
.om-trend{color:var(--ink);font-weight:600}
.om-fiab{display:inline-block;padding:1px 8px;border-radius:99px;font-size:.76rem;font-weight:600;border:1px solid transparent}
.om-fiab-m{background:#dcebee;color:#0b4f5b;border-color:#b6d3d9}
.om-fiab-e{background:#f5ecd6;color:#6e4a00;border-color:#e3d1a0}
.om-fiab-o{background:#f4dedb;color:#8a2f21;border-color:#e2b8b1}
.om figure{margin:0}
.om figcaption{font-size:.78rem;color:var(--muted);margin-bottom:2px}
.om-chart{width:100%;height:auto;display:block;overflow:visible}
.om-grid{stroke:var(--line);stroke-width:1}
.om-axis{font-size:11px;fill:var(--muted);font-family:system-ui,sans-serif}
.om-tip{font-size:12.5px;font-weight:600;fill:var(--ink);font-family:system-ui,sans-serif}
.om-bar{fill:var(--accent)}
.om-proj{fill:var(--accent);opacity:.45;stroke:var(--accent);stroke-dasharray:4 3}
.om-line{fill:none;stroke:var(--accent);stroke-width:2.5;stroke-linejoin:round;stroke-linecap:round}
.om-dash{stroke-dasharray:6 5;opacity:.7}
.om-dot{fill:#fff;stroke:var(--accent);stroke-width:2}
.om-dotproj{stroke-dasharray:2 2}
.om-sub{font-size:.85rem;font-weight:600;margin:0 0 6px}
.om-stack{display:flex;height:16px;border-radius:4px;overflow:hidden;background:var(--line)}
.om-stack span{display:block;min-width:2px}
.om-legend{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:4px;font-size:.86rem}
.om-legend li{display:grid;grid-template-columns:12px 1fr auto;gap:8px;align-items:center}
.om-legend i{width:12px;height:12px;border-radius:3px;display:block}
.om-legend b{font-variant-numeric:tabular-nums}
.om-note{margin:0;font-size:.88rem;color:var(--muted)}
.om-details summary{cursor:pointer;font-size:.88rem;font-weight:600;color:var(--accent)}
.om-details[open] summary{margin-bottom:8px}
.om-tablewrap{overflow-x:auto;margin-bottom:10px}
.om table{width:100%;border-collapse:collapse;font-size:.85rem}
.om th,.om td{padding:5px 8px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
.om th{font-weight:600;background:#f6f8f8}
.om td.om-r{text-align:right;font-variant-numeric:tabular-nums}
.om-src{font-size:.78rem;color:var(--muted);border-top:1px solid var(--line);padding-top:10px;margin-top:auto}
.om-src a{color:var(--accent);text-decoration:underline;text-underline-offset:2px}
.om-empty{margin-top:32px;color:var(--muted)}
.om-foot{margin-top:56px;padding-top:18px;border-top:1px solid var(--line);font-size:.85rem;color:var(--muted);max-width:80ch}
@media (max-width:520px){.om-num{font-size:1.7rem}.om-card{padding:14px}}
`;
