import React, { useState } from "react";
import styles from "./Switch.module.css";

type SwitchProps = {
  selected?: boolean;
  onChange?: (newValue: boolean) => void;
  icon?: boolean;
  disabled?: boolean;
};

const Switch: React.FC<SwitchProps> = ({ selected: selectedProp, onChange, icon = false, disabled = false }) => {
  const [pressed, setPressed] = useState(false);
  const [internalSelected, setInternalSelected] = useState(false);

  const isControlled = selectedProp !== undefined;
  const selected = isControlled ? selectedProp : internalSelected;

  const toggle = () => {
    if (disabled) return;

    if (isControlled) {
      if (onChange) {
        onChange(!selected);
      }
    } else {
      setInternalSelected(!selected);
    }
  };

  const handleMouseDown = () => {
    if (disabled) return;
    setPressed(true);
  };

  const handleMouseUp = () => {
    if (disabled) return;
    setPressed(false);
    toggle();
  };

  const classNames = [
    styles.switch,
    selected ? styles.selected : styles.off,
    pressed ? styles.pressed : selected ? styles.enabled : styles.off,
    disabled ? styles.disabled : ""
  ].join(" ");

  return (
    <div
      className={classNames}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => setPressed(false)}
      role="switch"
      aria-checked={selected}
      tabIndex={0}
      aria-disabled={disabled}
    >
      {icon && <span className={styles.icon}>🔘</span>}
      <div className={styles.switchCircle}></div>
    </div>
  );
};

export default Switch;
