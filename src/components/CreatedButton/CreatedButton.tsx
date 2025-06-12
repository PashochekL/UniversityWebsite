import React from "react";
import { useTranslation } from "react-i18next";
import styles from "./CreatedButton.module.css";

interface Props {
  text?: string;
  onClick?: () => void;
}

const CreatedButton: React.FC<Props> = ({ text, onClick }) => {
  const { t } = useTranslation();

  return (
    <button
      className={styles.createdButton}
      onClick={onClick}
      type="button"
    >
      <div className={styles.textWrapper}>{text ?? t("certificates.created")}</div>
    </button>
  );
};

export default CreatedButton;
