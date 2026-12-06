import { TauriTypes } from "$types";
import { BarChartFinancialSummary } from "@components/DataDisplay/BarChartFinancialSummary";
import { Box, Select, Title } from "@mantine/core";
import { useState } from "react";
import { Bar } from "react-chartjs-2";
import ta from "../../TradingAnalytics.module.css";
import { chartChrome, useChartPalette } from "../../chartTheme";
import classes from "./WFGDPR.module.css";

export type YearlyChartSeries = {
  label: string;
  data: number[];
  /** Resolved CSS colour (the canvas cannot read custom properties). */
  color: string;
};

export type YearlyChartProps = {
  title: string;
  labels: string[];
  series: YearlyChartSeries[];
  years: string[];
  year: string | undefined;
  onYearChange: (year: string) => void;
  statistics: TauriTypes.FinancialReport | undefined;
};

/** Pick the year a report shows: the chosen one while it exists, otherwise the most recent year with data. */
export const resolveReportYear = (selected: string | undefined, years: string[]): string | undefined => {
  if (selected && years.includes(selected)) return selected;
  const sorted = [...years].sort();
  return sorted[sorted.length - 1];
};

/**
 * Month-by-month bar chart of one year of an account's history, as a Void Terminal panel:
 * head with the title and the year picker, chart well with an HTML legend, readout strip.
 */
export function YearlyChart({ title, labels, series, years, year, onYearChange, statistics }: YearlyChartProps) {
  const palette = useChartPalette();
  const chrome = chartChrome(palette);
  // Series switched off from the legend (index = series order).
  const [hidden, setHidden] = useState<boolean[]>([]);

  return (
    <Box className={`kf-panel ${ta.panel} ${classes.yearly}`} data-kf-quiet>
      <Box className={`kf-head ${ta.panelHead}`}>
        <span className="kf-diamond" />
        <Title order={4} className="kf-title">
          {title}
        </Title>
        <Select
          className={ta.headSelect}
          size="xs"
          w={92}
          allowDeselect={false}
          data={years}
          value={year ?? null}
          onChange={(value) => onYearChange(value || "")}
        />
      </Box>
      <Box className={`${ta.chart} ${classes.yearlyChart}`}>
        {series.length > 1 && (
          <div className={ta.legend}>
            {series.map((entry, index) => (
              <button
                type="button"
                key={entry.label}
                className={ta.legendKey}
                aria-pressed={!hidden[index]}
                style={{ ["--key" as string]: entry.color }}
                onClick={() => setHidden((prev) => series.map((_, i) => (i === index ? !prev[i] : !!prev[i])))}
              >
                {entry.label}
              </button>
            ))}
          </div>
        )}
        <div className={ta.chartCanvas}>
          <Bar
            options={{
              responsive: true,
              maintainAspectRatio: false,
              interaction: { mode: "index", intersect: false },
              scales: {
                x: {
                  grid: { display: false },
                  border: chrome.border,
                  ticks: {
                    ...chrome.ticks,
                    maxRotation: 0,
                    autoSkip: false,
                    // Short month names keep all twelve ticks on one line.
                    callback: (_, index) => (labels[index] || "").slice(0, 3).toUpperCase(),
                  },
                },
                y: {
                  beginAtZero: true,
                  grid: chrome.grid,
                  border: { display: false },
                  ticks: { ...chrome.ticks, padding: 8, precision: 0 },
                },
              },
              plugins: {
                legend: { display: false },
                tooltip: chrome.tooltip,
              },
            }}
            data={{
              labels,
              datasets: series.map((entry, index) => ({
                label: entry.label,
                data: entry.data,
                backgroundColor: entry.color,
                borderRadius: 1,
                maxBarThickness: 22,
                hidden: !!hidden[index],
              })),
            }}
          />
        </div>
      </Box>
      <Box className={classes.yearlyFoot}>
        <BarChartFinancialSummary statistics={statistics} />
      </Box>
    </Box>
  );
}
