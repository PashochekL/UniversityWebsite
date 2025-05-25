import React from "react";
import styles from "./Button.module.css";

type ButtonProps = {
    children: React.ReactNode;
    variant?: "primary" | "outlined";
    disabled?: boolean;
    onClick?: () => void;
    type?: "button" | "submit" | "reset";
  };
  
  const Button: React.FC<ButtonProps> = ({
    children,
    variant = "primary",
    disabled = false,
    onClick,
  }) => {
    const classNames = [
      styles.button,
      styles[variant],
      disabled ? styles.disabled : "",
    ].join(" ");
  
    return (
      <button className={classNames} onClick={disabled ? undefined : onClick} disabled={disabled}>
        {children}
      </button>
    );
  };
  
  export default Button;