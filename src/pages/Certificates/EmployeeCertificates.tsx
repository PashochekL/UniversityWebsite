import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import styles from "./EmployeeCertificates.module.css";
import DownloadButton from "../../components/DownloadButton/DownloadButton";
import DoneButton from "../../components/DoneButton/DoneButton";
import OrderedButton from "../../components/OrderedButton/OrderedButton";
import CreatedButton from "../../components/CreatedButton/CreatedButton";
import AtWorkButton from "../../components/AtWorkButton/AtWorkButton";

interface EnumDto {
  name: string;
  displayName: string;
}

interface FileDto {
  id: string;
  name: string;
  extension: string;
  size: number;
}

interface Certificate {
  id: string;
  statusEnumDto?: EnumDto;
  staffTypeEnumDto?: EnumDto;
  typeEnumDto?: EnumDto | null;
  dateOfForming: string;
  certificateFile?: FileDto;
  signatureFile?: FileDto;
  receiveTypeEnumDto?: EnumDto;
}

interface Props {
  certificates: Certificate[];
  loading: boolean;
}

const EmployeeCertificates: React.FC<Props> = ({ certificates, loading }) => {
  const { t } = useTranslation();

  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const onResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const isSmallScreen = windowWidth < 600; // адаптация под 600px

  // Вынесенная функция для рендера заголовка
  const renderCertificateTitle = (cert: Certificate) => (
    <div className={styles.title}>
      {t("certificates.certificateFrom")} {new Date(cert.dateOfForming).toLocaleString()}
    </div>
  );

  if (loading) return <p>{t("certificates.loadingCertificates")}</p>;
  if (!certificates || certificates.length === 0)
    return <p>{t("certificates.certificatesNotFound")}</p>;

  const downloadFileById = async (fileId: string, fileName: string) => {
    try {
      const response = await fetch(`https://lk-stud.api.kreosoft.space/api/Files/${fileId}`, {
        method: "GET",
      });
      if (!response.ok) throw new Error(t("certificates.downloadError"));

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      alert(t("certificates.downloadFailed"));
      console.error(error);
    }
  };

  const downloadSignatureFile = (cert: Certificate) => {
    if (cert.signatureFile && cert.signatureFile.id) {
      const fileName = `${cert.signatureFile.name || "signature"}.${
        cert.signatureFile.extension !== "NotDefined"
          ? cert.signatureFile.extension.toLowerCase()
          : "sig"
      }`;
      downloadFileById(cert.signatureFile.id, fileName);
    } else {
      alert(t("certificates.signatureFileNotFound"));
    }
  };

  const downloadCertificateFile = (cert: Certificate) => {
    if (cert.certificateFile && cert.certificateFile.id) {
      const fileName = `${cert.certificateFile.name || "certificate"}.${
        cert.certificateFile.extension !== "NotDefined"
          ? cert.certificateFile.extension.toLowerCase()
          : "pdf"
      }`;
      downloadFileById(cert.certificateFile.id, fileName);
    } else {
      alert(t("certificates.certificateFileNotFound"));
    }
  };

  const getItemHeight = (cert: Certificate) => {
    const status = cert.statusEnumDto?.name;
    const receiveType = cert.receiveTypeEnumDto?.name;

    if (
      receiveType === "Paper" ||
      (receiveType === "Electronic" && status === "InWork")
    )
      return 78;
    if (receiveType === "Electronic" && status === "Created") return 88;
    if (receiveType === "Electronic" && status === "Finished")
      return isSmallScreen ? 143 : 99;
    return 78;
  };

  const renderDownloadButtons = (cert: Certificate) => (
    <>
      <DownloadButton
        onClick={() => downloadSignatureFile(cert)}
        text={t("certificates.downloadSignature")}
      />
      <DownloadButton
        onClick={() => downloadCertificateFile(cert)}
        text={t("certificates.downloadCertificate")}
        variant="filled"
      />
    </>
  );

  const renderStatusButtonImage = (cert: Certificate) => {
    const status = cert.statusEnumDto?.name;
    const receiveType = cert.receiveTypeEnumDto?.name;

    if (receiveType === "Paper") {
      return <OrderedButton />;
    }
    if (receiveType === "Electronic") {
      if (status === "InWork") {
        return <AtWorkButton />;
      }
      if (status === "Finished") {
        return null;
      }
      if (status === "Created") {
        return <CreatedButton />;
      }
    }
    return null;
  };

  const getTypeLocalized = (cert: Certificate) => {
    const staffTypeName = cert.staffTypeEnumDto?.name;

    if (!staffTypeName) return "-";

    switch (staffTypeName) {
      case "ForPlaceWhereNeeded":
        return "Для предъявления по месту требования";
      case "ForPlaceOfWork":
        return "Для работы";
      case "ForExperience":
        return "Для опыта";
      case "ForVisa":
        return "Для визы";
      default:
        return staffTypeName;
    }
  };

  const renderDetailsFinished = (cert: Certificate) => (
    <div className={styles.detailsFinished}>
      <div className={styles.detailsRow}>
        {t("certificates.certificateType")}: <span>{getTypeLocalized(cert)}</span>
      </div>
      <div className={styles.detailsRow}>
        {t("certificates.dateOfForming")}:{" "}
        <span>{new Date(cert.dateOfForming).toLocaleString()}</span>
      </div>
      <div className={styles.detailsRow}>
        {t("certificates.certificateForm")}:{" "}
        <span>{cert.receiveTypeEnumDto?.name === "Paper" ? "Бумажная" : "Электронная"}</span>
      </div>
    </div>
  );

  return (
    <div className={styles.container}>
      <div className={styles.listWrapper}>
        {certificates.map((cert) => {
          const minHeight = getItemHeight(cert);
          const infoSectionClass =
            cert.receiveTypeEnumDto?.name === "Paper"
              ? styles.infoSectionPaper
              : styles.infoSectionElectronic;

          const isFinished = cert.statusEnumDto?.name === "Finished";
          const isElectronic = cert.receiveTypeEnumDto?.name === "Electronic";
          const isPaper = cert.receiveTypeEnumDto?.name === "Paper";

          return (
            <div
              key={cert.id}
              className={`${styles.certificateItem} ${
                minHeight === 88 ? styles.createdElectronic : ""
              }`}
              style={{ minHeight: `${minHeight}px` }}
            >
              {minHeight === 143 && isFinished && isElectronic && isSmallScreen ? (
                <div className={styles.finishedContainer}>
                  <div className={styles.topRow}>
                    <div className={styles.textArea}>
                      {renderCertificateTitle(cert)}
                      {renderDetailsFinished(cert)}
                    </div>
                    <div className={styles.doneButtonArea}>
                      <DoneButton />
                    </div>
                  </div>
                  <div className={styles.downloadButtonsArea}>
                    {renderDownloadButtons(cert)}
                  </div>
                </div>
              ) : (
                <>
                  <div className={infoSectionClass}>
                    {minHeight === 88 ? (
                      <div className={styles.titleRow}>
                        {renderCertificateTitle(cert)}
                        <div className={styles.statusButtonWrapper}>
                          {renderStatusButtonImage(cert)}
                        </div>
                      </div>
                    ) : (
                      renderCertificateTitle(cert)
                    )}

                    {minHeight === 99 || minHeight === 143
                      ? renderDetailsFinished(cert)
                      : (
                        <div className={styles.details}>
                          <div>
                            Тип справки: <span>{getTypeLocalized(cert)}</span>
                          </div>
                          <div>
                            Вид справки:{" "}
                            <span>
                              {isPaper ? "Бумажная" : "Электронная"}
                            </span>
                          </div>
                        </div>
                      )}

                    {isFinished && isElectronic && isSmallScreen && (
                      <div className={styles.downloadButtonsInDetails}>
                        {renderDownloadButtons(cert)}
                      </div>
                    )}
                  </div>

                  {isFinished && isElectronic && !isSmallScreen && (
                    <div className={styles.finishedButtonsWrapper}>
                      <div className={styles.buttonsRow}>
                        {renderDownloadButtons(cert)}
                        <DoneButton />
                      </div>
                    </div>
                  )}

                  {isFinished && isElectronic && isSmallScreen && (
                    <div className={styles.finishedDoneButtonWrapper}>
                      <DoneButton />
                    </div>
                  )}
                </>
              )}

              {isPaper && (
                <div className={styles.statusButtonWrapper}>
                  {renderStatusButtonImage(cert)}
                </div>
              )}

              {!isFinished && !isPaper && minHeight !== 88 && (
                <div className={styles.statusButtonWrapper}>
                  {renderStatusButtonImage(cert)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EmployeeCertificates;
