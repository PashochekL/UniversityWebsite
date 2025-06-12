import React from "react";
import { useTranslation } from "react-i18next";
import styles from "./DoneButton.module.css";

interface Props {
  text?: string;
  onClick?: () => void;
}

const DoneButton: React.FC<Props> = ({ text, onClick }) => {
  const { t } = useTranslation();

  return (
    <button className={styles.doneButton} onClick={onClick} type="button">
      <div className={styles.textWrapper}>{text ?? t("certificates.finished")}</div>
    </button>
  );
};

export default DoneButton;
