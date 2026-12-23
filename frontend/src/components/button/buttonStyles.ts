export type ButtonVariant =
  "primary" | "secondary" | "outline" | "inverse" | "text";
export type ButtonSize = "md" | "lg" | "xl";
export type ButtonWidth = "auto" | "full" | "full-on-mobile";

const base =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-[10px] font-sans font-semibold transition-colors";

export const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-navy text-white hover:bg-navy-dark disabled:bg-disabled-line disabled:text-disabled disabled:cursor-not-allowed",
  secondary:
    "bg-mist text-navy hover:bg-mist-dark disabled:bg-mist disabled:text-disabled disabled:cursor-not-allowed",
  outline:
    "bg-white text-navy border-2 border-navy hover:bg-mist disabled:border-disabled-line disabled:text-disabled disabled:cursor-not-allowed",
  inverse:
    "bg-white text-navy hover:bg-mist disabled:text-disabled disabled:cursor-not-allowed",
  text: "bg-transparent text-navy hover:bg-mist disabled:text-disabled disabled:cursor-not-allowed",
};

const sizeClasses: Record<ButtonSize, string> = {
  md: "h-11 px-4 text-sm",
  lg: "h-12 px-5 text-base",
  xl: "h-[52px] px-6 text-lg",
};

const widthClasses: Record<ButtonWidth, string> = {
  auto: "",
  full: "w-full",
  "full-on-mobile": "w-full md:w-auto",
};

interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  width?: ButtonWidth;
  className?: string;
}

export function buttonStyles({
  variant = "primary",
  size = "md",
  width = "auto",
  className,
}: ButtonStyleOptions = {}): string {
  return [
    base,
    variantClasses[variant],
    sizeClasses[size],
    widthClasses[width],
    className,
  ]
    .filter(Boolean)
    .join(" ");
}
