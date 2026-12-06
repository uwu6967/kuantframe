import { Avatar, Badge, Box, Group } from "@mantine/core";
import { StatsWithIcon } from "@components/Shared/StatsWithIcon";
import { TauriTypes } from "$types";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendar,
  faEnvelope,
  faGlobe,
  faLanguage,
  faShoppingCart,
  faExchangeAlt,
  faCoins,
  faNetworkWired,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";
import dayjs from "dayjs";
import { useTranslatePages } from "@hooks/useTranslate.hook";
import ta from "../../../../TradingAnalytics.module.css";
import classes from "../../WFGDPR.module.css";

interface OverviewPanelProps {
  value: TauriTypes.WFGDPRAccount | null;
}

// A stat tile takes the tone of what it counts: a 14% tint as the tile face, the tone itself on the icon.
const tile = (tone: string) => `color-mix(in srgb, ${tone} 14%, transparent)`;
const toneIcon = (icon: IconDefinition, tone: string) => (
  <FontAwesomeIcon icon={icon} className={classes.statIcon} style={{ ["--tone" as string]: tone }} />
);

export const OverviewPanel = ({ value }: OverviewPanelProps) => {
  if (!value)
    return (
      <Box className={ta.view}>
        <div className="kf-empty">No account selected.</div>
      </Box>
    );

  // Translate general
  const useTranslate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslatePages(`trading_analytics.tabs.wfgdpr.overview.${key}`, { ...context }, i18Key);

  const totalPlatinumTraded = value.trades.reduce((sum, t) => sum + t.platinum, 0);
  const totalSpent = value.purchases.reduce((sum, p) => sum + p.price, 0);
  const uniqueIPs = new Set(value.ips).size;

  const tones = {
    trade: "var(--qf-transaction-type-trade, var(--kf-info))",
    platinum: "var(--kf-profit)",
    purchase: "var(--qf-transaction-type-purchase, var(--kf-negative))",
    credits: "var(--kf-warn)",
    money: "var(--kf-positive)",
    neutral: "var(--kf-gold)",
  };

  return (
    <Box className={`${ta.view} ${ta.scroll}`}>
      <Box className={classes.overview}>
        {/* Profile Header */}
        <StatsWithIcon
          icon={
            <Avatar size={46} className={classes.avatar}>
              {value.display_name.slice(0, 2).toUpperCase()}
            </Avatar>
          }
          title={useTranslate("labels.member_since")}
          count={dayjs(value.account_creation_date).format("DD MMM YYYY")}
          color="transparent"
          footer={
            <Group gap="xs" wrap="wrap">
              <span className={classes.mail}>
                <FontAwesomeIcon icon={faEnvelope} />
                {value.email}
              </span>
              {value.subscribed_to_emails && (
                <Badge variant="light" color="green">
                  {useTranslate("labels.subscribed")}
                </Badge>
              )}
              <Badge variant="light" color="gray" leftSection={<FontAwesomeIcon icon={faGlobe} style={{ fontSize: 10 }} />}>
                {value.country_code}
              </Badge>
              <Badge variant="light" color="gray" leftSection={<FontAwesomeIcon icon={faLanguage} style={{ fontSize: 10 }} />}>
                {value.language}
              </Badge>
              {value.signup_page && (
                <Badge variant="light" color="gray">
                  via {value.signup_page}
                </Badge>
              )}
            </Group>
          }
        />

        {/* Stats */}
        <Box className={classes.statGrid}>
          <StatsWithIcon
            icon={toneIcon(faExchangeAlt, tones.trade)}
            title={useTranslate("labels.trades")}
            count={value.trades.length.toLocaleString()}
            color={tile(tones.trade)}
          />
          <StatsWithIcon
            icon={toneIcon(faCoins, tones.platinum)}
            title={useTranslate("labels.platinum_traded")}
            count={totalPlatinumTraded.toLocaleString()}
            color={tile(tones.platinum)}
          />
          <StatsWithIcon
            icon={toneIcon(faShoppingCart, tones.purchase)}
            title={useTranslate("labels.purchases")}
            count={value.purchases.length.toLocaleString()}
            color={tile(tones.purchase)}
          />
          <StatsWithIcon
            icon={toneIcon(faCoins, tones.credits)}
            title={useTranslate("labels.total_spent")}
            count={`${totalSpent.toLocaleString()} cr`}
            color={tile(tones.credits)}
          />
          <StatsWithIcon
            icon={toneIcon(faExchangeAlt, tones.money)}
            title={useTranslate("labels.transactions")}
            count={value.transactions.length.toLocaleString()}
            color={tile(tones.money)}
          />
          <StatsWithIcon
            icon={toneIcon(faNetworkWired, tones.neutral)}
            title={useTranslate("labels.unique_ips")}
            count={uniqueIPs}
            color={tile(tones.neutral)}
          />
          <StatsWithIcon
            icon={toneIcon(faCalendar, tones.neutral)}
            title={useTranslate("labels.total_logins")}
            count={value.logins.length.toLocaleString()}
            color={tile(tones.neutral)}
          />
        </Box>
      </Box>
    </Box>
  );
};
