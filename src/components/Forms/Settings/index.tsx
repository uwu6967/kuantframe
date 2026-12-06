import { TauriTypes } from "$types";
import { faBell, faChartLine, faPalette, faScrewdriverWrench, faSliders } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslateCommon, useTranslateComponent, useTranslateForms } from "@hooks/useTranslate.hook";
import { Box, Button, Container, Group, Tabs, Text } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useLocalStorage } from "@mantine/hooks";
import { useEffect, useState } from "react";
import { AdvancedPanel } from "./Tabs/Advanced";
import { AppearancePanel } from "./Tabs/Appearance";
import { GeneralPanel } from "./Tabs/General";
import { LiveTradingPanel } from "./Tabs/LiveTrading";
import { NotificationsPanel } from "./Tabs/Notifications";
import classes from "./Settings.module.css";

export type SettingsFormProps = {
  value: TauriTypes.Settings & { has_error?: boolean; hide_save_button?: boolean };
  onSubmit: (value: TauriTypes.Settings) => void | Promise<void>;
};

const twoDigits = (value: number) => String(value).padStart(2, "0");

export function SettingsForm({ onSubmit, value }: SettingsFormProps) {
  const useTranslateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateForms(`settings.${key}`, { ...context }, i18Key);
  const useTranslateTabs = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateForm(`tabs.${key}`, { ...context }, i18Key);

  const form = useForm({
    initialValues: value,
    validate: {
      has_error: (value: boolean | undefined) => {
        if (value == undefined) return null;
        return value ? "Form has errors" : null;
      },
    },
    onValuesChange: (d) => {
      console.log(d);
    },
  });

  const [hideButtons, setHideButtons] = useState<boolean>(false);
  const [showButtons, setShowButtons] = useState<boolean>(false);

  useEffect(() => {
    setShowButtons(form.isDirty() && !hideButtons);
  }, [form, setHideButtons]);

  // `nested` panels bring their own sub navigation and scroll area.
  // `dirtyPaths` are the top level settings keys a section edits (rail marker only).
  const tabs = [
    {
      label: useTranslateTabs("general.title"),
      description: useTranslateTabs("general.description"),
      icon: faSliders,
      nested: false,
      dirtyPaths: ["lang"],
      component: <GeneralPanel form={form} />,
      id: "general",
    },
    {
      label: useTranslateTabs("live_scraper.title"),
      description: useTranslateTabs("live_scraper.description"),
      icon: faChartLine,
      nested: true,
      dirtyPaths: ["live_scraper"],
      component: <LiveTradingPanel form={form} onHideButtons={(v) => setHideButtons(v)} />,
      id: "live_scraper",
    },
    {
      label: useTranslateTabs("appearance.title"),
      description: useTranslateTabs("appearance.description"),
      icon: faPalette,
      nested: true,
      dirtyPaths: ["summary_settings"],
      component: <AppearancePanel form={form} onHideButtons={(v) => setHideButtons(v)} />,
      id: "appearance",
    },
    {
      label: useTranslateTabs("notifications.title"),
      description: useTranslateTabs("notifications.description"),
      icon: faBell,
      nested: true,
      dirtyPaths: ["notifications"],
      component: <NotificationsPanel form={form} onHideButtons={(v) => setHideButtons(v)} />,
      id: "notifications",
    },
    {
      label: useTranslateTabs("advanced.title"),
      description: useTranslateTabs("advanced.description"),
      icon: faScrewdriverWrench,
      nested: true,
      dirtyPaths: ["advanced_settings", "log_settings", "wf_inventory"],
      component: <AdvancedPanel form={form} />,
      id: "advanced",
    },
  ];

  const [activeTab, setActiveTab] = useLocalStorage<string>({
    key: "settings.activeTab",
    defaultValue: tabs[0].id,
  });

  const isTabDirty = (paths: string[]) => paths.some((path) => form.isDirty(path));

  return (
    <Container size={"100%"} h={"85vh"} p={0} pos="relative" className={`kf-panel ${classes.shell}`}>
      <Tabs
        orientation="vertical"
        variant="unstyled"
        value={activeTab}
        onChange={(value) => setActiveTab(value || tabs[0].id)}
        classNames={{
          root: classes.tabsRoot,
          tab: classes.railItem,
          tabSection: classes.railIcon,
          tabLabel: classes.railLabel,
          panel: classes.pane,
        }}
      >
        <Box className={`kf-grid ${classes.rail}`}>
          <Box className={classes.railHead}>
            <span className="kf-diamond" />
            <Text component="span" className={classes.railTitle}>
              {useTranslateComponent("user_menu.items.settings")}
            </Text>
          </Box>
          <Tabs.List className={classes.railList}>
            {tabs.map((tab) => (
              <Tabs.Tab
                value={tab.id}
                key={tab.id}
                disabled={hideButtons}
                leftSection={<FontAwesomeIcon icon={tab.icon} fixedWidth />}
                rightSection={isTabDirty(tab.dirtyPaths) ? <span className={`kf-diamond ${classes.dirty}`} data-lit="true" /> : undefined}
              >
                {tab.label}
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Box>
        {tabs.map((tab, index) => (
          <Tabs.Panel value={tab.id} key={tab.id}>
            <Box className={classes.paneHead}>
              <Box className={classes.paneHeading}>
                <Text className={classes.paneTitle}>{tab.label}</Text>
                <Text className={classes.paneDesc}>{tab.description}</Text>
              </Box>
              <Text component="span" className={`kf-label kf-num ${classes.paneIndex}`}>
                {twoDigits(index + 1)} / {twoDigits(tabs.length)}
              </Text>
            </Box>
            <Box className={classes.paneBody} data-nested={tab.nested}>
              {tab.component}
            </Box>
          </Tabs.Panel>
        ))}
      </Tabs>
      <Group className={classes.saveBar} justify="space-between" wrap="nowrap" display={showButtons ? "" : "none"}>
        <Group gap={10} wrap="nowrap">
          <span className="kf-diamond" data-lit="true" data-pulse="true" />
          <Text component="span" className={`kf-label ${classes.saveLabel}`}>
            {useTranslateForm("unsaved_changes")}
          </Text>
        </Group>
        <Button className={`kf-cut ${classes.saveButton}`} onClick={() => onSubmit(form.values)}>
          {useTranslateCommon("buttons.save.label")}
        </Button>
      </Group>
    </Container>
  );
}
