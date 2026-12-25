import type { ReactNode } from "react";
import { useLocation } from "react-router";
import { SiteFooter } from "../../components/site-footer/SiteFooter";
import { SiteHeader } from "../../components/site-header/SiteHeader";

interface ErrorShellProps {
  title: string;
  heading: string;
  children: ReactNode;
}

export function ErrorShell({ title, heading, children }: ErrorShellProps) {
  const { pathname } = useLocation();
  return (
    <>
      <title>{title}</title>
      <SiteHeader currentPath={pathname} />
      <main id="main" className="mx-auto max-w-[1200px] px-4 py-16 lg:px-6">
        <h1 className="mb-4 font-display text-2xl font-bold text-ink">
          {heading}
        </h1>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
