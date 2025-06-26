import React from "react";
import { useTranslation } from "react-i18next";
import styles from "./StudentEducation.module.css";
import Vector from "../../assets/VectorCertificates.svg";
import CustomSelect from "../../components/CustomSelect/CustomSelect";
import Button from "../../components/Button/Button";
import Cross from "../../assets/Cross.svg";
import Omagadnes from "../../assets/Omagadnes.svg";
import { useNotification } from "../../components/Notification/NotificationProvider";

interface EducationEntry {
  id: string;
  faculty: { id: string; name: string };
  group: { id: string; name: string };
  educationStatus: { id: string; name: string };
  educationDirection: { id: string; name: string };
  educationProfile: { id: string; name: string };
  educationQualification: { id: string; name: string };
  educationLevel: { id: string; name: string };
  educationForm: { id: string; name: string };
  educationYears: { id: string; name: string };
  creditBooknumber: string;
  course: number;
  admissionYear: number;
  instituteName?: string;
  status?: string;
  receiveType?: string;
  dateOfForming?: string;
}

interface Props {
  educationEntries: EducationEntry[];
  loading: boolean;
  selectedEducationId: string | null;
  onSelectEducation: (id: string) => void;
  onOrderCertificate: (data: {
    type: string;
    staffType: string;
    userType: string;
    educationEntryId: string;
    employeePostId: string;
    receiveType: string;
  }) => Promise<void>;
  userType: string;
  educationEntryId: string;
  employeePostId: string;
}

const StudentEducation: React.FC<Props> = ({
  educationEntries,
  loading,
  selectedEducationId,
  onSelectEducation,
  onOrderCertificate,
  userType,
  educationEntryId,
  employeePostId,
}) => {
  const { t } = useTranslation();
  const notify = useNotification();

  const [selectedType, setSelectedType] = React.useState<string>("");
  const [selectedReceiveType, setSelectedReceiveType] = React.useState<string>("");
  const [repeatErrorModalOpen, setRepeatErrorModalOpen] = React.useState<boolean>(false);

  if (loading) return <p>{t("certificates.loadingStudentData")}</p>;
  if (!educationEntries || educationEntries.length === 0)
    return <p>{t("certificates.studentDataNotFound")}</p>;

  const certificateTypeOptions = [
    { value: "", label: t("certificates.select") },
    { value: "ForPlaceWhereNeeded", label: t("certificates.types.forPlaceWhereNeeded") },
    { value: "PensionForKazakhstan", label: t("certificates.types.pensionForKazakhstan") },
  ];

  const receiveTypeOptions = [
    { value: "", label: t("certificates.select") },
    { value: "Electronic", label: t("certificates.receiveTypes.electronic") },
    { value: "Paper", label: t("certificates.receiveTypes.paper") },
  ];

  const selectedEntry = educationEntries.find((e) => e.id === selectedEducationId);

  const handleOrder = async () => {
    if (!selectedType) {
      notify({
        type: "error",
        title: t("certificates.titleError"),
        message: t("certificates.selectCertificateType"),
      });;
      return;
    }
    if (!selectedReceiveType) {
      notify({
        type: "error",
        title: t("certificates.titleError"),
        message: t("certificates.selectCertificateForm"),
      });
      return;
    }
    if (!educationEntryId) {
      notify({
        type: "error",
        title: t("certificates.titleError"),
        message: t("certificates.selectEducation"),
      });
      return;
    }

    const body = {
      type: selectedType,
      staffType: "ForPlaceOfWork",
      userType,
      educationEntryId,
      employeePostId,
      receiveType: selectedReceiveType,
    };

    try {
      await onOrderCertificate(body);
      notify({
        type: "success",
        title: t("certificates.titleSuccess"),
        message: t("certificates.orderSuccess", "Заказ успешно отправлен"),
      });
    } catch (e: any) {
      if (e?.response?.status === 400) {
        setRepeatErrorModalOpen(true);
        notify({
          type: "error",
          title: t("certificates.titleError"),
          message: t("certificates.orderError", "Ошибка при заказе справки"),
        });
        return;
      }
      notify({
        type: "error",
        title: t("certificates.titleError"),
        message: t("certificates.orderError", "Ошибка при заказе справки"),
      });
      console.error(e);
    }
  };

  return (
    <div className={styles.container}>
      {repeatErrorModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.repeatModal}>
            <button
              className={styles.repeatModalClose}
              onClick={() => setRepeatErrorModalOpen(false)}
              aria-label="Закрыть"
            >
              <img src={Cross} alt="Закрыть" />
            </button>
            <div className={styles.repeatModalContent}>
              <img src={Omagadnes} alt="Info" className={styles.repeatModalIcon} />
              <div className={styles.repeatModalText}>
                {t("certificates.info")}
              </div>
            </div>
            <Button
              className={styles.repeatModalButton}
              onClick={() => setRepeatErrorModalOpen(false)}
            >
              {t("certificates.close")}
            </Button>
          </div>
        </div>
      )}

      <div className={styles.scrollContainer}>
        {educationEntries.map((entry) => {
          const isSelected = selectedEducationId === entry.id;
          return (
            <div
              key={entry.id}
              className={`${styles.card} ${isSelected ? styles.selected : ""}`}
              onClick={() => onSelectEducation(entry.id)}
            >
              <div className={styles.institute}>
                {entry.instituteName || entry.faculty?.name || "-"}
              </div>
              <div className={styles.details}>
                <div>
                  {t("certificates.educationLevel")}:{" "}
                  <span className={styles.detailValue}>
                    {entry.educationLevel?.name || "-"}
                  </span>
                </div>
                <div>
                  {t("certificates.status")}:{" "}
                  <span className={styles.detailValue}>
                    {entry.educationStatus?.name || "-"}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className={styles.block220}>
        {selectedEntry ? (
          <>
            <div className={styles.detailsInnerBox}>
              <div className={styles.detailsRow}>
                <div className={styles.detailsCol}>
                  <div className={styles.detailsLabel}>{t("certificates.educationLevel")}</div>
                  <div className={styles.detailsValue}>
                    {selectedEntry.educationLevel?.name || "-"}
                  </div>
                </div>
                <div className={styles.detailsCol}>
                  <div className={styles.detailsLabel}>{t("certificates.status")}</div>
                  <div className={styles.detailsValue}>
                    {selectedEntry.educationStatus?.name || "-"}
                  </div>
                </div>
              </div>
              <div className={styles.detailsRow}>
                <div className={styles.detailsCol}>
                  <div className={styles.detailsLabel}>{t("certificates.faculty")}</div>
                  <div className={styles.detailsValue}>
                    {selectedEntry.faculty?.name || "-"}
                  </div>
                </div>
                <div className={styles.detailsCol}></div>
              </div>
              <div className={styles.detailsRow}>
                <div className={styles.detailsCol}>
                  <div className={styles.detailsLabel}>{t("certificates.direction")}</div>
                  <div className={styles.detailsValue}>
                    {selectedEntry.educationDirection?.name || "-"}
                  </div>
                </div>
                <div className={styles.detailsCol}>
                  <div className={styles.detailsLabel}>{t("certificates.group")}</div>
                  <div className={styles.detailsValue}>
                    {selectedEntry.group?.name || "-"}
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <p>{t("certificates.selectEducationDetails", "Выберите образование для отображения деталей")}</p>
        )}
      </div>

      <div className={styles.block144}>
        <div className={styles.orderCertificateWrapper}>
          <div className={styles.orderCertificateTitle}>{t("certificates.orderCertificate")}</div>
          <div className={styles.orderCertificateForm}>
            <div className={styles.orderCertificateSelectTypeWrapper}>
              <div className={styles.customSelectWrapper}>
                <CustomSelect
                  ariaLabel={t("certificates.selectCertificateType")}
                  value={selectedType}
                  options={certificateTypeOptions}
                  onChange={setSelectedType}
                />
              </div>
            </div>
            <div className={styles.orderCertificateSelectKindWrapper}>
              <div className={styles.customSelectWrapper}>
                <CustomSelect
                  ariaLabel={t("certificates.selectCertificateForm")}
                  value={selectedReceiveType}
                  options={receiveTypeOptions}
                  onChange={setSelectedReceiveType}
                />
              </div>
            </div>
            <button
              className={styles.orderCertificateButton}
              onClick={handleOrder}
            >
              {t("certificates.orderButton")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentEducation;
