import React from "react";
import styles from "./Switch.module.css";

type SwitchProps = {
  selected: boolean;
  state: "enabled" | "hovered" | "pressed" | "disabled";
  icon?: boolean;
  onClick?: () => void;
};

const Switch: React.FC<SwitchProps> = ({ selected, state, icon = false, onClick }) => {
  const classNames = [
    styles.switch,
    selected ? styles.selected : styles.off,
    styles[state]
  ].join(" ");

  return (
    <div className={classNames} onClick={state !== "disabled" ? onClick : undefined}>
      {icon && <span className={styles.icon}>🔘</span>}
      <div className={styles.switchCircle}></div>
    </div>
  );
};

export default Switch;
