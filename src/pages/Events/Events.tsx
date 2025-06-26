import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import MySidebar from "../../components/Sidebar/sidebar";
import LanguageSelector from "../../components/Language/Language";
import Button from "../../components/Button/Button";
import PageSelector from "../../components/PageSelector/PageSelector";
import api from "../../token/refresh";
import styles from "./Events.module.css";
import AddDate from "../../assets/Calendar/AddDate.svg";
import MenuMini from "../../assets/MenuMini.svg";
import EventCard from "./EventCard";
import { useTranslation } from "react-i18next";
import { useAuthContext } from "../../pages/CheckAuth/useAuthContext";
import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import "dayjs/locale/ru";
import TextField from "@mui/material/TextField";

interface EventInfo {
  id: string;
  pictureId: string | null;
  title: string;
  format: string;
  dateTimeFrom?: string;
  dateTimeTo?: string;
  status?: string;
}

const MAX_PAGE_SIZE = 6;

const Events = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [searchText, setSearchText] = useState("");
  const [date, setDate] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [events, setEvents] = useState<EventInfo[]>([]);
  const [totalPages, setTotalPages] = useState(1);

  const { isAuthenticated } = useAuthContext();

  const [searchParams, setSearchParams] = useSearchParams();

  const getInitialPage = () => {
    const urlPage = Number(searchParams.get("page") || "1");
    return urlPage > 0 ? urlPage : 1;
  };

  const getInitialPageSize = () => {
    const urlPageSize = Number(searchParams.get("pageSize") || `${MAX_PAGE_SIZE}`);
    if (isNaN(urlPageSize) || urlPageSize < 1) return MAX_PAGE_SIZE;
    return Math.min(urlPageSize, MAX_PAGE_SIZE);
  };

  const [currentPage, setCurrentPage] = useState(getInitialPage());
  const [pageSize, setPageSize] = useState(getInitialPageSize());

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    params.set("page", currentPage.toString());
    params.set("pageSize", pageSize.toString());
    setSearchParams(params, { replace: true });
  }, [currentPage, pageSize]);

  useEffect(() => {
    if (pageSize > MAX_PAGE_SIZE) setPageSize(MAX_PAGE_SIZE);
  }, [pageSize]);

  const formatDateForApi = (dateStr: string) => {
    if (!dateStr) return undefined;
    const parts = dateStr.split(".");
    if (parts.length !== 3) return undefined;
    const day = parts[0];
    const month = parts[1];
    let year = parts[2];
    if (year.length === 2) year = "20" + year;
    if (
      isNaN(Number(day)) ||
      isNaN(Number(month)) ||
      isNaN(Number(year)) ||
      day.length !== 2 ||
      month.length !== 2 ||
      year.length !== 4
    ) {
      return undefined;
    }
    return `${year}-${month}-${day}`;
  };

  const fetchEvents = async () => {
    try {
      const formattedDate = formatDateForApi(date);
      const params = {
        timezoneOffset: 420,
        page: currentPage,
        pageSize: pageSize,
        ...(searchText ? { name: searchText } : {}),
        ...(formattedDate ? { eventDate: formattedDate } : {}),
      };

      let response;
      if (isAuthenticated) {
        response = await api.get("/api/Events/public/auth", { params });
      } else {
        response = await api.get("/api/Events/public", { params });
      }

      const data = response.data;

      const mappedEvents: EventInfo[] = data.results.map((item: any) => ({
        id: item.id,
        pictureId: item.picture ? item.picture.id : null,
        title: item.title,
        format: item.format ? item.format.toLowerCase() : "offline",
        dateTimeFrom: item.dateTimeFrom,
        dateTimeTo: item.dateTimeTo,
        status: item.status
      }));

      const totalCount = data.metaData.totalItemCount || 0;
      const maxPage = Math.max(1, Math.ceil(totalCount / pageSize));
      setTotalPages(maxPage);

      if (mappedEvents.length === 0 && currentPage > 1) {
        setCurrentPage(1);
      } else {
        setEvents(mappedEvents);
      }
    } catch (error) {
      console.error("Ошибка загрузки мероприятий", error);
      setEvents([]);
      setTotalPages(1);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [currentPage, pageSize, isAuthenticated, searchText, date]);

  const isDesktop = windowWidth >= 1200;
  const sidebarWidth = collapsed ? 118 : 280;
  const leftOffset = isDesktop ? sidebarWidth + 16 : 94;

  let contentStyle: React.CSSProperties = {};
  if (isDesktop) {
    contentStyle = {
      marginLeft: leftOffset,
      width: `calc(93% - ${leftOffset}px)`,
    };
  } else if (windowWidth < 900) {
    contentStyle = {
      marginLeft: 24,
      width: "calc(95% - 4px)",
    };
  } else {
    contentStyle = {
      marginLeft: leftOffset,
      width: `calc(93% - 94px)`,
    };
  }

  if (windowWidth < 600) {
    contentStyle = {
      width: "100%",
      margin: "0 auto",
    };
  }

  const eventPairs: [EventInfo, EventInfo | null][] = [];
  for (let i = 0; i < events.length; i += 2) {
    const left = events[i];
    const right = i + 1 < events.length ? events[i + 1] : null;
    eventPairs.push([left, right]);
  }

  const handleSidebarOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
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

  const handleSearchClick = () => {
    setCurrentPage(1);
    fetchEvents();
  };

  const openCalendar = () => setPickerOpen(true);

  return (
    <div className={styles.appContainer}>
      {windowWidth < 1200 && sidebarOpen && (
        <div
          className={styles.sidebarOverlay}
          onClick={handleSidebarOverlayClick}
        >
          <div className={styles.sidebarMobile}>
            <MySidebar
              collapsed={collapsed}
              setCollapsed={handleSidebarCollapseChange}
            />
          </div>
        </div>
      )}

      {windowWidth >= 1200 && (
        <div className={styles.sidebarWrapper}>
          <MySidebar
            collapsed={collapsed}
            setCollapsed={handleSidebarCollapseChange}
          />
        </div>
      )}

      <div className={styles.content} style={contentStyle}>
        <header className={styles.header}>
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
              <div className={styles.rightContainer}>
                {!isAuthenticated && (
                  <Button
                    size="medium"
                    onClick={() => navigate("/login")}
                    className={styles.loginBtn}
                  >
                    {t("events.login")}
                  </Button>
                )}
                <LanguageSelector iconsOnly={true} />
              </div>
            </>
          ) : (
            <>
              <h1 className={styles.title}>{t("events.title")}</h1>
              <div className={styles.rightContainer}>
                {!isAuthenticated && (
                  <Button
                    size="medium"
                    onClick={() => navigate("/login")}
                    className={styles.loginBtn}
                  >
                    {t("login")}
                  </Button>
                )}
                <LanguageSelector iconsOnly={true} />
              </div>
            </>
          )}
        </header>

        {windowWidth < 1200 ? (
          <div className={styles.breadcrumbMobile}>
            <div className={styles.eventsTitleMobile}>{t("events.title")}</div>
            <div className={styles.breadcrumbLinkMobile}>
              {t("events.breadcrumbHome")}
            </div>
          </div>
        ) : (
          <div className={styles.breadcrumb}>{t("events.breadcrumbHome")}</div>
        )}

        <div className={styles.outerContainer}>
          <div className={styles.innerArea}>
            <div className={styles.searchLabel}>{t("events.search")}</div>
            <div className={styles.searchRow}>
              <div className={styles.searchInputWrapper}>
                <div className={styles.searchInputLabel}>
                  {t("events.nameLabel")}
                </div>
                <input
                  type="text"
                  className={styles.searchInput}
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder=""
                />
              </div>
              <Button size="large" onClick={handleSearchClick}>
                <div className={styles.searchButtonText}>
                  {t("events.searchButton")}
                </div>
              </Button>
            </div>
            <div className={styles.datePickerWrapper}>
              <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="ru">
                <DatePicker
                  label={t("events.dateLabelForm")}
                  open={pickerOpen}
                  onOpen={() => setPickerOpen(true)}
                  onClose={() => setPickerOpen(false)}
                  value={date ? dayjs(date, "DD.MM.YY") : null}
                  onChange={(newValue) => {
                    setDate(newValue ? dayjs(newValue).format("DD.MM.YY") : "");
                  }}
                  format="DD.MM.YY"
                  slotProps={{
                    actionBar: { actions: ['cancel', 'accept'] },
                    textField: {
                      variant: "outlined",
                      placeholder: t("events.datePlaceholder"),
                      fullWidth: true,
                      className: styles.muiDateField,
                      InputProps: {
                        endAdornment: (
                          <img
                            src={AddDate}
                            alt="calendar"
                            className={styles.addDateIcon}
                            style={{ cursor: "pointer", width: 24, height: 24 }}
                            onClick={openCalendar}
                            tabIndex={0}
                          />
                        ),
                        style: {
                          borderRadius: "12px"
                        }
                      },
                    },
                  }}
                  onError={() => {}}
                />
              </LocalizationProvider>
            </div>
          </div>

          <div className={styles.cardsContainer}>
            {eventPairs.length > 0 ? (
              eventPairs.map((pair, index) => (
                <EventCard
                  key={index}
                  leftEvent={pair[0]}
                  rightEvent={pair[1]}
                />
              ))
            ) : (
              <div>{t("events.notFound")}</div>
            )}
          </div>

          <PageSelector
            pageCount={totalPages}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>
    </div>
  );
};

export default Events;
