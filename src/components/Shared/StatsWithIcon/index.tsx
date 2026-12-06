import { Paper, Text, Center, Title, Group } from "@mantine/core";
import classes from "./StatsWithIcon.module.css";

export type StatsWithIconProps = {
  count: number | string;
  color: string;
  title: string;
  icon: React.ReactNode;
  footer?: React.ReactNode;
};

export function StatsWithIcon({ count, color, footer, title, icon }: StatsWithIconProps) {
  return (
    <Paper className={classes.root}>
      <div className={classes.body}>
        <Center className={classes.icon} style={{ background: color }}>
          {icon}
        </Center>
        <div className={classes.readout}>
          <Title order={5} className={classes.title}>
            {title}
          </Title>
          <Text className={classes.count}>{count}</Text>
        </div>
      </div>
      {footer && <Group className={classes.footer}>{footer}</Group>}
    </Paper>
  );
}
