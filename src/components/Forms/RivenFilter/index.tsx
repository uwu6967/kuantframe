import { Group, Box, Button, Collapse, Switch, NumberInput, Stack } from "@mantine/core";
import { useTranslateForms } from "@hooks/useTranslate.hook";
import { useForm } from "@mantine/form";
import { TauriTypes } from "$types";
import { MinMax } from "@components/Forms/MinMax";
import { RivenFilterAttribute } from "@components/Forms/RivenFilterAttribute";
import classes from "./RivenFilter.module.css";

export type RivenFilterProps = {
  value: TauriTypes.StockRivenFilter;
  onSubmit: (values: TauriTypes.StockRivenFilter) => void;
};

export function RivenFilter({ value, onSubmit }: RivenFilterProps) {
  // Translate general
  const useTranslateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateForms(`riven_filter.${key}`, { ...context }, i18Key);
  const useTranslateFormFields = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateForm(`fields.${key}`, { ...context }, i18Key);
  const useTranslateButtons = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateForm(`buttons.${key}`, { ...context }, i18Key);

  // User form
  const form = useForm({
    initialValues: {
      ...value,
      attributes: value.attributes ?? [],
    },
    validate: {},
  });
  return (
    <Box w={"100%"} className={classes.root}>
      <form
        onSubmit={form.onSubmit((data) => {
          console.log("RivenFilter onSubmit", data);
          onSubmit(data);
        })}
      >
        <Box className={`kf-well ${classes.master}`} data-active={form.values.enabled}>
          <Switch
            label={useTranslateFormFields("enabled.label")}
            checked={form.values.enabled}
            onChange={(event) => form.setFieldValue("enabled", event.currentTarget.checked)}
          />
        </Box>
        <Collapse expanded={form.values.enabled}>
          <Box className={classes.grid}>
            <Box className={`kf-panel ${classes.card} ${classes.ranges}`} data-kf-quiet>
              <MinMax
                label={useTranslateFormFields("re_rolls.label")}
                value={form.values.re_rolls}
                onChange={(re_rolls) => form.setFieldValue("re_rolls", re_rolls)}
              />
              <MinMax label={useTranslateFormFields("rank.label")} value={form.values.rank} onChange={(rank) => form.setFieldValue("rank", rank)} />
              <MinMax
                label={useTranslateFormFields("mastery_rank.label")}
                maxAllowed={16}
                minAllowed={7}
                value={form.values.mastery_rank}
                onChange={(mastery_rank) => form.setFieldValue("mastery_rank", mastery_rank)}
              />
            </Box>
            <Box className={`kf-panel ${classes.card}`} data-kf-quiet>
              <Group gap="md" align="flex-end" wrap="nowrap">
                <NumberInput
                  className={classes.similarity}
                  label={useTranslateFormFields("similarity.label")}
                  placeholder="0"
                  value={form.values.similarity || 0}
                  min={0}
                  max={100}
                  onChange={(event) => {
                    const value = Number(event);
                    if (value == 0) form.setFieldValue("similarity", undefined);
                    else form.setFieldValue("similarity", value);
                  }}
                  suffix=" %"
                />
                <Switch
                  className={classes.negative}
                  label={useTranslateFormFields("required_negative.label")}
                  checked={form.values.required_negative}
                  onChange={(event) => form.setFieldValue("required_negative", event.currentTarget.checked)}
                />
              </Group>
              <Stack mt="md" gap={6}>
                {(form.values.attributes ?? []).map((attribute, index) => (
                  <RivenFilterAttribute
                    key={index}
                    value={attribute}
                    onChange={(value) => {
                      const attributes = [...(form.values.attributes ?? [])];
                      attributes[index] = value;
                      form.setFieldValue("attributes", attributes);
                    }}
                  />
                ))}
              </Stack>
            </Box>
          </Box>
        </Collapse>
        {form.isDirty() && (
          <Group justify="flex-end" className={classes.footer}>
            <Button type="submit" className="kf-primary kf-cut">
              {useTranslateButtons("save.label")}
            </Button>
          </Group>
        )}
      </form>
    </Box>
  );
}
