import { ItemRiven, ItemWithMeta, TauriTypes } from "$types";
import { WFMThumbnail } from "@api/index";
import { useCacheContext } from "@contexts/cache.context";
import { useTranslateComponent } from "@hooks/useTranslate.hook";
import { Box, HoverCard, Image, Text } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { fetch as tauriFetch } from "@tauri-apps/plugin-http";
import { ReactNode } from "react";
import { RivenPreview } from "../RivenPreview";
import classes from "./ItemHoverCard.module.css";

const RARITIES = ["common", "uncommon", "rare", "legendary"] as const;
type Look = (typeof RARITIES)[number] | "prime" | "riven" | "default";
// Tags that describe the card itself rather than what the item is for.
const HIDDEN_TAGS = new Set<string>([...RARITIES, "mod", "prime", "tradable", "set", "component", "blueprint"]);

const pretty = (tag: string) => tag.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const isRiven = (value: ItemWithMeta): value is TauriTypes.StockRiven & { weapon_name: string } =>
  !!value && "attributes" in value && "mod_name" in value && "weapon_name" in value;

const findItem = (value: ItemWithMeta, items: TauriTypes.CacheTradableItem[]) => {
  if (!value) return undefined;
  const id = "wfm_id" in value ? value.wfm_id : undefined;
  const url = "wfm_url" in value ? value.wfm_url : undefined;
  return items.find((i) => (id && i.wfmId === id) || (url && i.wfmUrl === url));
};

// warframe.market sends no CORS headers, so ask through Tauri's HTTP plugin
// (scoped to api.warframe.market/v2/item/* in capabilities).
const fetchDescription = async (slug: string): Promise<string> => {
  const res = await tauriFetch(`https://api.warframe.market/v2/item/${slug}`, { headers: { Language: "en" } });
  if (!res.ok) return "";
  const json = await res.json();
  return json?.data?.i18n?.en?.description || "";
};

const ModCard = ({ value }: { value: ItemWithMeta }) => {
  const { tradableItems } = useCacheContext();
  const useTranslate = (key: string, context?: { [key: string]: any }) => useTranslateComponent(`item_hover_card.${key}`, { ...context });

  const item = findItem(value, tradableItems || []);
  const slug = item?.wfmUrl;
  const { data: description } = useQuery({
    queryKey: ["wfm_item_description", slug],
    queryFn: () => fetchDescription(slug as string),
    enabled: !!slug,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
  });

  if (!item) return null;

  const tags = item.tags || [];
  const look: Look = (RARITIES.find((r) => tags.includes(r)) as Look) ?? (tags.includes("prime") ? "prime" : "default");
  const subType = value && "sub_type" in value ? value.sub_type : undefined;
  const maxRank = item.subTypes?.maxRank ?? 0;
  const rank = Math.min(subType?.rank ?? 0, maxRank);
  const kinds = tags.filter((t) => !HIDDEN_TAGS.has(t)).slice(0, 3);
  const isMod = tags.includes("mod");

  return (
    <Box className={classes.frame} data-look={look}>
      <Box className={classes.card}>
        <Box className={classes.art}>
          <Image src={WFMThumbnail(item.icon)} alt={item.name} fit="contain" h={178} fallbackSrc="/question.png" />
          {look !== "default" && (
            <Text className={classes.rarity} component="span">
              {useTranslate(`rarity.${look}`)}
            </Text>
          )}
        </Box>
        <Box className={classes.body}>
          <Text className={classes.name}>{item.name}</Text>
          {description && <Text className={classes.description}>{description}</Text>}
          {maxRank > 0 && (
            <Box className={classes.ranks} aria-label={useTranslate("rank", { rank, max: maxRank })}>
              {Array.from({ length: maxRank }).map((_, i) => (
                <span key={i} className={classes.pip} data-filled={i < rank} />
              ))}
            </Box>
          )}
          {maxRank > 0 && (
            <Text className={classes.rankText}>{useTranslate("rank", { rank, max: maxRank })}</Text>
          )}
        </Box>
        <Box className={classes.footer}>
          <Text className={classes.kind}>{kinds.length > 0 ? kinds.map(pretty).join(" · ") : isMod ? "Mod" : ""}</Text>
          <Text className={classes.meta}>
            {item.masteryReq > 0 ? `${useTranslate("mastery", { mr: item.masteryReq })} · ` : ""}
            {useTranslate("trade_tax", { tax: item.tradeTax.toLocaleString() })}
          </Text>
        </Box>
      </Box>
    </Box>
  );
};

export type ItemHoverCardProps = {
  value: ItemWithMeta;
  children: ReactNode;
};

/** Wraps an item name; hovering it shows the item as a Warframe-style mod card. */
export function ItemHoverCard({ value, children }: ItemHoverCardProps) {
  return (
    <HoverCard openDelay={300} closeDelay={60} position="right-start" offset={16} withinPortal shadow="xl" zIndex={300}>
      <HoverCard.Target>
        <Box className={classes.target}>{children}</Box>
      </HoverCard.Target>
      <HoverCard.Dropdown className={classes.dropdown}>
        {isRiven(value) ? (
          <RivenPreview type="withBackground" compact value={{ ...(value as unknown as ItemRiven), name: value.weapon_name }} />
        ) : (
          <ModCard value={value} />
        )}
      </HoverCard.Dropdown>
    </HoverCard>
  );
}
