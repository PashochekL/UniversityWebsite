import React from "react";
import { useTranslation } from "react-i18next";
import styles from "./AtWorkButton.module.css";

interface Props {
  text?: string;
  onClick?: () => void;
}

const AtWorkButton: React.FC<Props> = ({ text, onClick }) => {
  const { t } = useTranslation();

  return (
    <button onClick={onClick} type="button" className={styles.atWorkButton}>
      <div className={styles.textWrapper}>{text ?? t("certificates.inWork")}</div>
    </button>
  );
};

export default AtWorkButton;