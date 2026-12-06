import { faBoxesStacked, faCrown, faDice, faFileShield, faHandshake, faRightLeft, faUsers } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useHasAlert } from "@hooks/useHasAlert.hook";
import { useTranslatePages } from "@hooks/useTranslate.hook";
import { Box, Tabs } from "@mantine/core";
import { useLocalStorage } from "@mantine/hooks";
import { useMemo } from "react";
import { ItemPanel, RivenPanel, SyndicatePanel, TransactionPanel, UserPanel, WarframeGDPRParser } from "./Tabs";
import classes from "./TradingAnalytics.module.css";

export default function TradingAnalyticsPage() {
  // Translate general
  const useTranslateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslatePages(`trading_analytics.${key}`, { ...context }, i18Key);
  const useTranslateTabs = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateForm(`tabs.${key}`, { ...context }, i18Key);

  const tabs = useMemo(
    () => [
      {
        label: useTranslateTabs("transaction.title"),
        component: (isActive: boolean) => <TransactionPanel isActive={isActive} />,
        icon: faRightLeft,
        id: "transaction",
      },
      {
        label: useTranslateTabs("item.title"),
        component: (isActive: boolean) => <ItemPanel isActive={isActive} />,
        icon: faBoxesStacked,
        id: "item",
      },
      {
        label: useTranslateTabs("syndicate.title"),
        component: (isActive: boolean) => <SyndicatePanel isActive={isActive} />,
        icon: faHandshake,
        id: "syndicate",
        isPremium: true,
      },
      {
        label: useTranslateTabs("riven.title"),
        component: (isActive: boolean) => <RivenPanel isActive={isActive} />,
        icon: faDice,
        id: "riven",
        isPremium: true,
      },
      {
        label: useTranslateTabs("user.title"),
        component: (isActive: boolean) => <UserPanel isActive={isActive} />,
        icon: faUsers,
        id: "user",
        isPremium: true,
      },
      {
        label: useTranslateTabs("wfgdpr.title"),
        component: () => <WarframeGDPRParser />,
        icon: faFileShield,
        id: "wfgdpr",
        isPremium: false,
      },
    ],
    [],
  );

  const [activeTab, setActiveTab] = useLocalStorage<string>({
    key: "trading_analytics_active_tab",
    defaultValue: tabs[0].id,
  });

  return (
    <Box className={`kf-grid ${classes.page}`} data-has-alert={useHasAlert()}>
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
              rightSection={tab.isPremium ? <FontAwesomeIcon icon={faCrown} className={classes.crown} /> : undefined}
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
    </Box>
  );
}
