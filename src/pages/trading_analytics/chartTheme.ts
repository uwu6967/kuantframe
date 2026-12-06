import { useMantineTheme } from "@mantine/core";
import { useEffect, useState } from "react";

/**
 * Chart.js draws on a canvas and cannot read CSS custom properties, so the Void Terminal
 * tokens (--kf-*, which follow the active theme's --qf-* colours) are resolved here.
 * Fallbacks are the Kuantframe Black values.
 */
export type ChartPalette = {
  text: string;
  textDim: string;
  textMute: string;
  grid: string;
  axis: string;
  surface: string;
  gold: string;
  positive: string;
  negative: string;
  profit: string;
  info: string;
  sale: string;
  purchase: string;
  trade: string;
  fontNum: string;
};

const TOKENS: Record<keyof ChartPalette, [string, string]> = {
  text: ["--kf-text", "#e4e4e7"],
  textDim: ["--kf-text-dim", "#a1a1aa"],
  textMute: ["--kf-text-mute", "#7c7c86"],
  grid: ["--kf-line-soft", "rgba(255, 255, 255, 0.05)"],
  axis: ["--kf-line-strong", "rgba(255, 255, 255, 0.17)"],
  surface: ["--kf-surface-0", "#000000"],
  gold: ["--kf-gold", "#d8b56a"],
  positive: ["--kf-positive", "#3ddc84"],
  negative: ["--kf-negative", "#ff5c6c"],
  profit: ["--kf-profit", "#b38cff"],
  info: ["--kf-info", "#5b9dff"],
  sale: ["--qf-transaction-type-sale", "#3ddc84"],
  purchase: ["--qf-transaction-type-purchase", "#ff5c6c"],
  trade: ["--qf-transaction-type-trade", "#5b9dff"],
  fontNum: ["--kf-font-num", "ui-monospace, Consolas, Menlo, monospace"],
};

const readPalette = (): ChartPalette => {
  const style = typeof window === "undefined" ? undefined : getComputedStyle(document.documentElement);
  const entries = Object.entries(TOKENS).map(([key, [token, fallback]]) => [key, style?.getPropertyValue(token).trim() || fallback]);
  return Object.fromEntries(entries) as ChartPalette;
};

/** Resolved chart colours; re-read after a theme change has been committed to the document. */
export const useChartPalette = (): ChartPalette => {
  const theme = useMantineTheme();
  const [palette, setPalette] = useState<ChartPalette>(readPalette);
  useEffect(() => {
    setPalette((previous) => {
      const next = readPalette();
      return (Object.keys(next) as (keyof ChartPalette)[]).every((key) => next[key] === previous[key]) ? previous : next;
    });
  }, [theme]);
  return palette;
};

/** Shared look of every chart on the page: mono ticks, soft grid, black hairline tooltip. */
export const chartChrome = (palette: ChartPalette) => {
  const tickFont = { family: palette.fontNum, size: 11 };
  return {
    tickFont,
    ticks: { color: palette.textMute, font: tickFont },
    grid: { color: palette.grid, drawTicks: false },
    border: { color: palette.axis },
    axisTitle: { color: palette.textMute, font: { size: 10, weight: 700 as const } },
    tooltip: {
      backgroundColor: palette.surface,
      borderColor: palette.axis,
      borderWidth: 1,
      cornerRadius: 2,
      padding: 10,
      boxWidth: 8,
      boxHeight: 8,
      boxPadding: 4,
      titleColor: palette.text,
      titleFont: { family: palette.fontNum, size: 12, weight: 700 as const },
      bodyColor: palette.textDim,
      bodyFont: { family: palette.fontNum, size: 12 },
    },
  };
};
