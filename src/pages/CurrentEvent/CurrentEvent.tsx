import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import MySidebar from "../../components/Sidebar/sidebar";
import LanguageSelector from "../../components/Language/Language";
import styles from "./CurrentEvent.module.css";
import { useTranslation } from "react-i18next";
import Button from "../../components/Button/Button";
import api from "../../token/refresh";
import { useAuthContext } from "../../pages/CheckAuth/useAuthContext";
import MenuMini from "../../assets/MenuMini.svg";
import Vector from "../../assets/Vector.svg";
import VectorReverse from "../../assets/VectorReverse.svg";
import ExternalRegistrationModal from "./ExternalRegistrationModal";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useNotification } from "../../components/Notification/NotificationProvider";
import L from "leaflet";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

interface EventData {
  title: string;
  isRegistrationRequired: boolean;
  description: string;
  picture?: { id: string | null };
  dateTimeFrom?: string;
  dateTimeTo?: string;
  registrationLastDate?: string;
  format?: string;
  link?: string;
  addressName?: string;
  latitude?: number;
  longitude?: number;
}

const CurrentEvent = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [collapsed, setCollapsed] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const { isAuthenticated } = useAuthContext();
  const notify = useNotification();

  const [event, setEvent] = useState<EventData | null>(null);
  const [showDescription, setShowDescription] = useState(false);
  const [pictureUrl, setPictureUrl] = useState<string | null>(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [regLoading, setRegLoading] = useState(false);
  const [checkedParticipant, setCheckedParticipant] = useState(false);

  const [showExternalModal, setShowExternalModal] = useState(false);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    async function fetchEvent() {
      try {
        const response = await api.get(`/api/Events/public/${id}`);
        setEvent(response.data);
      } catch (error) {
        if (error?.response?.status === 400 || error?.response?.status === 404) {
          navigate("/404", { replace: true });
        } else {
          setEvent(null);
        }
      }
    }
    if (id) fetchEvent();
  }, [id]);

  useEffect(() => {
    if (event?.picture?.id) {
      setPictureUrl(`${api.defaults.baseURL}/api/Files/${event.picture.id}`);
    } else {
      setPictureUrl(null);
    }
  }, [event?.picture?.id]);

  useEffect(() => {
    async function checkParticipant() {
      if (event?.isRegistrationRequired && isAuthenticated && id) {
        try {
          const resp = await api.get(`/api/Events/is_participant/${id}`);
          setIsRegistered(Boolean(resp.data));
        } catch {
          setIsRegistered(false);
        }
      }
      setCheckedParticipant(true);
    }
    if (event?.isRegistrationRequired !== undefined) {
      checkParticipant();
    }
  }, [event?.isRegistrationRequired, isAuthenticated, id]);

  const handleRegister = async () => {
    if (!event || !id) return;
    setRegLoading(true);
    try {
      if (isAuthenticated) {
        await api.post("/api/Events/register/inner", { eventId: id });
        setIsRegistered(true);
        notify({
          type: "success",
          title: t("profile.titleSuccess"),
          message: t("events.registerSuccess", "Вы успешно зарегистрировались на мероприятие!"),
        });
      } else {
        setShowExternalModal(true);
      }
    } catch (error: any) {
      if (error.response && error.response.data?.detail?.includes("already registered")) {
        setIsRegistered(true);
        notify({
          type: "info",
          title: t("events.alreadyRegisteredTitle", "Уже зарегистрированы"),
          message: t("events.alreadyRegistered", "Вы уже зарегистрированы на это мероприятие"),
        });
      } else {
        notify({
          type: "error",
          title: t("events.registerErrorTitle", "Ошибка"),
          message: error.response?.data?.message || t("events.registerError", "Ошибка регистрации. Попробуйте еще раз."),
        });
      }
    } finally {
      setRegLoading(false);
    }
  };

  const isDesktop = windowWidth >= 1200;
  const sidebarWidth = collapsed ? 118 : 280;
  const leftOffset = isDesktop ? sidebarWidth + 16 : 94;

  let contentStyle: React.CSSProperties = {};
  if (isDesktop) {
    contentStyle = { marginLeft: leftOffset, width: `calc(93% - ${leftOffset}px)` };
  } else if (windowWidth < 600) {
    contentStyle = { marginLeft: 16, width: "calc(95% - 24px)" };
  } else if (windowWidth < 900) {
    contentStyle = { marginLeft: 24, width: "calc(95% - 24px)" };
  } else {
    contentStyle = { marginLeft: 74, width: "calc(93% - 94px)" };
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

  const handleTitleClick = () => {};

  const formatDate = (isoDate?: string) =>
    isoDate
      ? new Date(isoDate).toLocaleDateString("ru-RU", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
      : "";

  const formatLabel = (value?: string) => {
    if (!value) return "-";
    if (value === "Online") return "Онлайн";
    if (value === "Offline") return "Офлайн";
    return value;
  };

  const isOnline = (event?.format?.toLowerCase() || "") === "online";
  const labelRegistrationEnd = t("events.registrationEndDate");
  const labelDates = t("events.dates");
  const labelFormat = t("events.format");
  const labelLink = t("events.link");
  const labelOnlineFormat = t("events.format");
  const labelAddress = t("events.address");

  return (
    <div className={styles.appContainer}>
      {showExternalModal && id && (
        <ExternalRegistrationModal
          eventId={id}
          onClose={() => setShowExternalModal(false)}
        />
      )}

      {windowWidth < 1200 && sidebarOpen && (
        <div className={styles.sidebarOverlay} onClick={handleSidebarOverlayClick}>
          <div className={styles.sidebarMobile}>
            <MySidebar collapsed={collapsed} setCollapsed={handleSidebarCollapseChange} />
          </div>
        </div>
      )}
      {windowWidth >= 1200 && (
        <div className={styles.sidebarWrapper}>
          <MySidebar collapsed={collapsed} setCollapsed={handleSidebarCollapseChange} />
        </div>
      )}

      <div className={styles.content} style={contentStyle}>
        <header className={styles.header}>
          {windowWidth < 1200 ? (
            isAuthenticated ? (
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
                  <LanguageSelector iconsOnly={true} />
                </div>
              </>
            ) : (
              <>
                <h1 className={styles.title}>{t("events.title")}</h1>
                <div className={styles.rightContainer}>
                  <Button
                    size="medium"
                    onClick={() => navigate("/login")}
                    className={styles.loginBtn}
                  >
                    {t("events.login")}
                  </Button>
                  <LanguageSelector iconsOnly={true} />
                </div>
              </>
            )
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
                    {t("events.login")}
                  </Button>
                )}
                <LanguageSelector iconsOnly={true} />
              </div>
            </>
          )}
        </header>

        {windowWidth < 1200 ? (
          <div className={styles.breadcrumbMobile}>
            {isAuthenticated && (
              <div className={styles.eventsTitleMobile}>{t("events.title")}</div>
            )}
            <div className={styles.breadcrumbLinkMobile}>
              <span className={styles.breadcrumbHomeLink} tabIndex={0} onClick={() => navigate("/events")}>
                {t("events.breadcrumbHome")}
              </span>
              {event?.title && (
                <>
                  {" / "}
                  <span className={styles.breadcrumbTitle} tabIndex={0} onClick={handleTitleClick}>
                    {event.title}
                  </span>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className={styles.breadcrumb}>
            <span className={styles.breadcrumbHomeLink} tabIndex={0} onClick={() => navigate("/events")}>
              {t("events.breadcrumbHome")}
            </span>
            {event?.title && (
              <>
                {" / "}
                <span className={styles.breadcrumbTitle} tabIndex={0} onClick={handleTitleClick}>
                  {event.title}
                </span>
              </>
            )}
          </div>
        )}

        <div className={styles.eventTitleArea}>
          <div className={styles.eventTitleText}>{event?.title || ""}</div>
          {event?.isRegistrationRequired && checkedParticipant && (
            <Button
              size="large"
              className={
                isRegistered
                  ? `${styles.participateBtn} ${styles.participateBtnRegistered}`
                  : styles.participateBtn
              }
              onClick={!isRegistered ? handleRegister : undefined}
              disabled={regLoading || isRegistered}
              tabIndex={isRegistered ? -1 : 0}
            >
              {isRegistered
                ? t("events.participating")
                : regLoading
                ? t("events.registrationInProgress") || "Регистрация..."
                : t("events.participate")}
            </Button>
          )}
        </div>

        <div className={styles.outerContainer}>
          <div className={styles.eventMainArea}>
            <div className={styles.descriptionBlock}>
              <div
                className={styles.descriptionHeader}
                onClick={() => setShowDescription((v) => !v)}
              >
                <span className={styles.descriptionTitle}>{t("events.description")}</span>
                <img
                  src={showDescription ? VectorReverse : Vector}
                  alt="expand"
                  className={styles.descriptionVector}
                  style={{ cursor: "pointer" }}
                />
              </div>
              {showDescription && (
                <div
                  className={styles.descriptionText}
                  dangerouslySetInnerHTML={{
                    __html: event?.description || "",
                  }}
                />
              )}
            </div>
            {pictureUrl && (
              <img
                src={pictureUrl}
                className={styles.eventImage}
                alt="Event"
                draggable={false}
              />
            )}
          </div>
          <div className={styles.sectionDivider}></div>

          {event?.isRegistrationRequired && (
            <>
              <div className={styles.eventRegBlock}>
                <div className={styles.eventRegLabel}>{labelRegistrationEnd}</div>
                <div className={styles.eventRegValue}>
                  {formatDate(event?.registrationLastDate) || "-"}
                </div>
              </div>
              <div className={styles.sectionDivider}></div>
            </>
          )}

          <div className={styles.eventInfoBlock}>
            <div className={styles.eventInfoCol}>
              <div className={styles.eventDateLabel}>
                {!isOnline ? labelDates : labelOnlineFormat}
              </div>
              <div className={styles.eventDateValue}>
                {!isOnline ? (
                  <>
                    {formatDate(event?.dateTimeFrom)}
                    {event?.dateTimeTo && event?.dateTimeFrom !== event?.dateTimeTo && (
                      <> — {formatDate(event?.dateTimeTo)}</>
                    )}
                  </>
                ) : (
                  formatLabel(event?.format)
                )}
              </div>
            </div>
            <div className={styles.eventInfoCol}>
              <div className={styles.eventFormatLabel}>
                {!isOnline ? labelFormat : labelLink}
              </div>
              <div className={styles.eventFormatValue}>
                {!isOnline ? (
                  formatLabel(event?.format)
                ) : (
                  event?.link ? (
                    <a href={event.link} target="_blank" rel="noopener noreferrer">
                      {event.link}
                    </a>
                  ) : (
                    "-"
                  )
                )}
              </div>
            </div>
          </div>

          {!isOnline && (
            <div className={styles.eventAddressMapBlock}>
              <div className={styles.eventAddressCol}>
                <div className={styles.eventAddressBlock}>
                  <div className={styles.eventAddressLabel}>{labelAddress}</div>
                  <div className={styles.eventAddressValue}>{event?.addressName || "-"}</div>
                </div>
              </div>
              <div className={styles.eventMapCol}>
                {event?.latitude && event?.longitude ? (
                  <MapContainer
                    center={[event.latitude, event.longitude]}
                    zoom={16}
                    scrollWheelZoom={false}
                    style={{ height: 200, width: "100%", borderRadius: 8 }}
                    className={styles.leafletMap}
                    dragging={false}
                    doubleClickZoom={false}
                    zoomControl={false}
                  >
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <Marker position={[event.latitude, event.longitude]} />
                  </MapContainer>
                ) : (
                  <div style={{
                    height: 200, background: "#eee", borderRadius: 8,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "#aaa", fontSize: 16
                  }}>
                    {t("events.noMap")}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CurrentEvent;
