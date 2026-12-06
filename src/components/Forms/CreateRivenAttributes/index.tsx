import { RivenAttribute, TauriTypes } from "$types";
import { useTranslateForms } from "@hooks/useTranslate.hook";
import { Box, Button, Stack, Text } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { CreateRivenAttribute } from "../CreateRivenAttribute";
import classes from "./CreateRivenAttributes.module.css";

export type CreateRivenAttributesProps = {
  attributes: TauriTypes.CacheRivenAttribute[];
  maxPositive: number;
  maxNegative: number;
  value: RivenAttribute[];
  onSubmit: (values: RivenAttribute[]) => void;
};
export function CreateRivenAttributes({ maxPositive, maxNegative, attributes, onSubmit }: CreateRivenAttributesProps) {
  // State
  const defaultAttribute = { positive: true, wfmUrl: "N/A", value: 0, formattedValue: "N/A" } as RivenAttribute;
  const [showPositiveCount, setShowPositiveCount] = useState(2);
  // Translate general
  const useTranslateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateForms(`create_riven_attributes.${key}`, { ...context }, i18Key);
  const useTranslateFormFields = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateForm(`fields.${key}`, { ...context }, i18Key);
  const useTranslateFormButtons = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateForm(`buttons.${key}`, { ...context }, i18Key);
  const [currentAttributes, setCurrentAttribute] = useState<RivenAttribute[]>([]);

  // Form
  const form = useForm({
    initialValues: {
      positive_attributes: Array.from({ length: maxPositive }, () => defaultAttribute as RivenAttribute),
      negative_attributes: Array.from({ length: maxNegative }, () => ({ ...defaultAttribute, positive: false }) as RivenAttribute),
    },
    onValuesChange: (values) => {
      const items = [...values.positive_attributes, ...values.negative_attributes];
      setCurrentAttribute(items);
      onSubmit && onSubmit(items.filter((item) => item.wfmUrl != "N/A" && item.wfmUrl != ""));
    },
  });

  const GetAvailableAttributes = (currentAttribute: RivenAttribute | undefined) => {
    if (!attributes) return [];

    const formAttributes = currentAttributes.map((item) => item.wfmUrl);

    let avAttributes = attributes.filter((item) => !formAttributes?.includes(item.wfmUrl));

    if (currentAttribute) {
      const attr = attributes.find((item) => item.wfmUrl == currentAttribute.wfmUrl);
      if (attr && !avAttributes.includes(attr)) avAttributes.push(attr);
    }
    return avAttributes;
  };

  return (
    <Stack w={"100%"} gap={8}>
      <Box className={classes.head} data-positive="true">
        <span className="kf-diamond" data-lit="true" />
        <Text className="kf-label">{useTranslateFormFields("positive.title")}</Text>
      </Box>
      {form.values.positive_attributes.slice(0, showPositiveCount).map((item, index) => {
        return (
          <CreateRivenAttribute
            key={index}
            availableAttributes={GetAvailableAttributes(item)}
            positiveNumberOnly
            value={item}
            onChange={(v) => {
              form.setFieldValue(`positive_attributes.${index}`, v);
            }}
            canRemove={index >= 2}
            onRemove={() => {
              form.setFieldValue(`positive_attributes.${index}`, defaultAttribute);
              setShowPositiveCount(showPositiveCount - 1);
            }}
          />
        );
      })}
      {showPositiveCount < maxPositive && (
        <Box>
          <Button
            size="xs"
            variant="default"
            onClick={() => {
              if (showPositiveCount < maxPositive) {
                setShowPositiveCount(showPositiveCount + 1);
              }
            }}
          >
            {useTranslateFormButtons("add")}
          </Button>
        </Box>
      )}
      <Box className={classes.head} data-positive="false">
        <span className="kf-diamond" data-lit="true" />
        <Text className="kf-label">{useTranslateFormFields("negative.title")}</Text>
      </Box>
      {form.values.negative_attributes.map((item, index) => {
        return (
          <CreateRivenAttribute
            key={index}
            availableAttributes={GetAvailableAttributes(item)}
            negativeNumberOnly
            value={item}
            onChange={(v) => {
              console.log(v);
              form.setFieldValue(`negative_attributes.${index}`, v);
            }}
          />
        );
      })}
    </Stack>
  );
}

