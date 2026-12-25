import { Link } from "react-router";

export function NotFoundPage() {
  return (
    <main id="main">
      <title>Page not found | Compare Cares</title>
      <h1>We can't find that page</h1>
      <p>The address may be wrong, or the page may have moved.</p>
      <Link to="/">Go to the home page</Link>
    </main>
  );
}
