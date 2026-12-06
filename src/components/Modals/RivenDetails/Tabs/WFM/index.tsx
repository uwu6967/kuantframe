import { TauriTypes, WFMarketTypes } from "$types";
import { RivenAttribute } from "@components/DataDisplay/RivenAttribute";
import { ActionWithTooltip } from "@components/Shared/ActionWithTooltip";
import { PreviewCard } from "@components/Shared/PreviewCard";
import { faGlobe } from "@fortawesome/free-solid-svg-icons";
import { useTranslateModals, useTranslatePages } from "@hooks/useTranslate.hook";
import { Box, ScrollArea, SimpleGrid, Text } from "@mantine/core";
import { open } from "@tauri-apps/plugin-shell";
import { DetailsSection } from "../../../ItemDetails/Section";
import classes from "../../../ItemDetails/Details.module.css";
export type WFMTabProps = {
  value: TauriTypes.StockItem<{
    auctions?: WFMarketTypes.Auction[];
    [key: string]: any;
  }>;
};

export function WFMTab({ value }: WFMTabProps) {
  // Translate general
  const useTranslateTab = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateModals(`riven_details.tabs.wfm.${key}`, { ...context }, i18Key);

  const auctions = value.properties.auctions || [];
  const emptyLabel = useTranslatePages("warframe_market.tabs.auctions.empty");

  return (
    <DetailsSection
      title={useTranslateTab("title")}
      actions={auctions.length > 0 && <Text className={`kf-tag ${classes.count}`}>{auctions.length}</Text>}
      bodyClassName={classes.auctionsBody}
    >
      {auctions.length === 0 && <Box className="kf-empty">{emptyLabel}</Box>}
      {auctions.length > 0 && (
        <ScrollArea.Autosize mah={"35vh"} scrollbarSize={8} className={classes.auctionsScroll}>
          <SimpleGrid cols={{ base: 2, md: 3, lg: 4 }} spacing={10} verticalSpacing={10} className={classes.auctions}>
            {auctions.map((riven, i) => (
              <PreviewCard
                key={i}
                pos={"relative"}
                value={riven}
                classNames={{ root: classes.auction }}
                headerLeft={{
                  className: classes.similarity,
                  i18nKey: useTranslateTab("labels.auction_header_left", undefined, true),
                  values: {
                    similarity: ((riven.item.similarity.score || 0) * 100).toFixed(0),
                  },
                }}
                headerRight={{
                  className: classes.auctionPrice,
                  i18nKey: useTranslateTab("labels.auction_header_right", undefined, true),
                  values: {
                    price: riven.starting_price || 0,
                  },
                }}
                footerShowOnHover
                footerRight={
                  <ActionWithTooltip
                    icon={faGlobe}
                    tooltip={useTranslateTab("buttons.view_on_wfm")}
                    actionProps={{ size: "sm" }}
                    iconProps={{ size: "xs" }}
                    onClick={() => open(`https://warframe.market/auction/${riven.id}`)}
                  />
                }
                renderBody={() => (
                  <Box className={classes.auctionBody}>
                    {riven.item.attributes.map((attr) => (
                      <RivenAttribute
                        key={attr.url_name}
                        i18nIdKey="url_name"
                        i18nKey="formattedValue"
                        groupProps={{ p: 1 }}
                        value={attr}
                        hideDetails
                        centered
                        hideGrade
                        textDecoration={
                          [...(riven.item.similarity.missing ?? []), ...(riven.item.similarity.extra ?? [])].includes(
                            `${attr.url_name}:${attr.positive}`,
                          )
                            ? "line-through"
                            : undefined
                        }
                      />
                    ))}
                  </Box>
                )}
              />
            ))}
          </SimpleGrid>
        </ScrollArea.Autosize>
      )}
    </DetailsSection>
  );
}
