import { type FormEvent, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ApiError, logIn } from "../../api/client";
import { Button } from "../../components/button";
import { SiteFooter } from "../../components/site-footer/SiteFooter";
import { SiteHeader } from "../../components/site-header/SiteHeader";
import { safeNext } from "../../features/auth/safeNext";
import { useCurrentUser } from "../../features/auth/useCurrentUser";

export function LoginPage() {
  const { data: user, isPending } = useCurrentUser();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [accountType, setAccountType] = useState<"general" | "home">("general");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isPending && user) {
    if (user.account_type === "home") {
      return <Navigate to="/my-homes" replace />;
    }
    if (user.account_type === "admin") {
      return <Navigate to="/admin/homes" replace />;
    }
    return <Navigate to="/" replace />;
  }

  const params = new URLSearchParams(location.search);
  const next = safeNext(params.get("next"));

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
    }
    if (!password) {
      setPasswordError("Enter your password");
      hasError = true;
    }

    if (hasError) {
      if (!email) {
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
      if (loggedInUser?.account_type === "home") {
        void navigate("/my-homes", { replace: true });
      } else if (loggedInUser?.account_type === "admin") {
        void navigate("/admin/homes", { replace: true });
      } else {
        void navigate(next, { replace: true });
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setFormError("Your session has expired. Please try again.");
      } else if (err instanceof ApiError) {
        setFormError(err.message);
      } else {
        setFormError("Something went wrong. Please try again.");
      }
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
          {formError && (
            <p
              role="alert"
              className="mb-6 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger"
            >
              {formError}
            </p>
          )}
          <div className="mb-4">
            <label
              htmlFor="email"
              className="mb-1 block text-sm font-semibold text-ink"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              ref={emailRef}
              aria-describedby={emailError ? "email-error" : undefined}
              aria-invalid={emailError ? true : undefined}
              className="block w-full rounded-lg border border-line px-3 py-2 text-sm text-ink focus:border-focus focus:outline-none focus:ring-2 focus:ring-focus/30"
            />
            {emailError && (
              <p
                id="email-error"
                role="alert"
                className="mt-1 text-sm text-danger"
              >
                {emailError}
              </p>
            )}
          </div>
          <div className="mb-4">
            <label
              htmlFor="password"
              className="mb-1 block text-sm font-semibold text-ink"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              ref={passwordRef}
              aria-describedby={passwordError ? "password-error" : undefined}
              aria-invalid={passwordError ? true : undefined}
              className="block w-full rounded-lg border border-line px-3 py-2 text-sm text-ink focus:border-focus focus:outline-none focus:ring-2 focus:ring-focus/30"
            />
            {passwordError && (
              <p
                id="password-error"
                role="alert"
                className="mt-1 text-sm text-danger"
              >
                {passwordError}
              </p>
            )}
          </div>
          <div className="mb-6">
            <label
              htmlFor="account-type"
              className="mb-1 block text-sm font-semibold text-ink"
            >
              I am
            </label>
            <select
              id="account-type"
              value={accountType}
              onChange={(e) =>
                setAccountType(e.target.value as "general" | "home")
              }
              className="block w-full rounded-lg border border-line px-3 py-2 text-sm text-ink focus:border-focus focus:outline-none focus:ring-2 focus:ring-focus/30"
            >
              <option value="general">a general user</option>
              <option value="home">an aged care home</option>
            </select>
          </div>
          <Button type="submit" width="full" disabled={isSubmitting}>
            {isSubmitting ? "Logging in…" : "Log in"}
          </Button>
        </form>
      </main>
      <SiteFooter />
    </>
  );
}
