import { Text } from "@mantine/core";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faExclamationTriangle } from "@fortawesome/free-solid-svg-icons";
import { useTranslatePages } from "@hooks/useTranslate.hook";
import { useAuthContext } from "@contexts/auth.context";
import { Countdown } from "@components/Shared/Countdown";
import classes from "./Banned.module.css";

type BanNoticeProps = {
  title: string;
  reason: string;
  untilLabel: string;
  until?: Date;
};

function BanNotice({ title, reason, untilLabel, until }: BanNoticeProps) {
  return (
    <section className={`kf-panel ${classes.notice}`} role="alert">
      <header className={classes.head}>
        <span className={classes.icon}>
          <FontAwesomeIcon icon={faExclamationTriangle} />
        </span>
        <h1 className={classes.title}>{title}</h1>
      </header>
      <div className={classes.body}>
        <Text className={classes.reason}>{reason}</Text>
        {until && (
          <div className={classes.until}>
            <span className="kf-label">{untilLabel}</span>
            <Countdown startDate={new Date()} endDate={until} />
          </div>
        )}
      </div>
    </section>
  );
}

export default function BannedPage() {
  const { user } = useAuthContext();
  const navigate = useNavigate();

  // State
  const [endData, setEndData] = useState<Date | undefined>(undefined);
  useEffect(() => {
    if (user?.qf_banned_until) setEndData(new Date(user.qf_banned_until));
    if (user?.wfm_banned_until) setEndData(new Date(user.wfm_banned_until));
    if (!user?.qf_banned && !user?.wfm_banned) navigate("/");
  }, [user]);

  // Translate general
  const useTranslatePage = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslatePages(`banned.${key}`, { ...context }, i18Key);

  return (
    <div className={`kf-grid ${classes.page}`}>
      {user?.wfm_banned && (
        <BanNotice
          title={useTranslatePage("wfm.title")}
          reason={useTranslatePage("wfm.reason", { reason: user?.wfm_banned_reason })}
          untilLabel={useTranslatePage("wfm.until", { reason: user?.qf_banned_reason })}
          until={endData}
        />
      )}
      {user?.qf_banned && (
        <BanNotice
          title={useTranslatePage("qf.title")}
          reason={useTranslatePage("qf.reason", { reason: user?.qf_banned_reason })}
          untilLabel={useTranslatePage("qf.until", { reason: user?.qf_banned_reason })}
          until={endData}
        />
      )}
    </div>
  );
}
