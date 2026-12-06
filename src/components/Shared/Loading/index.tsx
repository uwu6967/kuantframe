import { LoadingOverlay } from "@mantine/core";
import classes from "./Loading.module.css";
export type LoadingProps = {
  text?: string;
  noAnimationText?: boolean;
};
export function Loading({ text, noAnimationText }: LoadingProps) {
  return (
    <LoadingOverlay
      visible
      overlayProps={{ radius: "sm", blur: 0, color: "#000", backgroundOpacity: 0.78 }}
      loaderProps={{
        children: (
          <div className={classes.root} role="status" aria-live="polite">
            <div className={classes.loader} aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            {text && (
              <div className={classes.text} data-animated={noAnimationText ? undefined : true}>
                {text}
              </div>
            )}
          </div>
        ),
      }}
    ></LoadingOverlay>
  );
}
