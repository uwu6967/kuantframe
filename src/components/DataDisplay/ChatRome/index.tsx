import { Box, Button, Collapse, ScrollArea, Text, Textarea } from "@mantine/core";
import { TauriTypes, WFMarketTypes } from "$types/index";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft, faEllipsis, faPaperPlane } from "@fortawesome/free-solid-svg-icons";
import { useMutation, useQuery } from "@tanstack/react-query";
import api from "@api/index";
import { ChatMessage } from "../ChatMessage";
import { useEffect, useRef, useState } from "react";
import { useTranslateComponent } from "@hooks/useTranslate.hook";
import { Loading } from "@components/Shared/Loading";
import { useTauriEvent } from "@hooks/useTauriEvent.hook";
import { useAuthContext } from "@contexts/auth.context";
import i18next from "i18next";
import classes from "./ChatRome.module.css";

export type ChatRomeProps = {
  disableChat?: boolean;
  chat: WFMarketTypes.ChatData;
  goBack: () => void;
};

export const ChatRome = ({ chat, goBack, disableChat }: ChatRomeProps) => {
  const { user } = useAuthContext();
  const defaultMsgLength = 30;
  const maxMsgLength = 400;

  // State's
  const [messages, setMessages] = useState<WFMarketTypes.ChatMessage[]>([]);
  const [filteredMessages, setFilteredMessages] = useState<WFMarketTypes.ChatMessage[]>([]);
  const [showCount, setShowCount] = useState(defaultMsgLength);
  const [msg, setMsg] = useState<string>("");
  const [atBottom, setAtBottom] = useState(true);
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);

  // Fetch data from rust side
  const { isFetching, data } = useQuery({
    queryKey: ["chat_messages", chat.id],
    queryFn: () => api.chat.getChatMessages(chat.id),
  });

  useEffect(() => {
    setShowCount(defaultMsgLength);
    if (!data) return;
    //Filter by data
    setMessages(data);
    setTimeout(() => scrollToBottom(), 100);
  }, [data]);

  useEffect(() => {
    console.log("Messages", messages);
    if (messages.length > 0) {
      setFilteredMessages(messages.slice(0, showCount).reverse());
    }
  }, [messages, showCount]);

  // Translate general
  const useTranslateChatRome = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateComponent(`chat_rome.${key}`, { ...context }, i18Key);
  const useTranslateFields = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateChatRome(`fields.${key}`, { ...context }, i18Key);
  const useTranslateButtons = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateChatRome(`buttons.${key}`, { ...context }, i18Key);

  // Methods
  const scrollToBottom = () => viewport?.current!.scrollTo({ top: viewport.current!.scrollHeight, behavior: "smooth" });
  const FindUser = (id: string) => {
    return chat.chat_with.find((user) => user.id === id);
  };

  const handleOnMessage = (newMessage: WFMarketTypes.ChatMessage) => {
    if (newMessage.chat_id != chat.id) return;
    setMessages((msgs) => {
      let newMsgs = [...msgs];
      newMsgs.unshift(newMessage);
      return newMsgs;
    });
    if (atBottom) setTimeout(() => scrollToBottom(), 100);
  };

  const sendMessage = useMutation({
    mutationFn: (msg: string) => api.chat.send_message(chat.id, msg),
    onSuccess: async () => {
      setMsg("");
    },
    onError: (e) => {
      console.error(e);
    },
  });
  useTauriEvent(TauriTypes.Events.OnChatMessage, handleOnMessage, []);
  const other = chat.chat_with.find((u) => u.id !== user?.wfm_id) || chat.chat_with[0];
  const statusKey = `enums.user_status.${other?.status}`;
  return (
    <Box className={`kf-panel ${classes.root}`}>
      <Box className={`kf-head ${classes.head}`}>
        <Button variant="default" size="xs" className={classes.key} leftSection={<FontAwesomeIcon icon={faChevronLeft} />} onClick={goBack}>
          {useTranslateButtons("back_label")}
        </Button>
        <Box className={classes.identity}>
          <span className="kf-diamond" />
          <Text className={`kf-title ${classes.title}`}>{chat.chat_name}</Text>
          {i18next.exists(statusKey) && (
            <span className={classes.status} data-user-status={other?.status}>
              {i18next.t(statusKey) as string}
            </span>
          )}
        </Box>
        <Button
          variant="default"
          size="xs"
          className={classes.key}
          aria-expanded={isOptionsOpen}
          leftSection={<FontAwesomeIcon icon={faEllipsis} />}
          onClick={() => setIsOptionsOpen((o) => !o)}
        >
          {useTranslateButtons("options.label")}
        </Button>
      </Box>
      <Collapse expanded={isOptionsOpen} className={classes.options}>
        <Box className={`kf-strip ${classes.optionsStrip}`}>
          <Text inherit>{useTranslateButtons("options.delete")}</Text>
        </Box>
      </Collapse>
      <Box className={classes.log}>
        {isFetching && <Loading />}
        <ScrollArea
          className={classes.scroll}
          scrollbarSize={6}
          scrollbars="y"
          onBottomReached={() => setAtBottom(true)}
          onScrollPositionChange={(position) => {
            if (atBottom && position.y > 100) setAtBottom(false);
          }}
          onTopReached={() => setShowCount((c) => c + defaultMsgLength)}
          viewportRef={viewport}
        >
          <Box className={classes.messages}>
            {filteredMessages.map((message, index) => (
              <ChatMessage
                key={message.id}
                msg={message}
                user={FindUser(message.message_from)}
                sender={message.message_from == user?.wfm_id}
                grouped={index > 0 && filteredMessages[index - 1].message_from == message.message_from}
              />
            ))}
          </Box>
        </ScrollArea>
      </Box>
      <Box className={classes.composer}>
        <Box className={classes.field}>
          <Textarea
            disabled={disableChat}
            value={msg}
            onChange={(e) => setMsg(e.currentTarget.value)}
            error={msg.length > maxMsgLength ? useTranslateFields("message.too_long") : undefined}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage.mutateAsync(msg);
              }
            }}
            placeholder={useTranslateFields("message.placeholder")}
            maxRows={5}
          ></Textarea>
          <span className={`kf-num ${classes.counter}`} data-over={msg.length > maxMsgLength ? true : undefined}>
            {msg.length}/{maxMsgLength}
          </span>
        </Box>
        <Button
          className={`kf-primary kf-cut ${classes.send}`}
          disabled={msg.length > maxMsgLength || disableChat}
          leftSection={<FontAwesomeIcon icon={faPaperPlane} />}
          onClick={() => sendMessage.mutateAsync(msg)}
        >
          {useTranslateButtons("send_label")}
        </Button>
      </Box>
    </Box>
  );
};
