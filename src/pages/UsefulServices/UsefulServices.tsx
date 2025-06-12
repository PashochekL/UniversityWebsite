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

  useEffect(() => {
    const style = document.createElement("style");
    style.type = "text/css";
    style.id = "override-language-selector-styles";

    style.innerHTML = `
      ._languageDropdown_pmz79_1 {
        width: 47px;
      }
      ._dropbtn_pmz79_17 span {
        display: none !important;
      }
      ._dropbtn_pmz79_17 {
        width: 34px !important;
        justify-content: center !important;
        padding: 0 !important;
        margin-top: 16px !important;
        margin-bottom: 16px !important;
        height: 24px !important;
        display: flex !important;
        align-items: center !important;
      }
      ._dropbtn_pmz79_17 img:nth-of-type(1) {
        width: 34px !important;
        height: 20px !important;
        margin: 0 !important;
        object-fit: contain !important;
      }
      ._dropbtn_pmz79_17:focus img:nth-of-type(1),
      ._dropbtn_pmz79_17:active img:nth-of-type(1),
      ._dropbtn_pmz79_17[aria-expanded="true"] img:nth-of-type(1) {
        width: 34px !important;
        height: 20px !important;
      }
      ._vector_pmz79_11 {
        display: inline !important;
        width: 8px !important;
        height: 4px !important;
        margin-left: 8px !important;
        margin-right: 12px !important;
      }
      ._dropdownContent_pmz79_93 {
        position: absolute !important;
        width: 54px !important;
        padding: 0 !important;
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1) !important;
        border-radius: 8px !important;
        background: #F9F9F9 !important;
        transform: translateX(0) !important;
        right: 3px;
      }
      ._dropdownContent_pmz79_93 span {
        display: none !important;
      }
      ._item_pmz79_121 {
        justify-content: center !important;
        align-items: center !important;
        padding-left: 8px !important;
        padding-right: 8px !important;
        margin: 6px 11px !important;
        width: 34px !important;
        box-sizing: border-box !important;
      }
      ._item_pmz79_54 {
        justify-content: center !important;
        align-items: center !important;
        padding: 8px 0 !important;
        margin: 6px 11px !important;
        width: 34px !important;
      }
      ._item_pmz79_54 img {
        margin: 0 auto !important;
        width: 34px !important;
        height: 20px !important;
      }
      hr {
        width: 34px !important;
        margin: 0 auto !important;
      }
    `;

    document.head.appendChild(style);

    return () => {
      const el = document.getElementById("override-language-selector-styles");
      if (el) document.head.removeChild(el);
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
          <LanguageSelector />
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
