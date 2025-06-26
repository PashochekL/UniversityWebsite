import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import MySidebar from "../../components/Sidebar/sidebar";
import LanguageSelector from "../../components/Language/Language";
import Button from "../../components/Button/Button";
import MenuMini from "../../assets/MenuMini.svg";
import Filters from "../../assets/Filters.svg";
import FiltersReverse from "../../assets/FiltersReverse.svg";
import AddDate from "../../assets/Calendar/AddDate.svg";
import CustomSelect from "../../components/CustomSelect/CustomSelect";
import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import "dayjs/locale/ru";
import EventCard from "./EventCard";
import PageSelector from "../../components/PageSelector/PageSelector";
import api from "../../token/refresh";
import styles from "./AdminEvents.module.css";
import { useTranslation } from "react-i18next";
import { useNotification } from "../../components/Notification/NotificationProvider";

export interface Event {
  id: string;
  title: string;
  description?: string;
  picture?: {
    url?: string;
    [key: string]: any;
  };
  isTimeFromNeeded?: boolean;
  dateTimeFrom?: string;
  isTimeToNeeded?: boolean;
  dateTimeTo?: string;
  type?: string;
  format?: string;
  auditory?: string;
  status?: string;
}

const MAX_PAGE_SIZE = 5;

const AdminEvents = () => {
  const [collapsed, setCollapsed] = useState(true);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { t } = useTranslation();
  const notify = useNotification();

  // url search params
  const [searchParams, setSearchParams] = useSearchParams();

  // --- state c URL ---
  const getParam = (key: string, def = "") => searchParams.get(key) || def;

  const getInitialPage = () => {
    const urlPage = Number(getParam("page", "1"));
    return urlPage > 0 ? urlPage : 1;
  };
  const getInitialPageSize = () => {
    const urlPageSize = Number(getParam("pageSize", MAX_PAGE_SIZE.toString()));
    if (isNaN(urlPageSize) || urlPageSize < 1) return MAX_PAGE_SIZE;
    return Math.min(urlPageSize, MAX_PAGE_SIZE);
  };

  // фильтры
  const [status, setStatus] = useState(getParam("status", ""));
  const [eventType, setEventType] = useState(getParam("eventType", ""));
  const [format, setFormat] = useState(getParam("format", ""));
  const [date, setDate] = useState(getParam("eventDate", ""));
  const [searchTitle, setSearchTitle] = useState(getParam("name", ""));
  const [filtersOpen, setFiltersOpen] = useState(false);

  // активные фильтры, по которым идет запрос (они же в url)
  const [activeStatus, setActiveStatus] = useState(getParam("status", ""));
  const [activeEventType, setActiveEventType] = useState(getParam("eventType", ""));
  const [activeFormat, setActiveFormat] = useState(getParam("format", ""));
  const [activeDate, setActiveDate] = useState(getParam("eventDate", ""));
  const [activeName, setActiveTitle] = useState(getParam("name", ""));
  const [page, setPage] = useState(getInitialPage());
  const [pageSize, setPageSize] = useState(getInitialPageSize());

  const [events, setEvents] = useState<Event[]>([]);
  const [total, setTotal] = useState(0);

  const [pickerOpen, setPickerOpen] = useState(false);
  const dateInputRef = useRef(null);
  const navigate = useNavigate();

  // Опции фильтров
  const STATUS_OPTIONS = [
    { value: "", label: t("admin.statusAll", "— Все статусы —") },
    { value: "Draft", label: t("admin.statusDraft", "Черновик") },
    { value: "Actual", label: t("admin.statusActual", "Активный") },
    { value: "Archive", label: t("admin.statusArchive", "Архив") },
    { value: "Finished", label: t("admin.statusFinished", "Завершилось") },
  ];
  const TYPE_OPTIONS = [
    { value: "", label: t("admin.typeAll", "— Все типы —") },
    { value: "Open", label: t("admin.typeOpen", "Открытое") },
    { value: "Close", label: t("admin.typeClose", "Закрытое") }
  ];
  const FORMAT_OPTIONS = [
    { value: "", label: t("admin.formatAll", "— Все форматы —") },
    { value: "Online", label: t("admin.formatOnline", "Онлайн") },
    { value: "Offline", label: t("admin.formatOffline", "Оффлайн") },
  ];

  // синхронизируем url при изменении фильтров/page
  useEffect(() => {
    const params = new URLSearchParams();

    params.set("page", page.toString());
    params.set("pageSize", pageSize.toString());
    if (activeStatus) params.set("status", activeStatus);
    else params.delete("status");
    if (activeEventType) params.set("eventType", activeEventType);
    else params.delete("eventType");
    if (activeFormat) params.set("format", activeFormat);
    else params.delete("format");
    if (activeDate) params.set("eventDate", activeDate);
    else params.delete("eventDate");
    if (activeName) params.set("name", activeName);
    else params.delete("name");

    setSearchParams(params, { replace: true });
    // eslint-disable-next-line
  }, [page, pageSize, activeStatus, activeEventType, activeFormat, activeDate, activeName]);

  // защищаем от pageSize > MAX_PAGE_SIZE
  useEffect(() => {
    if (pageSize > MAX_PAGE_SIZE) setPageSize(MAX_PAGE_SIZE);
  }, [pageSize]);

  const fetchEvents = async () => {
    const params: any = {
      page,
      pageSize,
      timezoneOffset: new Date().getTimezoneOffset() * -1,
    };
    if (activeStatus) params.status = activeStatus;
    if (activeEventType) params.eventType = activeEventType;
    if (activeFormat) params.format = activeFormat;
    if (activeDate) params.eventDate = activeDate;
    if (activeName) params.name = activeName;

    try {
      const res = await api.get("/api/Events", { params });
      setEvents(res.data.results || []);
      setTotal(res.data.metaData?.totalItemCount || 0);

      // если пустая страница (например, руками набрали page=10000) — сбросим на первую страницу
      if ((res.data.results?.length === 0) && page > 1) {
        setPage(1);
      }
    } catch (e) {
      setEvents([]);
      setTotal(0);
    }
  };

  useEffect(() => {
    fetchEvents();
    // eslint-disable-next-line
  }, [activeStatus, activeEventType, activeFormat, activeDate, activeName, page, pageSize]);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleSidebarOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      setSidebarOpen(false);
      setCollapsed(true);
    }
  };

  const handleSidebarCollapseChange = (newCollapsed: boolean) => {
    if (windowWidth < 1200) {
      setSidebarOpen(!newCollapsed);
      setCollapsed(newCollapsed);
    } else {
      setCollapsed(newCollapsed);
    }
  };

  const handleDateChange = (value: any) => {
    if (!value) {
      setDate("");
    } else {
      setDate(value.format("DD.MM.YYYY"));
    }
  };

  const handleSearch = () => {
    setActiveStatus(status || "");
    setActiveEventType(eventType || "");
    setActiveFormat(format || "");
    setActiveDate(date || "");
    setActiveTitle(searchTitle || "");
    setPage(1);
  };

  const handleEdit = (event: Event) => {
    alert("Редактировать: " + event.title);
  };

  const handleDelete = async (event: Event) => {
    try {
      await api.delete(`/api/Events`, { params: { id: event.id } });
      fetchEvents();
      notify({
        type: "success",
        title: t("events.deleteSuccessTitle", "Успех"),
        message: t("events.deleteSuccess", "Мероприятие успешно удалено"),
      });
    } catch (e: any) {
      notify({
        type: "error",
        title: t("events.deleteErrorTitle", "Ошибка"),
        message: t("events.deleteError", "Ошибка удаления"),
      });
    }
  };

  return (
    <div className={styles.pageWrapper}>
      {windowWidth < 1200 && sidebarOpen && (
        <div className={styles.sidebarOverlay} onClick={handleSidebarOverlayClick}>
          <div className={styles.sidebarMobile}>
            <MySidebar collapsed={collapsed} setCollapsed={handleSidebarCollapseChange} />
          </div>
        </div>
      )}
      {windowWidth >= 1200 && (
        <div className={styles.sidebarContainer}>
          <MySidebar collapsed={collapsed} setCollapsed={setCollapsed} />
        </div>
      )}

      <div className={styles.content}>
        <div className={styles.header}>
          {windowWidth < 1200 ? (
            <>
              <button
                className={styles.menuButton}
                onClick={() => {
                  setSidebarOpen(true);
                  setCollapsed(false);
                }}
                aria-label="Toggle sidebar"
              >
                <img src={MenuMini} alt="Menu" />
              </button>
              <div className={styles.headerRight}>
                <LanguageSelector iconsOnly={true} />
              </div>
            </>
          ) : (
            <>
              <div className={styles.headerTitle}>{t("admin.breadcrumbAdmin")}</div>
              <div className={styles.headerRight}>
                <LanguageSelector iconsOnly={true} />
              </div>
            </>
          )}
        </div>

        {windowWidth < 1200 ? (
          <div className={styles.breadcrumbArea}>
            <div className={styles.adminTitle}>{t("admin.breadcrumbAdmin")}</div>
            <div className={styles.breadcrumb}>
              <span
                className={styles.breadcrumbLink}
                onClick={() => navigate("/")}
                style={{ cursor: "pointer" }}
              >
                {t("admin.breadcrumbHome")}
              </span>
              <span className={styles.breadcrumbDivider}>/</span>
              <span
                className={styles.breadcrumbLink}
                onClick={() => navigate("/admin")}
                style={{ cursor: "pointer" }}
              >
                {t("admin.breadcrumbAdmin")}
              </span>
              <span className={styles.breadcrumbDivider}>/</span>
              <span className={styles.breadcrumbActive}>{t("admin.events")}</span>
            </div>
          </div>
        ) : (
          <div className={styles.breadcrumb}>
            <span
              className={styles.breadcrumbLink}
              onClick={() => navigate("/")}
              style={{ cursor: "pointer" }}
            >
              {t("admin.breadcrumbHome")}
            </span>
            <span className={styles.breadcrumbDivider}>/</span>
            <span
              className={styles.breadcrumbLink}
              onClick={() => navigate("/admin")}
              style={{ cursor: "pointer" }}
            >
              {t("admin.breadcrumbAdmin")}
            </span>
            <span className={styles.breadcrumbDivider}>/</span>
            <span className={styles.breadcrumbActive}>{t("admin.events")}</span>
          </div>
        )}

        <div className={styles.mainArea}>
          <div className={styles.topRow}>
            <h1 className={styles.eventsTitle}>{t("admin.events")}</h1>
            <div className={styles.addEventBtnContainer}>
              <Button
                className={styles.addButton}
                onClick={() => {
                  if (document.activeElement instanceof HTMLElement) {
                    document.activeElement.blur();
                  }
                  navigate("/admin/events/create");
                }}
              >
                {t("admin.addEvents")}
                <span style={{ marginLeft: 8, display: "flex" }}>
                  <svg width="18" height="18" fill="none">
                    <path d="M9 4v10M4 9h10" stroke="#375FFF" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </span>
              </Button>
            </div>
          </div>

          <div className={styles.searchPanelContainer}>
            <div className={styles.filtersRow}>
              <span className={styles.filtersLabel}>{t("admin.search")}</span>
              <Button
                className={
                  filtersOpen
                    ? `${styles.filtersButton} ${styles.filtersButtonActive}`
                    : styles.filtersButton
                }
                onClick={() => setFiltersOpen((prev) => !prev)}
              >
                {t("admin.filtres")}
                <img src={filtersOpen ? FiltersReverse : Filters} alt="filters" />
              </Button>
            </div>
            <div className={styles.searchRow}>
              <div className={styles.inputBlock}>
                <div className={styles.inputLabel}>{t("admin.eventsName")}</div>
                <div className={styles.inputInner}>
                  <input
                    className={styles.input}
                    type="text"
                    value={searchTitle}
                    onChange={e => setSearchTitle(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter") handleSearch(); }}
                  />
                </div>
              </div>
              <Button className={styles.searchButton} onClick={handleSearch}>
                {t("admin.find")}
              </Button>
            </div>
            {filtersOpen && (
              <div className={styles.filtersFields}>
                <div className={styles.filtersFieldsRow}>
                  <div className={styles.selectBlock}>
                    <div className={styles.selectLabel}>{t("admin.status")}</div>
                    <CustomSelect
                      ariaLabel="Статус"
                      value={status}
                      options={STATUS_OPTIONS}
                      onChange={setStatus}
                    />
                  </div>
                  <div className={styles.selectBlock}>
                    <div className={styles.selectLabel}>{t("admin.type")}</div>
                    <CustomSelect
                      ariaLabel="Тип мероприятия"
                      value={eventType}
                      options={TYPE_OPTIONS}
                      onChange={setEventType}
                    />
                  </div>
                </div>
                <div className={styles.filtersFieldsRow}>
                  <div className={styles.selectBlock}>
                    <div className={styles.selectLabel}>{t("admin.format")}</div>
                    <CustomSelect
                      ariaLabel="Формат мероприятия"
                      value={format}
                      options={FORMAT_OPTIONS}
                      onChange={setFormat}
                    />
                  </div>
                  <div className={styles.selectBlock}>
                    <div className={styles.selectLabel}>{t("admin.dateEvent")}</div>
                    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="ru">
                      <DatePicker
                        value={date ? dayjs(date, "DD.MM.YYYY") : null}
                        onChange={handleDateChange}
                        format="DD.MM.YYYY"
                        open={pickerOpen}
                        onOpen={() => setPickerOpen(true)}
                        onClose={() => setPickerOpen(false)}
                        slotProps={{
                          textField: {
                            variant: "outlined",
                            placeholder: "ДД.ММ.ГГГГ",
                            fullWidth: true,
                            InputProps: {
                              endAdornment: (
                                <img
                                  src={AddDate}
                                  alt="calendar"
                                  className={styles.addDateIcon}
                                  onClick={() => setPickerOpen(true)}
                                  style={{ cursor: "pointer", width: 22, height: 22 }}
                                />
                              ),
                              style: {
                                fontWeight: 400,
                                fontFamily: "Roboto, Arial, sans-serif"
                              }
                            }
                          }
                        }}
                      />
                    </LocalizationProvider>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className={styles.cardsListContainer}>
            {events.map(event => (
              <EventCard
                key={event.id}
                event={event}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}

            <PageSelector
              pageCount={Math.ceil(total / pageSize)}
              currentPage={page}
              onPageChange={setPage}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminEvents;
