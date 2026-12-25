/**
 * Formes correspondant exactement au JSON écrit par
 * exporter_donnees_json() dans scripts/climat/generer_climat.py et lu par
 * ClimatController::index() (app/Http/Controllers/ClimatController.php).
 * Toute évolution du schéma doit rester synchronisée des deux côtés.
 */

export type MovingAverage = {
    days: number;
    label: string;
    anomaly18501900: number;
};

export type YearlyAverage = {
    year: number;
    anomaly18501900: number;
    days: number;
    isPartialYear: boolean;
};

export type MonthlyPoint = {
    year: number;
    month: number;
    label: string;
    anomaly18501900: number;
    days: number;
};

export type DailyPoint = {
    date: string;
    anomaly18501900: number;
};

export type HottestMonth = {
    rank: number;
    year: number;
    month: number;
    label: string;
    anomaly18501900: number;
    days: number;
};

export type HottestDay = {
    rank: number;
    date: string;
    dateLabel: string;
    anomaly18501900: number;
};

export type ColdestDay = {
    date: string;
    dateLabel: string;
    anomaly18501900: number;
} | null;

export type ClimatData = {
    recentMonthlyAverages?: RecentMonthlyAverage[];
    hottestDays25?: HottestDay[];
    multiYearAverages?: MultiYearAverage[];
    seaLevel?: SeaLevel | null;
    seaIce?: SeaIce | null;
    yearToDate?: YearToDate | null;
    forestArea?: ForestArea | null;
    oilPrices?: OilPrices | null;
    co2Annual?: Co2Annual | null;
    greenhouseGases?: GreenhouseGas[] | null;
    nino34?: Nino34 | null;
    generatedAt: string;
    source: {
        url: string;
        provider: string;
        originalBaseline: string;
        displayedBaseline: string;
    };
    lastRecord: {
        date: string;
        dateLabel: string;
        anomaly9120: number;
        dailyOffset: number;
        anomaly18501900: number;
        status: string;
    };
    movingAverages: MovingAverage[];
    yearlyAverages: YearlyAverage[];
    monthly: MonthlyPoint[];
    dailyRecent: DailyPoint[];
    records: {
        hottestMonthsLast5Years: HottestMonth[];
        hottestDaysAllTime: HottestDay[];
        coldestDayLast365Days: ColdestDay;
    };
    methodology: {
        originalBaseline: string;
        displayedBaseline: string;
        offsetAnnualMean: number;
        offsetSinAmplitude: number;
        offsetCosAmplitude: number;
        formula: string;
        example: {
            date: string;
            dateLabel: string;
            dayOfYear: number;
            anomaly9120: number;
            offset: number;
            anomaly18501900: number;
        };
    };
    imageDescriptions: Record<string, string>;
    dataRange: {
        first: string;
        last: string;
        totalDays: number;
    };
};

export type ClimatImage = {
    url: string;
    key: string;
    description: string | null;
};

export type MultiYearAverage = {
    years: number;
    days: number;
    anomaly18501900: number;
};

export type RecentMonthlyAverage = {
    year: number;
    month: number;
    label: string;
    anomaly18501900: number;
    days: number;
};

export type Nino34 = {
    date: string;
    dateLabel: string;
    sst: number | null;
    anomaly: number | null;
    roni: number | null;
    anomalyWeekAgo: number | null;
};

export type GreenhouseGas = {
    id: 'co2' | 'ch4' | 'n2o' | 'sf6';
    value: number;
    unit: string;
    year: number;
    month: number;
    day: number | null;
    periodLabel: string;
    previousYear: number | null;
};

export type Co2AnnualEntry = {
    year: number;
    mean: number;
    change: number | null;
    changePct: number | null;
    accelPct: number | null;
};

export type Co2Annual = {
    series: Co2AnnualEntry[];
    decades: {
        start: number;
        end: number;
        avgChange: number;
        avgPct: number;
        count: number;
    }[];
    latest: Co2AnnualEntry;
    avgPctLast10: number;
    avgChangeLast10: number;
    max: Co2AnnualEntry;
    min: Co2AnnualEntry;
};

export type OilPriceSeries = {
    series: [string, number][];
    latest: { date: string; value: number };
    previous: { date: string; value: number } | null;
    monthAgo: number | null;
    yearAgo: number | null;
};

export type OilPrices = {
    brent?: OilPriceSeries;
    wti?: OilPriceSeries;
};

export type ForestWorldYear = {
    year: number;
    area: number;
    change: number | null;
    changePct: number | null;
};

export type ForestCountry = {
    code: string;
    name: string;
    area: number;
    year: number;
    share: number | null;
    areaFirst: number | null;
    changeFirst: number | null;
    changeFirstPct: number | null;
    yoyPct: number | null;
    avg10Pct: number | null;
};

export type ForestArea = {
    firstYear: number;
    year: number;
    world: {
        series: ForestWorldYear[];
        share: number | null;
        changeFirst: number | null;
        changeFirstPct: number | null;
        avg10Pct: number | null;
    };
    countries: ForestCountry[];
};

export type YearToDate = {
    year: number;
    mean: number;
    days: number;
    from: string;
    to: string;
    fromLabel: string;
    toLabel: string;
    previousYear: { year: number; mean: number; days: number } | null;
};

export type SeaLevel = {
    baselineYear: number;
    firstYear: number;
    latest: {
        level: number;
        endYear: number;
        endMonth: number;
        months: number;
    };
    trendAll: number;
    trendLast10: number;
    annual: {
        year: number;
        level: number;
        change: number | null;
        partial: boolean;
    }[];
    monthly: [number, number][];
};

export type SeaIcePole = {
    latest: {
        date: string;
        value: number;
        average: number | null;
        diff: number | null;
        diffPct: number | null;
        yearAgo: number | null;
        rank: number;
        rankOf: number;
    };
    chart: {
        year: number;
        current: (number | null)[];
        previous: (number | null)[];
        average: (number | null)[];
    };
    annual: {
        year: number;
        min: number;
        minDate: string;
        max: number;
        maxDate: string;
        partial: boolean;
    }[];
};

export type SeaIce = {
    arctic?: SeaIcePole;
    antarctic?: SeaIcePole;
};
