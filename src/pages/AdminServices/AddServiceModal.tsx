import React, { useState, useRef, useEffect } from "react";
import styles from "./AddServiceModal.module.css";
import CustomSelect from "../../components/CustomSelect/CustomSelect";
import ImageIcon from "../../assets/ImageIcon.svg";
import Button from "../../components/Button/Button";
import api from "../../token/refresh";
import Cross from "../../assets/Cross.svg";
import RoundCross from "../../assets/RoundCross.svg";
import { useTranslation } from "react-i18next";
import { useNotification } from "../../components/Notification/NotificationProvider";

interface ServiceLogo {
  id: string;
  name: string;
  extension: string;
  size: number;
}

interface Service {
  id: string;
  category: string;
  title: string;
  description: string;
  link: string;
  termsOfDisctribution: string;
  logo: ServiceLogo | null;
}

interface AddServiceModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  service?: Service | null;
}

const CATEGORY_OPTIONS = [
  { value: "ForAll", label: "Общий" },
  { value: "Students", label: "Студент" },
  { value: "Employees", label: "Сотрудник" },
];

const AddServiceModal: React.FC<AddServiceModalProps> = ({
  open,
  onClose,
  onSuccess,
  service,
}) => {
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [category, setCategory] = useState("ForAll");
  const [description, setDescription] = useState("");
  const [terms, setTerms] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [existingLogo, setExistingLogo] = useState<ServiceLogo | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const notify = useNotification();
  const { t } = useTranslation();

  const allFilled = title && link && category && description && terms;

  useEffect(() => {
    if (open) {
      if (service) {
        setTitle(service.title || "");
        setLink(service.link || "");
        setCategory(service.category || "ForAll");
        setDescription(service.description || "");
        setTerms(service.termsOfDisctribution || "");
        setImage(null);
        setExistingLogo(service.logo || null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      } else {
        setTitle("");
        setLink("");
        setCategory("ForAll");
        setDescription("");
        setTerms("");
        setImage(null);
        setExistingLogo(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    }
  }, [open, service]);

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setImage(e.target.files[0]);
      setExistingLogo(null);
    }
  };

  const handleRemoveImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImage(null);
    setExistingLogo(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async () => {
    try {
      let logoId: string | undefined = undefined;

      if (image) {
        const formData = new FormData();
        formData.append("file", image);
        const { data } = await api.post("/api/Files", formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        logoId = data?.id;
      } else if (existingLogo) {
        logoId = existingLogo.id;
      }

      if (service) {
        await api.put(`/api/UsefulServices/${service.id}`, {
          title,
          link,
          category,
          description,
          termsOfDisctribution: terms,
          logoId: logoId ?? undefined,
        });
        notify({
          type: "success",
          title: t("profile.titleSuccess"),
          message: t("adminservice.editSuccess") || "Сервис успешно обновлён",
        });
      } else {
        await api.post("/api/UsefulServices", {
          title,
          link,
          category,
          description,
          termsOfDisctribution: terms,
          logoId: logoId ?? undefined,
        });
        notify({
          type: "success",
          title: t("profile.titleSuccess"),
          message: t("adminservice.createSuccess") || "Сервис успешно создан",
        });
      }

      onSuccess();
      onClose();
    } catch (e) {
      notify({
        type: "error",
        title: t("profile.titleError"),
        message: t("adminservice.saveError") || "Ошибка при сохранении сервиса!",
      });
    }
  };

  if (!open) return null;

  let displayFileName = "";
  if (image) {
    displayFileName = "avatar.png";
  } else if (existingLogo) {
    displayFileName = existingLogo.name
      ? (existingLogo.name.endsWith(existingLogo.extension)
        ? existingLogo.name
        : existingLogo.name + (existingLogo.extension ? "." + existingLogo.extension : ""))
      : "Logo.png";
  }

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalWrapper}>
        <button className={styles.closeBtn} onClick={onClose} aria-label={t("adminservice.addService")}>
          <img src={Cross} alt={t("adminservice.addService")} width={16} height={16} />
        </button>
        <div className={styles.modalTitle}>
          {service ? t("adminservice.editService") : t("adminservice.addService")}
        </div>
        <div className={styles.modalContent}>
          <div className={styles.inputBlock}>
            <div className={styles.inputLabel}>{t("adminservice.serviceName")}</div>
            <div className={styles.inputInner}>
              <input
                className={styles.input}
                placeholder={t("adminservice.serviceName")}
                value={title}
                maxLength={64}
                onChange={e => setTitle(e.target.value)}
              />
            </div>
          </div>
          <div className={styles.inputBlock}>
            <div className={styles.inputLabel}>{t("adminservice.link")}</div>
            <div className={styles.inputInner}>
              <input
                className={styles.input}
                placeholder={t("adminservice.link")}
                value={link}
                maxLength={200}
                onChange={e => setLink(e.target.value)}
              />
            </div>
          </div>
          <div className={styles.selectBlock}>
            <span className={styles.selectLabel}>{t("adminservice.type")}</span>
            <CustomSelect
              ariaLabel={t("adminservice.type")}
              value={category}
              options={CATEGORY_OPTIONS}
              onChange={setCategory}
            />
          </div>
          <div className={styles.textareaBlock} style={{ height: 138 }}>
            <div className={styles.inputLabel}>{t("adminservice.description")}</div>
            <div className={styles.inputInner}>
              <textarea
                className={styles.textarea}
                placeholder={t("adminservice.description")}
                value={description}
                maxLength={700}
                style={{ resize: "none" }}
                onChange={e => setDescription(e.target.value)}
              />
            </div>
          </div>
          <div className={styles.textareaBlock} style={{ height: 119 }}>
            <div className={styles.inputLabel}>{t("adminservice.termsOfDistribution")}</div>
            <div className={styles.inputInner}>
              <textarea
                className={styles.textarea}
                placeholder={t("adminservice.termsOfDistribution")}
                value={terms}
                maxLength={300}
                style={{ resize: "none" }}
                onChange={e => setTerms(e.target.value)}
              />
            </div>
          </div>
          <div className={styles.uploadBlock} onClick={handleImageClick}>
            <img src={ImageIcon} alt={t("adminservice.uploadImage")} width={29} height={29} />
            <span className={styles.uploadLabel}>
              {displayFileName ? displayFileName : t("adminservice.uploadImage")}
            </span>
            {(image || existingLogo) && (
              <img
                src={RoundCross}
                alt="Удалить"
                width={20}
                height={20}
                className={styles.roundCross}
                onClick={handleRemoveImage}
                style={{ marginTop: 4, cursor: "pointer" }}
              />
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleImageChange}
            />
          </div>
          <div className={styles.buttonsBlock}>
            {allFilled ? (
              <>
                <Button className={styles.saveBtn} onClick={handleSubmit}>
                  {t("adminservice.createService")}
                </Button>
                <Button className={styles.cancelBtn} onClick={onClose}>
                  {t("adminservice.closeService")}
                </Button>
              </>
            ) : (
              <>
                <div className={styles.fakeBtn}></div>
                <div className={styles.fakeBtn}></div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddServiceModal;
