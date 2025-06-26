import React from "react";
import { Sidebar, Menu, MenuItem, menuClasses } from "react-pro-sidebar";
import styles from "./Sidebar.module.css";
import UserIcon from '../../assets/iconsMenu/user.svg';
import ServiceIcon from "../../assets/iconsMenu/service.svg";
import LinkIcon from "../../assets/iconsMenu/link.svg";
import MapIcon from "../../assets/iconsMenu/map.svg";
import AdminIcon from "../../assets/iconsMenu/admin.svg";
import CollapseIcon from "../../assets/iconsMenu/menuVector.svg";
import { useTranslation } from "react-i18next";
import { useAuthContext } from "../../pages/CheckAuth/useAuthContext";
import AvatarMenu from "../avatarMenu/AvatarMenu";
import { useNavigate, useLocation } from "react-router-dom";
import { useAvatarUrl } from "./useAvatarUrl";
import { useNotification } from "../../components/Notification/NotificationProvider";

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

const MySidebar = ({ collapsed, setCollapsed }: SidebarProps) => {
  const { isAuthenticated, logout } = useAuthContext();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const notify = useNotification();
  const avatarUrl = useAvatarUrl(isAuthenticated);

  const isActive = (path: string) => location.pathname.startsWith(path);

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();

    logout && logout();

    notify({
      type: "success",
      title: t("profile.titleSuccess"),
      message: t("profile.logout"),
    });

    const isEvents = location.pathname === "/events";
    const isEventId = /^\/events\/[^/]+$/.test(location.pathname);

    if (!(isEvents || isEventId)) {
      navigate("/events");
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div className={styles.sidebarWrapper}>
      <div
        className={`${styles.container} ${collapsed ? styles.containerCollapsed : ""}`}
      >
        <AvatarMenu
          avatarUrl={avatarUrl}
          onLogout={handleLogout}
          className={`${styles.avatar} ${collapsed ? styles.avatarCollapsed : ""}`}
        />

        <button
          className={`${styles.arrowButton} ${collapsed ? styles.right : styles.left}`}
          onClick={() => setCollapsed(!collapsed)}
          aria-label="Toggle sidebar"
        >
          <img src={CollapseIcon} alt="Toggle sidebar" />
        </button>

        <Sidebar
          collapsed={collapsed}
          width="280px"
          collapsedWidth="117px"
          backgroundColor="#F9F9F9"
        >
          <Menu
            rootStyles={{
              [`.${menuClasses.menuItemRoot}`]: {
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                padding: "0",
                gap: "8px",
                width: "280px",
                height: "48px",
                alignSelf: "stretch",
                flexGrow: "0",
              },
              ["." + menuClasses.button]: {
                backgroundColor: "transparent",
                width: "100%",
                height: "48px",
                gap: collapsed ? "30px" : "0px",
                borderLeft: "3px solid transparent",
                WebkitBoxSizing: "border-box",
                boxSizing: "border-box",
                padding: collapsed ? "4px 39.5px" : "4px 31.5px",
                transition: "all 0.2s linear",
                textAlign: "start",
                "&:hover": {
                  backgroundColor: "rgba(219, 226, 255, 0.1)",
                },
                "&:active": {
                  backgroundColor: "rgba(219, 226, 255, 0.1)",
                },
                "&:focus": {
                  borderLeft: "3px solid rgb(0, 0, 0)",
                  filter:
                    "invert(35%) sepia(41%) saturate(5687%) hue-rotate(221deg) brightness(98%) contrast(108%)",
                },
              },
            }}
          >
            <div className={styles.header} />

            <MenuItem
              icon={<img src={UserIcon} alt="User" />}
              className={`${styles.menuItem} ${isActive("/profile") ? styles.activeMenuItem : ""}`}
              onClick={() => navigate("/profile")}
            >
              {t("profile.sidebar.profile")}
            </MenuItem>

            <MenuItem
              icon={<img src={AdminIcon} alt="Admin" />}
              className={`${styles.menuItem} ${isActive("/admin") ? styles.activeMenuItem : ""}`}
              onClick={() => navigate("/admin")}
            >
              {t("profile.sidebar.administration")}
            </MenuItem>

            <MenuItem
              icon={<img src={ServiceIcon} alt="Service" />}
              className={`${styles.menuItem} ${isActive("/certificates") ? styles.activeMenuItem : ""}`}
              onClick={() => navigate("/certificates")}
            >
              {t("profile.sidebar.certificates")}
            </MenuItem>

            <MenuItem
              icon={<img src={LinkIcon} alt="Link" />}
              className={`${styles.menuItem} ${isActive("/useful-services") ? styles.activeMenuItem : ""}`}
              onClick={() => navigate("/useful-services")}
            >
              {t("profile.sidebar.services")}
            </MenuItem>

            <MenuItem
              icon={<img src={MapIcon} alt="Map" />}
              className={`${styles.menuItem} ${isActive("/events") ? styles.activeMenuItem : ""}`}
              onClick={() => navigate("/events")}
            >
              {t("profile.sidebar.events")}
            </MenuItem>
          </Menu>
        </Sidebar>
      </div>
    </div>
  );
};

export default MySidebar;
