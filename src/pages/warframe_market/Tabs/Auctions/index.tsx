import { TauriTypes, WFMarketTypes } from "$types";
import { RivenAttribute } from "@components/DataDisplay/RivenAttribute";
import { SearchField } from "@components/Forms/SearchField";
import { ActionWithTooltip } from "@components/Shared/ActionWithTooltip";
import { Loading } from "@components/Shared/Loading";
import { PaginationFooter } from "@components/Shared/PaginationFooter";
import { PreviewCard } from "@components/Shared/PreviewCard";
import { TextTranslate } from "@components/Shared/TextTranslate";
import {
  faArrowDown,
  faArrowDownWideShort,
  faArrowUp,
  faFileImport,
  faInfoCircle,
  faRefresh,
  faSackDollar,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTauriEvent } from "@hooks/useTauriEvent.hook";
import { useTranslateCommon, useTranslatePages } from "@hooks/useTranslate.hook";
import { ActionIcon, Box, Group, ScrollArea, Select, SimpleGrid, Tooltip } from "@mantine/core";
import { upperFirst } from "@mantine/hooks";
import { useState } from "react";
import classes from "../../WarframeMarket.module.css";
import { useStockModals } from "./modals";
import { useStockMutations } from "./mutations";
import { useStockQueries } from "./queries";
interface AuctionPanelProps {
  isActive?: boolean;
}
export const AuctionPanel = ({ isActive }: AuctionPanelProps) => {
  const [queryData, setQueryData] = useState<WFMarketTypes.WfmAuctionControllerGetListParams>({
    page: 1,
    limit: 12,
    sort_by: "created_at",
    sort_direction: "desc",
    auction_type: "riven",
  });
  const [loadingRows, setLoadingRows] = useState<string[]>([]);
  const [deletingOrders, setDeletingOrders] = useState<{ current: number; total: number }>({ current: 0, total: 0 });
  // Translate general
  const useTranslateTabOrder = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslatePages(`warframe_market.tabs.auctions.${key}`, { ...context }, i18Key);
  const useTranslateButtons = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateTabOrder(`buttons.${key}`, { ...context }, i18Key);
  const useTranslateBasePrompt = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateTabOrder(`prompts.${key}`, { ...context }, i18Key);

  // Queries
  const { refetchQueries, paginationQuery, overviewQuery } = useStockQueries({ queryData, isActive });

  // Mutations
  const { refreshAuctionsMutation, importStockMutation, deleteAllAuctionsMutation, deleteStockMutation } = useStockMutations({
    refetchQueries,
    setLoadingRows,
  });

  // Modals
  const { OpenDeleteModal, OpenImportModal, OpenInfoModal } = useStockModals({
    useTranslateBasePrompt,
    importStockMutation,
    deleteStockMutation,
  });
  const handleRefresh = (_data: any) => {
    refetchQueries();
  };
  const handleDelete = (data: { current: number; total: number }) => {
    setDeletingOrders(data);
  };

  // Use the custom hook for Tauri events
  useTauriEvent(TauriTypes.Events.RefreshWfmAuctions, handleRefresh, [refetchQueries]);
  useTauriEvent(TauriTypes.Events.OnDeleteWfmAuctions, handleDelete, []);
  const auctions = paginationQuery.data?.results || [];
  return (
    <Box className={classes.panel}>
      <Box className={`kf-panel ${classes.toolbar}`} data-kf-quiet>
        <Box className={classes.books}>
          <Box className={classes.book}>
            <TextTranslate
              i18nKey={useTranslateTabOrder("overview", undefined, true)}
              values={{
                total: overviewQuery.data?.[0] || 0,
                revenue: overviewQuery.data?.[1] || 0,
                profit: overviewQuery.data?.[2].toFixed(2) || 0,
              }}
              components={{
                profitIco: (
                  <Tooltip label={useTranslateTabOrder("tooltip_profit")}>
                    <FontAwesomeIcon icon={faSackDollar} />
                  </Tooltip>
                ),
              }}
            />
          </Box>
        </Box>
        <Box className={classes.sort}>
          <Select
            value={queryData.sort_by}
            allowDeselect={false}
            onChange={(value) => setQueryData((prev) => ({ ...prev, sort_by: value || "platinum" }))}
            data={["created_at", "platinum", "updated_at"].map((key) => ({ label: useTranslateCommon(`sort_by.${key}`), value: key }))}
            leftSection={<FontAwesomeIcon icon={faArrowDownWideShort} size="xs" />}
            size="xs"
          />
          <ActionIcon
            variant="default"
            className={classes.sortDirection}
            onClick={() => {
              const direction = queryData.sort_direction === "asc" ? "desc" : "asc";
              setQueryData((prev) => ({ ...prev, sort_direction: direction }));
            }}
          >
            {queryData.sort_direction === "asc" ? <FontAwesomeIcon icon={faArrowUp} /> : <FontAwesomeIcon icon={faArrowDown} />}
          </ActionIcon>
        </Box>
      </Box>
      <Box className={classes.search}>
        <SearchField
          value={queryData.query || ""}
          onChange={(text) => setQueryData((prev) => ({ ...prev, query: text }))}
          rightSectionWidth={63}
          rightSection={
            <Group gap={5}>
              <ActionWithTooltip
                tooltip={useTranslateButtons("refresh_tooltip")}
                icon={faRefresh}
                color={"green.7"}
                actionProps={{ size: "sm" }}
                iconProps={{ size: "xs" }}
                onClick={(e) => {
                  e.stopPropagation();
                  refreshAuctionsMutation.mutateAsync(1);
                }}
              />
              <ActionWithTooltip
                tooltip={useTranslateButtons("delete_all_tooltip")}
                icon={faTrashCan}
                color={"red.7"}
                actionProps={{ size: "sm" }}
                iconProps={{ size: "xs" }}
                onClick={(e) => {
                  e.stopPropagation();
                  deleteAllAuctionsMutation.mutateAsync(1);
                }}
              />
            </Group>
          }
        />
      </Box>
      <Box className={classes.board}>
        {(deleteAllAuctionsMutation.isPending || paginationQuery.isLoading) && (
          <Loading text={deleteAllAuctionsMutation.isPending ? `${deletingOrders.current} / ${deletingOrders.total}` : undefined} />
        )}
        <ScrollArea className={classes.scroll} scrollbarSize={6}>
          {paginationQuery.data && auctions.length === 0 && (
            <Box className={`kf-empty ${classes.empty}`}>
              <span className="kf-diamond" />
              {useTranslateTabOrder("empty")}
            </Box>
          )}
          <SimpleGrid cols={{ base: 2, lg: 3, xl: 4 }} spacing={8} className={classes.grid}>
            {auctions.map((auction, i) => (
              <PreviewCard
                key={i}
                value={auction}
                headerLeft={
                  <Box className={classes.nameWrap} title={`${auction.properties.name} ${upperFirst(auction.item.name)}`}>
                    <TextTranslate
                      className={classes.name}
                      data-static
                      truncate="end"
                      i18nKey="components.riven_preview.riven_name"
                      values={{ name: auction.properties.name, mod_name: upperFirst(auction.item.name) }}
                    />
                  </Box>
                }
                headerRight={{
                  className: `${classes.readout} ${classes.price}`,
                  i18nKey: useTranslateTabOrder("auction_card.header_right", undefined, true),
                  values: { price: auction.starting_price || 0 },
                }}
                renderBody={() => (
                  <Box className={classes.attributes}>
                    {auction.item.attributes.map((attr) => (
                      <RivenAttribute
                        key={attr.wfmUrl}
                        i18nIdKey="url_name"
                        i18nKey="formattedValue"
                        groupProps={{ p: 1 }}
                        value={attr}
                        hideDetails
                        hideGrade
                      />
                    ))}
                  </Box>
                )}
                footerRight={
                  <Box className={classes.actions}>
                    <ActionWithTooltip
                      tooltip={useTranslateButtons("delete_tooltip")}
                      icon={faTrashCan}
                      loading={loadingRows.includes(`${auction.id}`)}
                      color={"red.7"}
                      actionProps={{ size: "sm" }}
                      iconProps={{ size: "xs" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        OpenDeleteModal(auction.id);
                      }}
                    />
                    <ActionWithTooltip
                      tooltip={useTranslateButtons("import_tooltip")}
                      icon={faFileImport}
                      loading={loadingRows.includes(`${auction.id}`)}
                      color={"blue.7"}
                      actionProps={{ size: "sm", display: auction.properties?.can_import ? "inline-flex" : "none" }}
                      iconProps={{ size: "xs" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        OpenImportModal(auction.id);
                      }}
                    />
                    <ActionWithTooltip
                      tooltip={useTranslateButtons("info_tooltip")}
                      icon={faInfoCircle}
                      loading={loadingRows.includes(`${auction.id}`)}
                      color={"blue.7"}
                      actionProps={{ size: "sm" }}
                      iconProps={{ size: "xs" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        OpenInfoModal(auction);
                      }}
                    />
                  </Box>
                }
              />
            ))}
          </SimpleGrid>
        </ScrollArea>
        <Box className={classes.pager}>
          <PaginationFooter
            page={queryData.page}
            limit={queryData.limit || 50}
            limitOptions={["12", "25", "50", "100", "200"]}
            total={paginationQuery.data?.total || 0}
            onPageChange={(page) => setQueryData((prev) => ({ ...prev, page }))}
            onLimitChange={(limit) => setQueryData((prev) => ({ ...prev, page: 1, limit }))}
          />
        </Box>
      </Box>
    </Box>
  );
};
