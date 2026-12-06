import { Box, useMantineTheme } from "@mantine/core";
import classes from "./Header.module.css";
import { Logo } from "../Logo";
import { Clock } from "../Clock";
import { UserMenu } from "../UserMenu";
import { useAppContext } from "@contexts/app.context";
import { Ticker } from "@components/Layouts/Shared/Ticker";
import { QuantframeApiTypes } from "$types";

export type HeaderProps = {};

export function Header({}: HeaderProps) {
  const theme = useMantineTheme();
  const { alerts } = useAppContext();
  const handleAlertClick = (alert: QuantframeApiTypes.AlertDto) => {
    if (!alert.properties) return;
    const { event, payload } = alert.properties as { event: string; payload: any };
    if (!event) return;
    switch (event) {
      case "open_url":
        if (payload) open(payload);
        break;
      default:
        break;
    }
  };
  return (
    <>
      <Box className={classes.header}>
        <Logo color={theme.other.logoColor} />
        <Clock />
        <UserMenu />
      </Box>
      <Ticker
        data={alerts.map((alert) => ({
          label: alert.context,
          props: {
            "data-alert-type": alert.type,
            "data-color-mode": "text",
          },
          onClick: alert.properties ? () => handleAlertClick(alert) : undefined,
        }))}
        loop
      />
    </>
  );
}

