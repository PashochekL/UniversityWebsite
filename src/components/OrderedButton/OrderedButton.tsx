import React from "react";
import { useTranslation } from "react-i18next";
import styles from "./OrderedButton.module.css";

interface Props {
  text?: string;
  onClick?: () => void;
}

const OrderedButton: React.FC<Props> = ({ text, onClick }) => {
  const { t } = useTranslation();

  return (
    <button
      className={styles.orderedButton}
      onClick={onClick}
      type="button"
    >
      <div className={styles.textWrapper}>{text ?? t("certificates.ordered")}</div>
    </button>
  );
};

export default OrderedButton;
