import { TauriTypes } from "$types";
import api, { SendTauriEvent } from "@api/index";
import { useAppContext } from "@contexts/app.context";
import { useLiveScraperContext } from "@contexts/liveScraper.context";
import { faCartShopping, faHandshake, faHeart, faPlay, faStop, faTag, IconDefinition } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslateComponent, useTranslateEnums, useTranslateForms } from "@hooks/useTranslate.hook";
import { Box, Button, Group, Paper, Text, Tooltip, UnstyledButton } from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { useMutation } from "@tanstack/react-query";
import { TextTranslate } from "../../Shared/TextTranslate";
import classes from "./LiveScraperControl.module.css";

const TRADE_MODE_ICONS: Record<TauriTypes.TradeMode, IconDefinition> = {
  [TauriTypes.TradeMode.Buy]: faCartShopping,
  [TauriTypes.TradeMode.Sell]: faTag,
  [TauriTypes.TradeMode.Wishlist]: faHeart,
  [TauriTypes.TradeMode.Syndicate]: faHandshake,
};

export function LiveScraperControl() {
  // Contexts
  const { is_running, message } = useLiveScraperContext();
  const { settings } = useAppContext();

  // Translate general
  const useTranslateLiveScraper = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateComponent(`live_scraper_control.${key}`, { ...context }, i18Key);
  const useTranslatePrompt = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateLiveScraper(`prompts.${key}`, { ...context }, i18Key);
  const useTranslateButtons = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateLiveScraper(`buttons.${key}`, { ...context }, i18Key);
  const useTranslateErrors = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateLiveScraper(`errors.${key}`, { ...context }, i18Key);
  const useTranslateTradeModeField = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateForms(`settings.tabs.live_scraper.general.fields.trade_modes.${key}`, { ...context }, i18Key);
  const useTranslateTradeMode = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateEnums(`trade_mode.${key}`, { ...context }, i18Key);
  const useTranslateStockMode = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateEnums(`stock_mode.${key}`, { ...context }, i18Key);

  // Mutations
  const StartTradingMutation = useMutation({
    mutationFn: () => api.live_scraper.toggle(),
    onSuccess: async () => {},
    onError: () => notifications.show({ title: useTranslateErrors("login.title"), message: useTranslateErrors("login.message"), color: "red.7" }),
  });
  const UpdateTradeModesMutation = useMutation({
    mutationFn: async (trade_modes: TauriTypes.TradeMode[]) => {
      if (!settings) return;
      await api.app.updateSettings({
        ...settings,
        live_scraper: { ...settings.live_scraper, general: { ...settings.live_scraper.general, trade_modes } },
      });
      SendTauriEvent(TauriTypes.Events.RefreshSettings);
    },
    onError: (e) => {
      console.error(e);
      notifications.show({ title: useTranslateTradeModeField("label"), message: useTranslateTradeModeField("error"), color: "red.7" });
    },
  });

  const stockMode = settings?.live_scraper.general.stock_mode;
  const tradeModesEnabled = stockMode == TauriTypes.StockMode.Item || stockMode == TauriTypes.StockMode.All;
  const activeModes = settings?.live_scraper.general.trade_modes || [];
  const hasMessage = is_running && !!message && message.i18nKey !== "";

  const ToggleLiveTrading = (start: boolean) => {
    if (start) {
      if (settings?.live_scraper.general.auto_delete)
        modals.openConfirmModal({
          title: useTranslatePrompt("start.title"),
          children: <Text size="sm">{useTranslatePrompt("start.message")}</Text>,
          labels: { confirm: useTranslatePrompt("start.confirm"), cancel: useTranslatePrompt("start.cancel") },
          onConfirm: async () => StartTradingMutation.mutate(),
        });
      else StartTradingMutation.mutate();
    } else {
      api.live_scraper.toggle();
    }
  };

  const ToggleMode = (mode: TauriTypes.TradeMode) => {
    const next = activeModes.includes(mode) ? activeModes.filter((m) => m !== mode) : [...activeModes, mode];
    UpdateTradeModesMutation.mutate(next);
  };

  return (
    <Paper className={`kf-panel ${classes.deck}`} data-running={is_running}>
      {/* Status */}
      <Box className={`${classes.zone} ${classes.status}`}>
        <Box className={`kf-diamond ${classes.orb}`} data-running={is_running} data-lit={is_running} data-pulse={is_running} />
        <Box miw={0}>
          <Text fw={700} lh={1.2} className={classes.title}>
            {useTranslateLiveScraper("title")}
          </Text>
          <Box className={classes.message}>
            {hasMessage ? (
              <TextTranslate
                size="xs"
                i18nKey={useTranslateLiveScraper(message?.i18nKey || "", undefined, true)}
                values={message?.values || {}}
              />
            ) : (
              <Text size="xs" c="dimmed">
                {useTranslateLiveScraper(is_running ? "status.running" : "status.stopped")}
                {stockMode ? ` · ${useTranslateStockMode(stockMode)}` : ""}
              </Text>
            )}
          </Box>
        </Box>
      </Box>

      {/* Trade modes */}
      <Tooltip label={useTranslateLiveScraper("trade_modes_locked")} disabled={tradeModesEnabled} withArrow>
        <Group gap={12} wrap="nowrap" className={`${classes.zone} ${classes.modes}`} data-disabled={!tradeModesEnabled}>
          <Text className="kf-label">{useTranslateTradeModeField("label")}</Text>
          <Box className={classes.keys}>
            {Object.values(TauriTypes.TradeMode).map((mode) => (
              <UnstyledButton
                key={mode}
                className={classes.mode}
                data-mode={mode}
                data-active={activeModes.includes(mode)}
                disabled={!settings || !tradeModesEnabled || UpdateTradeModesMutation.isPending}
                onClick={() => ToggleMode(mode)}
                aria-pressed={activeModes.includes(mode)}
              >
                <FontAwesomeIcon icon={TRADE_MODE_ICONS[mode]} size="sm" />
                <span>{useTranslateTradeMode(mode)}</span>
              </UnstyledButton>
            ))}
          </Box>
        </Group>
      </Tooltip>

      {/* Start / Stop */}
      <Box className={`${classes.zone} ${classes.action}`}>
        <Button
          size="md"
          className={`kf-cut ${classes.toggle}`}
          data-running={is_running}
          loading={StartTradingMutation.isPending}
          loaderProps={{ color: "currentColor" }}
          leftSection={<FontAwesomeIcon icon={is_running ? faStop : faPlay} />}
          onClick={() => ToggleLiveTrading(!is_running)}
        >
          {useTranslateButtons(is_running ? "stop" : "start")}
        </Button>
      </Box>
    </Paper>
  );
}
