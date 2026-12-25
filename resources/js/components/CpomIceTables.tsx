import React, { useEffect, useMemo, useState } from "react";

type Measure = "mass" | "thickness" | "volume";

type CpomRow = {
    date: string;
    value: number | null;
    extent: number | null;
};

const BASINS = [
    { id: "00", name: "Arctique — tous les bassins" },
    { id: "01", name: "Bassin amérasien" },
    { id: "02", name: "Bassin eurasien" },
    { id: "03", name: "Archipel canadien" },
    { id: "04", name: "Baies d'Hudson et de Foxe" },
    { id: "05", name: "Baie de Baffin" },
    { id: "06", name: "Mer du Groenland" },
    { id: "07", name: "Mer d'Islande" },
    { id: "08", name: "Mer de Norvège — fichier non fourni" },
    { id: "09", name: "Mer de Barents" },
    { id: "10", name: "Mer Blanche" },
    { id: "11", name: "Mer de Kara" },
    { id: "12", name: "Mers du plateau sibérien" },
    { id: "13", name: "Mer de Béring" },
    { id: "14", name: "Mer d'Okhotsk" },
    { id: "15", name: "Mer Baltique et golfes" },
    { id: "16", name: "Golfe du Saint-Laurent et Nouvelle-Écosse" },
    { id: "17", name: "Mer du Labrador" },
] as const;

const MEASURES: { id: Measure; label: string; description: string }[] = [
    {
        id: "mass",
        label: "Masse",
        description: "Valeur de masse telle que fournie dans le fichier CPOM.",
    },
    {
        id: "thickness",
        label: "Épaisseur",
        description: "Valeur d'épaisseur telle que fournie dans le fichier CPOM.",
    },
    {
        id: "volume",
        label: "Volume",
        description: "Valeur de volume telle que fournie dans le fichier CPOM.",
    },
];

function parseCsv(text: string): CpomRow[] {
    const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim() !== "");
    if (lines.length < 2) return [];

    const headers = lines[0].split(",").map((header) => header.trim());
    const dateIndex = headers.findIndex((header) => header.toLowerCase() === "date");
    const valueIndex = headers.findIndex((header) => header.toLowerCase() === "value");
    const extentIndex = headers.findIndex((header) => header.toLowerCase() === "sea_ice_extent_km2");

    if (dateIndex === -1 || valueIndex === -1) {
        throw new Error("Le CSV doit contenir les colonnes Date et Value.");
    }

    return lines.slice(1).map((line) => {
        const columns = line.split(",");
        const rawValue = columns[valueIndex]?.trim() ?? "";
        const rawExtent = extentIndex >= 0 ? columns[extentIndex]?.trim() ?? "" : "";
        const value = rawValue === "" || rawValue.toLowerCase() === "nan" ? null : Number(rawValue);
        const extent = rawExtent === "" || rawExtent.toLowerCase() === "nan" ? null : Number(rawExtent);

        return {
            date: columns[dateIndex]?.trim() ?? "",
            value: value !== null && Number.isFinite(value) ? value : null,
            extent: extent !== null && Number.isFinite(extent) ? extent : null,
        };
    }).filter((row) => row.date !== "").sort((a, b) => b.date.localeCompare(a.date));
}

function formatNumber(value: number, decimals = 2): string {
    return new Intl.NumberFormat("fr-CA", {
        maximumFractionDigits: decimals,
        minimumFractionDigits: 0,
    }).format(value);
}

export default function CpomIceTables() {
    const [basinId, setBasinId] = useState("00");
    const [measure, setMeasure] = useState<Measure>("volume");
    const [rows, setRows] = useState<CpomRow[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [yearFilter, setYearFilter] = useState("all");
    const [pageSize, setPageSize] = useState("50");

    const selectedBasin = BASINS.find((basin) => basin.id === basinId);
    const selectedMeasure = MEASURES.find((item) => item.id === measure)!;

    useEffect(() => {
        let cancelled = false;

        if (basinId === "08") {
            setRows([]);
            setError("Le fichier de la mer de Norvège (bassin 08) n'était pas présent dans les fichiers CPOM fournis.");
            setLoading(false);
            return;
        }

        async function loadCsv() {
            setLoading(true);
            setError("");
            setRows([]);

            const url = `/cpom/timeseries_${basinId}_${measure}.csv`;

            try {
                const response = await fetch(url, {
                    headers: { Accept: "text/csv,text/plain,*/*" },
                    cache: "no-store",
                });

                if (!response.ok) {
                    throw new Error(`Impossible de charger le fichier (${response.status} ${response.statusText}).`);
                }

                const csvText = await response.text();
                const parsedRows = parseCsv(csvText);

                if (!cancelled) {
                    setRows(parsedRows);
                    if (parsedRows.length === 0) {
                        setError("Le fichier a été chargé, mais il ne contient aucune observation exploitable.");
                    }
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err instanceof Error ? err.message : "Une erreur inconnue est survenue.");
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        loadCsv();
        return () => {
            cancelled = true;
        };
    }, [basinId, measure]);

    const years = useMemo(() => {
        return Array.from(new Set(rows.map((row) => row.date.slice(0, 4))))
            .filter((year) => /^\d{4}$/.test(year))
            .sort((a, b) => b.localeCompare(a));
    }, [rows]);

    const filteredRows = useMemo(() => {
        return yearFilter === "all"
            ? rows
            : rows.filter((row) => row.date.startsWith(yearFilter));
    }, [rows, yearFilter]);

    const latestRow = filteredRows[0];
    const visibleRows = pageSize === "all"
        ? filteredRows
        : filteredRows.slice(0, Number(pageSize));

    return (
        <section className="my-8 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-6 border-b border-slate-200 pb-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-700">
                    Observatoire climatique · Données satellitaires
                </p>
                <h2 className="mt-1 text-2xl font-bold text-slate-900">
                    Glaces de mer — Centre for Polar Observation and Modelling (CPOM)
                </h2>
                <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600">
                    Séries chronologiques de masse, d'épaisseur et de volume de la glace de mer,
                    selon les bassins géographiques disponibles dans les fichiers CPOM.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className="block">
                    <span className="mb-1 block text-sm font-semibold text-slate-700">Bassin géographique</span>
                    <select
                        value={basinId}
                        onChange={(event) => {
                            setBasinId(event.target.value);
                            setYearFilter("all");
                        }}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                    >
                        {BASINS.map((basin) => (
                            <option key={basin.id} value={basin.id}>
                                {basin.id} — {basin.name}
                            </option>
                        ))}
                    </select>
                </label>

                <label className="block">
                    <span className="mb-1 block text-sm font-semibold text-slate-700">Indicateur</span>
                    <select
                        value={measure}
                        onChange={(event) => setMeasure(event.target.value as Measure)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                    >
                        {MEASURES.map((item) => (
                            <option key={item.id} value={item.id}>{item.label}</option>
                        ))}
                    </select>
                </label>
            </div>

            <p className="mt-3 text-xs text-slate-500">{selectedMeasure.description}</p>

            {loading && (
                <div className="my-6 rounded-lg bg-slate-50 px-4 py-6 text-center text-sm text-slate-600" role="status">
                    Chargement des données CPOM…
                </div>
            )}

            {!loading && error && (
                <div className="my-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="alert">
                    <p className="font-semibold">Données indisponibles</p>
                    <p className="mt-1">{error}</p>
                    {basinId !== "08" && (
                        <p className="mt-2 text-xs">
                            Vérifiez que le fichier existe dans <code className="rounded bg-amber-100 px-1">public/cpom/</code> et
                            qu'il est accessible à l'adresse <code className="rounded bg-amber-100 px-1">/cpom/timeseries_{basinId}_{measure}.csv</code>.
                        </p>
                    )}
                </div>
            )}

            {!loading && !error && (
                <>
                    <div className="my-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Bassin sélectionné</p>
                            <p className="mt-1 font-semibold text-slate-900">{selectedBasin?.name}</p>
                        </div>
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Observations affichables</p>
                            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">{formatNumber(filteredRows.length, 0)}</p>
                        </div>
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Dernière observation</p>
                            <p className="mt-1 text-lg font-bold tabular-nums text-slate-900">
                                {latestRow?.date ?? "—"}
                            </p>
                            <p className="text-sm text-slate-600">
                                {latestRow?.value === null || latestRow?.value === undefined
                                    ? "Valeur indisponible"
                                    : formatNumber(latestRow.value, 4)}
                            </p>
                        </div>
                    </div>

                    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <label className="block">
                            <span className="mb-1 block text-sm font-semibold text-slate-700">Filtrer par année</span>
                            <select
                                value={yearFilter}
                                onChange={(event) => setYearFilter(event.target.value)}
                                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                            >
                                <option value="all">Toutes les années</option>
                                {years.map((year) => <option key={year} value={year}>{year}</option>)}
                            </select>
                        </label>

                        <label className="block">
                            <span className="mb-1 block text-sm font-semibold text-slate-700">Lignes à afficher</span>
                            <select
                                value={pageSize}
                                onChange={(event) => setPageSize(event.target.value)}
                                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                            >
                                <option value="25">25</option>
                                <option value="50">50</option>
                                <option value="100">100</option>
                                <option value="all">Toutes</option>
                            </select>
                        </label>
                    </div>

                    <div className="overflow-x-auto rounded-lg border border-slate-200">
                        <table className="min-w-full divide-y divide-slate-200 text-sm">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th scope="col" className="px-4 py-3 text-left font-semibold text-slate-700">Date</th>
                                    <th scope="col" className="px-4 py-3 text-right font-semibold text-slate-700">
                                        {selectedMeasure.label} · valeur source
                                    </th>
                                    <th scope="col" className="px-4 py-3 text-right font-semibold text-slate-700">
                                        Étendue de glace (km²)
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {visibleRows.map((row, index) => (
                                    <tr key={`${row.date}-${index}`} className="hover:bg-slate-50">
                                        <td className="whitespace-nowrap px-4 py-2.5 text-slate-700">{row.date}</td>
                                        <td className="whitespace-nowrap px-4 py-2.5 text-right font-medium tabular-nums text-slate-900">
                                            {row.value === null ? "—" : formatNumber(row.value, 4)}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums text-slate-600">
                                            {row.extent === null ? "—" : formatNumber(row.extent, 2)}
                                        </td>
                                    </tr>
                                ))}
                                {visibleRows.length === 0 && (
                                    <tr>
                                        <td colSpan={3} className="px-4 py-8 text-center text-slate-500">
                                            Aucune observation pour ce filtre.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <p className="mt-3 text-xs text-slate-500">
                        Affichage de {formatNumber(visibleRows.length, 0)} observation(s) sur {formatNumber(filteredRows.length, 0)}.
                        Les unités de masse, d'épaisseur et de volume doivent être confirmées à partir des métadonnées officielles
                        du jeu de données CPOM avant leur publication.
                    </p>
                </>
            )}
        </section>
    );
}
