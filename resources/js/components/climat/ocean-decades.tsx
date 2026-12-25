// Source : Met Office HadSST 4.2.0.0, moyennes annuelles mondiales.
// Moyennes par période, par rapport à 1850-1900. Valeurs fixes (jusqu'en 2025).
const LIGNES = [
    ['1961-1970', '+0,15 °C', '—', '—'],
    ['1971-1980', '+0,24 °C', '+0,09 °C', '+57 %'],
    ['1981-1990', '+0,42 °C', '+0,18 °C', '+74 %'],
    ['1991-2000', '+0,57 °C', '+0,15 °C', '+35 %'],
    ['2001-2010', '+0,70 °C', '+0,13 °C', '+24 %'],
    ['2011-2020', '+0,87 °C', '+0,17 °C', '+25 %'],
    ['2021-2025*', '+1,07 °C', '+0,20 °C', '+23 %'],
];

const TITRES = ['Période', 'Réchauffement depuis 1850-1900', 'Hausse sur la période précédente', 'Hausse en %'];

export default function OceanDecades() {
    return (
        <section>
            <h2 className="text-lg font-semibold">Réchauffement de la surface des océans par décennie</h2>
            <p className="text-muted-foreground mb-3 text-sm">
                Température de surface de la mer par rapport à la période 1850-1900.
            </p>
            <div className="overflow-x-auto rounded-md border">
                <table className="w-full text-sm">
                    <thead className="bg-muted">
                        <tr>
                            {TITRES.map((titre) => (
                                <th key={titre} scope="col" className="px-3 py-2 text-left font-medium">
                                    {titre}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {LIGNES.map((ligne) => (
                            <tr key={ligne[0]} className="border-t">
                                {ligne.map((cellule, i) => (
                                    <td key={i} className="px-3 py-1.5">{cellule}</td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className="text-muted-foreground mt-2 text-xs">
                * Cinq ans seulement. Le pourcentage mesure la hausse du réchauffement accumulé par
                rapport à la période précédente, et non de la température de l’eau.
            </p>
            <p className="text-muted-foreground mt-1 text-xs">
                Source : Met Office Hadley Centre, HadSST 4.2 (Open Government Licence v3). Calculs de l’observatoire.{' '}
                <a className="underline" href="https://www.metoffice.gov.uk/hadobs/hadsst4/data/download.html">
                    Données
                </a>
            </p>
        </section>
    );
}
