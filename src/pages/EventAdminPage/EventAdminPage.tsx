import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MySidebar from "../../components/Sidebar/sidebar";
import LanguageSelector from "../../components/Language/Language";
import PageSelector from "../../components/PageSelector/PageSelector";
import { useTranslation } from "react-i18next";
import MenuMini from "../../assets/MenuMini.svg";
import ChangePensil from "../../assets/ChangePensil.svg";
import DeleteImage from "../../assets/DeleteImage.svg";
import Vector from "../../assets/Vector.svg";
import VectorReverse from "../../assets/VectorReverse.svg";
import api from "../../token/refresh";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import styles from "./EventAdminPage.module.css";
import { useNotification } from "../../components/Notification/NotificationProvider";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

type EventStatus = "Draft" | "Actual" | "Archive" | "Finished";

interface Event {
  id: string;
  title: string;
  description?: string;
  picture?: { id: string; name: string; extension: string; size: number };
  isTimeFromNeeded?: boolean;
  dateTimeFrom?: string;
  isTimeToNeeded?: boolean;
  dateTimeTo?: string;
  type?: "Open" | "Close";
  format?: string;
  auditory?: string;
  status: EventStatus;
  link?: string;
  addressName?: string;
  latitude?: number;
  longitude?: number;
  isRegistrationRequired?: boolean;
  registrationLastDate?: string;
  isDigestNeeded?: boolean;
  notificationText?: string;
  digestText?: string;
  author?: {
    id: string;
    lastName: string;
    firstName: string;
    patronymic: string;
    email: string;
  };
  participants?: any[];
  [key: string]: any;
}

const STATUS_OPTIONS = [
  { value: "Draft", text: "admin.statusDraft" },
  { value: "Actual", text: "admin.statusActual" },
  { value: "Archive", text: "admin.statusArchive" },
  { value: "Finished", text: "admin.statusFinished" }
];

const AVATAR_PLACEHOLDER = "https://ui-avatars.com/api/?name=Пользователь&size=50&rounded=true";

const ParticipantsBlock: React.FC<{ eventId: string }> = ({ eventId }) => {
  const { t } = useTranslation();
  const [participants, setParticipants] = useState<any[]>([]);
  const [tab, setTab] = useState<"inner" | "external">("inner");
  const [page, setPage] = useState(1);
  const pageSize = 7;

  useEffect(() => {
    api.get(`/api/Events/${eventId}`).then(res => {
      setParticipants(res.data.participants || []);
    });
  }, [eventId]);

  const innerUsers = participants.filter(p => p.participantType === "Inner");
  const externalUsers = participants.filter(p => p.participantType === "External");
  const totalPages = Math.ceil(externalUsers.length / pageSize);
  const pagedExternal = externalUsers.slice((page - 1) * pageSize, page * pageSize);

  const getInnerAvatar = (user: any) => {
    if (user?.user?.avatar?.id)
      return `${api.defaults.baseURL}/api/Files/${user.user.avatar.id}`;
    return AVATAR_PLACEHOLDER;
  };

  return (
    <div className={styles.participantsBlock}>
      <div className={styles.participantsTabs}>
        <button
          className={`${styles.participantsTab} ${tab === "inner" ? styles.active : ""}`}
          onClick={() => setTab("inner")}
        >
          {t("participants.internal")}
        </button>
        <button
          className={`${styles.participantsTab} ${tab === "external" ? styles.active : ""}`}
          onClick={() => setTab("external")}
        >
          {t("participants.external")}
        </button>
      </div>
      {tab === "inner" && (
        <div className={styles.participantsInnerList}>
          {innerUsers.length === 0 && <div style={{paddingLeft: 16}}>{t("participants.noInternal")}</div>}
          {innerUsers.map((p, i) => (
            <div className={styles.participantInnerCard} key={p.id || i}>
              <img
                className={styles.participantAvatar}
                src={getInnerAvatar(p)}
                alt="avatar"
              />
              <div className={styles.participantInfo}>
                <div className={styles.participantName}>
                  {p.user
                    ? [p.user.lastName, p.user.firstName, p.user.patronymic].filter(Boolean).join(" ")
                    : "—"}
                </div>
                <div className={styles.participantEmail}>
                  {p.user?.email || "—"}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {tab === "external" && (
        <div className={styles.participantsExternalList}>
          {pagedExternal.length === 0 && <div style={{paddingLeft: 16}}>{t("participants.noExternal")}</div>}
          {pagedExternal.map((p, i) => (
            <div className={styles.participantExternalCard} key={p.id || i}>
              <div className={styles.participantExternalName}>
                {p.name || "—"}
              </div>
              <div className={styles.participantExternalInfo}>
                {p.email || "—"}
              </div>
              <div className={styles.participantExternalInfo}>
                {p.phone || "—"}
              </div>
              <div className={styles.participantExternalLabel}>{t("participants.additionalInfo")}</div>
              <div className={styles.participantExternalInfo}>
                {p.additionalInfo || "—"}
              </div>
            </div>
          ))}
          {totalPages > 1 &&
            <div className={styles.pageSelectorWrapper}>
              <PageSelector
                currentPage={page}
                pageCount={totalPages}
                onPageChange={setPage}
              />
            </div>
          }
        </div>
      )}
    </div>
  );
};

const EventAdminPage: React.FC = () => {
  const [collapsed, setCollapsed] = useState(true);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const notify = useNotification();

  const [event, setEvent] = useState<Event | null>(null);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const [descOpen, setDescOpen] = useState(false);
  const statusBtnRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (statusBtnRef.current && !statusBtnRef.current.contains(e.target as Node)) {
        setStatusDropdownOpen(false);
      }
    }
    if (statusDropdownOpen) {
      document.addEventListener("mousedown", handleClick);
    }
    return () => {
      document.removeEventListener("mousedown", handleClick);
    };
  }, [statusDropdownOpen]);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (id) {
      api
        .get(`/api/Events/${id}`)
        .then((res) => setEvent(res.data))
        .catch((err) => {
          if (err?.response?.status === 400 || err?.response?.status === 404) {
            navigate("/404", { replace: true });
          } else {
            setEvent(null);
          }
        });
    }
  }, [id]);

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

  const handleEdit = () => {
    navigate(`/admin/events/${id}/edit`);
  };

  const handleDelete = () => {
    api
      .delete(`/api/Events`, { params: { id } })
      .then(() => {
        notify({
          type: "success",
          title: t("profile.titleSuccess"),
          message: t("events.deleteSuccess", "Мероприятие успешно удалено"),
        });
        navigate("/admin/events");
      })
      .catch(() => {
        notify({
          type: "error",
          title: t("events.deleteErrorTitle", "Ошибка"),
          message: t("events.deleteError", "Ошибка удаления"),
        });
      });
  };

  const changeStatus = async (newStatus: EventStatus) => {
    if (!event || event.status === newStatus) return;
    try {
      await api.put("/api/Events/status", { id: event.id, newStatus });
      setEvent({ ...event, status: newStatus });
      setStatusDropdownOpen(false);
      notify({
        type: "success",
        title: t("events.statusChangeSuccessTitle", "Статус изменен"),
        message: t("events.statusChangeSuccess", "Статус мероприятия успешно изменён"),
      });
    } catch (e) {
      notify({
        type: "error",
        title: t("events.statusChangeErrorTitle", "Ошибка"),
        message: t("events.statusChangeError", "Ошибка при смене статуса"),
      });
    }
  };

  function getStatusButtonParams(status: EventStatus, type?: "Open" | "Close") {
    switch (status) {
      case "Archive":
        return {
          className: styles.statusButton + " " + styles["statusButton--archive"],
          text: t("admin.statusArchive")
        };
      case "Actual":
        if (type === "Close") {
          return {
            className:
              styles.statusButton +
              " " +
              styles["statusButton--actual"] +
              " " +
              styles["statusButton--actual-closed"],
            text: t("admin.statusActual")
          };
        } else {
          return {
            className:
              styles.statusButton +
              " " +
              styles["statusButton--actual"] +
              " " +
              styles["statusButton--actual-open"],
            text: t("adminEvents.statusProgress")
          };
        }
      case "Draft":
        return {
          className: styles.statusButton + " " + styles["statusButton--draft"],
          text: t("admin.statusDraft")
        };
      case "Finished":
        return {
          className: styles.statusButton + " " + styles["statusButton--finished"],
          text: t("admin.statusFinished")
        };
      default:
        return {
          className: styles.statusButton,
          text: status
        };
    }
  }

  const getPictureUrl = () => {
    if (!event?.picture?.id) return null;
    return `${api.defaults.baseURL}/api/Files/${event.picture.id}`;
  };

  const formatDate = (isoDate?: string) =>
    isoDate
      ? new Date(isoDate).toLocaleDateString("ru-RU", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
      : "-";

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
                aria-label={t("events.menu", "Toggle sidebar")}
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

        {windowWidth < 1200 && (
          <div className={styles.mobileAdminTitle}>{t("admin.breadcrumbAdmin")}</div>
        )}

        <div className={styles.breadcrumb}>
          <span
            className={styles.breadcrumbLink}
            onClick={() => navigate("/events")}
          >
            {t("admin.breadcrumbHome")}
          </span>
          <span className={styles.breadcrumbDivider}>/</span>
          {windowWidth < 1200 && (
            <>
              <span
                className={styles.breadcrumbLink}
                onClick={() => navigate("/admin")}
              >
                {t("admin.breadcrumbAdmin")}
              </span>
              <span className={styles.breadcrumbDivider}>/</span>
            </>
          )}
          <span className={styles.breadcrumbActive}>{t("admin.events")}</span>
        </div>

        <div className={styles.mainArea}>
          <div className={styles.eventHeaderRow}>
            {windowWidth < 700 ? (
              <>
                <div className={styles.eventTitleMobile}>
                  {event ? event.title : t("usefulservice.loading")}
                </div>
                <div className={styles.eventHeaderActionsMobile}>
                  <div style={{ position: "relative" }} ref={statusBtnRef}>
                    {event && (
                      <button
                        className={
                          getStatusButtonParams(event.status, event.type).className +
                          (statusDropdownOpen ? " open" : "")
                        }
                        type="button"
                        onClick={() => setStatusDropdownOpen((v) => !v)}
                      >
                        {getStatusButtonParams(event.status, event.type).text}
                        <img
                          src={statusDropdownOpen ? VectorReverse : Vector}
                          className={styles.statusArrow}
                          alt="▼"
                        />
                      </button>
                    )}
                    {statusDropdownOpen && (
                      <div className={styles.statusDropdown}>
                        {STATUS_OPTIONS.map((opt) => (
                          <button
                            className={styles.statusDropdownBtn}
                            key={opt.value}
                            onClick={() => changeStatus(opt.value as EventStatus)}
                            disabled={event?.status === opt.value}
                            style={{
                              color: event?.status === opt.value ? "#B4B4B4" : "#3A3A3A",
                              fontWeight: event?.status === opt.value ? 600 : 500
                            }}
                          >
                            {t(opt.text)}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className={styles.iconActions}>
                    <img
                      src={ChangePensil}
                      alt={t("events.edit", "Edit")}
                      className={styles.iconBtn}
                      onClick={handleEdit}
                    />
                    <img
                      src={DeleteImage}
                      alt={t("events.delete", "Delete")}
                      className={styles.iconBtn}
                      onClick={handleDelete}
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className={styles.eventTitle}>
                  {event ? event.title : t("usefulservice.loading")}
                </div>
                <div className={styles.eventHeaderActions}>
                  <div style={{ position: "relative" }} ref={statusBtnRef}>
                    {event && (
                      <button
                        className={
                          getStatusButtonParams(event.status, event.type).className +
                          (statusDropdownOpen ? " open" : "")
                        }
                        type="button"
                        onClick={() => setStatusDropdownOpen((v) => !v)}
                      >
                        {getStatusButtonParams(event.status, event.type).text}
                        <img
                          src={statusDropdownOpen ? VectorReverse : Vector}
                          className={styles.statusArrow}
                          alt="▼"
                        />
                      </button>
                    )}
                    {statusDropdownOpen && (
                      <div className={styles.statusDropdown}>
                        {STATUS_OPTIONS.map((opt) => (
                          <button
                            className={styles.statusDropdownBtn}
                            key={opt.value}
                            onClick={() => changeStatus(opt.value as EventStatus)}
                            disabled={event?.status === opt.value}
                            style={{
                              color: event?.status === opt.value ? "#B4B4B4" : "#3A3A3A",
                              fontWeight: event?.status === opt.value ? 600 : 500
                            }}
                          >
                            {t(opt.text)}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className={styles.iconActions}>
                    <img
                      src={ChangePensil}
                      alt={t("events.edit", "Edit")}
                      className={styles.iconBtn}
                      onClick={handleEdit}
                    />
                    <img
                      src={DeleteImage}
                      alt={t("events.delete", "Delete")}
                      className={styles.iconBtn}
                      onClick={handleDelete}
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          <div className={styles.outerContainer}>
            <div className={styles.eventMainArea}>
              <div className={styles.descriptionBlock}>
                <div
                  className={styles.descriptionHeader}
                  onClick={() => setDescOpen(v => !v)}
                  style={{ cursor: "pointer" }}
                >
                  <span className={styles.descriptionTitle}>
                    {t("events.description")}
                  </span>
                  <img
                    src={descOpen ? VectorReverse : Vector}
                    className={styles.descriptionVector}
                    alt="▼"
                  />
                </div>
                {descOpen && (
                  <div className={styles.descriptionText}>
                    {event?.description || t("events.noDescription", "Нет описания")}
                  </div>
                )}
              </div>
              {getPictureUrl() && (
                <img
                  src={getPictureUrl()!}
                  className={styles.eventImage}
                  alt={t("events.title")}
                  draggable={false}
                />
              )}
            </div>

            {event?.format === "Offline" ? (
              <>
                <div className={styles.sectionDivider} />
                <div className={styles.infoBlock}>
                  <div className={styles.infoCol}>
                    <div className={styles.label}>{t("adminEvents.needRegistration")}</div>
                    <div className={styles.value}>
                      {event?.isRegistrationRequired ? t("adminEvents.yes", "Да") : t("adminEvents.no", "Нет")}
                    </div>
                  </div>
                  <div className={styles.infoCol}>
                    <div className={styles.label}>{t("adminEvents.registrationEndDate")}</div>
                    <div className={styles.value}>
                      {formatDate(event?.registrationLastDate)}
                    </div>
                  </div>
                </div>
                <div className={styles.sectionDivider} />
                <div className={styles.detailsMapArea}>
                  <div className={styles.detailsBlock}>
                    <div className={styles.detailsRow}>
                      <div className={styles.detailsCell}>
                        <div className={styles.detailsLabel}>{t("adminEvents.eventType")}</div>
                        <div className={styles.detailsValue}>{event?.type === "Open" ? t("admin.typeOpen") : t("admin.typeClose")}</div>
                      </div>
                      <div className={styles.detailsCell}>
                        <div className={styles.detailsLabel}>{t("adminEvents.auditory")}</div>
                        <div className={styles.detailsValue}>{event?.auditory || "-"}</div>
                      </div>
                    </div>
                    <div className={styles.detailsBlockDivider} />
                    <div className={styles.detailsRow}>
                      <div className={styles.detailsCell}>
                        <div className={styles.detailsLabel}>{t("adminEvents.dates")}</div>
                        <div className={styles.detailsValue}>{formatDate(event?.dateTimeFrom)}</div>
                      </div>
                      <div className={styles.detailsCell}>
                        <div className={styles.detailsLabel}>{t("adminEvents.format")}</div>
                        <div className={styles.detailsValue}>{event?.format === "Offline" ? t("admin.formatOffline") : event?.format}</div>
                      </div>
                    </div>
                    <div className={styles.detailsBlockDivider} />
                    <div className={styles.detailsRow}>
                      <div className={styles.detailsCellAddress}>
                        <div className={styles.detailsLabel}>{t("events.address")}</div>
                        <div className={styles.detailsValue}>{event?.addressName || "-"}</div>
                      </div>
                    </div>
                    <div className={styles.detailsBlockDivider} />
                    <div className={styles.detailsRow}>
                      <div className={styles.detailsCell}>
                        <div className={styles.detailsLabel}>{"Долгота"}</div>
                        <div className={styles.detailsValue}>{event?.longitude ?? "-"}</div>
                      </div>
                      <div className={styles.detailsCell}>
                        <div className={styles.detailsLabel}>{"Широта"}</div>
                        <div className={styles.detailsValue}>{event?.latitude ?? "-"}</div>
                      </div>
                    </div>
                  </div>
                  <div className={styles.mapBlock}>
                    {event?.latitude && event?.longitude ? (
                      <MapContainer
                        center={[event.latitude, event.longitude]}
                        zoom={16}
                        scrollWheelZoom={false}
                        style={{ height: "100%", width: "100%", borderRadius: 8 }}
                        className={styles.leafletMap}
                        dragging={false}
                        doubleClickZoom={false}
                        zoomControl={false}
                      >
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <Marker position={[event.latitude, event.longitude]} />
                      </MapContainer>
                    ) : (
                      <div
                        style={{
                          height: "100%",
                          background: "#eee",
                          borderRadius: 8,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#aaa",
                          fontSize: 16
                        }}
                      >
                        {t("events.noMapData", "Нет данных для карты")}
                      </div>
                    )}
                  </div>
                </div>
                <div className={styles.sectionDivider} />
                <div className={styles.digestSwitchRow}>
                  <div>
                    <div className={styles.label}>{t("adminEvents.addToDigest")}</div>
                    <div className={styles.value}>{event?.isDigestNeeded ? t("adminEvents.yes", "Да") : t("adminEvents.no", "Нет")}</div>
                  </div>
                </div>
                <div className={styles.sectionDivider} />
                <div className={styles.digestTextRow}>
                  <div>
                    <div className={styles.label}>{t("adminEvents.digestText")}</div>
                    <div className={styles.value}>{event?.digestText || "—"}</div>
                  </div>
                </div>
                <div className={styles.sectionDivider} />
                <div className={styles.authorRow} style={{ borderBottom: "none" }}>
                  <div>
                    <div className={styles.label}>{t("events.createdBy", "Создал мероприятие:")}</div>
                    <div className={styles.value}>
                      {event?.author
                        ? `${event.author.lastName} ${event.author.firstName} ${event.author.patronymic || ""}`.trim()
                        : "—"}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className={styles.detailsOnlineRow}>
                  <div className={styles.detailsCol}>
                    <div className={styles.detailsLabel}>{t("adminEvents.eventType")}</div>
                    <div className={styles.detailsValue}>{event?.type === "Open" ? t("admin.typeOpen") : t("admin.typeClose")}</div>
                  </div>
                  <div className={styles.detailsCol}>
                    <div className={styles.detailsLabel}>{t("adminEvents.auditory")}</div>
                    <div className={styles.detailsValue}>{event?.auditory || "-"}</div>
                  </div>
                </div>
                <div className={styles.detailsBlockDivider} />
                <div className={styles.detailsOnlineRow}>
                  <div className={styles.detailsCol}>
                    <div className={styles.detailsLabel}>{t("adminEvents.dates")}</div>
                    <div className={styles.detailsValue}>{formatDate(event?.dateTimeFrom)}</div>
                  </div>
                  <div className={styles.detailsCol}>
                    <div className={styles.detailsLabel}>{t("adminEvents.format")}</div>
                    <div className={styles.detailsValue}>{event?.format === "Offline" ? t("admin.formatOffline") : event?.format}</div>
                  </div>
                </div>
                <div className={styles.detailsBlockDivider} />
                <div className={styles.detailsOnlineFullRow}>
                  <div className={styles.detailsLabel}>{t("events.link")}</div>
                  <div className={styles.detailsValue}>{event?.link || "-"}</div>
                </div>
                <div className={styles.detailsBlockDivider} />
                <div className={styles.detailsOnlineFullRow}>
                  <div className={styles.detailsLabel}>{t("adminEvents.addToDigest")}</div>
                  <div className={styles.detailsValue}>{event?.isDigestNeeded ? t("adminEvents.yes", "Да") : t("adminEvents.no", "Нет")}</div>
                </div>
                <div className={styles.detailsBlockDivider} />
                <div className={styles.detailsOnlineFullRow}>
                  <div className={styles.detailsLabel}>{t("events.createdBy", "Создал мероприятие")}</div>
                  <div className={styles.detailsValue}>
                    {event?.author
                      ? `${event.author.lastName} ${event.author.firstName} ${event.author.patronymic || ""}`.trim()
                      : "—"}
                  </div>
                </div>
                <div className={styles.detailsBlockDivider} />
                <div className={styles.detailsOnlineRow}>
                  <div className={styles.detailsCol}>
                    <div className={styles.detailsLabel}>{t("adminEvents.needRegistration")}</div>
                    <div className={styles.detailsValue}>
                      {event?.isRegistrationRequired ? t("adminEvents.yes", "Да") : t("adminEvents.no", "Нет")}
                    </div>
                  </div>
                  <div className={styles.detailsCol}>
                    <div className={styles.detailsLabel}>{t("adminEvents.registrationEndDate")}</div>
                    <div className={styles.detailsValue}>
                      {formatDate(event?.registrationLastDate)}
                    </div>
                  </div>
                </div>
                {event?.id && <ParticipantsBlock eventId={event.id} />}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventAdminPage;
