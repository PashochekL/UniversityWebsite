import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Tape from "../../assets/NotFoundTape.svg";
import Button from "../../components/Button/Button";
import styles from "./NotFoundPage.module.css";

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <div className={styles.wrapper}>
      <img src={Tape} className={styles.tapeA} alt="Ошибка" />
      <img src={Tape} className={styles.tapeB} alt="Ошибка" />

      <div className={styles.content}>
        <div className={styles.error404}>404</div>
        <div className={styles.textBlock}>
          <div className={styles.subText}>
            <div>Page not found</div>
            <div>Страница не найдена</div>
          </div>
          <Button
            className={styles.button}
            onClick={() => navigate("/events")}
          >
            Вернуться на главную
          </Button>
        </div>
        <div className={styles.helpBlock}>
          <div className={styles.helpTitle}>Что случилось?</div>
          <div className={styles.helpText}>
            Вероятно такой страницы не существует или вы ошиблись при вводе адреса в строку браузера
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
