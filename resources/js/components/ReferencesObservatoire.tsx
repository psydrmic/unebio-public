import React from "react";

type Section = {
  id: string;
  titre: string;
  colonnes: string[];
  lignes: string[][];
};

const SECTIONS: Section[] = [
  {
    id: "temperatures",
    titre: "1. Températures et climat",
    colonnes: ["Organisme", "Publication ou base de données", "Utilisation", "Lien"],
    lignes: [
      ["Copernicus Climate Change Service (C3S), ECMWF", "ERA5 / Climate Pulse", "Anomalie quotidienne, moyennes, records", "https://sites.ecmwf.int/data/climatepulse/data/series/era5_daily_series_2t_global.csv"],
      ["NASA", "CERES EBAF-TOA, édition 4.2.1 (Loeb et collaborateurs, 2018, doi:10.1175/JCLI-D-17-0208.1)", "Déséquilibre énergétique de la Terre", ""],
      ["Projet earthindicators", "Fichier de moyennes mondiales mensuelles", "Déséquilibre énergétique", "https://github.com/tsjuri/earthindicators"],
      ["Organisation météorologique mondiale (OMM)", "Relevés de stations", "Températures maximales supérieures à 48 °C", ""],
      ["Grant Foster et Stefan Rahmstorf (2025)", "Préprint sur l'accélération du réchauffement", "Années de franchissement des seuils", ""],
      ["Leon Simons", "Extrapolation linéaire", "Seuils au-delà de +1,5 °C", ""],
      ["GIEC", "AR6, Groupe de travail I", "Précipitations extrêmes, vagues de chaleur", ""],
      ["OMM", "État du climat mondial", "Année 2024 au-dessus de +1,5 °C, désertification", ""],
    ],
  },
  {
    id: "oceans-gaz-nature",
    titre: "2. Océans, gaz et nature",
    colonnes: ["Organisme", "Publication ou base de données", "Utilisation", "Lien"],
    lignes: [
      ["NOAA", "OISST v2.1", "Niño 3.4 quotidien", ""],
      ["Climate Dashboard (hausfath)", "Projet open source, licence MIT, fichier enso_plume_oni.csv", "Niño 3.4, RONI, prévisions ONI", "https://github.com/hausfath/climate-dashboard"],
      ["Met Office Hadley Centre", "HadSST 4.2 (Open Government Licence v3)", "Réchauffement des océans par décennie", ""],
      ["NOAA Global Monitoring Laboratory (Xin Lan ; Ralph Keeling, Scripps)", "Tendances des gaz à effet de serre", "CO₂, CH₄, N₂O, SF₆, hausse annuelle du CO₂", "https://gml.noaa.gov/ccgg/trends/"],
      ["NOAA Global Monitoring Laboratory", "Données de CO₂ de Mauna Loa", "Hausse annuelle du CO₂", "https://gml.noaa.gov/ccgg/trends/data.html"],
      ["Banque mondiale, d'après la FAO (CC BY 4.0)", "Indicateurs du développement dans le monde", "Superficie forestière", "https://data.worldbank.org/indicator/AG.LND.FRST.K2"],
      ["NOAA / NESDIS / STAR", "Laboratory for Satellite Altimetry", "Niveau moyen des océans", "https://www.star.nesdis.noaa.gov/sod/lsa/SeaLevelRise/LSA_SLR_timeseries_global.php"],
      ["NSIDC", "Sea Ice Index, version 4", "Banquise arctique et antarctique", "https://nsidc.org/data/g02135"],
      ["CPOM (Centre for Polar Observation and Modelling)", "Séries de masse, d'épaisseur et de volume de la glace de mer", "Glaces de mer, données satellitaires", ""],
    ],
  },
  {
    id: "biodiversite",
    titre: "3. Biodiversité et nature",
    colonnes: ["Organisme", "Publication ou base de données", "Utilisation", "Lien"],
    lignes: [
      ["WWF, avec la Société zoologique de Londres (ZSL)", "Rapport Planète Vivante 2026, « L'espoir, une science prometteuse »", "Déclin des populations, espèces rétablies, financement", "https://www.wwf.fr/sites/default/files/2026-10/Rapport-Planete-Vivante-2026_0.pdf"],
      ["ZSL", "Living Planet Index (base de données et supplément technique 2026)", "Séries historiques, tendances par groupe", ""],
      ["UICN", "Liste rouge, statistiques, mise à jour du 3 décembre 2026", "Espèces menacées", ""],
      ["UICN", "Les oiseaux connaissent un déclin mondial (octobre 2025)", "Déclin des oiseaux", ""],
      ["Our World in Data", "Extinctions recensées depuis 1500", "Taux d'extinction", ""],
      ["Royal Society", "Past and future decline and extinction of species", "Taux d'extinction", ""],
      ["IPBES", "Rapport mondial sur la biodiversité", "Extinction et écosystèmes", ""],
      ["Science (2020)", "Meta-analysis reveals declines in terrestrial but increases in freshwater insect abundances", "Déclin des insectes", ""],
      ["Nature (2023)", "Ongoing declines for the world's amphibians in the face of emerging threats", "Déclin des amphibiens", ""],
      ["FAO", "The State of World Fisheries and Aquaculture 2024", "Stocks de poissons", ""],
    ],
  },
  {
    id: "limites-planetaires",
    titre: "4. Limites planétaires, horloge et dépassement",
    colonnes: ["Organisme", "Publication", "Utilisation"],
    lignes: [
      ["Institut de Potsdam (PIK), Planetary Boundaries Science (CC BY 4.0)", "Planetary Health Check 2025 ; communiqué du 21 septembre 2026", "Limites planétaires, seuil de 450 ppm"],
      ["Bulletin of the Atomic Scientists", "2026 Doomsday Clock Statement, 27 janvier 2026", "Horloge de l'Apocalypse"],
      ["Global Footprint Network", "Jour du dépassement", "Dépassement par pays"],
    ],
  },
  {
    id: "plastique",
    titre: "5. Pollution plastique",
    colonnes: ["Organisme", "Publication", "Lien"],
    lignes: [
      ["Programme des Nations unies pour l'environnement (PNUE), 2021", "From Pollution to Solution: A global assessment of marine litter and plastic pollution", "https://wedocs.unep.org/items/55ef106c-e065-4709-a5d5-429dc4557762"],
      ["PNUE (2023)", "Turning off the tap (publication plus récente mentionnée)", ""],
    ],
  },
  {
    id: "emissions-ges",
    titre: "6. Émissions de gaz à effet de serre",
    colonnes: ["Organisme", "Publication", "Utilisation"],
    lignes: [
      ["Global Carbon Budget 2025 (Friedlingstein et collaborateurs)", "Bilan mondial du carbone", "Émissions par habitant, cumulatives, destination du carbone"],
      ["FAO", "Émissions des systèmes agroalimentaires, 2001-2024 (FAOSTAT, novembre 2026)", "Agriculture, élevage, déforestation"],
      ["GIEC", "AR6, chapitre 2 : tendances et moteurs des émissions", "Transport, industrie, électricité"],
      ["GIEC", "AR6 : résumé à l'intention des décideurs", "Références sectorielles"],
      ["Agence internationale de l'énergie (AIE)", "Global Energy Review 2026", "Émissions énergétiques de 2025"],
      ["Our World in Data", "Émissions de CO₂ par habitant", "Comparaisons par pays"],
      ["EDGAR (Commission européenne, JRC)", "Inventaire mondial des émissions atmosphériques", "Émissions mondiales"],
    ],
  },
  {
    id: "petrole-energie",
    titre: "7. Pétrole et énergie",
    colonnes: ["Organisme", "Publication", "Utilisation", "Lien"],
    lignes: [
      ["Rystad Energy (26 août 2025), reprise par DieselNet", "Étude sur les réserves prouvées (données de 2024)", "Compteurs de pétrole 1P", "https://dieselnet.com/news/2025/08rystad.php"],
      ["Rystad Energy", "Tableau mondial des réserves pétrolières ; The shrinking discovery curve", "Réserves 1P, 2P, 2PC, 2PCX ; découvertes", ""],
      ["Oil & Gas Journal", "Réserves récupérables mondiales, 2023", "Évolution 2015-2024", ""],
      ["World Oil", "Analyse des réserves pétrolières, août 2025", "Évolution 2015-2024", ""],
      ["OPEP", "OPEC Annual Statistical Bulletin 2026 (29 avril 2026, Table 31)", "Réserves prouvées de pétrole brut", ""],
      ["Energy Institute", "Statistical Review of World Energy 2026", "Consommation, approvisionnement énergétique, charbon, gaz, nucléaire", ""],
      ["AIE", "Global Energy Review 2026, chapitre Oil", "Demande de pétrole", "https://www.iea.org/reports/global-energy-review-2026/oil"],
      ["OPEP", "Monthly Oil Market Report (via Statista)", "Demande mondiale de brut", "https://www.statista.com/statistics/271823/dailyglobal-crude-oil-demand-since-2006/"],
      ["EIA (États-Unis)", "Short-Term Energy Outlook", "Mises à jour mensuelles", "https://www.eia.gov/outlooks/steo/tables/pdf/3atab.pdf"],
      ["S&P Global Commodity Insights", "Global Hydrocarbon Liquids: Supply & Demand 2025 (figure 4, p. 10)", "Découvertes de pétrole", ""],
      ["AIE", "Oil 2024", "Découvertes par région", ""],
      ["EIA, via FRED (Federal Reserve Bank of St. Louis)", "Prix au comptant du Brent et du WTI", "Prix du pétrole", "https://fred.stlouisfed.org/series/DCOILBRENTEU"],
      ["EIA", "International Energy Statistics", "Production mondiale de pétrole par pays", ""],
      ["planete-energies.com (5ème Gauche)", "Infographie des produits issus d'un baril", "Produits d'un baril de pétrole", ""],
      ["Département de l'Énergie des États-Unis, AIE, Régie de l'énergie du Canada", "Publications techniques", "Ce qui manquerait sans pétrole (références précises à compléter)", ""],
    ],
  },
  {
    id: "ressources-minerales",
    titre: "8. Ressources minérales et économie mondiale",
    colonnes: ["Organisme", "Publication", "Utilisation"],
    lignes: [
      ["USGS", "Mineral Commodity Summaries 2026 et données statistiques 2026", "Production et réserves, ciment, phosphate, potasse"],
      ["AIE", "Global Critical Minerals Outlook 2026", "Minéraux stratégiques, recyclage"],
      ["World Steel Association", "World Steel in Figures 2026", "Production d'acier"],
      ["Geoscience Australia", "Tableau 6", "Réserves"],
      ["Our World in Data", "Production minière 1900-2025", "Durée théorique des réserves"],
      ["PNUE, Panel international des ressources", "Global Resources Outlook 2024", "Extraction mondiale de matières"],
      ["ONU", "Indicateurs des objectifs de développement durable 2026", "Empreinte matérielle"],
      ["PNUE", "Sand and Sustainability", "Sable et gravier"],
      ["OCDE", "Global Plastics Outlook", "Plastiques et recyclage"],
      ["Circle Economy", "Circularity Gap Report 2025", "Taux de circularité"],
      ["Fonds monétaire international (FMI)", "Fossil Fuel Subsidies, mise à jour 2025", "Subventions aux combustibles fossiles"],
      ["Global Material Flows Database", "Base de données", "Extraction par habitant"],
    ],
  },
  {
    id: "centres-de-donnees",
    titre: "9. Centres de données",
    colonnes: ["Organisme", "Publication", "Utilisation"],
    lignes: [
      ["AIE", "Energy and AI (2025) ; Key Questions on Energy and AI (2026) ; World Energy Outlook 2026", "Électricité, émissions, matériaux"],
      ["Rystad Energy", "Tech Thirst (8 septembre 2026)", "Consommation d'eau"],
      ["McKinsey", "Global Materials Perspective 2025", "Matériaux par MW"],
      ["Uptime Institute", "Global Data Center Survey", "PUE"],
      ["International Data Center Authority (IDCA)", "Global Data Center Report 2026", "Puissance et capacité"],
    ],
  },
  {
    id: "eau-douce",
    titre: "10. Eau douce",
    colonnes: ["Organisme", "Publication", "Utilisation"],
    lignes: [
      ["USGS", "Répartition de l'eau sur Terre", "Volumes d'eau"],
      ["FAO", "AQUASTAT", "Prélèvements par pays"],
      ["UNESCO", "World Water Development Report (WWDR)", "Prélèvements, stress hydrique"],
      ["ONU", "ODD 6", "Accès à l'eau et à l'assainissement"],
      ["ONU-Eau", "Eaux usées (2022)", "Eaux usées domestiques et industrielles"],
      ["NASA", "GRACE et GRACE-FO", "Nappes phréatiques"],
      ["OMS", "Eau, assainissement et hygiène", "Accès à l'eau potable"],
      ["Convention de Ramsar", "Global Wetland Outlook 2025", "Zones humides"],
      ["Science (2023)", "Étude sur les lacs et réservoirs (1992-2020)", "Assèchement des lacs"],
      ["Our World in Data", "Données sur l'eau", "Compléments"],
    ],
  },
  {
    id: "cryosphere",
    titre: "11. Cryosphère",
    colonnes: ["Organisme", "Publication", "Utilisation"],
    lignes: [
      ["WGMS (World Glacier Monitoring Service)", "Données sur les glaciers", "Glaciers mondiaux"],
      ["Copernicus", "Rapports sur les glaciers et les calottes", "Glaciers, Groenland, Antarctique"],
      ["Nature", "Publications sur la masse des glaciers", "Glaciers mondiaux"],
      ["NASA, IMBIE", "Bilan de masse des calottes", "Groenland, Antarctique"],
      ["NSIDC, NOAA", "Arctic Report Card", "Banquise 2025"],
      ["PIOMAS", "Volume de glace de mer", "Banquise"],
      ["GTN-P, ESA, Gouvernement du Canada, ESSD (2026)", "Données sur le pergélisol", "Couche active, températures"],
      ["Rutgers Global Snow Lab, NOAA, OMM", "Données sur la neige", "Couverture neigeuse 2025"],
    ],
  },
  {
    id: "pollution",
    titre: "12. Pollution de l'air, de l'eau et des sols",
    colonnes: ["Organisme", "Publication", "Utilisation"],
    lignes: [
      ["OMS", "Base de données sur la qualité de l'air ; lignes directrices sur la qualité de l'air (2021)", "Valeurs guides"],
      ["PNUE", "ODD 6.3.2 ; GEMS/Water", "Qualité des eaux"],
      ["SDG 6 Data", "Base de données", "Qualité des eaux"],
      ["Agence européenne pour l'environnement", "Données sur la pollution", "Contexte européen"],
      ["OCDE", "Microplastiques", "Unités et méthodes"],
      ["FAO", "Portail des sols", "Contamination des sols"],
      ["Convention de Stockholm", "Polluants organiques persistants", "Substances prioritaires"],
      ["Santé Canada", "Eau potable", "Objectif pour les PFAS"],
      ["US EPA", "Normes PFAS (2024) et propositions de 2026", "Références réglementaires"],
    ],
  },
  {
    id: "conflits",
    titre: "13. Guerres et conflits armés",
    colonnes: ["Organisme", "Publication", "Utilisation"],
    lignes: [
      ["UCDP (Uppsala Conflict Data Program)", "Données sur les conflits organisés", "Nombre de conflits et de guerres"],
      ["SIPRI", "Yearbook 2026 ; Military Expenditure Database", "Armements, dépenses militaires"],
      ["ACLED", "Conflict Index", "Violence politique"],
      ["Institute for Economics & Peace (IEP)", "Global Peace Index 2026", "Coût économique de la violence"],
      ["UNHCR", "Tendances à mi-année 2026", "Réfugiés, déplacés"],
      ["PRIO", "Conflict Trends 1946-2025", "Analyse historique"],
      ["ONU, OCHA", "Bureau de la coordination des affaires humanitaires", "Crises humanitaires"],
      ["CICR", "Comité international de la Croix-Rouge", "Droit humanitaire"],
      ["UNODA", "Désarmement des Nations Unies", "Armes nucléaires, traités"],
    ],
  },
  {
    id: "indicateurs",
    titre: "14. Observatoire mondial : 80 indicateurs",
    colonnes: ["Thème", "Sources"],
    lignes: [
      ["A. Agriculture et alimentation", "FAO (Cereal Supply and Demand Brief, FAOSTAT, SOFIA, plateforme sur les pertes et gaspillages, indice des prix des produits alimentaires) ; FAO et al. (SOFI) ; IFA (IFASTAT) ; PNUE (Food Waste Index Report 2024)"],
      ["B. Dégradation des sols", "Borrelli et al. (2017, Nature Communications ; 2020, PNAS) ; FAO / Partenariat mondial sur les sols (État des ressources en sols) ; UNCCD ; OMM ; IPBES (dégradation et restauration des terres, 2018) ; Sanderman et al. (2017, PNAS) ; Copernicus / JRC (Global Human Settlement Layer)"],
      ["C. Déchets et recyclage", "PNUE (Global Waste Management Outlook 2024) ; Banque mondiale (What a Waste 2.0) ; UNITAR / UIT (Global E-waste Monitor 2024) ; Convention de Bâle ; Fondation Ellen MacArthur (A New Textiles Economy, 2017) ; OMS (déchets liés aux soins de santé)"],
      ["D. Énergie", "Energy Institute (Statistical Review of World Energy) ; AIE ; Ember (Global Electricity Review) ; AIEA (PRIS) ; World Nuclear Association"],
      ["E. Océans et écosystèmes", "Copernicus Marine Service (Ocean State Report) ; NOAA PMEL ; Schmidtko et al. (2017, Nature) ; UICN (Ocean deoxygenation, 2019) ; Cheng et al. (Advances in Atmospheric Sciences) ; NOAA Coral Reef Watch ; GCRMN (Status of Coral Reefs of the World: 2020) ; Allen Coral Atlas ; Global Mangrove Watch ; Waycott et al. (2009, PNAS) ; FAO (SOFIA)"],
      ["F. Pollution atmosphérique", "HEI / IHME (State of Global Air) ; OMS ; CEDS (Hoesly et al., 2018) ; EDGAR (JRC) ; Bond et al. (2013, J. Geophys. Res.)"],
      ["G. Ressources supplémentaires", "USGS ; World Nuclear Association ; OCDE-AEN / AIEA (Uranium Red Book) ; FAO (statistiques des produits forestiers) ; PNUE (Panel international des ressources) ; Chatham House (Making Concrete Change, 2018) ; International Aluminium Institute"],
      ["H. Conséquences climatiques", "EM-DAT (CRED / UCLouvain) ; UNDRR / CRED (The Human Cost of Disasters 2000-2019) ; GWIS ; Andela et al. (2017, Science) ; Munich Re (NatCat Service) ; GIEC (AR6, Groupe de travail I) ; OMM ; IDMC (Global Report on Internal Displacement)"],
    ],
  },
];

const estLien = (valeur: string) => /^https?:\/\//.test(valeur);

const styles: Record<string, React.CSSProperties> = {
  section: { marginTop: "3rem" },
  titre: { fontSize: "1.6rem", marginBottom: "0.5rem" },
  intro: { maxWidth: "70ch", lineHeight: 1.6, marginBottom: "1.5rem" },
  sousTitre: { fontSize: "1.15rem", margin: "2rem 0 0.75rem" },
  conteneur: { overflowX: "auto", border: "1px solid rgba(128,128,128,0.35)" },
  table: { borderCollapse: "collapse", width: "100%", fontSize: "0.9rem" },
  th: {
    textAlign: "left",
    padding: "0.6rem 0.75rem",
    borderBottom: "2px solid rgba(128,128,128,0.5)",
    whiteSpace: "nowrap",
  },
  td: {
    padding: "0.55rem 0.75rem",
    borderBottom: "1px solid rgba(128,128,128,0.25)",
    verticalAlign: "top",
    lineHeight: 1.45,
  },
  lien: { wordBreak: "break-all" },
};

function Tableau({ section }: { section: Section }) {
  return (
    <div style={styles.conteneur}>
      <table style={styles.table}>
        <caption style={{ position: "absolute", left: "-9999px" }}>{section.titre}</caption>
        <thead>
          <tr>
            {section.colonnes.map((colonne) => (
              <th key={colonne} scope="col" style={styles.th}>
                {colonne}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {section.lignes.map((ligne, i) => (
            <tr key={`${section.id}-${i}`}>
              {ligne.map((cellule, j) => (
                <td key={j} style={styles.td}>
                  {estLien(cellule) ? (
                    <a href={cellule} target="_blank" rel="noopener noreferrer" style={styles.lien}>
                      {cellule}
                    </a>
                  ) : (
                    cellule
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ReferencesObservatoire() {
  return (
    <section style={styles.section} aria-labelledby="references-titre">
      <h2 id="references-titre" style={styles.titre}>
        Références
      </h2>
      <p style={styles.intro}>
        Sources, publications et bases de données utilisées dans l'observatoire, classées par section.
        Les chiffres sont arrondis et les sources publient des révisions régulières : vérifiez chaque
        valeur sur le site de l'organisme avant de la republier.
      </p>
      {SECTIONS.map((section) => (
        <div key={section.id} id={`references-${section.id}`}>
          <h3 style={styles.sousTitre}>{section.titre}</h3>
          <Tableau section={section} />
        </div>
      ))}
    </section>
  );
}
