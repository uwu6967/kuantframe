import { Group, Text } from "@mantine/core";
import { TauriTypes } from "$types";
import { useTranslateComponent } from "@hooks/useTranslate.hook";
import { ItemComponent } from "../ItemComponent";

export function ItemComponents({ components }: { components: TauriTypes.ItemComponent[] }) {
  return (
    <>
      <Text className="kf-label" mt={"md"} mb={8}>
        {useTranslateComponent("item_components")}
      </Text>
      <Group align="center" gap={6}>
        {components
          .filter((x) => x.tradable)
          .map((component, index) => (
            <ItemComponent key={index} component={component} />
          ))}
      </Group>
    </>
  );
}
