import { Box } from "@mantine/core";
import classes from "./Clock.module.css";
import { useEffect, useState } from "react";
import { Trans } from "react-i18next";
import { useTranslateComponent } from "@hooks/useTranslate.hook";

// Shown for the first second, before the first tick, so the header does not jump.
const PLACEHOLDER = "--:--:--";

export function Clock() {
  const [currentTime, setCurrentTime] = useState("");
  const [timeUntilMidnight, setTimeUntilMidnight] = useState("");

  // Translate general
  const useTranslateClock = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateComponent(`clock.${key}`, { ...context }, i18Key);

  useEffect(() => {
    const interval = setInterval(() => {
      const date = new Date();
      const hours = date.getUTCHours().toString().padStart(2, "0");
      const minutes = date.getUTCMinutes().toString().padStart(2, "0");
      const seconds = date.getUTCSeconds().toString().padStart(2, "0");
      const time = `${hours}:${minutes}:${seconds}`;
      setCurrentTime(time);

      // Calculate time until midnight
      const midnight = new Date(date);
      midnight.setUTCHours(24, 0, 0, 0);
      const timeUntilMidnightMS = midnight.valueOf() - date.valueOf();
      const hoursUntilMidnight = Math.floor(timeUntilMidnightMS / 3600000);
      const minutesUntilMidnight = Math.floor((timeUntilMidnightMS % 3600000) / 60000);
      const secondsUntilMidnight = Math.floor((timeUntilMidnightMS % 60000) / 1000);
      // Pad the time values with leading zeros
      const paddedHours = hoursUntilMidnight.toString().padStart(2, "0");
      const paddedMinutes = minutesUntilMidnight.toString().padStart(2, "0");
      const paddedSeconds = secondsUntilMidnight.toString().padStart(2, "0");

      const timeUntilMidnight = `${paddedHours}:${paddedMinutes}:${paddedSeconds}`;
      setTimeUntilMidnight(timeUntilMidnight);
    }, 1000); // Update every second

    return () => {
      clearInterval(interval);
    };
  }, []);
  // The translations wrap the time in <blue>: render it as the mono readout.
  const value = <span className={classes.value} />;

  return (
    <Box className={classes.clock}>
      <Box className={classes.readout}>
        <Trans i18nKey={useTranslateClock("gmt", undefined, true)} values={{ time: currentTime || PLACEHOLDER }} components={{ blue: value }} />
      </Box>
      <Box className={classes.readout} data-kind="countdown">
        <Trans
          i18nKey={useTranslateClock("time_until_midnight", undefined, true)}
          values={{ time: timeUntilMidnight || PLACEHOLDER }}
          components={{ blue: value }}
        />
      </Box>
    </Box>
  );
}

