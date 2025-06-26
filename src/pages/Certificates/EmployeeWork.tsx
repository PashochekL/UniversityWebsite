import React from "react";
import { useTranslation } from "react-i18next";
import styles from "./EmployeeWork.module.css";
import Vector from "../../assets/VectorCertificates.svg";
import CustomSelect from "../../components/CustomSelect/CustomSelect";
import Button from "../../components/Button/Button";
import Cross from "../../assets/Cross.svg";
import Omagadnes from "../../assets/Omagadnes.svg";
import { useNotification } from "../../components/Notification/NotificationProvider";

interface Department {
  id: string;
  name: string;
  parentId?: string;
  email?: string;
}

interface PostType {
  id: string;
  name: string;
}

interface PostName {
  id: string;
  name: string;
}

interface Post {
  id: string;
  rate: number;
  departments: Department[];
  postType: PostType;
  postName: PostName;
  dateStart: string;
  dateEnd: string | null;
  employmentType: string;
}

interface EmployeeProfile {
  id: string;
  experience: {
    id: string;
    years: number;
    months: number;
    type: string;
  }[];
  posts: Post[];
}

interface Props {
  employeeProfile: EmployeeProfile | null;
  loading: boolean;
  selectedPostId: string | null;
  onSelectPostId: (id: string) => void;
  onOrderCertificate: (data: {
    type: string;
    staffType: string;
    userType: string;
    educationEntryId: string;
    employeePostId: string;
    receiveType: string;
  }) => Promise<void>;
  userType: string;
  postId: string;
}

const EmployeeWork: React.FC<Props> = ({
  employeeProfile,
  loading,
  selectedPostId,
  onSelectPostId,
  onOrderCertificate,
  userType,
}) => {
  const { t } = useTranslation();
  const notify = useNotification();

  const [selectedType, setSelectedType] = React.useState<string>("");
  const [selectedReceiveType, setSelectedReceiveType] = React.useState<string>("");
  const [repeatErrorModalOpen, setRepeatErrorModalOpen] = React.useState<boolean>(false);

  if (loading)
    return <p>{t("certificates.loadingStudentData").replace("студента", "сотрудника")}</p>;
  if (!employeeProfile || !employeeProfile.posts || employeeProfile.posts.length === 0)
    return <p>{t("certificates.studentDataNotFound").replace("студента", "сотрудника")}</p>;

  const selectedPost = employeeProfile.posts.find((p) => p.id === selectedPostId) || null;

  const handleOrder = async () => {
    if (!selectedType) {
      notify({
      type: "error",
      title: t("certificates.titleError"),
      message: t("certificates.selectCertificateType"),
    });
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

    const body = {
      type: "ForPlaceWhereNeeded",
      staffType: selectedType,
      userType,
      educationEntryId: selectedPostId || "",
      employeePostId: selectedPostId || "",
      receiveType: selectedReceiveType,
    };

    try {
      await onOrderCertificate(body);
      notify({
        type: "success",
        title: t("certificates.titleSuccess"),
        message: t("certificates.orderSuccess") || "Заказ успешно отправлен",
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
        message: t("certificates.orderError") || "Ошибка при заказе справки",
      });
      console.error(e);
    }
  };

  const typeOptions = [
    { value: "", label: t("certificates.select")},
    { value: "ForPlaceOfWork", label: t("certificates.types.forPlaceWhereNeeded")},
    { value: "ForExperience", label: t("certificates.types.forExperience")},
    { value: "ForVisa", label: t("certificates.types.forVisa")},
    { value: "ForWorkBookCopy", label: t("certificates.types.forWorkBookCopy")},
  ];

  const receiveTypeOptions = [
    { value: "", label: t("certificates.select")},
    { value: "Electronic", label: t("certificates.receiveTypes.electronic")},
    { value: "Paper", label: t("certificates.receiveTypes.paper")},
  ];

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
        {employeeProfile.posts.map((post) => {
          const isSelected = selectedPostId === post.id;
          return (
            <div
              key={post.id}
              className={`${styles.card} ${isSelected ? styles.selected : ""}`}
              onClick={() => onSelectPostId(post.id)}
            >
              <div className={styles.institute}>
                <span className={styles.detailValue}>{post.postName?.name || "-"}</span>
              </div>
              <div className={styles.details}>
                <div>
                  <span className={styles.detailValue}>
                    {post.employmentType === "MainPlace"
                      ? "Основное место работы"
                      : "По совместительству"}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className={styles.block220}>
        {selectedPost ? (
          <>
            <div className={styles.detailsInnerBox}>
              <div className={styles.detailsRow}>
                <div className={styles.detailsCol}>
                  <div className={styles.detailsLabel}>{t("certificates.position")}</div>
                  <div className={styles.detailsValue}>{selectedPost.postName?.name || "-"}</div>
                </div>
                <div className={styles.detailsCol}>
                  <div className={styles.detailsLabel}>{t("certificates.rate")}</div>
                  <div className={styles.detailsValue}>{selectedPost.rate ?? "-"}</div>
                </div>
              </div>

              <div className={styles.detailsRowFullWidth}>
                <div className={styles.detailsLabel}>{t("certificates.workPlace")}</div>
                <div className={styles.detailsValue}>
                  {selectedPost.departments.length > 0
                    ? selectedPost.departments.map((d) => d.name).join(", ")
                    : "-"}
                </div>
              </div>

              <div className={styles.detailsRow}>
                <div className={styles.detailsCol}>
                  <div className={styles.detailsLabel}>{t("certificates.postType")}</div>
                  <div className={styles.detailsValue}>{selectedPost.postType?.name || "-"}</div>
                </div>
                <div className={styles.detailsCol}>
                  <div className={styles.detailsLabel}>{t("certificates.employmentType")}</div>
                  <div className={styles.detailsValue}>
                    {selectedPost.employmentType === "MainPlace"
                      ? "Основное место работы"
                      : "По совместительству"}
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <p>{t("certificates.selectPostDetails") || "Выберите должность для отображения деталей"}</p>
        )}
      </div>

      <div className={styles.block144}>
        <div className={styles.orderCertificateWrapper}>
          <div className={styles.orderCertificateTitle}>{t("certificates.orderCertificate")}</div>
          <div className={styles.orderCertificateForm}>
            <div className={styles.orderCertificateSelectTypeWrapper}>
              <CustomSelect
                ariaLabel={t("certificates.selectCertificateType")}
                value={selectedType}
                onChange={setSelectedType}
                options={typeOptions}
              />
            </div>
            <div className={styles.orderCertificateSelectKindWrapper}>
              <CustomSelect
                ariaLabel={t("certificates.selectCertificateForm")}
                value={selectedReceiveType}
                onChange={setSelectedReceiveType}
                options={receiveTypeOptions}
              />
            </div>
            <button className={styles.orderCertificateButton} onClick={handleOrder}>
              {t("certificates.orderButton")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeWork;
