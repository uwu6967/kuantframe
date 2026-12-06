import { Box, Table, Tabs, Text, Title } from "@mantine/core";
import { useTranslatePages } from "@hooks/useTranslate.hook";
import { invoke } from "@tauri-apps/api/core";
import { Loading } from "@components/Shared/Loading";
import { useTauriDragDrop } from "@hooks/useTauriDragDrop.hook";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@api/index";
import { TauriTypes } from "$types";
import { TradePanel, PurchasePanel, TransactionPanel } from "./Tabs";
import { TimerStamp } from "@components/Shared/TimerStamp";
import { OverviewPanel } from "./Tabs/Overview";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft, faFileImport } from "@fortawesome/free-solid-svg-icons";
import ta from "../../TradingAnalytics.module.css";
import classes from "./WFGDPR.module.css";

enum View {
  Details = "details",
  Accounts = "accounts",
}

interface WarframeGDPRParserProps {
  isActive?: boolean;
}
export const WarframeGDPRParser = ({}: WarframeGDPRParserProps = {}) => {
  // Translate general
  const useTranslate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslatePages(`trading_analytics.${key}`, { ...context }, i18Key);
  const useTranslateTabs = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslate(`tabs.wfgdpr.${key}`, { ...context }, i18Key);

  const { data, refetch } = useQuery({
    queryKey: ["get_state"],
    queryFn: () => api.log_parser.getState(),
    retry: false,
  });
  const { data: accounts } = useQuery({
    queryKey: ["get_accounts"],
    queryFn: () => api.log_parser.getAccounts(),
    retry: false,
    enabled: !!data?.was_initialized,
  });

  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<TauriTypes.WFGDPRAccount | null>(null);
  const [view, setView] = useState<View>(View.Accounts);
  const tabs = [
    {
      label: useTranslateTabs("overview.title"),
      component: () => <OverviewPanel value={selectedAccount} />,
      id: "overview",
    },
    {
      label: useTranslateTabs("trade.title"),
      component: () => <TradePanel value={selectedAccount} />,
      id: "trade",
    },
    {
      label: useTranslateTabs("purchase.title"),
      component: () => <PurchasePanel value={selectedAccount} />,
      id: "purchase",
    },
    {
      label: useTranslateTabs("transaction.title"),
      component: () => <TransactionPanel value={selectedAccount} />,
      id: "transaction",
    },
  ];
  useTauriDragDrop({
    onEnter: () => setDragging(true),
    onLeave: () => setDragging(false),
    onCancel: () => setDragging(false),
    onDrop: async (path) => {
      setDragging(false);
      try {
        setLoading(true);
        await invoke("wfgdpr_load", { filePath: path });
        await refetch();
      } catch (err) {
        console.error("Error parsing WFGDPR data:", err);
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <Box className={classes.root}>
      {!data?.was_initialized && (
        <Box className={`kf-panel ${classes.dropZone}`} data-dragging={dragging}>
          <Box className={classes.dropTarget}>
            <span className={classes.dropIcon}>
              <FontAwesomeIcon icon={faFileImport} />
            </span>
            <Text className={classes.dropText}>{useTranslateTabs("drag_and_drop_message")}</Text>
          </Box>
        </Box>
      )}
      {loading && <Loading />}
      {view === View.Accounts && (
        <Box className={`kf-panel ${ta.panel}`} data-fill>
          <Box className={`kf-head ${ta.panelHead}`}>
            <span className="kf-diamond" />
            <Title order={4} className="kf-title">
              {useTranslateTabs("title")}
            </Title>
            {!!accounts?.length && <span className="kf-tag kf-text-gold">{accounts.length}</span>}
          </Box>
          <Box className={classes.accounts}>
            <Table verticalSpacing="sm">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>{useTranslateTabs("columns.account")}</Table.Th>
                  <Table.Th>{useTranslateTabs("columns.logins")}</Table.Th>
                  <Table.Th>{useTranslateTabs("columns.purchases")}</Table.Th>
                  <Table.Th>{useTranslateTabs("columns.trades")}</Table.Th>
                  <Table.Th>{useTranslateTabs("columns.transactions")}</Table.Th>
                  <Table.Th>{useTranslateTabs("columns.creation_date")}</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {accounts?.map((account, i) => (
                  <Table.Tr
                    key={i}
                    className={classes.accountRow}
                    tabIndex={0}
                    onClick={() => {
                      setSelectedAccount(account);
                      setView(View.Details);
                    }}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter" && event.key !== " ") return;
                      event.preventDefault();
                      setSelectedAccount(account);
                      setView(View.Details);
                    }}
                  >
                    <Table.Td>
                      <Text className={classes.accountName}>{account.display_name}</Text>
                      <Text className={classes.accountMail}>{account.email}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text className={classes.count}>{account.logins.length}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text className={classes.count}>{account.purchases.length}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text className={classes.count}>{account.trades.length}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text className={classes.count}>{account.transactions.length}</Text>
                    </Table.Td>
                    <Table.Td>
                      <TimerStamp date={account.account_creation_date} />
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Box>
        </Box>
      )}
      {view === View.Details && selectedAccount && (
        <Tabs defaultValue={tabs[0].id} orientation="vertical" classNames={{ root: classes.detail, list: classes.railList, tab: classes.railTab, panel: classes.sheet }}>
          <Box className={`kf-panel ${classes.rail}`}>
            <button type="button" className={classes.crumb} onClick={() => setView(View.Accounts)}>
              <FontAwesomeIcon icon={faChevronLeft} />
              <span>{useTranslateTabs("title")}</span>
            </button>
            <Box className={classes.account}>
              <Text className={classes.railName}>{selectedAccount.display_name}</Text>
              <Text className={classes.accountMail}>{selectedAccount.email}</Text>
            </Box>
            <Tabs.List>
              {tabs.map((tab) => (
                <Tabs.Tab value={tab.id} key={tab.id}>
                  {tab.label}
                </Tabs.Tab>
              ))}
            </Tabs.List>
          </Box>
          {tabs.map((tab) => (
            <Tabs.Panel value={tab.id} key={tab.id}>
              {tab.component()}
            </Tabs.Panel>
          ))}
        </Tabs>
      )}
    </Box>
  );
};
