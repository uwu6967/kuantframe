import { Container, Tabs } from "@mantine/core";
import { useTranslatePages } from "@hooks/useTranslate.hook";
import { LoggingPanel } from "./tabs/logging";
import { StatesPanel } from "./tabs/states";
import classes from "./Debug.module.css";
import { useHasAlert } from "@hooks/useHasAlert.hook";
import { DebuggingPanel } from "./tabs/debugging";
import { EELogPanel } from "./tabs/EELog";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBugSlash, faFileLines, faLayerGroup, faTerminal } from "@fortawesome/free-solid-svg-icons";
export default function DebugPage() {
  // Translate general
  const useTranslate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) => useTranslatePages(`debug.${key}`, { ...context }, i18Key);
  const useTranslateTabs = (key: string, context?: { [key: string]: any }, i18Key?: boolean) => useTranslate(`tabs.${key}`, { ...context }, i18Key);

  const tabs = [
    { label: useTranslateTabs("logging.title"), component: <LoggingPanel />, id: "logging", icon: faTerminal },
    { label: useTranslateTabs("states.title"), component: <StatesPanel />, id: "states", icon: faLayerGroup },
    { label: useTranslateTabs("debugging.title"), component: <DebuggingPanel />, id: "debugging", icon: faBugSlash },
    { label: useTranslateTabs("ee_log.title"), component: <EELogPanel />, id: "ee_log", icon: faFileLines },
  ];
  return (
    <Container fluid className={`kf-grid ${classes.container} ${useHasAlert() ? classes.alert : ""}`}>
      <Tabs
        defaultValue={tabs[0].id}
        variant="unstyled"
        classNames={{ root: classes.tabs, list: classes.tabList, tab: classes.tab, panel: classes.tabPanel }}
      >
        <Tabs.List>
          {tabs.map((tab) => (
            <Tabs.Tab value={tab.id} key={tab.id} leftSection={<FontAwesomeIcon icon={tab.icon} />}>
              {tab.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        {tabs.map((tab) => (
          <Tabs.Panel value={tab.id} key={tab.id}>
            {tab.component}
          </Tabs.Panel>
        ))}
      </Tabs>
    </Container>
  );
}
