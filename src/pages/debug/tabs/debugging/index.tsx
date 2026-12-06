import { TauriTypes } from "$types";
import api, { SendTauriEvent } from "@api/index";
import { ItemName } from "@components/DataDisplay/ItemName";
import { DebuggingLiveItemEntryForm } from "@components/Forms/DebuggingLiveItemEntry";
import { ActionWithTooltip } from "@components/Shared/ActionWithTooltip";
import { useAppContext } from "@contexts/app.context";
import { faPen, faTrashCan } from "@fortawesome/free-solid-svg-icons";
import { useTranslatePages } from "@hooks/useTranslate.hook";
import { Box, Checkbox, Group, Tooltip } from "@mantine/core";
import { useState } from "react";
import { DataTable } from "mantine-datatable";
import classes from "../../Debug.module.css";
interface DebuggingPanelProps {}
export const DebuggingPanel = ({}: DebuggingPanelProps) => {
  // Context
  const { settings } = useAppContext();

  // Translate general
  const useTranslateTabDebugging = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslatePages(`debug.tabs.debugging.${key}`, { ...context }, i18Key);
  const useTranslateDataGridColumns = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateTabDebugging(`datatable.columns.${key}`, { ...context }, i18Key);

  const [editingEntry, setEditingEntry] = useState<TauriTypes.DebuggingLiveItemEntry | null>(null);

  return (
    <Box className={classes.panel}>
      <Box className={`kf-panel ${classes.toolbar}`} data-wrap>
        <DebuggingLiveItemEntryForm
          boxProps={{ className: classes.entryForm }}
          key={editingEntry?.wfm_url ?? "new"}
          initialValues={editingEntry ?? undefined}
          isEditing={!!editingEntry}
          onCancel={() => setEditingEntry(null)}
          onSubmit={async (values) => {
            if (!settings) return;
            let items = [...(settings?.debugging.live_scraper.entries || [])];
            if (editingEntry) {
              const index = items.findIndex((e) => e.wfm_url === editingEntry.wfm_url);
              if (index !== -1) items[index] = values;
            } else {
              items.push(values);
            }
            await api.app.updateSettings({
              ...settings,
              debugging: { ...settings.debugging, live_scraper: { ...settings.debugging.live_scraper, entries: items } },
            });
            setEditingEntry(null);
            SendTauriEvent(TauriTypes.Events.RefreshSettings);
          }}
        />
        <Tooltip label={useTranslateTabDebugging("fake_orders_tooltip")}>
          <Checkbox
            className={`kf-well ${classes.flag}`}
            label={useTranslateTabDebugging("fake_orders_label")}
            checked={settings?.debugging.live_scraper.fake_orders || false}
            size="sm"
            onChange={async (e) => {
              if (!settings) return;
              await api.app.updateSettings({
                ...settings,
                debugging: { ...settings.debugging, live_scraper: { ...settings.debugging.live_scraper, fake_orders: e.currentTarget.checked } },
              });
              SendTauriEvent(TauriTypes.Events.RefreshSettings);
            }}
          />
        </Tooltip>
      </Box>
      <Box className={`kf-panel ${classes.tableFrame}`} data-kf-quiet>
        <DataTable
          className={classes.table}
          height={"100%"}
          striped
          highlightOnHover
          idAccessor={"wfm_url"}
          records={settings?.debugging.live_scraper.entries || []}
          columns={[
            {
              accessor: "wfm_url",
              title: useTranslateDataGridColumns("wfm_url.title"),
              render: (row) => <ItemName value={row} />,
            },
            { accessor: "stock_id", title: useTranslateDataGridColumns("stock_id"), textAlign: "right", cellsClassName: classes.num },
            { accessor: "wish_list_id", title: useTranslateDataGridColumns("wish_list_id"), textAlign: "right", cellsClassName: classes.num },
            { accessor: "priority", title: useTranslateDataGridColumns("priority"), textAlign: "right", cellsClassName: classes.num },
            { accessor: "buy_quantity", title: useTranslateDataGridColumns("buy_quantity"), textAlign: "right", cellsClassName: classes.num },
            { accessor: "sell_quantity", title: useTranslateDataGridColumns("sell_quantity"), textAlign: "right", cellsClassName: classes.num },
            {
              accessor: "operations",
              title: useTranslateDataGridColumns("operations"),
              render: (row) => (
                <Group gap={6} justify="flex-start" wrap="nowrap" className={classes.ops}>
                  {row.operations.map((op: string, index: number) => (
                    <span key={index} className="kf-chip" data-kf-led data-op={op.toLowerCase()}>
                      {op}
                    </span>
                  ))}
                </Group>
              ),
            },
            {
              accessor: "actions",
              title: useTranslateDataGridColumns("actions.title"),
              width: 110,
              textAlign: "right",
              render: (row) => (
                <Group gap={6} justify="flex-end" wrap="nowrap">
                  <ActionWithTooltip
                    tooltip={useTranslateDataGridColumns("actions.buttons.edit_tooltip")}
                    color={"blue.7"}
                    icon={faPen}
                    actionProps={{ size: "sm" }}
                    iconProps={{ size: "xs" }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingEntry(row);
                    }}
                  />
                  <ActionWithTooltip
                    tooltip={useTranslateDataGridColumns("actions.buttons.delete_tooltip")}
                    color={"red.7"}
                    icon={faTrashCan}
                    actionProps={{ size: "sm" }}
                    iconProps={{ size: "xs" }}
                    onClick={async (e) => {
                      e.stopPropagation();
                      if (!settings) return;
                      let items = settings?.debugging.live_scraper.entries.filter((item) => item.wfm_url !== row.wfm_url);
                      await api.app.updateSettings({
                        ...settings,
                        debugging: { ...settings.debugging, live_scraper: { ...settings.debugging.live_scraper, entries: items } },
                      });
                      SendTauriEvent(TauriTypes.Events.RefreshSettings);
                    }}
                  />
                </Group>
              ),
            },
          ]}
        />
      </Box>
    </Box>
  );
};
