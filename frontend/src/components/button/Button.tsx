import type { ButtonHTMLAttributes, KeyboardEvent } from "react";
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
  onKeyDown,
  onKeyUp,
  children,
  ...props
}: ButtonProps) {
  function handleKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    // Prevent page scroll when the button is focused and Space is pressed.
    // e.key is " " in browsers and "Space" in userEvent
    if (e.key === " " || e.key === "Space") e.preventDefault();
    onKeyDown?.(e);
  }

  function handleKeyUp(e: KeyboardEvent<HTMLButtonElement>) {
    // jsdom (and some assistive tech stacks) do not fire a native click for
    // Space on buttons, so we fire it explicitly here to match browser behaviour.
    if (e.key === " " || e.key === "Space") e.currentTarget.click();
    onKeyUp?.(e);
  }

  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, width, className })}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      {...props}
    >
      {children}
    </button>
  );
}
