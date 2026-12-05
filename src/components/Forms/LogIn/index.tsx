import { Anchor, PaperProps, Paper } from "@mantine/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWarframeMarket } from "@icons";
import { useTranslateForms } from "@hooks/useTranslate.hook";
import { DynamicForm } from "../DynamicForm";
import classes from "./LogIn.module.css";

export type LogInFormProps = {
  onSubmit: (values: { email: string; password: string }) => void;
  is_loading?: boolean;
  hide_submit?: boolean;
  paperProps?: PaperProps;
  footerContent?: React.ReactNode;
};

export function LogInForm(props: LogInFormProps) {
  // Translate general
  const useTranslateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateForms(`log_in.${key}`, { ...context }, i18Key);
  const useTranslateFormFields = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateForm(`fields.${key}`, { ...context }, i18Key);
  const useTranslateButtons = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateForm(`buttons.${key}`, { ...context }, i18Key);

  return (
    <Paper className={`kf-panel ${classes.card}`} w={420} maw="100%" {...props.paperProps}>
      <header className={classes.header}>
        <span className={classes.emblem} aria-hidden>
          <FontAwesomeIcon icon={faWarframeMarket} />
        </span>
        <h1 className={classes.title}>{useTranslateForm("title")}</h1>
        <div className={classes.rule} aria-hidden>
          <span className={`kf-diamond ${classes.ruleMark}`} />
        </div>
      </header>

      <div className={classes.form}>
        <DynamicForm<{ email: string; password: string }>
          value={{ email: "", password: "" }}
          i18n_key="components.forms.log_in.fields"
          px={0}
          items={[
            {
              field: "email",
              type: "text",
              required: true,
              validate: (value) => (/^\S+@\S+$/.test(value) ? null : useTranslateFormFields("email.error")),
              props: { size: "md" },
            },
            { field: "password", type: "password", required: true, props: { mt: "md", size: "md" } },
          ]}
          onSubmit={(values) => props.onSubmit({ email: values.email, password: values.password })}
          confirmLabel={useTranslateButtons("submit")}
          loading={props.is_loading}
          disabled={props.hide_submit}
        />
      </div>

      <Anchor component="button" type="button" className={classes.register} display="block" w="100%">
        {useTranslateForm("register")}
      </Anchor>

      <div className={classes.footer}>{props.footerContent}</div>
    </Paper>
  );
}
