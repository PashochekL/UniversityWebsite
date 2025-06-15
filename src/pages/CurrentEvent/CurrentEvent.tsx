import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MySidebar from "../../components/Sidebar/sidebar";
import LanguageSelector from "../../components/Language/Language";
import styles from "./CurrentEvent.module.css";
import { useTranslation } from "react-i18next";
import Button from "../../components/Button/Button";
import api from "../../token/refresh";

interface EventInfo {
  id: string;
  pictureId: string | null;
  title: string;
  format: string;
  dateTimeFrom?: string;
  dateTimeTo?: string;
  status?: string;
  description?: string;
}

const CurrentEvent = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [collapsed, setCollapsed] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  const [event, setEvent] = useState<EventInfo | null>(null);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!id) return;
    api.get(`/api/Events/${id}`)
      .then(res => setEvent(res.data))
      .catch(() => setEvent(null));
  }, [id]);

  const isDesktop = windowWidth >= 1200;
  const sidebarWidth = collapsed ? 118 : 280;
  const leftOffset = isDesktop ? sidebarWidth + 16 : 64;

  let contentStyle: React.CSSProperties = {};
  if (isDesktop) {
    contentStyle = {
      marginLeft: leftOffset,
      width: `calc(93% - ${leftOffset}px)`,
    };
  } else if (windowWidth < 900) {
    contentStyle = {
      marginLeft: 24,
      width: "calc(95% - 4px)",
    };
  } else {
    contentStyle = {
      marginLeft: leftOffset,
      width: `calc(93% - 64px)`,
    };
  }
  if (windowWidth < 600) {
    contentStyle = {
      width: "100%",
      margin: "0 auto",
    };
  }

  const handleSidebarOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      setSidebarOpen(false);
      setCollapsed(true);
    }
  };
  const handleSidebarCollapseChange = (newCollapsed: boolean) => {
    if (windowWidth < 1200) {
      setSidebarOpen(!newCollapsed);
      setCollapsed(newCollapsed);
    } else {
      setCollapsed(newCollapsed);
    }
  };

  return (
    <div className={styles.appContainer}>
      {windowWidth < 1200 && sidebarOpen && (
        <div className={styles.sidebarOverlay} onClick={handleSidebarOverlayClick}>
          <div className={styles.sidebarMobile}>
            <MySidebar collapsed={collapsed} setCollapsed={handleSidebarCollapseChange} />
          </div>
        </div>
      )}

      {windowWidth >= 1200 && (
        <div className={styles.sidebarWrapper}>
          <MySidebar collapsed={collapsed} setCollapsed={handleSidebarCollapseChange} />
        </div>
      )}

      <div className={styles.content} style={contentStyle}>
        <header className={styles.header}>
          {windowWidth < 1200 ? (
            <>
              <button
                className={styles.menuButton}
                onClick={() => {
                  setSidebarOpen(true);
                  setCollapsed(false);
                }}
                aria-label="Toggle sidebar"
              >
                <span className={styles.menuIcon} />
              </button>
              <div className={styles.rightContainer}>
                <Button
                  size="medium"
                  onClick={() => navigate("/login")}
                  className={styles.loginBtn}
                >
                  {t("login")}
                </Button>
                <LanguageSelector iconsOnly={true} />
              </div>
            </>
          ) : (
            <>
              <h1 className={styles.title}>
                {event?.title || t("events.event")}
              </h1>
              <div className={styles.rightContainer}>
                <Button
                  size="medium"
                  onClick={() => navigate("/login")}
                  className={styles.loginBtn}
                >
                  {t("login")}
                </Button>
                <LanguageSelector iconsOnly={true} />
              </div>
            </>
          )}
        </header>

        {windowWidth < 1200 ? (
          <div className={styles.breadcrumbMobile}>
            <div className={styles.eventsTitleMobile}>
              {event?.title || t("events.title")}
            </div>
            <div className={styles.breadcrumbLinkMobile}>
              <span style={{ cursor: "pointer", color: "#375fff" }} onClick={() => navigate("/events")}>{t("events.breadcrumbHome")}</span>
              {" / "}
              <span>{t("events.event")}</span>
            </div>
          </div>
        ) : (
          <div className={styles.breadcrumb}>
            <span style={{ cursor: "pointer", color: "#375fff" }} onClick={() => navigate("/events")}>{t("events.breadcrumbHome")}</span>
            {" / "}
            <span>{t("events.event")}</span>
          </div>
        )}

        <div style={{ padding: 32 }}>
          {event ? (
            <div>
              <h2 style={{ fontSize: 28, margin: "12px 0" }}>{event.title}</h2>
              <div style={{ color: "#888", marginBottom: 10 }}>{event.format}</div>
              {event.pictureId && (
                <img
                  src={`${api.defaults.baseURL}/api/Files/${event.pictureId}`}
                  alt={event.title}
                  style={{ maxWidth: "100%", borderRadius: 12, margin: "16px 0" }}
                />
              )}
              <div style={{ margin: "12px 0", fontWeight: 500 }}>
                {event.dateTimeFrom}
                {event.dateTimeTo ? ` – ${event.dateTimeTo}` : ""}
              </div>
              <div style={{ color: "#333", marginTop: 18 }}>{event.description}</div>
            </div>
          ) : (
            <div style={{ padding: 24 }}>Загрузка...</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CurrentEvent;
