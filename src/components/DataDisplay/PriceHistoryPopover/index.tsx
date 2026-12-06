import { PriceHistory, TauriTypes } from "$types";
import { Countdown } from "@components/Shared/Countdown";
import { faHourglassHalf } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslateComponent, useTranslateEnums } from "@hooks/useTranslate.hook";
import { faWarframeMarket } from "@icons";
import { Popover, Title } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import dayjs from "dayjs";
import { PriceHistoryListItem } from "../PriceHistoryListItem";
import classes from "./PriceHistoryPopover.module.css";
export const PriceHistoryPopover = ({
  histories,
  status,
  size,
  cooldown,
}: {
  histories: PriceHistory[] | undefined;
  status: string | undefined;
  size?: "xs" | "sm" | "lg" | "1x" | "2x" | "3x" | "4x";
  cooldown?: TauriTypes.CoolDownInfo | undefined;
}) => {
  const [opened, { close, open }] = useDisclosure(false);
  const showCooldown = cooldown && dayjs().isBefore(dayjs(cooldown.end_time));
  const emptyLabel = useTranslateComponent("price_history_popover.labels.empty");
  const latest = (histories || []).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 5);
  return (
    <Popover position="bottom" opened={opened}>
      <Popover.Target>
        <FontAwesomeIcon
          onMouseEnter={open}
          onMouseLeave={close}
          size={size || "4x"}
          icon={faWarframeMarket}
          data-stock-status={status || "live"}
          data-color-mode="text"
          style={{ marginRight: "3px", color: showCooldown ? "var(--kf-warn)" : undefined }}
        />
      </Popover.Target>
      <Popover.Dropdown className={classes.dropdown}>
        <div className={`kf-head ${classes.head}`}>
          <span className="kf-diamond" />
          <Title order={4} className="kf-title">
            {useTranslateComponent("price_history_popover.labels.price_history")}
          </Title>
          <span className={`kf-tag ${classes.status}`} data-stock-status={status || "live"}>
            {useTranslateEnums(`stock_status.${status || "live"}`)}
          </span>
        </div>
        {showCooldown && (
          <div className={classes.cooldown}>
            <FontAwesomeIcon icon={faHourglassHalf} />
            <Countdown
              text={useTranslateEnums(`cooldown.${cooldown.cooldown_type}`)}
              startDate={new Date(cooldown.start_time || "")}
              endDate={new Date(cooldown.end_time || "")}
            />
          </div>
        )}
        <div className={classes.list}>
          {latest.length === 0 && <div className={`kf-empty ${classes.empty}`}>{emptyLabel}</div>}
          {latest.map((price, index) => (
            <PriceHistoryListItem key={index} history={price} />
          ))}
        </div>
      </Popover.Dropdown>
    </Popover>
  );
};
