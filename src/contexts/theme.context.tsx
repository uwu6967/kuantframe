import { createTheme, CSSVariablesResolver } from "@mantine/core";
import { useLocalStorage } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import React, { createContext, useCallback, useContext } from "react";
import { defaultTheme, generateCSSVariables, kuantframeBaseTheme, kuantframeBlackTheme, ThemeContextType } from "./static";

// Kuantframe ships with the black theme. Anyone still on the stock Quantframe
// palette gets moved to it once; a theme they picked or edited is left alone.
const BLACK_MIGRATION_KEY = "kuantframe.theme.black_default";
const migrateToBlackTheme = () => {
  try {
    if (localStorage.getItem(BLACK_MIGRATION_KEY)) return;
    localStorage.setItem(BLACK_MIGRATION_KEY, "1");
    const stored = localStorage.getItem("theme");
    if (!stored) return;
    const parsed = JSON.parse(stored);
    const dark = parsed?.colors?.dark ?? parsed?.properties?.colors?.dark;
    if (JSON.stringify(dark) === JSON.stringify(defaultTheme.properties.colors.dark))
      localStorage.setItem("theme", JSON.stringify(kuantframeBlackTheme.properties));
  } catch {
    // Unreadable theme: leave it, validateTheme fills the gaps.
  }
};
migrateToBlackTheme();

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
}

const validateTheme = (theme: Record<string, any>) => {
  const properties = kuantframeBlackTheme.properties;
  if (theme.colors == undefined) theme.colors = {};
  for (const key in properties.colors) if (theme.colors[key] == undefined) theme.colors[key] = properties.colors[key];
  for (const key in properties.other) {
    const typedKey = key as keyof typeof properties.other;
    if (theme.other == undefined) theme.other = {};
    if (theme.other[typedKey] === undefined) theme.other[typedKey] = properties.other[typedKey];
  }
  return theme;
};

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useLocalStorage<object>({
    key: "theme",
    defaultValue: kuantframeBlackTheme.properties,
  });

  const switchTheme = useCallback(
    async (properties: Record<string, any>) => {
      setCurrentTheme(properties);
    },
    [setCurrentTheme],
  );

  const updateThemeProperty = useCallback(
    (path: string, value: any) => {
      setCurrentTheme((prevTheme) => {
        const newTheme = JSON.parse(JSON.stringify(prevTheme)); // Deep clone
        const pathArray = path.split(".");
        let current: any = newTheme;

        // Navigate to the parent of the target property
        for (let i = 0; i < pathArray.length - 1; i++) {
          const key = pathArray[i];
          if (!current[key]) {
            current[key] = {};
          }
          current = current[key];
        }

        // Set the final property
        const finalKey = pathArray[pathArray.length - 1];
        current[finalKey] = value;

        return newTheme;
      });
    },
    [setCurrentTheme],
  );

  const resetTheme = useCallback(() => {
    setCurrentTheme(kuantframeBlackTheme.properties);
  }, [setCurrentTheme]);

  const exportTheme = useCallback(() => {
    return JSON.stringify(currentTheme, null, 2);
  }, [currentTheme]);

  const importTheme = useCallback(
    (themeData: string) => {
      try {
        const parsedTheme = JSON.parse(themeData);
        setCurrentTheme(parsedTheme);
      } catch (error) {
        notifications.show({
          title: "Import Error",
          message: "Failed to import theme. Please ensure the JSON format is correct.",
          color: "red",
        });
        console.error("Failed to import theme:", error);
      }
    },
    [setCurrentTheme],
  );

  // Mantine's semantic surfaces in the dark scheme, mapped onto the theme's own dark scale
  // (the same mapping as the --kf-surface-* tokens in src/kuantframe.css): panels, modals
  // and dropdowns sit on the darkest step, neutral controls one step up with a hairline.
  const resolver: CSSVariablesResolver = (theme) => ({
    variables: {
      ...generateCSSVariables(theme.other),
    },
    light: {},
    dark: {
      // "light" variant = 14% tint + coloured text (the same recipe as the variant resolver
      // of the base theme) for the components that read these variables straight from CSS.
      ...Object.keys(theme.colors).reduce<Record<string, string>>((vars, name) => {
        vars[`--mantine-color-${name}-light`] = `color-mix(in srgb, var(--mantine-color-${name}-6) 14%, transparent)`;
        vars[`--mantine-color-${name}-light-hover`] = `color-mix(in srgb, var(--mantine-color-${name}-6) 22%, transparent)`;
        vars[`--mantine-color-${name}-light-color`] = `var(--mantine-color-${name}-4)`;
        return vars;
      }, {}),
      "--mantine-color-body": "var(--mantine-color-dark-9)",
      "--mantine-color-default": "var(--mantine-color-dark-7)",
      "--mantine-color-default-hover": "var(--mantine-color-dark-6)",
      "--mantine-color-default-color": "var(--mantine-color-dark-0)",
      "--mantine-color-default-border": "rgba(255, 255, 255, 0.17)",
    },
  });

  // The stored theme only carries `colors` and `other`; everything else comes from the
  // design-language base. Stored keys win, so custom / imported themes stay compatible.
  const GetTheme = useCallback(() => {
    const stored = validateTheme(currentTheme);
    return createTheme({ ...kuantframeBaseTheme, ...stored, colors: { ...kuantframeBaseTheme.colors, ...stored.colors } });
  }, [currentTheme]);

  const value: ThemeContextType = {
    theme: GetTheme(),
    resolver,
    currentThemeData: currentTheme,
    switchTheme,
    updateThemeProperty,
    resetTheme,
    exportTheme,
    importTheme,
  };
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
