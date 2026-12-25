import { Link, useLocation } from "react-router";
import { SiteFooter } from "../../components/site-footer";
import { SiteHeader } from "../../components/site-header";

export function NotFoundPage() {
  const { pathname } = useLocation();
  return (
    <>
      <title>Page not found | Compare Cares</title>
      <SiteHeader currentPath={pathname} />
      <main id="main">
        <h1>We can't find that page</h1>
        <p>The address may be wrong, or the page may have moved.</p>
        <Link to="/">Go to the home page</Link>
      </main>
      <SiteFooter />
    </>
  );
}
