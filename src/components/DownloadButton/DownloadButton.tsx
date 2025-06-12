import React from "react";
import CertificateBoxDownload from "../../assets/CertificateBoxDownload.svg";
import CertificateBoxDownloadWhite from "../../assets/CertificateBoxDownloadWhite.svg";
import styles from "./DownloadButton.module.css";

interface Props {
  onClick?: () => void;
  text?: string;
  variant?: "default" | "filled";
}

const DownloadButton: React.FC<Props> = ({ onClick, text, variant = "default" }) => {
  const iconSrc = variant === "filled" ? CertificateBoxDownloadWhite : CertificateBoxDownload;

  return (
    <button
      className={`${styles.downloadButton} ${variant === "filled" ? styles.filled : ""}`}
      onClick={onClick}
      type="button"
    >
      <div className={styles.iconWrapper}>
        <img src={iconSrc} alt={text ?? "Download"} />
      </div>
      <div className={styles.textWrapper}>{text}</div>
    </button>
  );
};

export default DownloadButton;
