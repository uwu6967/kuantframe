import { TauriTypes } from "$types";
import api, { AddMetric } from "@api/index";
import { ThemePreview } from "@components/DataDisplay/ThemePreview";
import { LiveThemeEditor } from "@components/ThemeEditor";
import { catppuccinMochaTheme, defaultTheme, kuantframeBlackTheme } from "@contexts/static";
import { useTheme } from "@contexts/theme.context";
import { useTranslateForms } from "@hooks/useTranslate.hook";
import { Box, Flex, Group, Text, Title } from "@mantine/core";
export type ThemePanelProps = {
  value: TauriTypes.Settings;
  onSubmit: (value: TauriTypes.Settings) => void;
};

const BUNDLED_THEMES = [kuantframeBlackTheme, defaultTheme, catppuccinMochaTheme];

export const ThemePanel = ({}: ThemePanelProps) => {
  const { switchTheme } = useTheme();

  const useTranslateEditor = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateForms(`settings.tabs.appearance.theme.${key}`, { ...context }, i18Key);

  const { data, refetch } = api.cache.getThemePresets();
  return (
    <Box p={"md"}>
      <Group mb="md" align="center" justify="space-between">
        <Title order={4}>{useTranslateEditor("community_themes")}</Title>
        <Text component="a" href="https://quantframe.app/features/themes" target="_blank" rel="noreferrer">
          {useTranslateEditor("get_more_out_of_themes")}
        </Text>
      </Group>
      <Flex py={"md"} gap="sm" justify="flex-start" align="flex-start" direction="row" wrap="wrap">
        {BUNDLED_THEMES.map((theme) => (
          <ThemePreview
            key={theme.name}
            icon={theme.iconBase64}
            theme={theme.properties}
            name={theme.name}
            author={theme.author}
            onClick={() => switchTheme(theme.properties)}
          />
        ))}
        {data?.map((theme, i) => (
          <ThemePreview
            key={i}
            icon={theme.iconBase64}
            fileName={theme.fileName}
            theme={theme.properties}
            name={theme.name}
            author={theme.author}
            onClick={() => {
              AddMetric("switch_theme", { success: "true", theme: theme.name, author: theme.author });
              switchTheme(theme.properties);
            }}
          />
        ))}
      </Flex>
      <Title order={4} mb="md">
        {useTranslateEditor("theme_configuration")}
      </Title>
      <LiveThemeEditor onNewTheme={() => refetch()} />
    </Box>
  );
};
