import { anomalyColor, anomalyTextColor } from './colors';

type YearlyAverage = {
    year: number;
    anomaly18501900: number;
    days: number;
    isPartialYear: boolean;
};

export default function AnnualAveragesTable({ years }: { years?: YearlyAverage[] }) {
    const rows = [...(years ?? [])].sort((a, b) => b.year - a.year).slice(0, 25);

    if (rows.length === 0) return null;

    return (
        <section className="mt-8">
            <h2 className="text-lg font-semibold">
                Moyennes annuelles des {rows.length} dernières années
            </h2>
            <p className="text-muted-foreground mb-3 text-sm">
                Anomalie par rapport à la période préindustrielle (1850-1900).
            </p>
            <div className="overflow-x-auto rounded-md border">
                <table className="w-full text-sm">
                    <thead className="bg-muted">
                        <tr>
                            <th scope="col" className="px-3 py-2 text-left font-medium">Année</th>
                            <th scope="col" className="px-3 py-2 text-right font-medium">Anomalie moyenne</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row) => (
                            <tr key={row.year} className="border-t">
                                <td className="px-3 py-1.5">
                                    {row.year}
                                    {row.isPartialYear && ` (en cours, ${row.days} jours)`}
                                </td>
                                <td
                                    className="px-3 py-1.5 text-right font-mono"
                                    style={{
                                        backgroundColor: anomalyColor(row.anomaly18501900),
                                        color: anomalyTextColor(row.anomaly18501900),
                                    }}
                                >
                                    {row.anomaly18501900 >= 0 ? '+' : ''}
                                    {row.anomaly18501900.toFixed(3)}&nbsp;°C
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
