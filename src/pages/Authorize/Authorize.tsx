import React, { useState, useRef, useEffect } from "react";
import Button from "../../components/Button/Button";
import Illustration from "../../assets/Illustration.svg";
import styles from "./Authorize.module.css";
import Switch from "../../components/Switch/Switch";
import LanguageSelector from "../../components/Language/Language";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import axios from "axios";
import { useAuthContext } from "../../pages/CheckAuth/useAuthContext";
import { useNotification } from "../../components/Notification/NotificationProvider";

interface LoginRequest {
  email: string;
  password: string;
  rememberMe: boolean;
}

interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  loginSucceeded: boolean;
  message?: string;
}

const Authorize = () => {
  const { t } = useTranslation();
  const formRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const notify = useNotification();

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(() => localStorage.getItem("rememberMe") === "true");

  const { login } = useAuthContext();

  useEffect(() => {
    if (rememberMe) {
      const savedEmail = localStorage.getItem("email") || "";
      const savedPassword = localStorage.getItem("password") || "";
      setEmail(savedEmail);
      setPassword(savedPassword);
    }
  }, [rememberMe]);

  useEffect(() => {
    localStorage.setItem("rememberMe", rememberMe.toString());
    if (rememberMe) {
      localStorage.setItem("email", email);
      localStorage.setItem("password", password);
    } else {
      localStorage.removeItem("email");
      localStorage.removeItem("password");
    }
  }, [rememberMe, email, password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (!email || !password) {
      setLoading(false);
      notify({
        type: "warning",
        title: t("authorize.loginFailedTitle") || "Ошибка",
        message: t("authorize.loginFailed") || "Введите логин и пароль!",
      });
      return;
    }

    const payload: LoginRequest = { email, password, rememberMe };

    try {
      const response = await axios.post<LoginResponse>(
        "https://lk-stud.api.kreosoft.space/api/Auth/login",
        payload,
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      const data = response.data;

      if (data.loginSucceeded) {
        login(data.accessToken, data.refreshToken);
        notify({
          type: "success",
          title: t("authorize.successTitle") || "Успех",
          message: t("authorize.successLogin") || "Вход выполнен успешно!",
        });

        navigate("/events");
      } else {
        throw new Error(data.message || t("authorize.loginFailed") || "Не удалось войти");
      }
    } catch (error: unknown) {
      notify({
        type: "error",
        title: t("authorize.loginFailedTitle") || "Ошибка входа",
        message: t("authorize.loginFailedWrong") || "Неверный логин или пароль",
      });
      if (error instanceof Error) {
        console.error(t("authorize.error") + ": ", error.message);
      } else {
        console.error(t("authorize.error") + ": ", error);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.languageWrapper}>
        <div className={styles.languageInner}>
          <LanguageSelector />
        </div>
      </div>

      <div className={styles.container}>
        <div className={styles.imageContainer}>
          <img src={Illustration} alt="Illustration" />
        </div>

        <div className={styles.formContainer} ref={formRef}>
          <h1 className={styles.text}>{t("authorize.login")}</h1>
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.inputGroup}>
              <label htmlFor="username">{t("authorize.email")}</label>
              <input
                type="text"
                id="username"
                name="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className={styles.inputGroup}>
              <label htmlFor="password">{t("authorize.password")}</label>
              <input
                type="password"
                id="password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className={styles.switchContainer}>
              <Switch selected={rememberMe} onChange={setRememberMe} icon={false} />
              <h1 className={styles.secondText}>{t("authorize.rememberMe")}</h1>
            </div>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? t("authorize.loading") : t("authorize.submit")}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Authorize;
