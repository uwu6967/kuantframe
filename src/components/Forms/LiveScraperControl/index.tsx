import { TauriTypes } from "$types";
import api, { SendTauriEvent } from "@api/index";
import { useAppContext } from "@contexts/app.context";
import { useLiveScraperContext } from "@contexts/liveScraper.context";
import { useTranslateComponent, useTranslateEnums, useTranslateForms } from "@hooks/useTranslate.hook";
import { Button, Center, Group, MultiSelect, Stack, Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { TextTranslate } from "../../Shared/TextTranslate";

export function LiveScraperControl() {
  // States
  const { is_running, message } = useLiveScraperContext();
  const { settings } = useAppContext();

  // State
  const [showMessage, setShowMessage] = useState(false);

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

  // Mutations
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
  const tradeModesEnabled =
    settings?.live_scraper.general.stock_mode == TauriTypes.StockMode.Item || settings?.live_scraper.general.stock_mode == TauriTypes.StockMode.All;

  const StartTradingMutation = useMutation({
    mutationFn: () => api.live_scraper.toggle(),
    onSuccess: async () => {},
    onError: () => notifications.show({ title: useTranslateErrors("login.title"), message: useTranslateErrors("login.message"), color: "red.7" }),
  });

  useEffect(() => {
    setShowMessage(!!message && message.i18nKey !== "");
  }, [message]);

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

  return (
    <Center>
      <Stack gap={5} justify="center">
        <Group justify="center">
          <Button loading={StartTradingMutation.isPending} onClick={() => ToggleLiveTrading(!is_running)}>
            {useTranslateButtons(is_running ? "stop" : "start")}
          </Button>
          <MultiSelect
            aria-label={useTranslateTradeModeField("label")}
            placeholder={useTranslateTradeModeField("label")}
            title={useTranslateTradeModeField("description")}
            disabled={!settings || !tradeModesEnabled || UpdateTradeModesMutation.isPending}
            miw={250}
            data={Object.values(TauriTypes.TradeMode).map((mode) => ({ value: mode, label: useTranslateTradeMode(mode) }))}
            value={settings?.live_scraper.general.trade_modes || []}
            onChange={(value) => UpdateTradeModesMutation.mutate(value as TauriTypes.TradeMode[])}
            radius="md"
          />
        </Group>
        {is_running && showMessage && (
          <TextTranslate i18nKey={useTranslateLiveScraper(message?.i18nKey || "", undefined, true)} values={message?.values || {}} />
        )}
      </Stack>
    </Center>
  );
}

