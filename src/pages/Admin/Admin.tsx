import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import MySidebar from "../../components/Sidebar/sidebar";
import LanguageSelector from "../../components/Language/Language";
import styles from "./Admin.module.css";
import { useTranslation } from "react-i18next";
import AvatarMenu from "../../components/avatarMenu/AvatarMenu";
import { useAuthContext } from "../../pages/CheckAuth/useAuthContext";
import { useAvatarUrl } from "../../components/Sidebar/useAvatarUrl";

import MenuMini from "../../assets/MenuMini.svg";
import AdminPeople from "../../assets/AdminPeople.svg";
import LinkIcon from "../../assets/iconsMenu/link.svg";
import MapIcon from "../../assets/iconsMenu/map.svg";

const Admin: React.FC = () => {
  const { t } = useTranslation();
  const [collapsed, setCollapsed] = useState(true);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const { isAuthenticated } = useAuthContext();
  const avatarUrl = useAvatarUrl(isAuthenticated);

  const navigate = useNavigate();

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const [sidebarOpen, setSidebarOpen] = useState(false);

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
                <img src={MenuMini} alt="Menu" />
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
        {windowWidth < 1200 && (
          <div className={styles.adminTitle}>{t("admin.breadcrumbAdmin")}</div>
        )}

        <div className={styles.breadcrumb}>
          <span
            className={styles.breadcrumbLink}
            style={{ cursor: "pointer" }}
            onClick={() => navigate("/events")}
          >
            {t("admin.breadcrumbHome")}
          </span>
          <span className={styles.breadcrumbDivider}>/</span>
          <span className={styles.breadcrumbActive}>{t("admin.breadcrumbAdmin")}</span>
        </div>

        <div className={styles.mainBlocks}>
          <div
            className={styles.card}
            onClick={() => navigate("/admin/users")}
            tabIndex={0}
            role="button"
            onKeyDown={e => { if (e.key === "Enter" || e.key === " ") navigate("/admin/users") }}
          >
            <div className={styles.cardTitle}>
              <img src={AdminPeople} alt="Пользователи" style={{ width: 22, height: 22 }} />
              <span className={styles.cardLink}>{t("admin.users")}</span>
            </div>
            <div className={styles.cardText}>
              {t("admin.usersText")}
            </div>
          </div>
          <div
            className={styles.card}
            onClick={() => navigate("/admin/usefulservices")}
            tabIndex={0}
            role="button"
            onKeyDown={e => { if (e.key === "Enter" || e.key === " ") navigate("/admin/usefulservices") }}
          >
            <div className={styles.cardTitle}>
              <img src={LinkIcon} alt="Полезные сервисы" style={{ width: 22, height: 22 }} />
              <span className={styles.cardLink}>{t("admin.services")}</span>
            </div>
            <div className={styles.cardText}>
              {t("admin.servicesText")}
            </div>
          </div>
          <div
            className={styles.card}
            onClick={() => navigate("/admin/events")}
            tabIndex={0}
            role="button"
            onKeyDown={e => { if (e.key === "Enter" || e.key === " ") navigate("/admin/events") }}
            style={{ cursor: "pointer" }}
          >
          <div className={styles.cardTitle}>
            <img src={MapIcon} alt="Мероприятия" style={{ width: 22, height: 22 }} />
            <span className={styles.cardLink}>{t("admin.events")}</span>
          </div>
            <div className={styles.cardText}>
              {t("admin.eventsText")}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
