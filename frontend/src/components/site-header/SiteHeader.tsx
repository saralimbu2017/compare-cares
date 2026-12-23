import { Link } from "react-router";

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

      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link
          to="/"
          className="font-display text-lg font-bold text-navy hover:text-navy-dark"
        >
          Compare Cares
        </Link>

        <nav aria-label="Main">
          <ul className="flex items-center gap-6 text-sm font-semibold">
            <li>
              <Link
                to="/"
                aria-current={currentPath === "/" ? "page" : undefined}
                className="text-navy hover:text-navy-dark aria-[current=page]:underline"
              >
                Home
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
