import { LinkButton } from "../../components/button";
import { useCurrentUser } from "../../features/auth/useCurrentUser";

export function SignUpBanner() {
  const { data: user, isPending } = useCurrentUser();

  if (isPending || user) return null;

  return (
    <section className="bg-navy py-16 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-4 text-center lg:px-6">
        <h2 className="font-display text-3xl font-bold text-white">
          Run an aged care home?
        </h2>
        <p className="mt-3 text-[17px] text-white/80">
          Create a free account to list it on Compare Cares.
        </p>
        <div className="mt-8">
          <LinkButton
            to="/signup?type=home"
            variant="inverse"
            size="xl"
            width="full-on-mobile"
          >
            Create a free account
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
