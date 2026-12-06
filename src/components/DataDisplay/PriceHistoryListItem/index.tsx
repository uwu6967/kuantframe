import { Paper } from "@mantine/core";
import classes from "./PriceHistoryListItem.module.css";
import { PriceHistory } from "$types";
import { TimerStamp } from "../../Shared/TimerStamp";
import { ActionWithTooltip } from "../../Shared/ActionWithTooltip";
import { useTranslateCommon } from "../../../hooks/useTranslate.hook";
import { faTrashCan } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlat } from "@icons";
export type PriceHistoryListItemProps = {
  index?: number;
  history: PriceHistory;
  onDelete?: (index: number) => void;
};

export function PriceHistoryListItem({ history, onDelete, index }: PriceHistoryListItemProps) {
  return (
    <Paper className={classes.root}>
      <span className={classes.price}>
        {history.price}
        <FontAwesomeIcon icon={faPlat} className={classes.plat} />
      </span>
      <span className={classes.meta}>
        <TimerStamp date={history.created_at} />
        {onDelete && (
          <ActionWithTooltip
            tooltip={useTranslateCommon("buttons.delete.label")}
            color={"red.7"}
            icon={faTrashCan}
            actionProps={{ size: "sm" }}
            iconProps={{ size: "xs" }}
            onClick={async (e) => {
              e.stopPropagation();
              onDelete(index === undefined ? -1 : index);
            }}
          />
        )}
      </span>
    </Paper>
  );
}
