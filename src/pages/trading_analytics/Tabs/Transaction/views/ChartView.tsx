import { TauriTypes } from "$types";
import { faChartLine } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslatePages } from "@hooks/useTranslate.hook";
import dayjs from "dayjs";
import { useMemo, useState } from "react";
import { Chart } from "react-chartjs-2";
import classes from "../../../TradingAnalytics.module.css";
import { chartChrome, useChartPalette } from "../../../chartTheme";

export type ChartViewProps = {
  transactions: TauriTypes.TransactionDto[];
  height?: number | string;
};

export function ChartView({ transactions, height = "100%" }: ChartViewProps) {
  const palette = useChartPalette();
  const chrome = chartChrome(palette);
  const useTranslate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslatePages(`trading_analytics.tabs.transaction.chart.${key}`, { ...context }, i18Key);

  // Series switched off from the legend (index = dataset order below).
  const [hidden, setHidden] = useState<boolean[]>([false, false, false]);

  const { labels, revenue, expenses, cumulative } = useMemo(() => {
    const byDay = new Map<string, { revenue: number; expenses: number }>();
    for (const transaction of transactions) {
      const day = dayjs(transaction.created_at).format("YYYY-MM-DD");
      const entry = byDay.get(day) || { revenue: 0, expenses: 0 };

      if (transaction.transaction_type === TauriTypes.TransactionType.Sale) entry.revenue += transaction.price;
      else if (transaction.transaction_type === TauriTypes.TransactionType.Purchase) entry.expenses += transaction.price;

      byDay.set(day, entry);
    }

    const labels = Array.from(byDay.keys()).sort();
    const revenue = labels.map((day) => byDay.get(day)!.revenue);
    const expenses = labels.map((day) => byDay.get(day)!.expenses);

    let running = 0;
    const cumulative = labels.map((_, index) => (running += revenue[index] - expenses[index]));

    return { labels, revenue, expenses, cumulative };
  }, [transactions]);

  const series = [
    { label: useTranslate("revenue"), color: palette.sale, kind: "bar" },
    { label: useTranslate("expenses"), color: palette.purchase, kind: "bar" },
    { label: useTranslate("cumulative_profit"), color: palette.profit, kind: "line" },
  ];
  const noData = useTranslate("no_data");
  const amountTitle = useTranslate("amount");

  if (labels.length === 0) {
    return (
      <div className={classes.chart} style={{ height }}>
        <div className={`kf-empty ${classes.chartEmpty}`}>
          <FontAwesomeIcon icon={faChartLine} />
          <span>{noData}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={classes.chart} style={{ height }}>
      <div className={classes.legend}>
        {series.map((entry, index) => (
          <button
            type="button"
            key={entry.label}
            className={classes.legendKey}
            data-kind={entry.kind}
            aria-pressed={!hidden[index]}
            style={{ ["--key" as string]: entry.color }}
            onClick={() => setHidden((prev) => prev.map((value, i) => (i === index ? !value : value)))}
          >
            {entry.label}
          </button>
        ))}
      </div>
      <div className={classes.chartCanvas}>
        <Chart
          type="bar"
          data={
            {
              labels,
              datasets: [
                {
                  type: "bar",
                  label: series[0].label,
                  data: revenue,
                  backgroundColor: series[0].color,
                  borderRadius: 1,
                  maxBarThickness: 18,
                  hidden: hidden[0],
                  order: 3,
                },
                {
                  type: "bar",
                  label: series[1].label,
                  data: expenses,
                  backgroundColor: series[1].color,
                  borderRadius: 1,
                  maxBarThickness: 18,
                  hidden: hidden[1],
                  order: 2,
                },
                {
                  type: "line",
                  label: series[2].label,
                  data: cumulative,
                  borderColor: series[2].color,
                  backgroundColor: series[2].color,
                  borderWidth: 2,
                  pointRadius: 0,
                  pointHoverRadius: 4,
                  pointHitRadius: 8,
                  tension: 0.3,
                  yAxisID: "y1",
                  hidden: hidden[2],
                  order: 1,
                },
              ],
            } as any
          }
          options={
            {
              responsive: true,
              maintainAspectRatio: false,
              interaction: { mode: "index", intersect: false },
              plugins: {
                legend: { display: false },
                tooltip: {
                  ...chrome.tooltip,
                  callbacks: {
                    label: (context: any) => `${context.dataset.label}: ${context.parsed.y.toLocaleString()}`,
                  },
                },
              },
              scales: {
                x: {
                  ticks: { ...chrome.ticks, maxRotation: 0, autoSkip: true, autoSkipPadding: 18 },
                  grid: { display: false },
                  border: chrome.border,
                },
                y: {
                  position: "left",
                  ticks: { ...chrome.ticks, padding: 8 },
                  grid: chrome.grid,
                  border: { display: false },
                  title: { display: true, text: amountTitle.toUpperCase(), ...chrome.axisTitle },
                },
                y1: {
                  position: "right",
                  ticks: { ...chrome.ticks, color: series[2].color, padding: 8 },
                  grid: { drawOnChartArea: false, drawTicks: false },
                  border: { display: false },
                  title: { display: true, text: series[2].label.toUpperCase(), ...chrome.axisTitle },
                },
              },
            } as any
          }
        />
      </div>
    </div>
  );
}
