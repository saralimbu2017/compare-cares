import { LinkButton } from "../../components/button";
import { ErrorShell } from "../results/ErrorShell";

export function NotFoundPage() {
  return (
    <ErrorShell
      title="Page not found | Compare Cares"
      heading="We can't find that page"
    >
      <p className="text-muted">
        The address may be wrong, or the page may have moved.
      </p>
      <div className="mt-6">
        <LinkButton to="/">Go to the home page</LinkButton>
      </div>
    </ErrorShell>
  );
}
