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
              <div className={styles.headerTitle}>Администрирование</div>
              <div className={styles.headerRight}>
                <LanguageSelector iconsOnly={true} />
                {windowWidth >= 1536 && (
                  <div className={styles.avatarBox} style={{ pointerEvents: "none" }}>
                    <AvatarMenu avatarUrl={avatarUrl} />
                  </div>
                )}
              </div>
            </>
          )}
        </div>
        {windowWidth < 1200 && (
          <div className={styles.adminTitle}>Администрирование</div>
        )}

        <div className={styles.breadcrumb}>
          Главная
          <span className={styles.breadcrumbDivider}>/</span>
          <span className={styles.breadcrumbActive}>Администрирование</span>
        </div>

        <div className={styles.mainBlocks}>
          <div className={styles.card}>
            <div className={styles.cardTitle}>
              <img src={AdminPeople} alt="Пользователи" style={{ width: 22, height: 22 }} />
              <button
                className={styles.cardLink}
                type="button"
                onClick={() => navigate("/admin/users")}
              >
                Пользователи
              </button>
            </div>
            <div className={styles.cardText}>
              Просматривайте список всех пользователей платформы и получайте подробную информацию о каждом.
            </div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardTitle}>
              <img src={LinkIcon} alt="Полезные сервисы" style={{ width: 22, height: 22 }} />
              <button
                className={styles.cardLink}
                type="button"
                // onClick={() => navigate("/admin/usefulservices")}
              >
                Полезные сервисы
              </button>
            </div>
            <div className={styles.cardText}>
              Управляйте сервисами платформы: добавляйте новые, редактируйте или удаляйте существующие.
            </div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardTitle}>
              <img src={MapIcon} alt="Мероприятия" style={{ width: 22, height: 22 }} />
              <button
                className={styles.cardLink}
                type="button"
                // onClick={() => navigate("/admin/events")}
              >
                Мероприятия
              </button>
            </div>
            <div className={styles.cardText}>
              Следите за всеми мероприятиями: создавайте, редактируйте и удаляйте события для пользователей.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
