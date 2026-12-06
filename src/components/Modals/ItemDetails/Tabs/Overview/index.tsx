import { TauriTypes } from "$types";
import { WFMThumbnail } from "@api/index";
import { ItemName } from "@components/DataDisplay/ItemName";
import { PriceHistoryPopover } from "@components/DataDisplay/PriceHistoryPopover";
import { TextTranslate } from "@components/Shared/TextTranslate";
import { TimerStamp } from "@components/Shared/TimerStamp";
import { faCheckCircle, faClose } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslateModals } from "@hooks/useTranslate.hook";
import { Box, Image } from "@mantine/core";
import classes from "../../Details.module.css";

interface Properties {
  image: string;
  bulk_tradable: boolean;
  [key: string]: any;
}

export type OverviewTabProps = {
  value: TauriTypes.StockItem<Properties> | TauriTypes.WishListItem<Properties> | undefined;
};

type Fact = {
  i18nKey: string;
  hidden?: boolean;
  value?: Record<string, string | number>;
  components?: Record<string, React.ReactNode>;
};

/** Marks an interpolated value so the fact line can set it in the numeric face. */
const num = (value: string | number | null | undefined) => (value == null ? "" : `<v>${value}</v>`);

export function OverviewTab({ value }: OverviewTabProps) {
  // Translate general
  const useTranslateTab = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateModals(`item_details.tabs.overview.${key}`, { ...context }, i18Key);

  if (!value) return <></>;

  const GetProperty = (key: string) => {
    return value[key as keyof typeof value] ?? value.properties?.[key];
  };

  const facts: Fact[] = [
    {
      i18nKey: "labels.created_at",
      hidden: GetProperty("created_at") === undefined && GetProperty("createdAt") === undefined,
      components: { date: <TimerStamp date={new Date(GetProperty("created_at") ?? GetProperty("createdAt"))} /> },
    },
    {
      i18nKey: "labels.updated_at",
      hidden: GetProperty("updated_at") === undefined && GetProperty("updatedAt") === undefined,
      components: { date: <TimerStamp date={new Date(GetProperty("updated_at") ?? GetProperty("updatedAt"))} /> },
    },
    {
      i18nKey: "labels.list_price",
      value: { price: num(GetProperty("list_price") ?? GetProperty("platinum")) },
    },
    {
      i18nKey: "labels.bought",
      hidden: GetProperty("bought") === undefined,
      value: { price: num(GetProperty("bought")) },
    },
    {
      i18nKey: "labels.potential_profit",
      hidden: GetProperty("potential_profit") === undefined,
      value: { price: num(GetProperty("potential_profit") ?? "N/A") },
    },
    {
      i18nKey: "labels.minimum_profit",
      hidden: GetProperty("minimum_profit") === undefined,
      value: { price: num(GetProperty("minimum_profit") ?? "N/A") },
    },
    {
      i18nKey: "labels.minimum_sma",
      hidden: GetProperty("minimum_sma") === undefined,
      value: { price: num(GetProperty("minimum_sma") ?? "N/A") },
    },
    {
      i18nKey: "labels.quantity",
      hidden: GetProperty("quantity") === undefined && GetProperty("owned") === undefined,
      value: { quantity: num(GetProperty("owned") ?? GetProperty("quantity") ?? 0) },
    },
    {
      i18nKey: "labels.is_hidden",
      hidden: GetProperty("is_hidden") === undefined,
      components: {
        hidden: (
          <FontAwesomeIcon icon={GetProperty("is_hidden") ? faCheckCircle : faClose} className={GetProperty("is_hidden") ? classes.flagOn : classes.flagOff} />
        ),
      },
    },
  ];

  return (
    <Box className={classes.overview}>
      <Box className={`kf-panel ${classes.thumb}`} data-kf-quiet>
        <Image className={classes.thumbImage} src={WFMThumbnail(GetProperty("image"))} />
      </Box>
      <Box className={classes.identity}>
        <Box className={classes.titleRow}>
          <Box className={classes.status}>
            <PriceHistoryPopover cooldown={GetProperty("cooldown")} histories={GetProperty("price_history")} status={value.status} size="lg" />
          </Box>
          <ItemName hideQuantity value={value} color="gray.0" className={classes.itemName} />
        </Box>
        <Box className={classes.facts}>
          {facts
            .filter((fact) => !fact.hidden)
            .map((fact) => (
              <Box key={fact.i18nKey} className={classes.fact}>
                <TextTranslate
                  size="sm"
                  i18nKey={useTranslateTab(fact.i18nKey, undefined, true)}
                  values={fact.value || {}}
                  components={{ v: <span className={classes.value} />, ...fact.components }}
                />
              </Box>
            ))}
        </Box>
      </Box>
    </Box>
  );
}
