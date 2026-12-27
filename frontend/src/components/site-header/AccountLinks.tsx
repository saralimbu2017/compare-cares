import { Button, LinkButton } from "../button";
import { useCurrentUser } from "../../features/auth/useCurrentUser";
import { useLogOut } from "../../features/auth/useLogOut";

export function AccountLinks() {
  const { data: user, isPending } = useCurrentUser();
  const { logOut, error } = useLogOut();

  if (isPending) {
    return <div className="h-11 w-32 shrink-0" aria-hidden="true" />;
  }

  if (!user) {
    return (
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <LinkButton to="/login" variant="text" size="md">
          Log in
        </LinkButton>
        <LinkButton to="/signup" variant="primary" size="md">
          Sign up
        </LinkButton>
      </div>
    );
  }

  return (
    <div className="relative flex shrink-0 items-center gap-2">
      {user.account_type === "home" && (
        <LinkButton to="/my-homes" variant="text" size="md">
          My home
        </LinkButton>
      )}
      {user.account_type === "admin" && (
        <LinkButton to="/admin/homes" variant="text" size="md">
          Approve homes
        </LinkButton>
      )}
      <span className="hidden text-sm font-semibold text-ink lg:inline">
        {user.email}
      </span>
      <Button variant="secondary" size="md" onClick={() => void logOut()}>
        Log out
      </Button>
      {error && (
        <p
          role="alert"
          className="absolute right-0 top-full z-10 mt-1 w-max max-w-[calc(100vw-2rem)] rounded-lg border border-danger bg-white px-4 py-2 text-sm text-danger"
        >
          {error}
        </p>
      )}
    </div>
  );
}
