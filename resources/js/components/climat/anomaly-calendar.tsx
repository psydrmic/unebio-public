import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { anomalyColor, anomalyTextColor } from './colors';
import type { DailyPoint, MonthlyPoint } from './types';

type View = 'daily' | 'monthly';

function buildMonthGrid(
    year: number,
    month: number,
    valuesByDate: Map<string, number>,
) {
    // Semaines commençant le lundi, comme sur le reste du site (fr-CA).
    const first = new Date(Date.UTC(year, month - 1, 1));
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const firstWeekday = (first.getUTCDay() + 6) % 7;

    const cells: Array<{
        day: number;
        date: string;
        value: number | undefined;
    } | null> = [];

    for (let i = 0; i < firstWeekday; i++) cells.push(null);

    for (let day = 1; day <= daysInMonth; day++) {
        const date = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        cells.push({ day, date, value: valuesByDate.get(date) });
    }

    return cells;
}

const LEGEND_SAMPLES = [-0.5, 0.25, 0.9, 1.4, 2, 2.6];

export default function AnomalyCalendar({
    dailyRecent,
    monthly,
}: {
    dailyRecent: DailyPoint[];
    monthly: MonthlyPoint[];
}) {
    const { t } = useTranslation('climat');
    const [view, setView] = useState<View>('daily');
    const [detailsOpen, setDetailsOpen] = useState(true);

    const monthAbbr = t('calendar.monthAbbr', {
        returnObjects: true,
    }) as string[];

    const valuesByDate = useMemo(() => {
        const map = new Map<string, number>();
        for (const point of dailyRecent) {
            map.set(point.date, point.anomaly18501900);
        }
        return map;
    }, [dailyRecent]);

    const months = useMemo(() => {
        const seen = new Set<string>();
        const list: { year: number; month: number }[] = [];
        for (const point of dailyRecent) {
            const [y, m] = point.date.split('-');
            const key = `${y}-${m}`;
            if (!seen.has(key)) {
                seen.add(key);
                list.push({ year: Number(y), month: Number(m) });
            }
        }
        return list.sort((a, b) => b.year * 12 + b.month - (a.year * 12 + a.month));
    }, [dailyRecent]);

    const monthlyByYear = useMemo(() => {
        const map = new Map<number, (MonthlyPoint | undefined)[]>();
        for (const point of monthly) {
            const row =
                map.get(point.year) ??
                Array.from<MonthlyPoint | undefined>({ length: 12 });
            row[point.month - 1] = point;
            map.set(point.year, row);
        }
        return Array.from(map.entries()).sort(([a], [b]) => b - a);
    }, [monthly]);

    if (dailyRecent.length === 0 && monthly.length === 0) {
        return null;
    }

    return (
        <section>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold">
                        {t('calendar.title')}
                    </h2>
                    <p className="text-muted-foreground text-sm">
                        {t('calendar.subtitle')}
                    </p>
                </div>

                <ToggleGroup
                    type="single"
                    variant="outline"
                    value={view}
                    onValueChange={(value) => value && setView(value as View)}
                >
                    <ToggleGroupItem value="daily">
                        {t('calendar.dailyTab')}
                    </ToggleGroupItem>
                    <ToggleGroupItem value="monthly">
                        {t('calendar.monthlyTab')}
                    </ToggleGroupItem>
                </ToggleGroup>
            </div>

            <Card>
                <CardContent className="px-4 sm:px-6">
                    {view === 'daily' ? (
                        <div
                            className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
                            aria-hidden="true"
                        >
                            {months.map(({ year, month }) => (
                                <div
                                    key={`${year}-${month}`}
                                    className="shrink-0 snap-start"
                                >
                                    <p className="text-muted-foreground mb-1 text-center text-xs font-medium">
                                        {monthAbbr[month - 1]} {year}
                                    </p>
                                    <div className="grid grid-cols-7 gap-0.5">
                                        {buildMonthGrid(
                                            year,
                                            month,
                                            valuesByDate,
                                        ).map((cell, i) =>
                                            cell === null ? (
                                                <div
                                                    key={i}
                                                    className="size-3.5"
                                                />
                                            ) : (
                                                <div
                                                    key={i}
                                                    title={
                                                        cell.value !== undefined
                                                            ? `${cell.date} : ${cell.value >= 0 ? '+' : ''}${cell.value.toFixed(2)} °C`
                                                            : cell.date
                                                    }
                                                    className="size-3.5 rounded-sm"
                                                    style={{
                                                        backgroundColor:
                                                            cell.value !==
                                                            undefined
                                                                ? anomalyColor(
                                                                      cell.value,
                                                                  )
                                                                : 'var(--muted)',
                                                    }}
                                                />
                                            ),
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="overflow-x-auto" aria-hidden="true">
                            <table className="border-separate border-spacing-1">
                                <thead>
                                    <tr>
                                        <th />
                                        {monthAbbr.map((label) => (
                                            <th
                                                key={label}
                                                className="text-muted-foreground px-0.5 text-[10px] font-normal"
                                            >
                                                {label}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {monthlyByYear.map(([year, row]) => (
                                        <tr key={year}>
                                            <th
                                                scope="row"
                                                className="text-muted-foreground pr-2 text-right text-xs font-normal"
                                            >
                                                {year}
                                            </th>
                                            {row.map((point, i) => (
                                                <td key={i}>
                                                    {point ? (
                                                        <div
                                                            title={`${point.label} : ${point.anomaly18501900 >= 0 ? '+' : ''}${point.anomaly18501900.toFixed(2)} °C`}
                                                            className="size-4 rounded-sm"
                                                            style={{
                                                                backgroundColor:
                                                                    anomalyColor(
                                                                        point.anomaly18501900,
                                                                    ),
                                                            }}
                                                        />
                                                    ) : (
                                                        <div className="size-4" />
                                                    )}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div
                        className="mt-4 flex flex-wrap items-center gap-2 text-xs"
                        aria-hidden="true"
                    >
                        <span className="text-muted-foreground">
                            {t('calendar.legendCooler')}
                        </span>
                        {LEGEND_SAMPLES.map((value) => (
                            <span
                                key={value}
                                className="size-3.5 rounded-sm"
                                style={{
                                    backgroundColor: anomalyColor(value),
                                }}
                            />
                        ))}
                        <span className="text-muted-foreground">
                            {t('calendar.legendWarmer')}
                        </span>
                    </div>
                </CardContent>
            </Card>

            <Collapsible
                open={detailsOpen}
                onOpenChange={setDetailsOpen}
                className="mt-3"
            >
                <CollapsibleTrigger asChild>
                    <Button variant="outline" size="sm">
                        {detailsOpen
                            ? t('calendar.hideDetails')
                            : t('calendar.showDetails')}
                    </Button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <div className="mt-3 max-h-96 overflow-y-auto rounded-md border">
                        <table className="w-full text-sm">
                            <caption className="sr-only">
                                {t(
                                    view === 'daily'
                                        ? 'calendar.dailyTableCaption'
                                        : 'calendar.monthlyTableCaption',
                                )}
                            </caption>
                            <thead className="bg-muted sticky top-0">
                                <tr>
                                    <th
                                        scope="col"
                                        className="px-3 py-2 text-left font-medium"
                                    >
                                        {t('calendar.tableDate')}
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-3 py-2 text-right font-medium"
                                    >
                                        {t('calendar.tableAnomaly')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {(view === 'daily'
                                    ? [...dailyRecent].sort((a, b) => b.date.localeCompare(a.date)).map((p) => ({
                                          key: p.date,
                                          label: p.date,
                                          value: p.anomaly18501900,
                                      }))
                                    : [...monthly].sort((a, b) => b.year * 12 + b.month - (a.year * 12 + a.month)).map((p) => ({
                                          key: `${p.year}-${p.month}`,
                                          label: p.label,
                                          value: p.anomaly18501900,
                                      }))
                                ).map((row) => (
                                    <tr key={row.key} className="border-t">
                                        <td className="px-3 py-1.5">
                                            {row.label}
                                        </td>
                                        <td
                                            className="px-3 py-1.5 text-right font-mono"
                                            style={{
                                                backgroundColor: anomalyColor(row.value),
                                                color: anomalyTextColor(row.value),
                                            }}
                                        >
                                            {row.value >= 0 ? '+' : ''}
                                            {row.value.toFixed(3)}&nbsp;°C
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CollapsibleContent>
            </Collapsible>
        </section>
    );
}
