import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import MySidebar from "../../components/Sidebar/sidebar";
import LanguageSelector from "../../components/Language/Language";
import Button from "../../components/Button/Button";
import { useTranslation } from "react-i18next";
import styles from "./AdminEventCreate.module.css";

const AdminEventCreate: React.FC = () => {
  const { t } = useTranslation();
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [collapsed, setCollapsed] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const [eventTitle, setEventTitle] = useState("");

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleSidebarOverlayClick = (e: React.MouseEvent) => {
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
    <div className={styles.pageWrapper}>
      {windowWidth < 1200 && sidebarOpen && (
        <div className={styles.sidebarOverlay} onClick={handleSidebarOverlayClick}>
          <div className={styles.sidebarMobile}>
            <MySidebar collapsed={collapsed} setCollapsed={handleSidebarCollapseChange} />
          </div>
        </div>
      )}
      {windowWidth >= 1200 && (
        <div className={styles.sidebarContainer}>
          <MySidebar collapsed={collapsed} setCollapsed={setCollapsed} />
        </div>
      )}

      <div className={styles.content}>
        <div className={styles.header}>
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
                <svg width="22" height="22"><rect width="22" height="3" /><rect y="9" width="22" height="3" /><rect y="18" width="22" height="3" /></svg>
              </button>
              <div className={styles.headerRight}>
                <LanguageSelector iconsOnly={true} />
              </div>
            </>
          ) : (
            <>
              <div className={styles.headerTitle}>{t("admin.breadcrumbAdmin")}</div>
              <div className={styles.headerRight}>
                <LanguageSelector iconsOnly={true} />
              </div>
            </>
          )}
        </div>

        {windowWidth < 1200 ? (
          <div className={styles.breadcrumbArea}>
            <div className={styles.adminTitle}>{t("admin.breadcrumbAdmin")}</div>
            <div className={styles.breadcrumb}>
              <span
                className={styles.breadcrumbActive}
                onClick={() => navigate("/events")}
                style={{ cursor: "pointer" }}
              >
                {t("admin.breadcrumbHome")}
              </span>
              <span className={styles.breadcrumbDivider}>/</span>
              <span
                className={styles.breadcrumbActive}
                onClick={() => navigate("/admin/events")}
                style={{ cursor: "pointer" }}
              >
                {t("admin.breadcrumbAdmin")}
              </span>
              <span className={styles.breadcrumbDivider}>/</span>
              <span
                className={styles.breadcrumbActive}
                onClick={() => navigate("/admin/events")}
                style={{ cursor: "pointer" }}
              >
                {t("admin.events")}
              </span>
              <span className={styles.breadcrumbDivider}>/</span>
              <span className={styles.breadcrumbLink}>
                {t("admin.createEvent", "Создание мероприятия")}
              </span>
            </div>
          </div>
        ) : (
          <div className={styles.breadcrumb}>
            <span
              className={styles.breadcrumbActive}
              onClick={() => navigate("/events")}
              style={{ cursor: "pointer" }}
            >
              {t("admin.breadcrumbHome")}
            </span>
            <span className={styles.breadcrumbDivider}>/</span>
            <span
              className={styles.breadcrumbActive}
              onClick={() => navigate("/admin/events")}
              style={{ cursor: "pointer" }}
            >
              {t("admin.breadcrumbAdmin")}
            </span>
            <span className={styles.breadcrumbDivider}>/</span>
            <span
              className={styles.breadcrumbActive}
              onClick={() => navigate("/admin/events")}
              style={{ cursor: "pointer" }}
            >
              {t("admin.events")}
            </span>
            <span className={styles.breadcrumbDivider}>/</span>
            <span className={styles.breadcrumbLink}>
              {t("admin.createEvent", "Создание мероприятия")}
            </span>
          </div>
        )}

        <h1 className={styles.title2}>{t("admin.createEvent", "Создание мероприятия")}</h1>

        <div className={styles.mainArea}>
          <div className={styles.inputBlock}>
            <div className={styles.inputLabel}>{t("admin.eventsName")}</div>
            <div className={styles.inputInner}>
              <input
                className={styles.input}
                type="text"
                value={eventTitle}
                onChange={e => setEventTitle(e.target.value)}
              />
            </div>
          </div>
          <div className={styles.inputBlock}>
            <div className={styles.inputLabel}>{t("adminEvents.description")}</div>
            <div className={styles.inputInner}>
              <input
                className={styles.input}
                type="text"
                value={eventTitle}
                onChange={e => setEventTitle(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminEventCreate;
