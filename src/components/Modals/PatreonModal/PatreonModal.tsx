import { Button, Text, Title } from "@mantine/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowUpRightFromSquare, faHeart, faCrown, faStar } from "@fortawesome/free-solid-svg-icons";
import { open } from "@tauri-apps/plugin-shell";
import { useTranslateModals } from "@hooks/useTranslate.hook";
import classes from "./PatreonModal.module.css";
import { TauriTypes } from "$types";
import { ContextModalProps } from "@mantine/modals";

// Patreon Variables
const PatreonCreatorLink = "https://www.patreon.com/Quantframe";
const PatreonRedirectUriProd = "https://api.quantframe.app/auth/patreon/link";
const PatreonRedirectUriDev = "http://localhost:6969/auth/patreon/link";
const PatreonScope = ["identity", "identity[email]"];
const PatreonClientId = "6uDrK7uhMBAidiAvzQd7ukmHFz4NUXO1wocruae24C4_04rXrUMSvCzC9RKbQpmN"; // Replace with your actual Patreon Client ID
const PatreonOauthUrl = "https://www.patreon.com/oauth2/authorize?response_type=code";

export type PatreonModalProps = {
  is_dev: boolean;
  user: TauriTypes.User;
};

export function PatreonModal({ innerProps: { user, is_dev } }: ContextModalProps<PatreonModalProps>) {
  // Translate general
  const useTranslate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateModals(`patreon_modal.${key}`, { ...context }, i18Key);
  const useTranslateButtons = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslate(`buttons.${key}`, { ...context }, i18Key);

  const OpenPatreonLink = () => {
    open(
      `${PatreonOauthUrl}&client_id=${PatreonClientId}&redirect_uri=${
        is_dev ? PatreonRedirectUriDev : PatreonRedirectUriProd
      }&scope=${PatreonScope.join("%20")}&state=${user.wfm_id}|${user.check_code}`
    );
  };

  // "A | B | C" in the translation: one chip per premium feature.
  const perks = useTranslate("premium_content")
    .split("|")
    .map((perk) => perk.trim())
    .filter(Boolean);

  return (
    <div className={classes.root}>
      {/* Header Section */}
      <header className={classes.header}>
        <span className={classes.emblem} aria-hidden>
          <FontAwesomeIcon icon={faHeart} />
        </span>
        <Title order={1} className={classes.title}>
          {useTranslate("title")}
        </Title>
        <Text className={classes.description}>{useTranslate("description")}</Text>
      </header>

      {/* Premium features */}
      <ul className={classes.perks}>
        {perks.map((perk) => (
          <li key={perk} className={`kf-chip ${classes.perk}`} data-kf-led>
            {perk}
          </li>
        ))}
      </ul>

      <div className={classes.rule} aria-hidden>
        <FontAwesomeIcon icon={faStar} />
      </div>

      <Text className={classes.community}>{useTranslate("join_the_community")}</Text>

      {/* Action Buttons */}
      <div className={classes.actions}>
        <Button
          className={`kf-primary kf-cut ${classes.primaryButton}`}
          onClick={() => open(PatreonCreatorLink)}
          leftSection={<FontAwesomeIcon icon={faCrown} />}
          rightSection={<FontAwesomeIcon icon={faArrowUpRightFromSquare} />}
        >
          {useTranslateButtons("info")}
        </Button>

        <div className={classes.link}>
          <Text className={classes.linkText}>{useTranslate("link_your_account")}</Text>
          <Button
            variant="subtle"
            size="xs"
            onClick={() => OpenPatreonLink()}
            rightSection={<FontAwesomeIcon icon={faArrowUpRightFromSquare} />}
            className={classes.secondaryButton}
          >
            {useTranslateButtons("link")}
          </Button>
        </div>
      </div>
    </div>
  );
}
