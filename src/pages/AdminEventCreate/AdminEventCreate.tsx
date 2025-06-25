import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import MySidebar from "../../components/Sidebar/sidebar";
import LanguageSelector from "../../components/Language/Language";
import Button from "../../components/Button/Button";
import { CalendarDays, Upload } from "lucide-react";
import { useTranslation } from "react-i18next";
import styles from "./AdminEventCreate.module.css";
import LexicalEditor from "../../components/LexicalEditor/LexicalEditor";

const AdminEventCreate: React.FC = () => {
  const [collapsed, setCollapsed] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const { t } = useTranslation();
  const navigate = useNavigate();

  // form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [timeFromEnabled, setTimeFromEnabled] = useState(false);
  const [dateTo, setDateTo] = useState("");
  const [timeToEnabled, setTimeToEnabled] = useState(false);
  const [type, setType] = useState("Close");
  const [auditory, setAuditory] = useState("Students");
  const [registrationNeeded, setRegistrationNeeded] = useState(false);
  const [registrationDate, setRegistrationDate] = useState("");
  const [format, setFormat] = useState("Online");
  const [link, setLink] = useState("");
  const [notification, setNotification] = useState("");
  const [addToDigest, setAddToDigest] = useState(false);
  const [digestText, setDigestText] = useState("");
  const [file, setFile] = useState<File | null>(null);

  // handle file upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) setFile(e.target.files[0]);
  };

  // handle submit (заглушка)
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // todo: отправка данных на API
    alert("Сохраняем мероприятие! (вызов api)");
  };

  return (
    <div className={styles.pageWrapper}>
      {/* Сайдбар и overlay, как обычно */}
      {windowWidth < 1200 && sidebarOpen && (
        <div className={styles.sidebarOverlay} onClick={() => setSidebarOpen(false)}>
          <div className={styles.sidebarMobile}>
            <MySidebar collapsed={collapsed} setCollapsed={setCollapsed} />
          </div>
        </div>
      )}
      {windowWidth >= 1200 && (
        <div className={styles.sidebarContainer}>
          <MySidebar collapsed={collapsed} setCollapsed={setCollapsed} />
        </div>
      )}

      {/* Правая область */}
      <div className={styles.content}>
        <div className={styles.header}>
          {windowWidth < 1200 ? (
            <>
              <button className={styles.menuButton} onClick={() => setSidebarOpen(true)}>
                <span className={styles.burger}></span>
              </button>
              <div className={styles.headerRight}>
                <LanguageSelector iconsOnly />
              </div>
            </>
          ) : (
            <>
              <div className={styles.headerTitle}>{t("admin.breadcrumbAdmin")}</div>
              <div className={styles.headerRight}>
                <LanguageSelector iconsOnly />
              </div>
            </>
          )}
        </div>

        {/* Крамблы */}
        <div className={styles.breadcrumb}>
          <span onClick={() => navigate("/")} className={styles.breadcrumbLink}>{t("admin.breadcrumbHome")}</span>
          <span className={styles.breadcrumbDivider}>/</span>
          <span onClick={() => navigate("/admin")} className={styles.breadcrumbLink}>{t("admin.breadcrumbAdmin")}</span>
          <span className={styles.breadcrumbDivider}>/</span>
          <span onClick={() => navigate("/admin/events")} className={styles.breadcrumbLink}>{t("admin.events")}</span>
          <span className={styles.breadcrumbDivider}>/</span>
          <span className={styles.breadcrumbActive}>{t("events.createTitle", "Создание мероприятия")}</span>
        </div>

        <div className={styles.mainArea}>
          <h1 className={styles.eventsTitle}>{t("events.createTitle", "Создание мероприятия")}</h1>

          <form className={styles.eventForm} onSubmit={handleSubmit}>
            <input
              type="text"
              className={styles.input}
              placeholder={t("events.nameLabel")}
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
            />

            {/* Описание мероприятия */}
            <div className={styles.section}>
              <label>{t("events.description")}</label>
              <LexicalEditor
                value={description}
                onChange={setDescription}
                placeholder={t("events.description")}
              />
            </div>

            {/* Даты и время */}
            <div className={styles.row}>
              <div className={styles.inputWithIcon}>
                <input
                  type={timeFromEnabled ? "datetime-local" : "date"}
                  className={styles.input}
                  placeholder={t("events.dateLabel")}
                  value={dateFrom}
                  onChange={e => setDateFrom(e.target.value)}
                  required
                />
                <CalendarDays size={18} className={styles.icon}/>
                <label className={styles.switchLabel}>
                  {t("events.timeLabel", "Время")}
                  <input
                    type="checkbox"
                    checked={timeFromEnabled}
                    onChange={e => setTimeFromEnabled(e.target.checked)}
                  />
                </label>
              </div>
              <div className={styles.inputWithIcon}>
                <input
                  type={timeToEnabled ? "datetime-local" : "date"}
                  className={styles.input}
                  placeholder={t("events.dateLabel")}
                  value={dateTo}
                  onChange={e => setDateTo(e.target.value)}
                />
                <CalendarDays size={18} className={styles.icon}/>
                <label className={styles.switchLabel}>
                  {t("events.timeLabel", "Время")}
                  <input
                    type="checkbox"
                    checked={timeToEnabled}
                    onChange={e => setTimeToEnabled(e.target.checked)}
                  />
                </label>
              </div>
            </div>

            {/* Тип, аудитория */}
            <div className={styles.row}>
              <select value={type} onChange={e => setType(e.target.value)} className={styles.select}>
                <option value="Close">{t("admin.typeClose")}</option>
                <option value="Open">{t("admin.typeOpen")}</option>
              </select>
              <select value={auditory} onChange={e => setAuditory(e.target.value)} className={styles.select}>
                <option value="Students">{t("events.auditoryStudents", "Студенты")}</option>
                <option value="Teachers">{t("events.auditoryTeachers", "Преподаватели")}</option>
                <option value="All">{t("events.auditoryAll", "Все")}</option>
              </select>
            </div>

            {/* Регистрация */}
            <div className={styles.row}>
              <label className={styles.switchLabel}>
                {t("events.needRegistration", "Необходима регистрация")}
                <input
                  type="checkbox"
                  checked={registrationNeeded}
                  onChange={e => setRegistrationNeeded(e.target.checked)}
                />
              </label>
              <input
                type="date"
                className={styles.input}
                placeholder={t("events.registrationEndDate")}
                value={registrationDate}
                onChange={e => setRegistrationDate(e.target.value)}
                disabled={!registrationNeeded}
              />
            </div>

            {/* Формат, ссылка */}
            <div className={styles.row}>
              <select value={format} onChange={e => setFormat(e.target.value)} className={styles.select}>
                <option value="Online">{t("admin.formatOnline")}</option>
                <option value="Offline">{t("admin.formatOffline")}</option>
              </select>
              <input
                type="text"
                className={styles.input}
                placeholder={t("events.link")}
                value={link}
                onChange={e => setLink(e.target.value)}
                disabled={format !== "Online"}
              />
            </div>

            {/* Уведомление о мероприятии */}
            <div className={styles.section}>
              <label>{t("events.notification", "Уведомление о мероприятии")}</label>
              <LexicalEditor
                value={notification}
                onChange={setNotification}
                placeholder={t("events.notification", "Уведомление о мероприятии")}
              />
            </div>

            {/* Включить в дайджест */}
            <div className={styles.row}>
              <label className={styles.switchLabel}>
                {t("events.addToDigest", "Включить мероприятие в дайджест")}
                <input
                  type="checkbox"
                  checked={addToDigest}
                  onChange={e => setAddToDigest(e.target.checked)}
                />
              </label>
            </div>
            <div className={styles.section}>
              <LexicalEditor
                value={digestText}
                onChange={setDigestText}
                placeholder={t("events.digestText", "Текст для дайджеста")}
              />
            </div>

            <div className={styles.fileUpload}>
              <label className={styles.fileLabel}>
                <Upload size={20} />
                <span>{t("events.uploadPicture", "Загрузить картинку")}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className={styles.fileInput}
                />
              </label>
              {file && <span>{file.name}</span>}
            </div>

            <div className={styles.buttonsRow}>
              <Button type="submit" className={styles.saveBtn}>{t("adminservice.createService", "СОХРАНИТЬ")}</Button>
              <Button type="button" className={styles.cancelBtn} onClick={() => navigate("/admin/events")}>
                {t("adminservice.closeService", "ОТМЕНИТЬ")}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminEventCreate;
