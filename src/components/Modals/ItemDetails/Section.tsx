import { Box, Text } from "@mantine/core";
import classes from "./Details.module.css";

export type DetailsSectionProps = {
  title: React.ReactNode;
  /** Controls on the right of the title strip. */
  actions?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  children?: React.ReactNode;
};

/** Framed section of the item / riven details modals: title strip + body. */
export function DetailsSection({ title, actions, className, bodyClassName, children }: DetailsSectionProps) {
  return (
    <Box className={`kf-panel ${classes.section}${className ? ` ${className}` : ""}`} data-kf-quiet>
      <Box className={`kf-head ${classes.sectionHead}`}>
        <span className="kf-diamond" />
        <Text className="kf-title">{title}</Text>
        {actions}
      </Box>
      <Box className={`${classes.sectionBody}${bodyClassName ? ` ${bodyClassName}` : ""}`}>{children}</Box>
    </Box>
  );
}
