import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import Language from "./Language.module.css";
import Russia from "../../assets/RussiaFlag.svg";
import English from "../../assets/EnglishFlag.svg";
import Vector from "../../assets/Vector.svg";
import VectorReverse from "../../assets/VectorReverse.svg";

type LanguageSelectorProps = {
  iconsOnly?: boolean;
};

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ iconsOnly = false }) => {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const toggleDropdown = () => setIsOpen(!isOpen);

  const currentLang = i18n.language || "ru";

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    setIsOpen(false);
  };

  const languages = [
    { code: "ru", label: "Русский", flag: Russia },
    { code: "en", label: "English", flag: English },
  ];

  const currentLanguageObj = languages.find(l => l.code === currentLang) || languages[0];

  return (
    <div className={Language.languageDropdown}>
      <button
        className={`${Language.dropbtn} ${iconsOnly ? Language.iconsOnly : ""}`}
        onClick={toggleDropdown}
      >
        {!iconsOnly && (
          <span className={Language.languageText}>{currentLanguageObj.label}</span>
        )}
        <img
          src={currentLanguageObj.flag}
          alt={`${currentLanguageObj.label} Flag`}
          width="34"
          height="20"
        />
        <img
          className={Language.vector}
          src={isOpen ? VectorReverse : Vector}
          alt="Vector"
          width="8"
          height="4"
        />
      </button>

      {isOpen && (
        <div
          className={`${Language.dropdownContent} ${
            iconsOnly ? Language.iconsOnly : ""
          }`}
        >
          {languages.map(({ code, label, flag }, index) => (
            <React.Fragment key={code}>
              <div
                className={`${Language.item} ${iconsOnly ? Language.iconsOnly : ""}`}
                onClick={() => changeLanguage(code)}
                style={{ cursor: "pointer" }}
              >
                {!iconsOnly && (
                  <span className={Language.languageText}>{label}</span>
                )}
                <img src={flag} alt={`${label} Flag`} width="34" height="20" />
              </div>
              {index < languages.length - 1 && (
                <hr className={iconsOnly ? Language.iconsOnly : ""} />
              )}
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageSelector;
