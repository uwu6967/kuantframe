import { useTranslateModals } from "@hooks/useTranslate.hook";
import { Text, Button } from "@mantine/core";
import { ResponseError, TauriTypes } from "$types";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faExclamationTriangle, faFileExport } from "@fortawesome/free-solid-svg-icons";
import { TextTranslate } from "../../Shared/TextTranslate";
import api from "@api/index";
import classes from "./Error.module.css";

export interface ErrorModalProps {
  app_info: TauriTypes.AppInfo | undefined;
  error: ResponseError | undefined;
}

export function ErrorModal({ error, app_info }: ErrorModalProps) {
  const useTranslateModal = (key: string, ctx?: Record<string, any>, raw?: boolean) => useTranslateModals(`app_error.${key}`, ctx, raw);

  const mutateExportLogs = api.log.export_logs();
  return (
    <section className={`kf-panel ${classes.root}`} role="alert">
      <header className={classes.head}>
        <span className={classes.icon}>
          <FontAwesomeIcon icon={faExclamationTriangle} />
        </span>
        <h1 className={classes.title}>{useTranslateModal("title", { component: error?.component })}</h1>
      </header>
      <div className={classes.body}>
        <div className={classes.facts}>
          {app_info?.version && (
            <TextTranslate i18nKey={useTranslateModal("version", undefined, true)} values={{ version: app_info?.version || "0.0.0" }} />
          )}
          <TextTranslate i18nKey={useTranslateModal("cause", undefined, true)} values={{ cause: error?.cause || "Unknown" }} />
          <TextTranslate i18nKey={useTranslateModal("message", undefined, true)} values={{ message: error?.message || "No message provided" }} />
          <TextTranslate i18nKey={useTranslateModal("location", undefined, true)} values={{ location: error?.location || "Unknown" }} />
        </div>
        <Text className={classes.footer}>{useTranslateModal("footer", {})}</Text>
        <div className={classes.actions}>
          <Button
            className="kf-primary kf-cut"
            leftSection={<FontAwesomeIcon icon={faFileExport} />}
            loading={mutateExportLogs.isPending}
            onClick={() => {
              mutateExportLogs.mutate();
            }}
          >
            {useTranslateModal("export_log")}
          </Button>
        </div>
      </div>
    </section>
  );
}
