import { type FormEvent, useRef, useState } from "react";
import { Navigate, useLocation } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { logIn } from "../../api/client";
import { Button, LinkButton } from "../../components/button";
import { SiteFooter } from "../../components/site-footer/SiteFooter";
import { SiteHeader } from "../../components/site-header/SiteHeader";
import { AccountTypeChoice } from "../../features/auth/AccountTypeChoice";
import { PasswordField } from "../../features/auth/PasswordField";
import { TextField } from "../../features/auth/TextField";
import { authErrorMessage } from "../../features/auth/authErrorMessage";
import { safeNext } from "../../features/auth/safeNext";
import { useCurrentUser } from "../../features/auth/useCurrentUser";

const EMAIL_RE = /\S+@\S+\.\S+/;

export function LoginPage() {
  const { data: user, isPending } = useCurrentUser();
  const location = useLocation();
  const queryClient = useQueryClient();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [accountType, setAccountType] = useState<"general" | "home">("general");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const params = new URLSearchParams(location.search);
  const rawNext = params.get("next");
  const next = safeNext(rawNext);

  if (!isPending && user) {
    if (user.account_type === "home")
      return <Navigate to="/my-homes" replace />;
    if (user.account_type === "admin")
      return <Navigate to="/admin/homes" replace />;
    return <Navigate to={next} replace />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setEmailError("");
    setPasswordError("");
    setFormError("");

    const email = (emailRef.current?.value ?? "").trim();
    const password = passwordRef.current?.value ?? "";

    let hasError = false;
    if (!email) {
      setEmailError("Enter your email");
      hasError = true;
    } else if (!EMAIL_RE.test(email)) {
      setEmailError("Enter an email like name@example.com");
      hasError = true;
    }
    if (!password) {
      setPasswordError("Enter your password");
      hasError = true;
    }

    if (hasError) {
      if (!email || !EMAIL_RE.test(email)) {
        emailRef.current?.focus();
      } else {
        passwordRef.current?.focus();
      }
      return;
    }

    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const loggedInUser = await logIn({
        email,
        password,
        account_type: accountType,
      });
      queryClient.setQueryData(["me"], loggedInUser);
    } catch (err) {
      setFormError(authErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <title>Log in | Compare Cares</title>
      <SiteHeader currentPath="/login" />
      <main id="main" className="mx-auto max-w-[480px] px-4 py-16 lg:px-6">
        <h1 className="mb-8 font-display text-2xl font-bold text-ink">
          Log in
        </h1>
        <form onSubmit={(e) => void handleSubmit(e)} noValidate>
          <AccountTypeChoice
            value={accountType}
            onChange={setAccountType}
            descriptions={{
              general: "I find and compare homes",
              home: "I manage an aged care home",
            }}
          />
          <TextField
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            inputRef={emailRef}
            error={emailError}
          />
          <PasswordField
            id="password"
            label="Password"
            autoComplete="current-password"
            inputRef={passwordRef}
            error={passwordError}
          />
          {formError && (
            <p
              role="alert"
              className="mb-6 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger"
            >
              {formError}
            </p>
          )}
          <Button type="submit" width="full" disabled={isSubmitting}>
            {isSubmitting ? "Logging in…" : "Log in"}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted">
          New to Compare Cares?{" "}
          <LinkButton
            to={
              rawNext
                ? `/signup?next=${encodeURIComponent(rawNext)}`
                : "/signup"
            }
            variant="text"
            size="md"
          >
            Sign up
          </LinkButton>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
