import React, { useState } from "react";
import styles from "./ExternalRegistrationModal.module.css";
import Cross from "../../assets/Cross.svg";
import Button from "../../components/Button/Button";
import api from "../../token/refresh";
import { useNotification } from "../../components/Notification/NotificationProvider";
import { useTranslation } from "react-i18next";

interface Props {
  eventId: string;
  onClose: () => void;
}

const ExternalRegistrationModal: React.FC<Props> = ({ eventId, onClose }) => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [extraInfo, setExtraInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const notify = useNotification();
  const { t } = useTranslation();

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Заполните ФИО");
      return;
    }
    if (!email.trim() && !phone.trim()) {
      setError("Укажите хотя бы телефон или почту");
      return;
    }

    setLoading(true);
    try {
      await api.post("/api/Events/register/external", {
        eventId,
        name,
        email,
        phone,
        additionalInfo: extraInfo,
      });
      notify({
      type: "success",
      title: t("profile.titleSuccess"),
      message: t("events.registerSuccess", "Вы успешно зарегистрировались на мероприятие!"),
    });
      onClose();
    } catch (error) {
      setError("Ошибка регистрации. Проверьте данные.");
      notify({
        type: "error",
        title: t("events.registerErrorTitle", "Ошибка"),
        message: t("events.registerError", "Ошибка регистрации. Проверьте данные."),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={handleOverlayClick}>
      <div className={styles.modal}>
        <img
          src={Cross}
          alt="Закрыть"
          className={styles.cross}
          onClick={onClose}
          tabIndex={0}
        />
        <div className={styles.title}>Регистрация на мероприятие</div>
        <form className={styles.form} onSubmit={handleSubmit} autoComplete="off">
          <div className={styles.inputBlock}>
            <label className={styles.label}>ФИО</label>
            <input
              className={styles.input}
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </div>
          <div className={styles.inputBlock}>
            <label className={styles.label}>Телефон</label>
            <input
              className={styles.input}
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="+7 (___) ___-__-__"
            />
          </div>
          <div className={styles.inputBlock}>
            <label className={styles.label}>Почта</label>
            <input
              className={styles.input}
              type="text"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>
          <div className={styles.inputBlock} style={{ height: 82 }}>
            <label className={styles.label}>Дополнительная информация</label>
            <textarea
              className={styles.textarea}
              value={extraInfo}
              onChange={e => setExtraInfo(e.target.value)}
              rows={3}
            />
          </div>
          {error && <div style={{ color: "#cf2424", marginBottom: 8 }}>{error}</div>}
          <div className={styles.buttonRow}>
            <Button type="submit" size="large" disabled={loading}>
              СОХРАНИТЬ
            </Button>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={onClose}
            >
              ОТМЕНИТЬ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ExternalRegistrationModal;
