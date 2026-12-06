import { Box, Collapse, JsonInput } from "@mantine/core";
import { useTranslateCommon, useTranslateEnums, useTranslateForms } from "@hooks/useTranslate.hook";
import { TauriTypes } from "$types";
import { DateTimePicker } from "@mantine/dates";
import { faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { useState } from "react";
import { ItemName } from "../../DataDisplay/ItemName";
import { DynamicForm } from "../DynamicForm";
import classes from "./UpdateTransaction.module.css";

dayjs.extend(utc);

export type UpdateTransactionProps = {
  value?: TauriTypes.TransactionDto;
  onSubmit: (values: TauriTypes.UpdateTransaction) => void;
};

function PropertiesField({ value, onChange }: { value: any; onChange: (value: any) => void }) {
  const useTranslateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateForms(`update_transaction.${key}`, { ...context }, i18Key);
  const useTranslateFields = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateForm(`fields.${key}`, { ...context }, i18Key);

  const [text, setText] = useState<string>(value ? JSON.stringify(value, null, 2) : "");
  const [show, setShow] = useState<boolean>(false);

  return (
    <>
      <button type="button" className={classes.disclosure} aria-expanded={show} onClick={() => setShow((prev) => !prev)}>
        <FontAwesomeIcon icon={faChevronRight} />
        <span>{show ? useTranslateForm("buttons.hide_properties.label") : useTranslateForm("buttons.show_properties.label")}</span>
        <code className={classes.braces}>{"{ }"}</code>
      </button>
      <Collapse expanded={show}>
        <JsonInput
          label={useTranslateFields("properties.label")}
          description={useTranslateFields("properties.description")}
          placeholder={useTranslateFields("properties.placeholder")}
          value={text}
          onChange={(event) => {
            setText(event);
            try {
              onChange(JSON.parse(event));
            } catch {
              // ignore invalid JSON until it parses
            }
          }}
          autosize
          minRows={4}
          maxRows={10}
        />
      </Collapse>
    </>
  );
}

export function UpdateTransaction({ value, onSubmit }: UpdateTransactionProps) {
  const useTranslateFormFields = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateForms(`update_transaction.fields.${key}`, { ...context }, i18Key);
  const typeLabel = useTranslateEnums(`transaction_type.${value?.transaction_type || TauriTypes.TransactionType.Sale}`);

  return (
    <Box className={classes.root} data-transaction-type={value?.transaction_type}>
      {value && (
        <Box className={`kf-head ${classes.head}`}>
          <span className="kf-diamond" />
          <Box className={classes.name}>
            <ItemName color="gray.2" value={value} />
          </Box>
          <span className={`kf-tag ${classes.type}`}>{typeLabel}</span>
        </Box>
      )}
      <Box className={classes.form}>
        <DynamicForm<TauriTypes.TransactionDto>
          value={value}
          px={0}
          i18n_key="components.forms.update_transaction.fields"
          items={[
            {
              type: "group",
              props: { grow: true, wrap: "nowrap", align: "flex-start", gap: "sm" },
              fields: [
                { field: "price", type: "number", props: { min: 0 } },
                { field: "quantity", type: "number", props: { min: 0 } },
              ],
            },
            { field: "user_name", type: "text" },
            {
              field: "created_at",
              type: "custom",
              render: ({ value, onChange }) => (
                <DateTimePicker
                  label={useTranslateFormFields("created_at.label")}
                  description={useTranslateFormFields("created_at.description")}
                  placeholder={useTranslateFormFields("created_at.placeholder")}
                  value={value ? new Date(value) : null}
                  onChange={(event) => onChange(event ? dayjs(event).utc().toISOString() : undefined)}
                />
              ),
            },
            {
              field: "properties",
              type: "custom",
              render: ({ value, onChange }) => <PropertiesField value={value} onChange={onChange} />,
            },
          ]}
          onSubmit={(values) => onSubmit(values as TauriTypes.UpdateTransaction)}
          confirmLabel={useTranslateCommon("buttons.save.label")}
        />
      </Box>
    </Box>
  );
}
