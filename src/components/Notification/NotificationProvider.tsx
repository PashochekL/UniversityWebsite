import React, { createContext, useContext, useCallback, useState, ReactNode } from "react";
import styles from "./NotificationCenter.module.css";

import InfoIcon from "../../assets/Notification/InfoIcon.svg";
import SuccessIcon from "../../assets/Notification/SuccessIcon.svg";
import ErrorIcon from "../../assets/Notification/ErrorIcon.svg";
import WarnIcon from "../../assets/Notification/WarnIcon.svg";
import Cross from "../../assets/Cross.svg";

type NotificationType = "info" | "success" | "error" | "warning";

interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
}

interface NotificationContextValue {
  notify: (n: Omit<Notification, "id">) => void;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

export const useNotification = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotification must be inside NotificationProvider");
  return ctx.notify;
};

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const notify = useCallback((notification: Omit<Notification, "id">) => {
    const id = Date.now().toString() + Math.random();
    setNotifications((prev) => [...prev, { ...notification, id }]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 3000);
  }, []);

  const handleClose = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <NotificationContext.Provider value={{ notify }}>
      {children}
      <NotificationCenter notifications={notifications} onClose={handleClose} />
    </NotificationContext.Provider>
  );
};

const icons = {
  info: InfoIcon,
  success: SuccessIcon,
  error: ErrorIcon,
  warning: WarnIcon,
};

const headerColors = {
  info: "#2196f3",
  success: "#40964b",
  error: "#eb5757",
  warning: "#f2994a",
};
const bgColors = {
  info: "#e3f2fd",
  success: "#e5f7eb",
  error: "#fde6e6",
  warning: "#fff6e1",
};

export const NotificationCenter: React.FC<{
  notifications: Notification[];
  onClose: (id: string) => void;
}> = ({ notifications, onClose }) => (
  <div className={styles.notificationWrapper}>
    {notifications.map((n) => (
      <div
        key={n.id}
        className={styles.notification}
        style={{
          background: bgColors[n.type],
        }}
        onClick={() => onClose(n.id)}
        tabIndex={0}
        role="button"
        aria-label="Закрыть уведомление"
      >
        <div className={styles.notificationHeaderRow}>
          <img
            src={icons[n.type]}
            alt={n.type}
            className={styles.notificationIcon}
          />
          <span
            className={styles.notificationTitle}
            style={{ color: headerColors[n.type] }}
          >
            {n.title}
          </span>
          <button
            className={styles.closeBtn}
            tabIndex={-1}
            onClick={e => { e.stopPropagation(); onClose(n.id); }}
          >
            <img src={Cross} alt="close" />
          </button>
        </div>
        <div className={styles.notificationBody}>{n.message}</div>
      </div>
    ))}
  </div>
);
