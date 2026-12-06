import { Avatar, Collapse, Text, Tooltip } from "@mantine/core";
import { WFMarketTypes } from "$types/index";
import { WFMThumbnail } from "@api/index";
import classes from "./ChatMessage.module.css";
import { useEffect, useState } from "react";
import dayjs from "dayjs";
import calendar from "dayjs/plugin/calendar";
dayjs.extend(calendar);
import { decodeHtmlEntities } from "@utils/helper";

export type ChatMessageProps = {
  user: WFMarketTypes.User | undefined;
  sender: boolean;
  msg: WFMarketTypes.ChatMessage;
  /** Follow-up message from the same sender as the one above: the avatar is not repeated. */
  grouped?: boolean;
};

export const ChatMessage = ({ user, msg, sender, grouped }: ChatMessageProps) => {
  const position = sender ? "right" : "left";
  const [msgDate, setMsgDate] = useState("");
  const [opened, setOpen] = useState(false);
  useEffect(() => {
    const date = new Date(msg.send_date);
    // If message is older than 48 hours show date
    if (dayjs().diff(date, "h") > 48) setMsgDate(dayjs(date).format("MMMM D, YYYY h:mm A"));
    else setMsgDate(dayjs(date).calendar());

    return () => {};
  }, [msg.send_date]);
  return (
    <div data-position={position} data-grouped={grouped ? true : undefined} className={classes.chatMessage}>
      {position === "left" &&
        (grouped ? (
          <span className={classes.avatarSlot} />
        ) : (
          <Tooltip label={user?.ingame_name} position="right">
            <Avatar className={classes.avatar} src={WFMThumbnail(user?.avatar || "")} />
          </Tooltip>
        ))}
      <div className={classes.stack} data-position={position}>
        <div
          role="button"
          tabIndex={0}
          aria-expanded={opened}
          className={classes.bubble}
          data-position={position}
          onClick={() => {
            setOpen((o) => !o);
          }}
          onKeyDown={(e) => {
            if (e.key !== "Enter" && e.key !== " ") return;
            e.preventDefault();
            setOpen((o) => !o);
          }}
        >
          {decodeHtmlEntities(msg.raw_message)}
        </div>
        <Collapse expanded={opened}>
          <Text className={classes.date}>{msgDate}</Text>
        </Collapse>
      </div>
    </div>
  );
};
