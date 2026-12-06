import { TauriTypes, WFMarketTypes } from "$types";
import api, { WFMThumbnail } from "@api/index";
import { ChatRome } from "@components/DataDisplay/ChatRome";
import { SearchField } from "@components/Forms/SearchField";
import { ActionWithTooltip } from "@components/Shared/ActionWithTooltip";
import { useAppContext } from "@contexts/app.context";
import { useAuthContext } from "@contexts/auth.context";
import { faRefresh, faTrash, faTrashCan } from "@fortawesome/free-solid-svg-icons";
import { useHasAlert } from "@hooks/useHasAlert.hook";
import { useTauriEvent } from "@hooks/useTauriEvent.hook";
import { useTranslatePages } from "@hooks/useTranslate.hook";
import { Avatar, Box, Container, Group, ScrollArea, Text, Tooltip } from "@mantine/core";
import { useLocalStorage } from "@mantine/hooks";
import i18next from "i18next";
import { useEffect, useState } from "react";
import { PaginationFooter } from "../../components/Shared/PaginationFooter";
import { Loading } from "../../components/Shared/Loading";
import { TimerStamp } from "../../components/Shared/TimerStamp";
import classes from "./Chat.module.css";
import { useModals } from "./modals";
import { useMutations } from "./mutations";
import { useChatQueries } from "./queries";

export default function ChatPage() {
  // Contexts
  const { user } = useAuthContext();
  const { app_error } = useAppContext();
  // States
  const [queryData, setQueryData] = useLocalStorage<WFMarketTypes.WfmChatDataControllerGetListParams>({
    key: "chat_query_key",
    getInitialValueInEffect: false,
    defaultValue: { page: 1, limit: 10, sort_by: "last_update", sort_direction: "desc" },
  });

  // Translate general
  const useTranslateTabOrder = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslatePages(`chat.${key}`, { ...context }, i18Key);
  const useTranslateButtons = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateTabOrder(`buttons.${key}`, { ...context }, i18Key);
  const useTranslateErrors = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateTabOrder(`errors.${key}`, { ...context }, i18Key);
  const useTranslateSuccess = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateTabOrder(`success.${key}`, { ...context }, i18Key);
  const useTranslateBasePrompt = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateTabOrder(`prompts.${key}`, { ...context }, i18Key);

  const [activeChat, setActiveChat] = useState<WFMarketTypes.ChatData | undefined>(undefined);
  // Queries
  const { paginationQuery, refetchQueries, updateChatData } = useChatQueries({ queryData });
  // Queries
  const { deleteMutation } = useMutations({ useTranslateSuccess, useTranslateErrors, refetchQueries, setLoadingRows: () => {} });
  // Queries
  const { OpenDeleteModal } = useModals({ deleteMutation, useTranslateBasePrompt });

  const handleOnMessage = (message: WFMarketTypes.ChatMessage) => {
    if (message.requirer_refresh) return refetchQueries();
    if (message.chat_id != (activeChat?.id || "")) updateChatData({ id: message.chat_id, messages: [message], unread_count: 1 });
  };

  useEffect(() => {
    if (!activeChat) api.chat.set_active(undefined);
    else updateChatData({ id: activeChat.id, unread_count: -1 });
    return () => {
      api.chat.set_active(undefined);
    };
  }, [activeChat]);

  useTauriEvent(TauriTypes.Events.OnChatMessage, handleOnMessage, [activeChat]);

  const hasAlert = useHasAlert();
  const chats = paginationQuery.data?.results || [];
  return (
    <Container size={"100%"} data-has-alert={hasAlert} className={`kf-grid ${classes.root}`}>
      <Box className={classes.layout} data-open={activeChat ? true : undefined}>
        <Box className={`kf-panel ${classes.rooms}`}>
          <Box className={classes.search}>
            <SearchField
              value={queryData.query || ""}
              onChange={(text) => setQueryData((prev) => ({ ...prev, query: text }))}
              rightSectionWidth={63}
              rightSection={
                <Group gap={5}>
                  <ActionWithTooltip
                    tooltip={useTranslateButtons("refresh_tooltip")}
                    icon={faRefresh}
                    color={"green.7"}
                    actionProps={{ size: "sm" }}
                    iconProps={{ size: "xs" }}
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  />
                  <ActionWithTooltip
                    tooltip={useTranslateButtons("delete_all_tooltip")}
                    icon={faTrashCan}
                    color={"red.7"}
                    actionProps={{ size: "sm" }}
                    iconProps={{ size: "xs" }}
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  />
                </Group>
              }
            />
          </Box>
          <Box className={classes.list}>
            {paginationQuery.isLoading && <Loading />}
            <ScrollArea scrollbarSize={6} scrollbars="y" className={classes.scroll}>
              {paginationQuery.data && chats.length === 0 && (
                <Box className={`kf-empty ${classes.empty}`}>
                  <span className="kf-diamond" />
                  {useTranslateTabOrder("empty")}
                </Box>
              )}
              {chats.map((chat, i) => {
                const others = chat.chat_with.filter((u) => u.id !== user?.wfm_id);
                const status = chat.chat_with[0]?.status;
                const statusKey = `enums.user_status.${status}`;
                const last = chat.messages[chat.messages.length - 1];
                const lastFrom = chat.chat_with.find((u) => u.id === last?.message_from)?.ingame_name;
                const time = <TimerStamp text={useTranslateTabOrder("chat_item.last_update")} date={new Date(chat.last_update)} />;
                return (
                  <Box
                    key={i}
                    role="button"
                    tabIndex={0}
                    className={`kf-item ${classes.row}`}
                    data-kf-bar="left"
                    data-active={chat.id == activeChat?.id}
                    data-selected={chat.id == activeChat?.id}
                    data-compact={activeChat ? true : undefined}
                    data-unread={chat.unread_count > 0 ? true : undefined}
                    data-user-status={status}
                    onClick={() => setActiveChat(chat)}
                    onKeyDown={(e) => {
                      if (e.target !== e.currentTarget || (e.key !== "Enter" && e.key !== " ")) return;
                      e.preventDefault();
                      setActiveChat(chat);
                    }}
                  >
                    <Avatar.Group spacing="xs" className={classes.avatars}>
                      {others.map((user) => (
                        <Tooltip key={user.id} label={user.ingame_name} position="top">
                          <Avatar src={WFMThumbnail(user.avatar || "")} />
                        </Tooltip>
                      ))}
                    </Avatar.Group>
                    <Box className={classes.who}>
                      <Text className={classes.name}>{chat.chat_name}</Text>
                      {activeChat ? (
                        <Box className={classes.time}>{time}</Box>
                      ) : (
                        i18next.exists(statusKey) && <Text className={classes.status}>{i18next.t(statusKey) as string}</Text>
                      )}
                    </Box>
                    {!activeChat && (
                      <Box className={classes.last}>
                        {lastFrom && <Text className={classes.lastFrom}>{lastFrom}</Text>}
                        <Text className={classes.lastText} dangerouslySetInnerHTML={{ __html: last?.message || "" }} />
                      </Box>
                    )}
                    <Box className={classes.side}>
                      {!activeChat && <Box className={classes.time}>{time}</Box>}
                      {chat.unread_count > 0 && <span className={classes.unread}>{chat.unread_count}</span>}
                    </Box>
                    {!activeChat && (
                      <Box className={classes.rowActions}>
                        <ActionWithTooltip
                          tooltip={useTranslateButtons("delete_tooltip")}
                          color="red.7"
                          icon={faTrash}
                          actionProps={{ size: "md" }}
                          iconProps={{ size: "xs" }}
                          onClick={(e) => {
                            e.stopPropagation();
                            OpenDeleteModal(chat.id);
                          }}
                        />
                      </Box>
                    )}
                  </Box>
                );
              })}
            </ScrollArea>
          </Box>
          {!activeChat && (
            <Box className={classes.pager}>
              <PaginationFooter
                page={queryData.page}
                limit={queryData.limit || 2}
                limitOptions={["10", "25", "50", "100", "200"]}
                total={paginationQuery.data?.total || 0}
                onPageChange={(page) => setQueryData((prev) => ({ ...prev, page }))}
                onLimitChange={(limit) => setQueryData((prev) => ({ ...prev, page: 1, limit }))}
              />
            </Box>
          )}
        </Box>
        {activeChat && (
          <Box className={classes.room}>
            <ChatRome
              chat={activeChat}
              goBack={() => setActiveChat(undefined)}
              disableChat={app_error && app_error.hasOperation("Chat:Disconnected")}
            />
          </Box>
        )}
      </Box>
    </Container>
  );
}
