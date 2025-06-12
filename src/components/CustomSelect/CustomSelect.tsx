import React, { useState, useRef, useEffect } from "react";
import Vector from "../../assets/Vector.svg";
import VectorReverse from "../../assets/VectorReverse.svg";
import styles from "./CustomSelect.module.css";

interface CustomSelectProps {
  id?: string;
  ariaLabel: string;
  value: string;
  label?: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  openArrow?: string;
  closeArrow?: string;
}

const CustomSelect: React.FC<CustomSelectProps> = ({
  value,
  options,
  onChange,
  label,
  ariaLabel,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);

  const toggleOpen = () => {
    setIsOpen((prev) => !prev);
  };

  const handleOptionClick = (val: string, e: React.MouseEvent) => {
    e.stopPropagation();
    console.log("Option clicked:", val);
    onChange(val);
    setIsOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedLabel = options.find((o) => o.value === value)?.label || "";

  return (
  <div className={styles.wrapper}>
    {label && <label className={styles.label}>{label}</label>}
    <div
      className={`${styles.selectBox} ${isOpen ? styles.open : ""}`}
      onClick={toggleOpen}
      tabIndex={0}
      aria-label={ariaLabel}
      role="button"
      ref={selectRef}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleOpen();
        }
      }}
    >
      <span className={styles.selectedText}>{selectedLabel}</span>
      <img
        className={styles.arrow}
        src={isOpen ? VectorReverse : Vector}
        alt=""
        aria-hidden="true"
      />
    </div>
    {isOpen && (
      <ul
        className={styles.optionsList}
        role="listbox"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        {options.map((option) => (
          <li
            key={option.value}
            className={styles.option}
            role="option"
            aria-selected={option.value === value}
            tabIndex={0}
            onMouseDown={(e) => {
              e.preventDefault();
              handleOptionClick(option.value, e);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleOptionClick(option.value, e as any);
              }
            }}
          >
            {option.label}
          </li>
        ))}
      </ul>
    )}
  </div>
);
};

export default CustomSelect;
