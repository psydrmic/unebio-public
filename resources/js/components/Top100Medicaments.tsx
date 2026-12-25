import React, { useMemo, useState } from "react";

// Source : ClinCalc DrugStats, Top 300 de 2024 (données MEPS, États-Unis), CC BY-SA 4.0
const SOURCE = "https://clincalc.com/DrugStats/Top300Drugs.aspx";

const CATEGORIES = {
  C: "Cœur et sang",
  D: "Diabète et poids",
  A: "Douleur et inflammation",
  P: "Santé mentale et sommeil",
  N: "Neurologie",
  R: "Respiration et allergies",
  G: "Digestion",
  I: "Infections",
  H: "Hormones",
  V: "Vitamines et minéraux",
  U: "Autres",
} as const;

type Cat = keyof typeof CATEGORIES;
// [nom, catégorie, action, ordonnances en millions] — l'ordre donne le rang
type Med = [string, Cat, string, number];

const MEDS: Med[] = [
  ["Atorvastatine", "C", "Abaisse le cholestérol (statine)", 115.7],
  ["Lévothyroxine", "H", "Remplace l’hormone thyroïdienne (hypothyroïdie)", 82.4],
  ["Metformine", "D", "Abaisse la glycémie (diabète de type 2)", 82.3],
  ["Amlodipine", "C", "Traite l’hypertension et l’angine", 71.3],
  ["Lisinopril", "C", "Hypertension et insuffisance cardiaque (IECA)", 66.7],
  ["Salbutamol", "R", "Dilate les bronches (asthme, MPOC)", 62.0],
  ["Losartan", "C", "Traite l’hypertension et protège les reins", 59.0],
  ["Métoprolol", "C", "Ralentit le cœur et abaisse la pression (bêtabloquant)", 58.2],
  ["Rosuvastatine", "C", "Abaisse le cholestérol", 53.7],
  ["Oméprazole", "G", "Réduit l’acidité de l’estomac (reflux, ulcères)", 49.8],
  ["Gabapentine", "N", "Douleur nerveuse et épilepsie", 46.8],
  ["Sertraline", "P", "Antidépresseur et anxiolytique (ISRS)", 44.6],
  ["Escitalopram", "P", "Dépression et anxiété (ISRS)", 41.8],
  ["Sémaglutide", "D", "Diabète de type 2 et perte de poids (GLP-1)", 40.9],
  ["Sels d’amphétamine", "P", "Traite le TDAH et la narcolepsie", 36.8],
  ["Pantoprazole", "G", "Réduit l’acidité de l’estomac", 34.9],
  ["Bupropion", "P", "Dépression et arrêt du tabac", 34.9],
  ["Hydrochlorothiazide", "C", "Diurétique contre l’hypertension", 32.0],
  ["Fluoxétine", "P", "Dépression et troubles obsessionnels", 29.5],
  ["Trazodone", "P", "Dépression, souvent utilisée pour le sommeil", 26.2],
  ["Montélukast", "R", "Prévient l’asthme et soulage les allergies", 25.8],
  ["Amoxicilline", "I", "Antibiotique contre les infections bactériennes", 25.0],
  ["Fluticasone", "R", "Corticostéroïde contre l’asthme et la rhinite", 22.9],
  ["Tamsulosine", "U", "Facilite la miction (grosse prostate)", 22.6],
  ["Apixaban", "C", "Anticoagulant : prévient les caillots et les AVC", 21.9],
  ["Simvastatine", "C", "Abaisse le cholestérol", 21.5],
  ["Insuline glargine", "D", "Insuline à longue durée d’action", 21.4],
  ["Empagliflozine", "D", "Élimine le sucre par l’urine ; protège cœur et reins", 20.8],
  ["Furosémide", "C", "Diurétique puissant contre la rétention d’eau", 20.1],
  ["Méloxicam", "A", "Anti-inflammatoire contre l’arthrite", 19.7],
  ["Hydrocodone + acétaminophène", "A", "Opioïde contre la douleur modérée à forte", 19.1],
  ["Tirzépatide", "D", "Diabète de type 2 et perte de poids", 18.7],
  ["Méthylphénidate", "P", "Traite le TDAH", 18.6],
  ["Duloxétine", "P", "Dépression, anxiété et douleur chronique", 17.9],
  ["Prednisone", "A", "Corticostéroïde : calme l’inflammation et l’immunité", 17.8],
  ["Carvédilol", "C", "Insuffisance cardiaque et hypertension", 17.1],
  ["Famotidine", "G", "Réduit l’acidité de l’estomac", 17.0],
  ["Ibuprofène", "A", "Soulage douleur, fièvre et inflammation", 16.9],
  ["Buspirone", "P", "Traite l’anxiété", 16.7],
  ["Venlafaxine", "P", "Dépression et anxiété", 16.3],
  ["Tramadol", "A", "Opioïde contre la douleur", 15.0],
  ["Chlorure de potassium", "V", "Corrige le manque de potassium", 14.9],
  ["Hydroxyzine", "R", "Antihistaminique : démangeaisons et anxiété", 14.9],
  ["Allopurinol", "A", "Prévient les crises de goutte", 14.9],
  ["Clopidogrel", "C", "Empêche les plaquettes de former des caillots", 14.6],
  ["Ergocalciférol (vitamine D2)", "V", "Corrige le manque de vitamine D", 14.5],
  ["Cétirizine", "R", "Antihistaminique contre les allergies", 14.4],
  ["Ondansétron", "G", "Prévient nausées et vomissements", 13.8],
  ["Cyclobenzaprine", "A", "Relâche les spasmes musculaires", 13.8],
  ["Spironolactone", "C", "Diurétique qui conserve le potassium", 13.4],
  ["Oxycodone", "A", "Opioïde contre la douleur forte", 13.4],
  ["Estradiol", "H", "Hormonothérapie (symptômes de la ménopause)", 12.9],
  ["Aspirine", "C", "Prévient les caillots ; soulage la douleur", 12.8],
  ["Glipizide", "D", "Stimule la production d’insuline", 12.8],
  ["Zolpidem", "P", "Somnifère contre l’insomnie", 12.7],
  ["Lamotrigine", "N", "Épilepsie et trouble bipolaire", 12.6],
  ["Alprazolam", "P", "Anxiété et panique (benzodiazépine)", 12.5],
  ["Citalopram", "P", "Antidépresseur (ISRS)", 12.5],
  ["Prégabaline", "N", "Douleur nerveuse, fibromyalgie, épilepsie", 12.2],
  ["Cholécalciférol (vitamine D3)", "V", "Soutient les os ; corrige la carence", 12.0],
  ["Clonazépam", "N", "Crises d’épilepsie et panique", 11.9],
  ["Azithromycine", "I", "Antibiotique, surtout respiratoire", 11.4],
  ["Pravastatine", "C", "Abaisse le cholestérol", 11.3],
  ["Valsartan", "C", "Hypertension et insuffisance cardiaque", 11.0],
  ["Ézétimibe", "C", "Réduit l’absorption du cholestérol", 10.7],
  ["Diclofénac", "A", "Anti-inflammatoire contre la douleur", 10.5],
  ["Insuline lispro", "D", "Insuline rapide prise aux repas", 10.4],
  ["Éthinylestradiol + noréthindrone", "H", "Contraceptif oral", 10.3],
  ["Propranolol", "C", "Pression, tremblements, prévention des migraines", 10.3],
  ["Latanoprost", "U", "Gouttes qui abaissent la pression de l’œil (glaucome)", 10.3],
  ["Aténolol", "C", "Hypertension et angine", 9.9],
  ["Lisdexamfétamine", "P", "TDAH et hyperphagie boulimique", 9.9],
  ["Doxycycline", "I", "Antibiotique : acné, infections, maladie de Lyme", 9.8],
  ["Amoxicilline + clavulanate", "I", "Antibiotique contre des bactéries résistantes", 9.7],
  ["Dulaglutide", "D", "Abaisse la glycémie (GLP-1 hebdomadaire)", 9.2],
  ["Lisinopril + hydrochlorothiazide", "C", "Association contre l’hypertension", 9.2],
  ["Lorazépam", "P", "Anxiété (benzodiazépine)", 9.1],
  ["Fluticasone + salmétérol", "R", "Inhalateur d’entretien (asthme, MPOC)", 9.0],
  ["Insuline asparte", "D", "Insuline rapide prise aux repas", 9.0],
  ["Célécoxib", "A", "Anti-inflammatoire contre l’arthrite", 8.9],
  ["Finastéride", "U", "Grosse prostate et calvitie", 8.8],
  ["Quétiapine", "P", "Schizophrénie et trouble bipolaire", 8.7],
  ["Clonidine", "C", "Hypertension ; aussi utilisée pour le TDAH", 8.4],
  ["Aripiprazole", "P", "Antipsychotique ; complément contre la dépression", 8.2],
  ["Céphalexine", "I", "Antibiotique : peau et voies urinaires", 8.2],
  ["Alendronate", "U", "Renforce les os (ostéoporose)", 8.2],
  ["Topiramate", "N", "Épilepsie et prévention des migraines", 8.1],
  ["Tizanidine", "N", "Diminue la raideur musculaire", 8.0],
  ["Dapagliflozine", "D", "Diabète, insuffisance cardiaque et rénale", 8.0],
  ["Oxycodone + acétaminophène", "A", "Opioïde contre la douleur", 8.0],
  ["Losartan + hydrochlorothiazide", "C", "Association contre l’hypertension", 7.7],
  ["Olmésartan", "C", "Traite l’hypertension", 7.7],
  ["Testostérone", "H", "Remplace la testostérone déficiente", 7.6],
  ["Amitriptyline", "P", "Dépression, douleur chronique, migraines", 7.5],
  ["Acide folique", "V", "Prévient la carence ; important en grossesse", 7.5],
  ["Rivaroxaban", "C", "Anticoagulant contre les caillots", 7.4],
  ["Fénofibrate", "C", "Abaisse les triglycérides", 7.4],
  ["Triamcinolone", "A", "Corticostéroïde (peau, articulations)", 7.3],
  ["Paroxétine", "P", "Dépression et anxiété (ISRS)", 7.2],
  ["Sulfate ferreux", "V", "Traite le manque de fer (anémie)", 7.1],
];

const normalize = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function Top100Medicaments() {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<Cat | "">("");

  const rows = useMemo(() => {
    const q = normalize(query);
    return MEDS.map((m, i) => ({ med: m, rank: i + 1 })).filter(
      ({ med }) =>
        (!cat || med[1] === cat) && normalize(med[0] + " " + med[2]).includes(q)
    );
  }, [query, cat]);

  const cell: React.CSSProperties = {
    padding: "10px 8px",
    borderBottom: "1px solid rgba(128,128,128,.3)",
    textAlign: "left",
    verticalAlign: "top",
  };
  const field: React.CSSProperties = {
    padding: 10,
    font: "inherit",
    borderRadius: 6,
    border: "1px solid #888",
  };

  return (
    <section style={{ maxWidth: 960, margin: "0 auto", padding: 16 }}>
      <h2>Les 100 médicaments les plus prescrits</h2>
      <p>
        Classement selon les ordonnances en pharmacie aux États-Unis en 2024. Information générale :
        ne remplace pas l’avis d’un médecin ou d’un pharmacien.
      </p>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input
          style={{ ...field, flex: 1, minWidth: 200 }}
          placeholder="Chercher un médicament ou un usage"
          aria-label="Chercher"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          style={field}
          aria-label="Catégorie"
          value={cat}
          onChange={(e) => setCat(e.target.value as Cat | "")}
        >
          <option value="">Toutes les catégories</option>
          {Object.entries(CATEGORIES).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      <p aria-live="polite">{rows.length} résultat(s)</p>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Rang", "Médicament", "Ce qu’il fait", "Ordonnances (M)"].map((h) => (
                <th key={h} style={cell}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ med: [nom, c, action, n], rank }) => (
              <tr key={nom}>
                <td style={cell}>{rank}</td>
                <td style={cell}>
                  <strong>{nom}</strong>
                  <div style={{ fontSize: 13, opacity: 0.7 }}>{CATEGORIES[c]}</div>
                </td>
                <td style={cell}>{action}</td>
                <td style={{ ...cell, minWidth: 110 }}>
                  {n.toLocaleString("fr-CA", { minimumFractionDigits: 1 })}
                  <div style={{ height: 6, width: `${(n / MEDS[0][3]) * 100}%`, background: "#2a7f8f" }} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p style={{ fontSize: 13 }}>
        Source : <a href={SOURCE}>ClinCalc DrugStats, Top 300 de 2024</a> (enquête MEPS), licence CC
        BY-SA 4.0. Les produits en vente libre sont sous-représentés.
      </p>
    </section>
  );
}
