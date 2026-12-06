import { TauriTypes, UserStatus } from "$types";
import { defaultVariantColorsResolver, parseThemeColor } from "@mantine/core";
import type { MantineColorsTuple, MantineThemeOverride, VariantColorsResolver } from "@mantine/core";

/**
 * "Void Terminal" gold. Index 8 is Mantine's default filled shade in the dark scheme,
 * so 5-8 all carry the structural gold (#d8b56a = --kf-gold) and 9 is the pressed tone.
 * Lighter steps feed the light / outline / subtle variants and link text.
 */
const kuantframeGold: MantineColorsTuple = ["#fbf6e6", "#f6ecc9", "#f3e3b3", "#ecd08c", "#e2c27a", "#d8b56a", "#d8b56a", "#d8b56a", "#d8b56a", "#c9a257"];

/**
 * The "light" variant is the design language's tint: 14% of the colour over whatever is
 * behind it, with the text in the colour itself (never a solid muted fill).
 * Every other variant stays Mantine's.
 */
const kuantframeVariantColorResolver: VariantColorsResolver = (input) => {
  const resolved = defaultVariantColorsResolver(input);
  if (input.variant !== "light") return resolved;
  const parsed = parseThemeColor({ color: input.color || input.theme.primaryColor, theme: input.theme });
  const base = parsed.isThemeColor ? `var(--mantine-color-${parsed.color}-${parsed.shade ?? 6})` : parsed.value;
  const text = parsed.isThemeColor ? `var(--mantine-color-${parsed.color}-${parsed.shade === undefined ? 4 : Math.min(parsed.shade, 5)})` : parsed.value;
  return {
    ...resolved,
    background: `color-mix(in srgb, ${base} 14%, transparent)`,
    hover: `color-mix(in srgb, ${base} 22%, transparent)`,
    color: text,
  };
};

/**
 * Mantine theme-level defaults of the Void Terminal design language. Never stored:
 * the theme context lays the stored / selected theme (colors + other) over this, so
 * every bundled or imported theme keeps working and may still override any key.
 */
export const kuantframeBaseTheme: MantineThemeOverride = {
  primaryColor: "gold",
  // Dark text on bright fills (gold, yellow, lime...), white on the darker ones.
  autoContrast: true,
  luminanceThreshold: 0.3,
  black: "#08080a",
  // 2px corners everywhere; nothing in the app is a pill.
  defaultRadius: "sm",
  radius: { xs: "2px", sm: "2px", md: "2px", lg: "4px", xl: "4px" },
  fontFamilyMonospace: 'ui-monospace, "Cascadia Mono", "SF Mono", "Segoe UI Mono", Consolas, "Roboto Mono", Menlo, monospace',
  cursorType: "pointer",
  colors: { gold: kuantframeGold },
  variantColorResolver: kuantframeVariantColorResolver,
  components: {
    // Opaque surfaces only: scrims are a flat black wash, never a backdrop blur.
    Modal: { defaultProps: { overlayProps: { color: "#000", backgroundOpacity: 0.72, blur: 0 } } },
    Drawer: { defaultProps: { overlayProps: { color: "#000", backgroundOpacity: 0.72, blur: 0 } } },
    LoadingOverlay: { defaultProps: { overlayProps: { color: "#000", backgroundOpacity: 0.72, blur: 0 } } },
  },
};

/** Kuantframe's default theme: true black surfaces with bright accents. */
export const kuantframeBlackTheme = {
  name: "Kuantframe Black",
  author: "Kuantframe",
  iconBase64: "iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAByElEQVR4nO2bMXICMQxFnQwNt6JiUtJwCE7EIdKkzFBxK8pQidl17LXWSPprW7+CAWzr6ZkdmHUInrHzUfOh4/H0J70QidxuP6vrYX9gq0XnwoXBelNc/P3+W7Mm9RwOX7PnHAiLb5gWvtWic5nCWALxmXuh5eJDmK95afsmAbRePIUDIWtAPECrKdXwDwCR6qF4CtWSsmAGoMfiKTkIi1tghDgAetCz/pTUNnAD0AtABw7gfH1A54cDQAcKgLqPtMANQE0cdx1lgRuAmDTXbYQFboD1hKUuW1sAN+D7sofObwqA211LC6AGUPeRFpgBWNtVKwtgBsRdR1lgAqC2mxYWQAzIdRthAfwyiI46gHc11t4G5gaUNLfeBqoApLqnaYGpAdzuWlqgBkC6a1oWmBmwtqtWFqgA0OqWxrgmBtR208ICcQDa123p8dUNeLeL2hbsJAdLdUfDiPP1IQbGfwtIDWT9Z6bUfMMbIPYdgP53tzbDG+AA0AtA5wWA7qiObznvKVTb9O5xNwC9AHRmAHreBin9Q0gY0COEXPEhFLZADxBKNSQBTEm1DIFzbihrQOsQuIem/Ngcd/ChD07G2SqMmqOzntHzBNOTvzfl62HNAAAAAElFTkSuQmCC",
  properties: {
    colors: {
      dark: ["#e4e4e7", "#a1a1aa", "#7c7c86", "#5a5a63", "#3a3a41", "#26262b", "#141417", "#0a0a0c", "#050506", "#000000"],
    } as { [key: string]: string[] },
    other: {
      logoColor: "#5b9dff",
      positiveColor: "#3ddc84",
      negativeColor: "#ff5c6c",
      profit: "#b38cff",
      userStatus: {
        [UserStatus.Online]: "#3ddc84",
        [UserStatus.Invisible]: "#ff5c6c",
        [UserStatus.Ingame]: "#b38cff",
      },
      transactionType: {
        [TauriTypes.TransactionType.Purchase]: "#ff5c6c",
        [TauriTypes.TransactionType.Sale]: "#3ddc84",
        [TauriTypes.TransactionType.Trade]: "#5b9dff",
      },
      stockStatus: {
        [TauriTypes.StockStatus.Pending]: "#b38cff",
        [TauriTypes.StockStatus.Live]: "#3ddc84",
        [TauriTypes.StockStatus.ToLowProfit]: "#ffd166",
        [TauriTypes.StockStatus.NoSellers]: "#ff9f43",
        [TauriTypes.StockStatus.NoBuyers]: "#f78fb3",
        [TauriTypes.StockStatus.InActive]: "#ff5c6c",
        [TauriTypes.StockStatus.SMALimit]: "#5b9dff",
        [TauriTypes.StockStatus.OrderLimit]: "#2ed3c6",
        [TauriTypes.StockStatus.Overpriced]: "#ff5c6c",
        [TauriTypes.StockStatus.Underpriced]: "#ff9f43",
        [TauriTypes.StockStatus.MaxPriceDrop]: "#f78fb3",
      },
      alertType: {
        error: "#ff5c6c",
        warning: "#ff9f43",
        info: "#5b9dff",
        success: "#3ddc84",
      },
      itemType: {
        [TauriTypes.TransactionItemType.Item]: "#5b9dff",
        [TauriTypes.TransactionItemType.Riven]: "#b38cff",
      },
      chartStyles: {
        total: {
          bgColor: "#0a0a0c",
          lastYearLineColor: "#2ed3c6",
          currentYearLineColor: "#5b9dff",
        },
        today: {
          bgColor: "#0a0a0c",
          lineColor: "#b38cff",
        },
        lastDays: {
          bgColor: "#0a0a0c",
          lineColor: "#3ddc84",
        },
      },
      riven: {},
    },
  } as Record<string, any>,
};
