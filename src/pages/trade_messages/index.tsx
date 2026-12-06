import { useMemo } from "react";
import { Container, Tabs } from "@mantine/core";
import { faBoxesStacked, faCrown, faDice, faPenToSquare } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslatePages } from "@hooks/useTranslate.hook";
import { ItemPanel, RivenPanel, CustomPanel } from "./Tabs";
import { useLocalStorage } from "@mantine/hooks";
import classes from "./TradeMessages.module.css";
import { useHasAlert } from "@hooks/useHasAlert.hook";

export default function TradeMessagesPage() {
  // Translate general
  const useTranslateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslatePages(`trade_messages.${key}`, { ...context }, i18Key);
  const useTranslateTabs = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateForm(`tabs.${key}`, { ...context }, i18Key);

  const tabs = useMemo(() => [
    {
      label: useTranslateTabs("item.title"),
      component: (isActive: boolean) => <ItemPanel isActive={isActive} />,
      icon: faBoxesStacked,
      id: "item",
    },
    {
      label: useTranslateTabs("custom.title"),
      component: (isActive: boolean) => <CustomPanel isActive={isActive} />,
      icon: faPenToSquare,
      id: "custom",
    },
    {
      label: useTranslateTabs("riven.title"),
      component: (isActive: boolean) => <RivenPanel isActive={isActive} />,
      icon: faDice,
      id: "riven",
      isPremium: true,
    },
  ], []);

  const [activeTab, setActiveTab] = useLocalStorage<string>({
    key: "trade_messages_active_tab",
    defaultValue: tabs[0].id,
  });

  return (
    <Container size={"100%"} data-has-alert={useHasAlert()} className={`kf-grid ${classes.root}`}>
      <Tabs
        value={activeTab}
        onChange={(value) => setActiveTab(value || tabs[0].id)}
        variant="unstyled"
        classNames={{ root: classes.tabs, list: classes.tabList, tab: classes.tab, panel: classes.tabPanel }}
      >
        <Tabs.List>
          {tabs.map((tab) => (
            <Tabs.Tab
              value={tab.id}
              key={tab.id}
              data-tab={tab.id}
              leftSection={<FontAwesomeIcon icon={tab.icon} />}
              rightSection={tab.isPremium ? <FontAwesomeIcon icon={faCrown} className={classes.premium} /> : undefined}
            >
              {tab.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        {tabs.map((tab) => (
          <Tabs.Panel value={tab.id} key={tab.id} data-tab={tab.id}>
            {activeTab === tab.id && tab.component(true)}
          </Tabs.Panel>
        ))}
      </Tabs>
    </Container>
  );
}
