import { Button, UnstyledButton } from "@mantine/core";
import { modals } from "@mantine/modals";
import { useGetPatreonInfo } from "@hooks/useGetPatreonInfo.hook";
import { useHasAlert } from "@hooks/useHasAlert.hook";
import { useTranslatePages } from "@hooks/useTranslate.hook";
import { useAppContext } from "@contexts/app.context";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { faArrowUpRightFromSquare, faBookOpen, faCoffee, faHeart } from "@fortawesome/free-solid-svg-icons";
import { faDiscord, faPatreon } from "@fortawesome/free-brands-svg-icons";
import classes from "./About.module.css";
import { TextTranslate } from "@components/Shared/TextTranslate";
import { useState } from "react";
import { open } from "@tauri-apps/plugin-shell";

interface InfoCardProps {
  icon: IconDefinition;
  title: string;
  /** Colour of the icon; lights the frame on hover. */
  accent: string;
  link?: string;
  onClick?: () => void;
}
const InfoCard = ({ icon, title, accent, link, onClick }: InfoCardProps) => {
  return (
    <UnstyledButton
      className={`kf-panel ${classes.card}`}
      style={{ "--kf-accent": accent } as React.CSSProperties}
      onClick={() => {
        if (onClick) onClick();
        if (!link) return;
        open(link);
      }}
    >
      <FontAwesomeIcon className={classes.cardHint} icon={link ? faArrowUpRightFromSquare : faHeart} />
      <span className={classes.cardIcon}>
        <FontAwesomeIcon icon={icon} />
      </span>
      <span className={classes.cardTitle}>{title}</span>
    </UnstyledButton>
  );
};

export default function AboutPage() {
  const patreonInfo = useGetPatreonInfo();
  const { app_info, checkForUpdates } = useAppContext();
  const hasAlert = useHasAlert();
  // State
  const [isCheckingForUpdates, setIsCheckingForUpdates] = useState(false);
  // Translate general
  const useTranslatePage = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslatePages(`about.${key}`, { ...context }, i18Key);
  const useTranslateCards = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslatePage(`cards.${key}`, { ...context }, i18Key);
  const useTranslateText = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslatePage(`text.${key}`, { ...context }, i18Key);

  return (
    <div className={`kf-grid ${classes.page}`} data-has-alert={hasAlert}>
      <div className={classes.links}>
        <InfoCard link="https://quantframe.app" icon={faBookOpen} accent="var(--kf-gold)" title={useTranslateCards("guide.title")} />
        <InfoCard link="https://www.buymeacoffee.com/kenyadk" icon={faCoffee} accent="#ffa000" title={useTranslateCards("coffee.title")} />
        <InfoCard link="https://discord.gg/dPSFPG5Qt6" icon={faDiscord} accent="#8c9eff" title={useTranslateCards("discord.title")} />
        <InfoCard
          onClick={() => {
            modals.openContextModal({
              modal: "patreon",
              withCloseButton: false,
              size: "50vw",
              innerProps: patreonInfo,
            });
          }}
          icon={faPatreon}
          accent="#f0704f"
          title={useTranslateCards("patreon.title")}
        />
      </div>

      <section className={`kf-panel ${classes.info}`}>
        <div className={classes.infoRow} data-version>
          <TextTranslate
            i18nKey={useTranslateText("version", undefined, true)}
            values={{ version: app_info?.version || "0.0.0", year: new Date().getFullYear() }}
          />
          <Button
            className={`kf-primary kf-cut ${classes.update}`}
            loading={isCheckingForUpdates}
            onClick={async () => {
              if (app_info && checkForUpdates) {
                setIsCheckingForUpdates(true);
                await checkForUpdates(app_info, true, true);
                setIsCheckingForUpdates(false);
                // if (!rep) useTranslatePage("no_updates_available");
              }
            }}
          >
            {useTranslatePage("button_check_for_updates")}
          </Button>
        </div>
        <div className={classes.infoRow} data-scroll>
          <TextTranslate i18nKey={useTranslateText("patreon_thanks", undefined, true)} values={{ users: patreonInfo.user_names.join(", ") }} />
        </div>
        <div className={classes.infoRow} data-quiet>
          <TextTranslate i18nKey={useTranslateText("disclaimer", undefined, true)} values={{}} />
        </div>
      </section>
    </div>
  );
}
