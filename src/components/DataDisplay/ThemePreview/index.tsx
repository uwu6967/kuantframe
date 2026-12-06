import { DEFAULT_THEME, Image, MantineColorsTuple, UnstyledButton } from "@mantine/core";
import { createTheme } from "@mantine/core";
import { useTheme } from "@contexts/theme.context";
import classes from "./ThemePreview.module.css";

export type ThemePreviewProps = {
  name: string;
  author: string;
  fileName?: string;
  icon: string;
  selected?: boolean;
  onClick?: (fileName: string) => void;
  theme: ReturnType<typeof createTheme>;
};

export function ThemePreview({ fileName, theme, author, name, icon, selected, onClick }: ThemePreviewProps) {
  const { currentThemeData } = useTheme();

  const colors = theme.colors || DEFAULT_THEME.colors;
  const primaryColor = theme.primaryColor || "blue";

  // Get primary color hex value
  const primaryColorArray = colors[primaryColor as keyof typeof colors] as MantineColorsTuple;

  const fontFamily = theme.fontFamily || DEFAULT_THEME.fontFamily;

  const dark = (colors.dark as MantineColorsTuple) || DEFAULT_THEME.colors.dark;

  const fontColor = dark[0];
  const backgroundColor = dark[7];
  const accent = primaryColorArray ? primaryColorArray[6] : DEFAULT_THEME.colors.blue[6];

  // The tile is lit while its palette is the one in use (or when the caller says so).
  const active = selected ?? JSON.stringify((currentThemeData as any)?.colors?.dark) === JSON.stringify(theme.colors?.dark);

  const other = (theme.other || {}) as Record<string, any>;
  const signals = [accent, other.positiveColor, other.negativeColor, other.profit].filter((color) => typeof color === "string");

  return (
    <UnstyledButton
      className={classes.root}
      data-active={active || undefined}
      aria-pressed={active}
      title={name}
      onClick={() => onClick?.(fileName || "")}
      style={{ "--tp-bg": backgroundColor, "--tp-fg": fontColor, "--tp-accent": accent, fontFamily } as React.CSSProperties}
    >
      <span className={classes.face}>
        <Image className={classes.icon} m={0} h={44} w={44} fit="contain" src={`data:image/png;base64,${icon}`} alt="" />
        <span className={classes.meta}>
          <span className={classes.name}>{name}</span>
          <span className={classes.author}>{author}</span>
        </span>
        <span className={`kf-diamond ${classes.led}`} data-lit={active} aria-hidden="true" />
      </span>
      <span className={classes.palette} aria-hidden="true">
        <span className={classes.scale}>
          {Array.from(dark).map((color, index) => (
            <i key={index} style={{ background: color }} />
          ))}
        </span>
        <span className={classes.signals}>
          {signals.map((color, index) => (
            <i key={index} style={{ background: color }} />
          ))}
        </span>
      </span>
    </UnstyledButton>
  );
}
