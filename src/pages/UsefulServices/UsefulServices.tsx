import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import styles from "./UsefulServices.module.css";
import MySidebar from "../../components/Sidebar/sidebar";
import LanguageSelector from "../../components/Language/Language";
import ServicesList from "../../components/ServicesList/ServicesList";
import MenuMini from "../../assets/MenuMini.svg";

const sidebarWidthCollapsed = 118;
const sidebarWidthOpen = 280;
const baseLeftOffset = 16;

const UsefulServices = () => {
  const { t } = useTranslation();
  const [collapsed, setCollapsed] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isDesktop = windowWidth > 1200;
  const leftOffset = isDesktop
    ? (collapsed ? sidebarWidthCollapsed : sidebarWidthOpen) + baseLeftOffset
    : 0;

  const contentStyle: React.CSSProperties = isDesktop
    ? {
        marginLeft: leftOffset,
        width: `calc(97% - ${leftOffset}px)`,
        transition: "margin-left 0.3s ease, width 0.3s ease",
      }
    : {
        margin: "0 auto",
        width: "100vw",
        transition: "margin-left 0.3s ease, width 0.3s ease",
      };

  const handleSidebarOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      setSidebarOpen(false);
      setCollapsed(true);
    }
  };

  const handleSidebarCollapseChange = (newCollapsed: boolean) => {
    if (windowWidth <= 1200) {
      setSidebarOpen(!newCollapsed);
      setCollapsed(newCollapsed);
    } else {
      setCollapsed(newCollapsed);
    }
  };

  return (
    <div className={styles.pageWrapper}>
      {isDesktop && (
        <div
          className={styles.sidebarWrapper}
          style={{
            width: collapsed ? sidebarWidthCollapsed : sidebarWidthOpen,
            transition: "width 0.3s"
          }}
        >
          <MySidebar collapsed={collapsed} setCollapsed={handleSidebarCollapseChange} />
        </div>
      )}

      {!isDesktop && sidebarOpen && (
        <div className={styles.sidebarOverlay} onClick={handleSidebarOverlayClick}>
          <div className={styles.sidebarMobile}>
            <MySidebar collapsed={collapsed} setCollapsed={handleSidebarCollapseChange} />
          </div>
        </div>
      )}

      <div className={styles.content} style={contentStyle}>
        <header className={styles.header}>
          {!isDesktop ? (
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
              <div className={styles.languageSelectorWrapper}>
                <LanguageSelector iconsOnly={true} />
              </div>
            </>
          ) : (
            <>
              <h1 className={styles.title}>{t("usefulservice.title")}</h1>
              <div className={styles.languageSelectorWrapper}>
                <LanguageSelector iconsOnly={true} />
              </div>
            </>
          )}
        </header>

        {!isDesktop && (
          <div className={styles.mobileTitleWrapper}>
            <h1 className={styles.mobileTitle}>{t("usefulservice.title")}</h1>
          </div>
        )}

        <nav className={styles.breadcrumbs}>
          <span
            className={styles.breadcrumbsHome}
            style={{ cursor: "pointer" }}
            onClick={() => window.location.assign("/events")}
          >
            {t("usefulservice.breadcrumbHome")}
          </span>
          <span> / </span>
          <span className={styles.breadcrumbsCurrent}>
            {t("usefulservice.breadcrumbCurrent")}
          </span>
        </nav>

        <main className={styles.mainContent}>
          <ServicesList collapsed={collapsed} />
        </main>
      </div>
    </div>
  );
};

export default UsefulServices;
