import { Box, Button, Center, Overlay, Text } from "@mantine/core";
import classes from "./PatreonOverlay.module.css";
import { HasPermission } from "@api/index";
import { TauriTypes } from "$types";
import { useTranslateComponent } from "@hooks/useTranslate.hook";
import { TextTranslate } from "../TextTranslate";
import { modals } from "@mantine/modals";
import { useGetPatreonInfo } from "@hooks/useGetPatreonInfo.hook";
import { useEffect, useState } from "react";
export type PatreonOverlayProps = {
  permission: TauriTypes.PermissionsFlags;
  tier?: string;
};

export function PatreonOverlay({ permission, tier }: PatreonOverlayProps) {
  const patreonInfo = useGetPatreonInfo();
  // Translate general
  const useTranslateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateComponent(`patreon_overlay.${key}`, { ...context }, i18Key);
  const useTranslateButtons = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateForm(`buttons.${key}`, { ...context }, i18Key);
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  // Check permissions for export on mount
  useEffect(() => {
    HasPermission(permission).then((res) => setHasPermission(res));
  }, [permission]);
  return (
    <Overlay hidden={hasPermission} color="#000" backgroundOpacity={0.82} blur={0}>
      <Center style={{ height: "100%" }}>
        <Box className={`kf-panel ${classes.patreonCard}`}>
          <Text className={`kf-title ${classes.title}`}>{useTranslateForm("title")}</Text>

          <TextTranslate i18nKey={useTranslateForm("description", undefined, true)} values={{ tier: tier || "T1+" }} />
          <Text className={classes.note}>
            You need to be a <b>Patreon {tier || "T1+"}</b> to access this content.
          </Text>

          <Button
            fullWidth
            size="md"
            radius="sm"
            onClick={() => {
              modals.openContextModal({
                modal: "patreon",
                withCloseButton: false,
                size: "50vw",
                innerProps: patreonInfo,
              });
            }}
            className={`kf-cut ${classes.patreonButton}`}
          >
            {useTranslateButtons("become_a_patron")}
          </Button>
        </Box>
      </Center>
    </Overlay>
  );
}

