import { Link } from "react-router";
import { LinkButton } from "../button";

interface SiteHeaderProps {
  currentPath: string;
}

export function SiteHeader({ currentPath }: SiteHeaderProps) {
  return (
    <header className="border-b border-line bg-white">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-[10px] focus:bg-navy focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex max-w-5xl items-center justify-between px-3 py-2 sm:px-4 sm:py-3">
        <Link
          to="/"
          className="flex min-h-11 items-center gap-2 font-display text-base font-bold text-navy hover:text-navy-dark lg:text-lg"
        >
          <span
            aria-hidden="true"
            className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-green lg:size-8"
          >
            <svg
              viewBox="0 0 20 20"
              fill="white"
              className="size-4 lg:size-5"
              aria-hidden="true"
            >
              <path d="M10 17c-.3 0-7-4.6-7-9.5a4.5 4.5 0 0 1 7-3.7A4.5 4.5 0 0 1 17 7.5C17 12.4 10.3 17 10 17z" />
            </svg>
          </span>
          Compare Cares
        </Link>

        <nav aria-label="Main">
          <ul className="hidden items-center gap-1 text-sm font-semibold lg:flex">
            <li>
              <Link
                to="/"
                aria-current={currentPath === "/" ? "page" : undefined}
                className="flex min-h-11 items-center rounded-md px-3 text-navy hover:text-navy-dark aria-[current=page]:bg-mint aria-[current=page]:text-green"
              >
                Home
              </Link>
            </li>
            <li>
              <a
                href="/#how-it-works"
                className="flex min-h-11 items-center rounded-md px-3 text-navy hover:text-navy-dark"
              >
                How it works
              </a>
            </li>
            <li>
              <a
                href="/about"
                className="flex min-h-11 items-center rounded-md px-3 text-navy hover:text-navy-dark"
              >
                About
              </a>
            </li>
            <li>
              <a
                href="/contact"
                className="flex min-h-11 items-center rounded-md px-3 text-navy hover:text-navy-dark"
              >
                Contact us
              </a>
            </li>
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <LinkButton
            href="/login"
            variant="text"
            size="md"
            className="hidden sm:inline-flex"
          >
            Log in
          </LinkButton>
          <LinkButton href="/signup" variant="primary" size="md">
            Sign up
          </LinkButton>
        </div>
      </div>
    </header>
  );
}
