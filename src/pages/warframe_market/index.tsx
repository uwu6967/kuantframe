import { useMemo } from "react";
import { Container, Tabs } from "@mantine/core";
import { faGavel, faReceipt } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslatePages } from "@hooks/useTranslate.hook";
import { OrderPanel } from "./Tabs/Orders";
import classes from "./WarframeMarket.module.css";
import { AuctionPanel } from "./Tabs/Auctions";
import { useHasAlert } from "../../hooks/useHasAlert.hook";
import { useLocalStorage } from "@mantine/hooks";

export default function WarframeMarketPage() {
  // Translate general
  const useTranslate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslatePages(`warframe_market.${key}`, { ...context }, i18Key);
  const useTranslateTabs = (key: string, context?: { [key: string]: any }, i18Key?: boolean) => useTranslate(`tabs.${key}`, { ...context }, i18Key);

  const tabs = useMemo(() => [
    {
      label: useTranslateTabs("orders.title"),
      component: (isActive: boolean) => <OrderPanel isActive={isActive} />,
      icon: faReceipt,
      id: "orders",
    },
    {
      label: useTranslateTabs("auctions.title"),
      component: (isActive: boolean) => <AuctionPanel isActive={isActive} />,
      icon: faGavel,
      id: "auctions",
    },
  ], []);
  const [activeTab, setActiveTab] = useLocalStorage<string>({
    key: "warframe_market.active_tab",
    defaultValue: tabs[0].id,
  });
  return (
    <Container size={"100%"} data-has-alert={useHasAlert()} className={`kf-grid ${classes.root}`}>
      <Tabs
        defaultValue={tabs[0].id}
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
            {activeTab === tab.id && tab.component(true)}
          </Tabs.Panel>
        ))}
      </Tabs>
    </Container>
  );
}
