import { TauriTypes } from "$types";
import { TextTranslate } from "../../Shared/TextTranslate";
import { useTranslateComponent } from "@hooks/useTranslate.hook";
export type ItemComponentProps = {
  component: TauriTypes.ItemComponent;
};

export function ItemComponent({ component }: ItemComponentProps) {
  return (
    <TextTranslate
      className="kf-chip kf-num"
      size="xs"
      color="gray.3"
      style={{ height: 28, padding: "0 10px", textTransform: "none", letterSpacing: 0, fontSize: 12 }}
      i18nKey={useTranslateComponent("item_component", undefined, true)}
      values={{ name: component.name, count: component.itemCount }}
    />
  );
}
