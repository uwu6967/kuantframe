import { useTranslateModals } from "@hooks/useTranslate.hook";
import { Button, Progress, ScrollAreaAutosize } from "@mantine/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowUpRightFromSquare, faDownload } from "@fortawesome/free-solid-svg-icons";
import { RichTextEditor } from "@mantine/tiptap";
import { relaunch } from "@tauri-apps/plugin-process";
import { open } from "@tauri-apps/plugin-shell";
import { Update } from "@tauri-apps/plugin-updater";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useState } from "react";
import { Markdown } from "tiptap-markdown";
import classes from "./UpdateAvailable.module.css";
export interface UpdateAvailableModalProps {
  context?: string;
  is_manual?: boolean;
  new_version?: string;
  download_url?: string;
  updater?: Update;
}

export function UpdateAvailableModal({ is_manual, download_url, updater, new_version, context }: UpdateAvailableModalProps) {
  const useTranslateModal = (key: string, ctx?: Record<string, any>, raw?: boolean) => useTranslateModals(`update_available.${key}`, ctx, raw);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(0);
  const [contentLength, setContentLength] = useState(0);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const editor = useEditor({
    extensions: [StarterKit, Markdown.configure({ breaks: true })],
    editable: false,
    content: context,
  });

  return (
    <div className={classes.root}>
      <ScrollAreaAutosize className={classes.document} mah="56vh" type="auto" scrollbarSize={8}>
        <RichTextEditor editor={editor} className={classes.editor}>
          <RichTextEditor.Content />
        </RichTextEditor>
      </ScrollAreaAutosize>

      {isDownloading && (
        <div className={classes.progress}>
          <Progress className={classes.progressBar} value={downloadProgress} />
          {(downloaded > 0 || contentLength > 0) && (
            <div className={classes.progressNumbers}>
              <span>
                {formatBytes(downloaded)} / {formatBytes(contentLength)}
              </span>
              <span>{contentLength > 0 ? `${((downloaded / contentLength) * 100).toFixed(1)}%` : "0%"}</span>
            </div>
          )}
        </div>
      )}

      <div className={classes.actions}>
        <Button
          className="kf-primary kf-cut"
          leftSection={<FontAwesomeIcon icon={faDownload} />}
          loading={isDownloading}
          onClick={async () => {
            if (is_manual) return;
            if (is_manual && download_url) return open(download_url);
            if (!updater) return;
            if (isDownloading) return;
            setIsDownloading(true);
            setDownloadProgress(0);

            let downloaded = 0;
            let contentLength: number | undefined = 0;
            await updater.downloadAndInstall((event) => {
              switch (event.event) {
                case "Started":
                  setContentLength(event.data.contentLength || 0);
                  contentLength = event.data.contentLength;
                  break;
                case "Progress":
                  downloaded += event.data.chunkLength;
                  const progress = contentLength ? Math.round((downloaded / contentLength) * 100) : 0;
                  setDownloadProgress(progress);
                  setDownloaded(downloaded);
                  break;
                case "Finished":
                  setDownloadProgress(100);
                  setIsDownloading(false);
                  break;
              }
            });
            await relaunch();
          }}
        >
          {is_manual ? useTranslateModal("buttons.download_manual") : useTranslateModal("buttons.download")}
        </Button>
        <Button
          variant="default"
          rightSection={<FontAwesomeIcon icon={faArrowUpRightFromSquare} />}
          disabled={isDownloading}
          onClick={async () => {
            open(`https://github.com/Kenya-DK/quantframe-react/releases/tag/v${updater?.version || new_version}`);
          }}
        >
          {useTranslateModal("buttons.read_more")}
        </Button>
      </div>
    </div>
  );
}
