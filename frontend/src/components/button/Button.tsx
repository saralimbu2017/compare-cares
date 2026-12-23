import type { ButtonHTMLAttributes } from "react";
import {
  buttonStyles,
  type ButtonSize,
  type ButtonVariant,
  type ButtonWidth,
} from "./buttonStyles";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  width?: ButtonWidth;
  className?: string;
}

export function Button({
  variant = "primary",
  size = "md",
  width = "auto",
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, width, className })}
      {...props}
    >
      {children}
    </button>
  );
}
