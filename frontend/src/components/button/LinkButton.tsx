import { Link } from "react-router";
import {
  buttonStyles,
  type ButtonSize,
  type ButtonVariant,
  type ButtonWidth,
} from "./buttonStyles";

interface LinkButtonBase {
  variant?: ButtonVariant;
  size?: ButtonSize;
  width?: ButtonWidth;
  className?: string;
  children: React.ReactNode;
}

type LinkButtonProps =
  | (LinkButtonBase & { to: string; href?: never })
  | (LinkButtonBase & { href: string; to?: never });

export function LinkButton(props: LinkButtonProps) {
  const {
    variant = "primary",
    size = "md",
    width = "auto",
    className,
    children,
  } = props;
  const classes = buttonStyles({ variant, size, width, className });

  if (props.to !== undefined) {
    return (
      <Link to={props.to} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <a href={props.href} className={classes}>
      {children}
    </a>
  );
}
