import { TauriTypes } from "$types";
import { useTranslateForms } from "@hooks/useTranslate.hook";
import { Box, Tabs } from "@mantine/core";
import { UseFormReturnType } from "@mantine/form";
import { useState } from "react";
import sub from "../../SettingsSub.module.css";
import { HttpServerPanel } from "./Tabs/HttpServer";
import { LogPanel } from "./Tabs/Log";
import { WFInventoryPanel } from "./Tabs/WFInventory";

export type AdvancedPanelProps = {
  form: UseFormReturnType<TauriTypes.Settings>;
};

export const AdvancedPanel = ({ form }: AdvancedPanelProps) => {
  // Translate general
  const useTranslateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateForms(`settings.tabs.advanced.${key}`, { ...context }, i18Key);

  const tabs = [
    {
      label: useTranslateForm("http_server.title"),
      component: <HttpServerPanel form={form} />,
      id: "http_server",
    },
    {
      label: useTranslateForm("log.title"),
      component: <LogPanel form={form} />,
      id: "log",
    },
    {
      label: useTranslateForm("wf_inventory.title"),
      component: <WFInventoryPanel form={form} />,
      id: "wf_inventory",
    },
  ];

  const [activeTab, setActiveTab] = useState<string>(tabs[0].id);

  return (
    <Tabs
      variant="unstyled"
      classNames={{ root: sub.root, list: sub.list, tab: sub.tab, panel: sub.panel }}
      value={activeTab}
      onChange={(value) => setActiveTab(value || tabs[0].id)}
    >
      <Tabs.List>
        {tabs.map((tab) => (
          <Tabs.Tab value={tab.id} key={tab.id}>
            {tab.label}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      {tabs.map((tab) => (
        <Tabs.Panel value={tab.id} key={tab.id}>
          <Box className={`kf-panel ${sub.card}`} data-kf-quiet>
            {tab.component}
          </Box>
        </Tabs.Panel>
      ))}
    </Tabs>
  );
};

