import { Container, Tabs } from "@mantine/core";
import { faDice } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslatePages } from "@hooks/useTranslate.hook";
import classes from "./WFInventory.module.css";
import { useHasAlert } from "@hooks/useHasAlert.hook";
import { RivenPanel } from "./Tabs/Rivens";
import { useState } from "react";
export default function WfInventoryPage() {
  // Translate general
  const useTranslate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslatePages(`wf_inventory.${key}`, { ...context }, i18Key);
  const useTranslateTabs = (key: string, context?: { [key: string]: any }, i18Key?: boolean) => useTranslate(`tabs.${key}`, { ...context }, i18Key);

  const tabs = [
    { label: useTranslateTabs("riven.title"), component: (isActive: boolean) => <RivenPanel isActive={isActive} />, icon: faDice, id: "riven" },
  ];
  const [activeTab, setActiveTab] = useState(tabs[0].id);
  return (
    <Container fluid className={`kf-grid ${classes.container} ${useHasAlert() ? classes.alert : ""}`}>
      <Tabs
        value={activeTab}
        onChange={(value) => setActiveTab(value || tabs[0].id)}
        variant="unstyled"
        classNames={{ root: classes.tabs, list: classes.tabList, tab: classes.tab, panel: classes.tabPanel }}
      >
        <Tabs.List>
          {tabs.map((tab) => (
            <Tabs.Tab value={tab.id} key={tab.id} data-tab={tab.id} leftSection={<FontAwesomeIcon icon={tab.icon} />}>
              {tab.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        {tabs.map((tab) => (
          <Tabs.Panel value={tab.id} key={tab.id} data-tab={tab.id}>
            {tab.component(activeTab === tab.id)}
          </Tabs.Panel>
        ))}
      </Tabs>
    </Container>
  );
}
