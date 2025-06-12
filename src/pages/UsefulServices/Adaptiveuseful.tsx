import React from "react";
import styles from "./Adaptiveuseful.module.css";
import LanguageSelector from "../../components/Language/Language";
import MySidebar from "../../components/Sidebar/sidebar";
import ServicesList from "../../components/ServicesList/ServicesList";
import MenuMini from "../../assets/MenuMini.svg";

const AdaptiveView = ({ t }) => {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  const handleSidebarOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      setSidebarOpen(false);
    }
  };

  return (
    <div className={styles.container}>
      <div
        className={`${styles.sidebarWrapper} ${sidebarOpen ? styles.open : styles.hidden}`}
        onClick={handleSidebarOverlayClick}
        style={{ cursor: sidebarOpen ? "pointer" : "default" }}
      >
        <MySidebar
          collapsed={!sidebarOpen}
          setCollapsed={(newCollapsed) => setSidebarOpen(!newCollapsed)}
        />
      </div>

      <header className={styles.header}>
        <button
          className={styles.menuButton}
          onClick={() => setSidebarOpen(true)}
          aria-label="Toggle sidebar"
        >
          <img src={MenuMini} alt="Menu" />
        </button>
        <div className={styles.languageSelectorWrapper}>
          <LanguageSelector />
        </div>
      </header>

      <div className={styles.titleBreadcrumbsWrapper}>
        <h1 className={styles.title}>{t("usefulservice.title")}</h1>
        <nav className={styles.breadcrumbs}>
          <span className={styles.breadcrumbsHome}>{t("usefulservice.breadcrumbHome")}</span>
          <span> / </span>
          <span className={styles.breadcrumbsCurrent}>{t("usefulservice.breadcrumbCurrent")}</span>
        </nav>
      </div>

      <main
        className={styles.mainContent}
        style={{
          top: "216px",
          left: "100px",
          width: "calc(100% - 120px)",
          transition: "all 0.3s ease",
        }}
      >
        <ServicesList />
      </main>
    </div>
  );
};

export default AdaptiveView;
