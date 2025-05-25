import React from "react";
import styles from "./Profile.module.css";
import LanguageSelector from "../../components/Language/Language";

const Profile = () => {
  return (
    <div className={styles.pageContainer}>
      <div className={styles.header}>
        <h1 className={styles.headerText}>Профиль</h1>
        <div className={styles.languageContainer}>
          <LanguageSelector />
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.leftSection}>
          <div className={styles.imageSection}></div>
        </div>

        <div className={styles.rightSection}>
          <div className={styles.dynamicContent}></div>
        </div>
      </div>
    </div>
  );
};

export default Profile;