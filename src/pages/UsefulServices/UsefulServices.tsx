import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import styles from "./UsefulServices.module.css";
import LanguageSelector from "../../components/Language/Language";
import MySidebar from "../../components/Sidebar/sidebar";
import ServicesList from "../../components/ServicesList/ServicesList";
import AdaptiveView from "./Adaptiveuseful";

const UsefulServices = () => {
  const { t } = useTranslation();

  const [collapsed, setCollapsed] = useState(true);
  const sidebarWidthOpen = 162;
  const sidebarWidthClosed = 0;
  const paddingLeft = collapsed ? sidebarWidthClosed : sidebarWidthOpen;
  const contentWidth = collapsed ? 1232 : 1232 - (sidebarWidthOpen - sidebarWidthClosed);

  const [isAdaptive, setIsAdaptive] = useState(window.innerWidth <= 1385);

  useEffect(() => {
    let timeoutId: number | null = null;

    const handleResize = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      timeoutId = window.setTimeout(() => {
        setIsAdaptive(window.innerWidth <= 1385);
        timeoutId = null;
      }, 200);
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  if (isAdaptive) {
    return <AdaptiveView t={t} />;
  }

  return (
    <div className={styles.container}>
      <div className={styles.sidebarWrapper}>
        <MySidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      </div>

      <header
        className={styles.header}
        style={{
          paddingLeft: paddingLeft,
          width: contentWidth,
          transition: "all 0.3s ease",
        }}
      >
        <h1 className={styles.title}>{t("usefulservice.title")}</h1>
        <div className={styles.languageSelectorWrapper}>
          <LanguageSelector iconsOnly={true}/>
        </div>
      </header>

      <nav
        className={styles.breadcrumbs}
        style={{
          paddingLeft: paddingLeft,
          transition: "all 0.3s ease",
        }}
      >
        <span className={styles.breadcrumbsHome}>{t("usefulservice.breadcrumbHome")}</span>
        <span> / </span>
        <span className={styles.breadcrumbsCurrent}>{t("usefulservice.breadcrumbCurrent")}</span>
      </nav>

      <main
        className={styles.mainContent}
        style={{
          paddingLeft: paddingLeft,
          width: contentWidth,
          transition: "all 0.3s ease",
        }}
      >
        <ServicesList collapsed={collapsed} />
      </main>
    </div>
  );
};

export default UsefulServices;
