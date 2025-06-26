import React from "react";
import { useTranslation } from "react-i18next";
import styles from "./EventCard.module.css";
import ChangePensil from "../../assets/ChangePensil.svg";
import DeleteImage from "../../assets/DeleteImage.svg";
import Button from "../../components/Button/Button";
import { useNavigate } from "react-router-dom";

export interface Event {
  id: string;
  title: string;
  description?: string;
  picture?: {
    id?: string;
    url?: string;
    [key: string]: any;
  };
  isTimeFromNeeded?: boolean;
  dateTimeFrom?: string;
  isTimeToNeeded?: boolean;
  dateTimeTo?: string;
  type?: string;
  format?: string;
  auditory?: string;
  status?: string;
}

interface EventCardProps {
  event: Event;
  onEdit: (event: Event) => void;
  onDelete: (event: Event) => void;
}

function formatDateRange(from?: string, to?: string) {
  const d1 = from ? from.split("T")[0].split("-").reverse().join(".") : "";
  const d2 = to ? to.split("T")[0].split("-").reverse().join(".") : "";
  return d1 && d2 && d1 !== d2 ? `${d1} - ${d2}` : d1;
}

const API_BASE = "https://lk-stud.api.kreosoft.space";
const audienceMap: Record<string, string> = {
  All: "Все",
  Students: "Студенты",
  Teachers: "Преподаватели",
};

const EventCard: React.FC<EventCardProps> = ({
  event,
  onEdit,
  onDelete,
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const statusUI = {
    Archive: {
      text: t("adminEvents.statusArchive"),
      color: "#EFEFEF",
      bg: "#3A3A3A",
      width: 72,
      height: 30,
      fontSize: 14,
      fontWeight: 500,
    },
    Finished: {
      text: t("adminEvents.statusFinished"),
      color: "#F9F9F9",
      bg: "#46B34A",
      width: 131,
      height: 30,
      fontSize: 14,
      fontWeight: 500,
    },
    Draft: {
      text: t("adminEvents.statusDraft"),
      color: "#EFEFEF",
      bg: "#9C9C9C",
      width: 95,
      height: 30,
      fontSize: 14,
      fontWeight: 500,
    },
    ActualClosed: {
      text: t("adminEvents.statusActual"),
      color: "#F9F9F9",
      bg: "#A0D000",
      width: 99,
      height: 30,
      fontSize: 14,
      fontWeight: 500,
    },
    ActualOpen: {
      text: t("adminEvents.statusProgress"),
      color: "#F9F9F9",
      bg: "#A0D000",
      width: 115,
      height: 30,
      fontSize: 14,
      fontWeight: 500,
    },
  };

  let badge;
  let contentBlocks = [];

  if (event.status === "Archive") {
    badge = statusUI.Archive;
    contentBlocks = [
      <div className={styles.blockRow} key="archive-row1">
        <div className={styles.blockCol} style={{ gap: 8 }}>
          <span className={styles.blockLabel}>{t("adminEvents.eventType")}</span>
          <span className={styles.blockValue}>
            {event.type === "Close" ? t("admin.typeClose") : t("admin.typeOpen")}
          </span>
        </div>
        <div className={styles.blockCol} style={{ gap: 12 }}>
          <span className={styles.blockLabel}>{t("adminEvents.auditory")}</span>
          <span className={styles.blockValue}>
            {audienceMap[event.auditory || ""] || event.auditory}
          </span>
        </div>
      </div>,
      <div className={styles.blockRow} key="archive-row2">
        <div className={styles.blockCol} style={{ gap: 8 }}>
          <span className={styles.blockLabel}>{t("adminEvents.dates")}</span>
          <span className={styles.blockValue}>
            {formatDateRange(event.dateTimeFrom, event.dateTimeTo)}
          </span>
        </div>
        <div className={styles.blockCol} style={{ gap: 12 }}>
          <span className={styles.blockLabel}>{t("adminEvents.format")}</span>
          <span className={styles.blockValue}>
            {event.format === "Offline" ? t("admin.formatOffline") : t("admin.formatOnline")}
          </span>
        </div>
      </div>,
      <div className={styles.blockRow} key="archive-row3">
        <div className={styles.blockCol} style={{ gap: 8 }}>
          <span className={styles.blockLabel}>{t("adminEvents.timeStart")}</span>
          <span className={styles.blockValue}>
            {event.dateTimeFrom?.split("T")[1]?.slice(0, 5) || ""}
          </span>
        </div>
      </div>,
    ];
  } else if (event.status === "Finished") {
    badge = statusUI.Finished;
    contentBlocks = [
      <div className={styles.blockRow} key="finished-row1">
        <div className={styles.blockCol} style={{ gap: 8 }}>
          <span className={styles.blockLabel}>{t("adminEvents.eventType")}</span>
          <span className={styles.blockValue}>
            {event.type === "Close" ? t("admin.typeClose") : t("admin.typeOpen")}
          </span>
        </div>
      </div>,
      <div className={styles.blockRow} key="finished-row2">
        <div className={styles.blockCol} style={{ gap: 8 }}>
          <span className={styles.blockLabel}>{t("adminEvents.dates")}</span>
          <span className={styles.blockValue}>
            {formatDateRange(event.dateTimeFrom, event.dateTimeTo)}
          </span>
        </div>
        <div className={styles.blockCol} style={{ gap: 12 }}>
          <span className={styles.blockLabel}>{t("adminEvents.format")}</span>
          <span className={styles.blockValue}>
            {event.format === "Offline" ? t("admin.formatOffline") : t("admin.formatOnline")}
          </span>
        </div>
      </div>,
    ];
  } else if (event.status === "Draft") {
    badge = statusUI.Draft;
    contentBlocks = [
      <div className={styles.blockRow} key="draft-row1">
        <div className={styles.blockCol} style={{ gap: 8 }}>
          <span className={styles.blockLabel}>{t("adminEvents.eventType")}</span>
          <span className={styles.blockValue}>
            {event.type === "Close" ? t("admin.typeClose") : t("admin.typeOpen")}
          </span>
        </div>
        <div className={styles.blockCol} style={{ gap: 12 }}>
          <span className={styles.blockLabel}>{t("adminEvents.auditory")}</span>
          <span className={styles.blockValue}>
            {audienceMap[event.auditory || ""] || event.auditory}
          </span>
        </div>
      </div>,
      <div className={styles.blockRow} key="draft-row2">
        <div className={styles.blockCol} style={{ gap: 8 }}>
          <span className={styles.blockLabel}>{t("adminEvents.dates")}</span>
          <span className={styles.blockValue}>
            {formatDateRange(event.dateTimeFrom, event.dateTimeTo)}
          </span>
        </div>
        <div className={styles.blockCol} style={{ gap: 12 }}>
          <span className={styles.blockLabel}>{t("adminEvents.format")}</span>
          <span className={styles.blockValue}>
            {event.format === "Offline" ? t("admin.formatOffline") : t("admin.formatOnline")}
          </span>
        </div>
      </div>,
    ];
  } else if (event.status === "Actual") {
    if (event.type === "Close") {
      badge = statusUI.ActualClosed;
      contentBlocks = [
        <div className={styles.blockRow} key="actual-closed-row1">
          <div className={styles.blockCol} style={{ gap: 8 }}>
            <span className={styles.blockLabel}>{t("adminEvents.eventType")}</span>
            <span className={styles.blockValue}>
              {t("admin.typeClose")}
            </span>
          </div>
          <div className={styles.blockCol} style={{ gap: 12 }}>
            <span className={styles.blockLabel}>{t("adminEvents.auditory")}</span>
            <span className={styles.blockValue}>
              {audienceMap[event.auditory || ""] || event.auditory}
            </span>
          </div>
        </div>,
        <div className={styles.blockRow} key="actual-closed-row2">
          <div className={styles.blockCol} style={{ gap: 8 }}>
            <span className={styles.blockLabel}>{t("adminEvents.dates")}</span>
            <span className={styles.blockValue}>
              {formatDateRange(event.dateTimeFrom, event.dateTimeTo)}
            </span>
          </div>
          <div className={styles.blockCol} style={{ gap: 12 }}>
            <span className={styles.blockLabel}>{t("adminEvents.format")}</span>
            <span className={styles.blockValue}>
              {event.format === "Offline" ? t("admin.formatOffline") : t("admin.formatOnline")}
            </span>
          </div>
        </div>,
      ];
    } else {
      badge = statusUI.ActualOpen;
      contentBlocks = [
        <div className={styles.blockRow} key="actual-open-row1">
          <div className={styles.blockCol} style={{ gap: 8 }}>
            <span className={styles.blockLabel}>{t("adminEvents.eventType")}</span>
            <span className={styles.blockValue}>
              {t("admin.typeOpen")}
            </span>
          </div>
        </div>,
        <div className={styles.blockRow} key="actual-open-row2">
          <div className={styles.blockCol} style={{ gap: 8 }}>
            <span className={styles.blockLabel}>{t("adminEvents.dates")}</span>
            <span className={styles.blockValue}>
              {formatDateRange(event.dateTimeFrom, event.dateTimeTo)}
            </span>
          </div>
          <div className={styles.blockCol} style={{ gap: 12 }}>
            <span className={styles.blockLabel}>{t("adminEvents.format")}</span>
            <span className={styles.blockValue}>
              {event.format === "Offline" ? t("admin.formatOffline") : t("admin.formatOnline")}
            </span>
          </div>
        </div>,
        <div className={styles.blockRow} key="actual-open-row3">
          <div className={styles.blockCol} style={{ gap: 8 }}>
            <span className={styles.blockLabel}>{t("adminEvents.timeStart")}</span>
            <span className={styles.blockValue}>
              {event.dateTimeFrom?.split("T")[1]?.slice(0, 5) || ""}
            </span>
          </div>
          <div className={styles.blockCol} style={{ gap: 12 }}>
            <span className={styles.blockLabel}>{t("adminEvents.timeEnd")}</span>
            <span className={styles.blockValue}>
              {event.dateTimeTo?.split("T")[1]?.slice(0, 5) || ""}
            </span>
          </div>
        </div>,
      ];
    }
  }

  const pictureUrl = event.picture?.id
    ? `${API_BASE}/api/Files/${event.picture.id}`
    : "/default-image.png";

  return (
    <div className={styles.card}>
      <div className={styles.inner}>
        <div className={styles.contentArea}>
          <img src={pictureUrl} alt={event.title} className={styles.picture} />
          <div className={styles.infoArea}>
            <div className={styles.topRow}>
              <div className={styles.titleArea}>
                <span
                    className={styles.title}
                    style={{ cursor: "pointer" }}
                    onClick={() => navigate(`/admin/events/${event.id}`)}
                    >
                    {event.title}
                </span>
                {badge && (
                  <span
                    className={styles.badge}
                    style={{
                      background: badge.bg,
                      color: badge.color,
                      width: badge.width,
                      height: badge.height,
                      fontSize: badge.fontSize,
                      fontWeight: badge.fontWeight,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {badge.text}
                  </span>
                )}
              </div>
              <div className={styles.icons}>
                <img
                  src={ChangePensil}
                  className={styles.icon}
                  alt="edit"
                  onClick={() => onEdit(event)}
                />
                <img
                  src={DeleteImage}
                  className={styles.icon}
                  alt="delete"
                  onClick={() => onDelete(event)}
                />
              </div>
            </div>
            <div className={styles.blocksArea}>
              {contentBlocks}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
