export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-4 py-8 md:flex-row md:items-center md:justify-between lg:px-6">
        <p className="text-sm text-muted">
          © {year} Compare Cares · Melbourne, Australia
        </p>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-6">
            <li>
              <span className="flex min-h-11 cursor-default items-center text-base text-muted">
                About
              </span>
            </li>
            <li>
              <span className="flex min-h-11 cursor-default items-center text-base text-muted">
                Contact
              </span>
            </li>
            <li>
              <span className="flex min-h-11 cursor-default items-center text-base text-muted">
                Privacy
              </span>
            </li>
            <li>
              <span className="flex min-h-11 cursor-default items-center text-base text-muted">
                Terms
              </span>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
