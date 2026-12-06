import { RichTextEditor } from "@mantine/tiptap";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "tiptap-markdown";
import { useTranslateModals } from "@hooks/useTranslate.hook";
import { Button, ScrollArea } from "@mantine/core";
import classes from "./TermsAndConditions.module.css";
export type TermsAndConditionsProps = {
  content?: string;
  onAccept?: () => void;
  onDecline?: () => void;
};
export function TermsAndConditions({ content, onAccept, onDecline }: TermsAndConditionsProps) {
  // Translate general
  const useTranslateTOS = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateModals(`tos.${key}`, { ...context }, i18Key);
  const useTranslateButtons = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateTOS(`buttons.${key}`, { ...context }, i18Key);
  const editor = useEditor({
    extensions: [StarterKit, Markdown],
    editable: false,
    content: content,
  });
  return (
    <div className={classes.root}>
      {/* The document takes the initial focus, so it scrolls from the keyboard straight away. */}
      <ScrollArea.Autosize
        className={classes.document}
        mah="62vh"
        type="auto"
        scrollbarSize={8}
        viewportProps={{ tabIndex: 0, "data-autofocus": true } as React.ComponentProps<"div">}
      >
        <RichTextEditor editor={editor} variant="subtle" className={classes.editor}>
          <RichTextEditor.Content />
        </RichTextEditor>
      </ScrollArea.Autosize>
      <div className={classes.actions}>
        <Button
          variant="default"
          onClick={() => {
            onDecline && onDecline();
          }}
        >
          {useTranslateButtons("decline")}
        </Button>
        <Button
          className="kf-primary kf-cut"
          onClick={() => {
            onAccept && onAccept();
          }}
        >
          {useTranslateButtons("accept")}
        </Button>
      </div>
    </div>
  );
}
