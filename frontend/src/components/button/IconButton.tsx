import type { ButtonHTMLAttributes } from "react";
import { type ButtonVariant, variantClasses } from "./buttonStyles";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: ButtonVariant;
  className?: string;
  children: React.ReactNode;
}

export function IconButton({
  label,
  variant = "text",
  children,
  className,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={[
        "inline-flex h-11 w-11 items-center justify-center rounded-md font-sans transition-colors",
        variantClasses[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </button>
  );
}
