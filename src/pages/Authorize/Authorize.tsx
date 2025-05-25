import React, { useState, useRef, useEffect } from "react";
import Button from "../../components/Button/Button";
import Illustration from "../../assets/Illustration.svg";
import styles from "./Authorize.module.css";
import Switch from "../../components/Switch/Switch";
import LanguageSelector from "../../components/Language/Language";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import axios from "axios";

interface LoginRequest {
  email: string;
  password: string;
  rememberMe: boolean;
}

interface LoginResponse {
  loginSucceeded: boolean;
  message?: string;
}

const Authorize = () => {
  const { t } = useTranslation();
  const formRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  
  const [rememberMe, setRememberMe] = useState<boolean>(() => {
    return localStorage.getItem("rememberMe") === "true";
  });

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
      return;
    }

    const payload: LoginRequest = {
      email,
      password,
      rememberMe,
    };

    try {
      const response = await axios.post<LoginResponse>(
        "https://lk-stud.api.kreosoft.space/api/Auth/login",
        payload,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const data = response.data;

      if (data.loginSucceeded) {
        navigate("/profile");
      } else {
        throw new Error(data.message || t("loginFailed") || "Не удалось войти");
      }
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error(t("error") + ": ", error.message);
      } else {
        console.error(t("error") + ": ", error);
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
          <h1 className={styles.text}>{t("login")}</h1>
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.inputGroup}>
              <label htmlFor="username">{t("email")}</label>
              <input
                type="text"
                id="username"
                name="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className={styles.inputGroup}>
              <label htmlFor="password">{t("password")}</label>
              <input
                type="password"
                id="password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className={styles.switchContainer}>
              <Switch
                selected={rememberMe}
                onChange={setRememberMe}
                icon={false}
              />
              <h1 className={styles.secondText}>{t("rememberMe")}</h1>
            </div>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? t("loading") : t("submit")}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Authorize;
