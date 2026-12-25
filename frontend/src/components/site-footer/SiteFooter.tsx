export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-4 py-8 md:flex-row md:items-center md:justify-between lg:px-6">
        <p className="text-sm text-muted">
          © {year} Compare Cares · Melbourne, Australia
        </p>
        <nav aria-label="Footer">
          <ul className="flex gap-6">
            <li>
              <a
                href="/about"
                className="flex min-h-11 items-center text-base text-muted underline hover:text-ink"
              >
                About
              </a>
            </li>
            <li>
              <a
                href="/contact"
                className="flex min-h-11 items-center text-base text-muted underline hover:text-ink"
              >
                Contact
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
