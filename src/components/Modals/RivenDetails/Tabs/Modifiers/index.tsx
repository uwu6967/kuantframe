import { Box, Select, Text } from "@mantine/core";
import { RivenAttribute, TauriTypes } from "$types";
import { RivenAttribute as RivenAttributeCon } from "@components/DataDisplay/RivenAttribute";
import { useTranslateModals } from "@hooks/useTranslate.hook";
import { useEffect, useState } from "react";
import { DetailsSection } from "../../../ItemDetails/Section";
import classes from "../../../ItemDetails/Details.module.css";

interface Variant {
  disposition: number;
  disposition_rank: number;
  name: string;
  ranks: RivenAttribute[][];
}
interface Properties {
  attributes: RivenAttribute[];
  last_transactions?: TauriTypes.TransactionDto[];
  variants?: Variant[];
  [key: string]: any;
}

export type ModifiersTabProps = {
  value: TauriTypes.StockRiven<Properties> | undefined;
};

export function ModifiersTab({ value }: ModifiersTabProps) {
  if (!value) return <></>;
  // Translate general
  const useTranslate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateModals(`riven_details.tabs.modifiers.${key}`, { ...context }, i18Key);

  const [selectedWeapon, setSelectedWeapon] = useState<Variant | null>(null);
  const [rank, setRank] = useState<number>(0);

  useEffect(() => {
    if (!value.properties.variants) {
      setSelectedWeapon({
        name: "",
        disposition: 0,
        disposition_rank: 0,
        ranks: [value.properties.attributes],
      });
      setRank(0);
    } else {
      setSelectedWeapon(value.properties.variants[0]);
      setRank(value.sub_type?.rank ?? 0);
    }
  }, [value]);

  const hasVariants = value.properties.variants && value.properties.variants.length > 0;
  const weaponLabel = useTranslate("labels.weapon");
  const rankLabel = useTranslate("labels.rank");

  return (
    <DetailsSection
      title={useTranslate("title")}
      actions={
        hasVariants && (
          <Box className={classes.headControls}>
            <Text component="label" className={`kf-label ${classes.headControl}`}>
              {weaponLabel}
              <Select
                aria-label={weaponLabel}
                size="xs"
                w={150}
                data={value.properties.variants?.map((variant) => variant.name) || []}
                value={selectedWeapon?.name || ""}
                onChange={(val) => {
                  const selected = value.properties.variants?.find((variant) => variant.name === val);
                  if (selected) setSelectedWeapon(selected);
                }}
                variant="default"
              />
            </Text>
            <Text component="label" className={`kf-label ${classes.headControl}`}>
              {rankLabel}
              <Select
                aria-label={rankLabel}
                size="xs"
                w={72}
                data={
                  selectedWeapon?.ranks.length ? selectedWeapon.ranks.map((_, index) => ({ label: index.toString(), value: index.toString() })) : []
                }
                value={rank.toString()}
                onChange={(val) => {
                  if (!val) return;
                  setRank(parseInt(val, 10));
                }}
                variant="default"
              />
            </Text>
          </Box>
        )
      }
    >
      <Box className={classes.modifiers}>
        {selectedWeapon?.ranks[rank]?.map((modifier: RivenAttribute, index: number) => (
          <RivenAttributeCon key={index} value={modifier} hideDetails={false} />
        ))}
      </Box>
    </DetailsSection>
  );
}
