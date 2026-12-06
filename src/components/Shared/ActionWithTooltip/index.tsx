import { IconProp } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon, FontAwesomeIconProps } from "@fortawesome/react-fontawesome";
import { ActionIcon, ActionIconProps, MantineColor, Tooltip } from "@mantine/core";
export type ActionWithTooltipProps = {
  color?: MantineColor;
  tooltip?: string | React.ReactNode;
  width?: number;
  icon: IconProp;
  loading?: boolean;
  iconProps?: Omit<FontAwesomeIconProps, "icon">;
  actionProps?: ActionIconProps & { type?: "button" | "submit" | "reset" };
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
};

// Row actions keep the neutral "info" blue when no colour is given: gold is reserved for structure and the primary action.
const DEFAULT_COLOR: MantineColor = "blue";

export function ActionWithTooltip({ width, loading, iconProps, actionProps, tooltip, icon, color, onClick }: ActionWithTooltipProps) {
  return (
    <Tooltip label={tooltip} disabled={!tooltip}>
      <ActionIcon w={width} loading={loading} {...actionProps} color={color ?? DEFAULT_COLOR} variant="filled" onClick={async (e) => onClick(e)}>
        <FontAwesomeIcon {...iconProps} icon={icon} />
      </ActionIcon>
    </Tooltip>
  );
}
