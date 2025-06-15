import React from "react";
import styles from "./EventCard.module.css";
import api from "../../token/refresh";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

export interface EventInfo {
  id: string;
  pictureId: string | null;
  title: string;
  format: string;
  dateTimeFrom?: string;
  dateTimeTo?: string;
  status?: string; // добавлен статус!
}

interface EventCardProps {
  leftEvent: EventInfo;
  rightEvent: EventInfo | null;
}

const formatDateRange = (from?: string, to?: string) => {
  if (!from) return "";
  const fromDate = new Date(from);
  const toDate = to ? new Date(to) : null;

  const optionsDate = { day: "2-digit", month: "2-digit", year: "numeric" } as const;
  const optionsTime = { hour: "2-digit", minute: "2-digit" } as const;

  const fromDateStr = fromDate.toLocaleDateString("ru-RU", optionsDate);
  const fromTimeStr = fromDate.toLocaleTimeString("ru-RU", optionsTime);

  if (toDate) {
    const toDateStr = toDate.toLocaleDateString("ru-RU", optionsDate);
    const toTimeStr = toDate.toLocaleTimeString("ru-RU", optionsTime);
    return `${fromDateStr} (${fromTimeStr}) - ${toDateStr} (${toTimeStr})`;
  } else {
    return `${fromDateStr} (${fromTimeStr})`;
  }
};

const EventArea: React.FC<{ event: EventInfo }> = ({ event }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const imageUrl = event.pictureId ? `${api.defaults.baseURL}/api/Files/${event.pictureId}` : "";
  const displayFormat = event.format.toLowerCase();
  const windowWidth = typeof window !== "undefined" ? window.innerWidth : 1200;

  const isFinished = event.status === "Finished";

  if (displayFormat === "offline") {
    return (
      <div className={styles.eventArea}>
        <div className={styles.eventInnerArea}>
          <img src={imageUrl} alt={event.title} className={styles.eventImage} />
          <div className={styles.eventContent}>
            <div className={styles.offlineTitleContainer}>
              <h3
                className={styles.offlineTitle}
                style={{ cursor: "pointer"}}
                onClick={() => navigate(`/events/${event.id}`)}
              >
                {event.title}
              </h3>
              {isFinished && (
                <div className={styles.finishedBtn}>Завершилось</div>
              )}
            </div>
            <div className={styles.offlineDetailsContainer}>
              <div className={styles.offlineDetail}>
                <div className={styles.label}>{t("events.dates")}</div>
                <div className={styles.value}>{formatDateRange(event.dateTimeFrom, event.dateTimeTo)}</div>
              </div>
              <div className={styles.offlineDetail}>
                <div className={styles.label}>{t("events.format")}</div>
                <div className={styles.value}>{t(`eventsFormats.${displayFormat}`, displayFormat)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  } else {
    return (
      <div className={styles.eventArea}>
        <div className={styles.eventInnerArea}>
          <img src={imageUrl} alt={event.title} className={styles.eventImage} />
          <div className={styles.eventContentOnline}>
            <div className={styles.onlineTitleContainer}>
              <h3
                className={styles.onlineTitle}
                style={{ cursor: "pointer"}}
                onClick={() => navigate(`/events/${event.id}`)}
              >
                {event.title}
              </h3>
              {isFinished && (
                <div className={styles.finishedBtn}>Завершилось</div>
              )}
            </div>
            {windowWidth < 1000 ? (
              <div className={`${styles.offlineDetailsContainer} ${styles.horizontalDetails}`}>
                <div className={styles.offlineDetail}>
                  <div className={styles.label}>{t("events.dates")}</div>
                  <div className={styles.value}>{formatDateRange(event.dateTimeFrom, event.dateTimeTo)}</div>
                </div>
                <div className={styles.offlineDetail}>
                  <div className={styles.label}>{t("events.format")}</div>
                  <div className={styles.value}>{t(`eventsFormats.${displayFormat}`, displayFormat)}</div>
                </div>
              </div>
            ) : (
              <div className={styles.onlineDateContainer}>
                <div className={styles.label}>{t("events.dateLabel")}</div>
                <div className={styles.value}>{formatDateRange(event.dateTimeFrom, event.dateTimeTo)}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
};

const EventCard: React.FC<EventCardProps> = ({ leftEvent, rightEvent }) => (
  <div className={styles.card}>
    <EventArea event={leftEvent} />
    {rightEvent ? <EventArea event={rightEvent} /> : <div className={styles.emptyEventArea} />}
  </div>
);

export default EventCard;
