import { type FormEvent, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ApiError, signUp } from "../../api/client";
import { Button } from "../../components/button";
import { SiteFooter } from "../../components/site-footer/SiteFooter";
import { SiteHeader } from "../../components/site-header/SiteHeader";
import { useCurrentUser } from "../../features/auth/useCurrentUser";

export function SignUpPage() {
  const { data: user, isPending } = useCurrentUser();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isPending && user) {
    if (user.account_type === "home") {
      return <Navigate to="/my-homes" replace />;
    }
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setNameError("");
    setEmailError("");
    setPasswordError("");
    setFormError("");

    const name = (nameRef.current?.value ?? "").trim();
    const email = (emailRef.current?.value ?? "").trim();
    const password = passwordRef.current?.value ?? "";

    let hasError = false;
    if (!name) {
      setNameError("Enter your name");
      hasError = true;
    }
    if (!email) {
      setEmailError("Enter your email");
      hasError = true;
    }
    if (!password) {
      setPasswordError("Enter your password");
      hasError = true;
    } else if (password.length < 8) {
      setPasswordError("Password must be at least 8 characters");
      hasError = true;
    }

    if (hasError) {
      if (!name) {
        nameRef.current?.focus();
      } else if (!email) {
        emailRef.current?.focus();
      } else {
        passwordRef.current?.focus();
      }
      return;
    }

    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const newUser = await signUp({
        account_type: "general",
        name,
        email,
        password,
      });
      queryClient.setQueryData(["me"], newUser);
      if (newUser?.account_type === "home") {
        void navigate("/my-homes", { replace: true });
      } else {
        void navigate("/", { replace: true });
      }
    } catch (err) {
      if (err instanceof ApiError) {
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
      <title>Sign up | Compare Cares</title>
      <SiteHeader currentPath="/signup" />
      <main id="main" className="mx-auto max-w-[480px] px-4 py-16 lg:px-6">
        <h1 className="mb-8 font-display text-2xl font-bold text-ink">
          Sign up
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
              htmlFor="name"
              className="mb-1 block text-sm font-semibold text-ink"
            >
              Name
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              ref={nameRef}
              aria-describedby={nameError ? "name-error" : undefined}
              aria-invalid={nameError ? true : undefined}
              className="block w-full rounded-lg border border-line px-3 py-2 text-sm text-ink focus:border-focus focus:outline-none focus:ring-2 focus:ring-focus/30"
            />
            {nameError && (
              <p
                id="name-error"
                role="alert"
                className="mt-1 text-sm text-danger"
              >
                {nameError}
              </p>
            )}
          </div>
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
          <div className="mb-6">
            <label
              htmlFor="password"
              className="mb-1 block text-sm font-semibold text-ink"
            >
              Password
              <span className="ml-1 font-normal text-muted">
                (at least 8 characters)
              </span>
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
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
          <Button type="submit" width="full" disabled={isSubmitting}>
            {isSubmitting ? "Signing up…" : "Sign up"}
          </Button>
        </form>
      </main>
      <SiteFooter />
    </>
  );
}
