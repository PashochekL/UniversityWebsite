import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MySidebar from "../../components/Sidebar/sidebar";
import LanguageSelector from "../../components/Language/Language";
import api from "../../token/refresh";
import styles from "./UserDetails.module.css";
import avatarPlaceholder from "../../assets/avatar.svg";
import MenuMini from "../../assets/MenuMini.svg";
import { useTranslation } from "react-i18next";

interface UserDetailsData {
  id: string;
  email: string;
  lastName: string;
  firstName: string;
  patronymic: string;
  birthDate?: string;
  gender?: string;
  avatar?: {
    id: string;
    name: string;
    extension: string;
    size: number;
  };
  contacts?: {
    value: string;
    type: string;
  }[];
}

const UserDetails: React.FC = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<UserDetailsData | null>(null);
  const [collapsed, setCollapsed] = useState(true);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const resp = await api.get(`/api/User/${id}`);
        setUser(resp.data);
      } catch (e) {
        if (e?.response?.status === 400 || e?.response?.status === 404) {
          navigate("/404", { replace: true });
        } else {
          setUser(null);
        }
      }
    };
    fetchUser();
  }, [id]);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (!user) {
    return <div>{t("usermanagement.notFound")}</div>;
  }

  const avatarUrl = user.avatar && user.avatar.id
    ? `https://lk-stud.api.kreosoft.space/api/Files/${user.avatar.id}`
    : avatarPlaceholder;

  const phone1 = user.contacts?.find(c => c.type.toLowerCase() === "phone")?.value || "—";
  const phone2 = user.contacts?.filter(c => c.type.toLowerCase() === "phone")[1]?.value || "—";
  const additionalEmail = user.contacts?.find(c => c.type.toLowerCase() === "email")?.value || "—";

  const getGenderText = (gender: string | undefined) => {
    if (!gender) return "—";
    if (gender.toLowerCase() === "male") return t("profile.gender.male", "Мужской");
    if (gender.toLowerCase() === "female") return t("profile.gender.female", "Женский");
    return t("profile.gender.notdefined", "Не указан");
  };

  const formatDate = (date: string | undefined) => {
    if (!date) return "";
    const d = new Date(date);
    return d.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric" });
  };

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
        <MySidebar collapsed={collapsed} setCollapsed={handleSidebarCollapseChange} />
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
              <div className={styles.headerTitle}>{t("usermanagement.title")}</div>
              <div className={styles.headerRight}>
                <LanguageSelector iconsOnly={true} />
              </div>
            </>
          )}
        </div>

        {window.innerWidth < 1200 && (
          <div className={styles.mobileAdminTitle}>
            {t("usermanagement.title", "Администрирование")}
          </div>
        )}

        <div className={styles.breadcrumb}>
          <span className={styles.breadcrumbLink} onClick={() => navigate("/events")}>
            {t("usermanagement.breadcrumbHome")}
          </span>
          <span className={styles.breadcrumbDivider}>/</span>
          <span className={styles.breadcrumbLink} onClick={() => navigate("/admin")}>
            {t("usermanagement.title")}
          </span>
          <span className={styles.breadcrumbDivider}>/</span>
          <span className={styles.breadcrumbLink} onClick={() => navigate("/admin/users")}>
            {t("usermanagement.breadcrumbCurrent")}
          </span>
          <span className={styles.breadcrumbDivider}>/</span>
          <span className={styles.breadcrumbUser}>
            {user.lastName} {user.firstName} {user.patronymic}
          </span>
        </div>

        <div className={styles.userFullName}>
          {user.lastName} {user.firstName} {user.patronymic}
        </div>

        <div className={styles.detailsContainer}>
          <div className={styles.left}>
            <img
              className={styles.avatar}
              src={avatarUrl}
              alt="avatar"
              width={350}
              height={350}
              style={{ objectFit: "cover", borderRadius: 12, background: "#fff" }}
            />
          </div>
          <div className={styles.right}>
            <div className={styles.infoCardBlock}>
              <div className={styles.cardBlockTitle}>
                {t("userdetails.personalData", "Данные физического лица")}
              </div>
              <div className={styles.cardRow}>
                <div className={styles.rowLabel}>{t("userdetails.gender", "Пол")}</div>
                <div className={styles.rowValue}>{getGenderText(user.gender)}</div>
              </div>
              <hr className={styles.cardHr} />
              <div className={styles.cardRow}>
                <div className={styles.rowLabel}>{t("userdetails.birthDate", "Дата рождения")}</div>
                <div className={styles.rowValue}>{formatDate(user.birthDate)}</div>
              </div>
              <hr className={styles.cardHr} />
              <div className={styles.cardRow}>
                <div className={styles.rowLabel}>{t("userdetails.email", "Почта")}</div>
                <div className={styles.rowValue}>{user.email}</div>
              </div>
            </div>

            <div className={styles.infoCardBlock}>
              <div className={styles.cardBlockTitle}>
                {t("userdetails.contacts", "Контакты")}
              </div>
              <div className={styles.cardRow}>
                <div className={styles.rowLabel}>{t("userdetails.phone1", "Телефон")}</div>
                <div className={styles.rowValue}>{phone1}</div>
              </div>
              <hr className={styles.cardHr} />
              <div className={styles.cardRow}>
                <div className={styles.rowLabel}>{t("userdetails.phone2", "Телефон 2")}</div>
                <div className={styles.rowValue}>{phone2}</div>
              </div>
              <hr className={styles.cardHr} />
              <div className={styles.cardRow}>
                <div className={styles.rowLabel}>{t("userdetails.additionalEmail", "Дополнительный E-mail")}</div>
                <div className={styles.rowValue}>{additionalEmail}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDetails;
