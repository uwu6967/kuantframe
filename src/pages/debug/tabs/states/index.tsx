import { Accordion, Box, Button, JsonInput, ScrollArea, Text } from "@mantine/core";
import { useTranslatePages } from "@hooks/useTranslate.hook";
import { useAppContext } from "@contexts/app.context";
import { useAuthContext } from "@contexts/auth.context";
import { useLiveScraperContext } from "@contexts/liveScraper.context";
import { useQuery } from "@tanstack/react-query";
import api from "@api/index";
import { useEffect, useState } from "react";
import { DataTable } from "mantine-datatable";
import classes from "../../Debug.module.css";
interface StatesPanelProps {}
export const StatesPanel = ({}: StatesPanelProps) => {
  const { app_info, app_error, alerts, settings } = useAppContext();
  const { user } = useAuthContext();

  // Translate general
  const useTranslateTabLogging = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslatePages(`debug.tabs.states.${key}`, { ...context }, i18Key);
  const useTranslateDataGridColumns = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateTabLogging(`accordions.${key}`, { ...context }, i18Key);

  // State's
  const [tauriEvents, setTauriEvents] = useState<Array<{ event: string; count: number }>>([]);

  // Queries
  const { data: wfmState, refetch: refetchWfmState } = useQuery({
    queryKey: ["get_wfm_state"],
    queryFn: () => api.debug.get_wfm_state(),
    retry: false,
  });

  useEffect(() => {
    setTauriEvents(api.events.listener.getInfo());
  }, []);

  return (
    <ScrollArea className={classes.states} scrollbarSize={8}>
      <Accordion
        className={classes.statesInner}
        classNames={{ item: classes.stateItem, control: classes.stateControl, label: classes.stateLabel, content: classes.stateContent }}
      >
      <Accordion.Item value="app_info">
        <Accordion.Control>{useTranslateDataGridColumns("app_info")}</Accordion.Control>
        <Accordion.Panel>
          <JsonInput
            value={JSON.stringify(app_info, null, 2)}
            validationError="Invalid JSON"
            formatOnBlur
            autosize
            minRows={10}
            maxRows={20}
            readOnly
            className={classes.json}
          />
        </Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item value="app_error">
        <Accordion.Control>{useTranslateDataGridColumns("app_error")}</Accordion.Control>
        <Accordion.Panel>
          <JsonInput
            value={JSON.stringify(app_error, null, 2)}
            validationError="Invalid JSON"
            formatOnBlur
            autosize
            minRows={10}
            maxRows={20}
            readOnly
            className={classes.json}
          />
        </Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item value="alerts">
        <Accordion.Control>{useTranslateDataGridColumns("alerts")}</Accordion.Control>
        <Accordion.Panel>
          <JsonInput
            value={JSON.stringify(alerts, null, 2)}
            validationError="Invalid JSON"
            formatOnBlur
            autosize
            minRows={10}
            maxRows={20}
            readOnly
            className={classes.json}
          />
        </Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item value="settings">
        <Accordion.Control>{useTranslateDataGridColumns("settings")}</Accordion.Control>
        <Accordion.Panel>
          <JsonInput
            value={JSON.stringify(settings, null, 2)}
            validationError="Invalid JSON"
            formatOnBlur
            autosize
            minRows={10}
            maxRows={20}
            readOnly
            className={classes.json}
          />
        </Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item value="user">
        <Accordion.Control>{useTranslateDataGridColumns("user")}</Accordion.Control>
        <Accordion.Panel>
          <JsonInput
            value={JSON.stringify(user, null, 2)}
            validationError="Invalid JSON"
            formatOnBlur
            autosize
            minRows={10}
            maxRows={20}
            readOnly
            className={classes.json}
          />
        </Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item value="live_scraper">
        <Accordion.Control>{useTranslateDataGridColumns("live_scraper")}</Accordion.Control>
        <Accordion.Panel>
          <JsonInput
            value={JSON.stringify(useLiveScraperContext(), null, 2)}
            validationError="Invalid JSON"
            formatOnBlur
            autosize
            minRows={10}
            maxRows={20}
            readOnly
            className={classes.json}
          />
        </Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item value="wfm_state">
        <Accordion.Control>{useTranslateDataGridColumns("wfm_state")}</Accordion.Control>
        <Accordion.Panel>
          <Box className={classes.stateBar}>
            <Button size="xs" variant="default" onClick={() => refetchWfmState()}>
              Refetch
            </Button>
            <Text className="kf-label">
              Order Limit: <span className={classes.num}>{wfmState?.order_limit || "N/A"}</span>
            </Text>
          </Box>
          <Box className={classes.stateGrid}>
            <Box className={classes.stateCell}>
              <DataTable
                className={classes.stateTable}
                records={Object.entries(wfmState?.tracking || {}).map(([event, count]) => ({ event, count }))}
                idAccessor={"event"}
                columns={[
                  { accessor: "event", title: "Event", cellsClassName: classes.command },
                  { accessor: "count", title: "Listener Count", textAlign: "right", cellsClassName: classes.num },
                ]}
              />
            </Box>
            <Box className={classes.stateCell}>
              <DataTable
                className={classes.stateTable}
                records={Object.entries(wfmState?.limiters || {}).map(([key, data]) => ({
                  key,
                  limit: (data as any).limit,
                  wait_time_sec: (data as any).wait_time_sec,
                  quota_type: (data as any).quota_type,
                }))}
                idAccessor={"key"}
                columns={[
                  { accessor: "key", title: "Key", cellsClassName: classes.command },
                  { accessor: "limit", title: "Limit", textAlign: "right", cellsClassName: classes.num },
                  { accessor: "wait_time_sec", title: "Wait Time (sec)", textAlign: "right", cellsClassName: classes.num },
                  { accessor: "quota_type", title: "Quota Type" },
                ]}
              />
            </Box>
            <Box className={classes.stateCell}>
              <Text className="kf-label">
                Buy Orders: <span className={classes.num}>{wfmState?.user_orders.buy_orders.length || 0}</span>
              </Text>
              <JsonInput
                value={JSON.stringify(wfmState?.user_orders.buy_orders || {}, null, 2)}
                validationError="Invalid JSON"
                formatOnBlur
                autosize
                minRows={10}
                maxRows={20}
                readOnly
                className={classes.json}
              />
            </Box>
            <Box className={classes.stateCell}>
              <Text className="kf-label">
                Sell Orders: <span className={classes.num}>{wfmState?.user_orders.sell_orders.length || 0}</span>
              </Text>
              <JsonInput
                value={JSON.stringify(wfmState?.user_orders.sell_orders || {}, null, 2)}
                validationError="Invalid JSON"
                formatOnBlur
                autosize
                minRows={10}
                maxRows={20}
                readOnly
                className={classes.json}
              />
            </Box>
          </Box>
        </Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item value="tauri_events">
        <Accordion.Control>{useTranslateDataGridColumns("tauri_events")}</Accordion.Control>
        <Accordion.Panel>
          <DataTable
            className={classes.stateTable}
            records={tauriEvents}
            idAccessor={"event"}
            columns={[
              { accessor: "event", title: "Event", cellsClassName: classes.command },
              { accessor: "count", title: "Listener Count", textAlign: "right", cellsClassName: classes.num },
            ]}
          />
        </Accordion.Panel>
      </Accordion.Item>
      </Accordion>
    </ScrollArea>
  );
};
