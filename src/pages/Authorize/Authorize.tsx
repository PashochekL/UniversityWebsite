import React, { useState } from "react";
import Button from "../../components/Button/Button";
import Illustration from "../../assets/Illustration.svg";
import styles from "./Authorize.module.css";
import Switch from "../../components/Switch/Switch";
import English from "../../assets/EnglishFlag.svg";
import Russia from "../../assets/RussiaFlag.svg";
import Vector from "../../assets/Vector.svg";
import Language from "../../components/Language/Language.module.css";

const Authorize = () => {
    const [isOpen, setIsOpen] = useState(false);

    const toggleDropdown = () => {
        setIsOpen(!isOpen);
    };

    return (
        <div className={styles.container}>
            <div className={Language.languageDropdown}>
                <button className={Language.dropbtn} onClick={toggleDropdown}>
                    <span className={Language.languageText}>Русский</span>
                    <img src={Russia} alt="RussiaFlag" width="34" height="20" />
                    <img className={Language.vector} src={Vector} alt="Vector" width="8" height="4" />
                </button>

                {isOpen && (
                    <div className={Language.dropdownContent}>
                        <div className={Language.item}>
                            <span className={Language.languageText}>Русский</span>
                            <img src={Russia} alt="RussiaFlag" width="34" height="20" />
                        </div>
                        <div className={Language.item}>
                            <span className={Language.languageText}>English</span>
                            <img src={English} alt="EnglishFlag" width="34" height="20" />
                        </div>
                    </div>
                )}
            </div>

            <div className={styles.imageContainer}>
                <img src={Illustration} alt="Illustration" width="780" height="495" />
            </div>

            <div className={styles.formContainer}>
                <h1 className={styles.text}>Вход в аккаунт</h1>
                <form className={styles.form}>
                    <div className={styles.inputGroup}>
                        <label htmlFor="username">Электронная почта</label>
                        <input type="text" id="username" name="username" />
                    </div>
                    <div className={styles.inputGroup}>
                        <label htmlFor="password">Пароль</label>
                        <input type="password" id="password" name="password" />
                    </div>
                    <div className={styles.switchContainer}>
                        <Switch selected={true} state="enabled" icon={false} />
                        <h1 className={styles.secondText}>Запомнить меня</h1>
                    </div>
                    <Button variant="primary">ВОЙТИ</Button>
                </form>
            </div>
        </div>
    );
};

export default Authorize;
