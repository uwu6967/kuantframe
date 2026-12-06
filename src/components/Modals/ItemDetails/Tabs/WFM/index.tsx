import { Box, Button, Text } from "@mantine/core";
import { TauriTypes, WFMarketTypes } from "$types";
import { StatsWithSegments } from "@components/Shared/StatsWithSegments";
import { faArrowUpRightFromSquare } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslateModals } from "@hooks/useTranslate.hook";
import { open } from "@tauri-apps/plugin-shell";
import { DetailsSection } from "../../Section";
import classes from "../../Details.module.css";
export type WFMTabProps = {
  value: TauriTypes.StockItem<{
    orders?: WFMarketTypes.Order[];
    buy_highest_price?: number;
    buy_lowest_price?: number;
    demand?: number;
    roi_percent?: number | null;
    sell_highest_price?: number;
    sell_lowest_price?: number;
    spread?: number;
    spread_percent?: number;
    supply?: number;
    [key: string]: any;
  }>;
};

export function WFMTab({ value }: WFMTabProps) {
  // Translate general
  const useTranslateTab = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateModals(`item_details.tabs.wfm.${key}`, { ...context }, i18Key);

  const stats = value?.properties;

  const segments = [
    {
      group: "1",
      label: useTranslateTab("labels.buy_lowest"),
      count: stats?.buy_lowest_price ?? 0,
      color: "var(--kf-negative)",
      tooltip: useTranslateTab("tooltips.buy_highest_price"),
      part: stats?.buy_highest_price ?? 0,
      decimalScale: 2,
    },
    {
      group: "1",
      label: useTranslateTab("labels.sell_lowest"),
      count: stats?.sell_lowest_price ?? 0,
      color: "var(--kf-positive)",
      tooltip: useTranslateTab("tooltips.sell_highest_price"),
      part: stats?.sell_highest_price ?? 0,
      decimalScale: 2,
    },
    {
      group: "1",
      label: useTranslateTab("labels.spread"),
      color: "var(--kf-profit)",
      count: stats?.spread ?? 0,
      part: stats?.spread_percent ?? 0,
      decimalScale: 2,
      suffix: "%",
      tooltip: useTranslateTab("tooltips.spread_percent"),
    },
    {
      group: "1",
      label: useTranslateTab("labels.demand"),
      color: "var(--kf-warn)",
      count: stats?.demand ?? 0,
      part: stats?.supply ?? 0,
      tooltip: useTranslateTab("tooltips.supply"),
    },
    {
      group: "1",
      label: useTranslateTab("labels.roi_percent"),
      color: "var(--kf-positive)",
      count: Math.floor(stats?.roi_percent ?? 0), // Ensure ROI is not negative for the bar representation
      suffix: "%",
      decimalScale: 2,
    },
  ];
  const GetProperty = (key: string) => {
    return value[key as keyof typeof value] ?? value.properties?.[key];
  };
  const orders = value?.properties.orders || [];
  return (
    <DetailsSection
      title={useTranslateModals("riven_details.tabs.wfm.title")}
      actions={
        <Button
          size="xs"
          variant="outline"
          color="blue"
          rightSection={<FontAwesomeIcon icon={faArrowUpRightFromSquare} size="sm" />}
          onClick={() => open(`https://warframe.market/items/${GetProperty("wfm_url")}`)}
        >
          {useTranslateTab("buttons.view_on_wfm")}
        </Button>
      }
    >
      <Box className={classes.stats}>
        <StatsWithSegments p={0} hidePercentBar showPercent segments={segments.filter((segment) => segment.group === "1")} footer={null} />
      </Box>
      {orders.length > 0 && (
        <>
          <Text className={`kf-label ${classes.ordersLabel}`}>Live Orders</Text>
          <Box className={classes.orders}>
            {orders.map((order, index) => (
              <Box key={index} className={classes.order}>
                <Text className={classes.orderUser}>{order.user?.ingame_name}</Text>
                <Text className={classes.orderPrice}>{order.platinum}</Text>
              </Box>
            ))}
          </Box>
        </>
      )}
    </DetailsSection>
  );
}
