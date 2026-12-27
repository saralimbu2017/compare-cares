import { type FormEvent, useRef, useState } from "react";
import { Navigate, useLocation } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { signUp } from "../../api/client";
import { Button, LinkButton } from "../../components/button";
import { SiteFooter } from "../../components/site-footer/SiteFooter";
import { SiteHeader } from "../../components/site-header/SiteHeader";
import { AccountTypeChoice } from "../../features/auth/AccountTypeChoice";
import { PasswordField } from "../../features/auth/PasswordField";
import { TextField } from "../../features/auth/TextField";
import { authErrorMessage } from "../../features/auth/authErrorMessage";
import { safeNext } from "../../features/auth/safeNext";
import { useCurrentUser } from "../../features/auth/useCurrentUser";
import { dollarsToCents } from "../../lib/dollarsToCents";
import { GeneralFields } from "./GeneralFields";
import { HomeFields } from "./HomeFields";

const EMAIL_RE = /\S+@\S+\.\S+/;

export function SignUpPage() {
  const { data: user, isPending } = useCurrentUser();
  const location = useLocation();
  const queryClient = useQueryClient();

  const params = new URLSearchParams(location.search);
  const rawNext = params.get("next");
  const next = safeNext(rawNext);

  const [accountType, setAccountType] = useState<"general" | "home">(
    params.get("type") === "home" ? "home" : "general",
  );

  // General form
  const nameRef = useRef<HTMLInputElement>(null);
  const [nameError, setNameError] = useState("");

  // Home form – text inputs
  const homeNameRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const suburbSelectRef = useRef<HTMLSelectElement>(null);
  const costRef = useRef<HTMLInputElement>(null);
  // Home form – controlled fields
  const [suburb, setSuburb] = useState("");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  // Home form – errors
  const [homeNameError, setHomeNameError] = useState("");
  const [addressError, setAddressError] = useState("");
  const [suburbError, setSuburbError] = useState("");
  const [costError, setCostError] = useState("");

  // Shared
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isPending && user) {
    if (user.account_type === "home")
      return <Navigate to="/my-homes" replace />;
    if (user.account_type === "admin")
      return <Navigate to="/admin/homes" replace />;
    return <Navigate to={next} replace />;
  }

  function handleTypeChange(type: "general" | "home") {
    setAccountType(type);
    setNameError("");
    setHomeNameError("");
    setAddressError("");
    setSuburbError("");
    setCostError("");
    setEmailError("");
    setPasswordError("");
    setFormError("");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const email = (emailRef.current?.value ?? "").trim();
    const password = passwordRef.current?.value ?? "";

    if (accountType === "general") {
      setNameError("");
      setEmailError("");
      setPasswordError("");
      setFormError("");

      const name = (nameRef.current?.value ?? "").trim();

      let hasError = false;
      if (!name) {
        setNameError("Enter your name");
        hasError = true;
      }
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
      } else if (password.length < 8) {
        setPasswordError("Password must be at least 8 characters");
        hasError = true;
      }

      if (hasError) {
        if (!name) {
          nameRef.current?.focus();
        } else if (!email || !EMAIL_RE.test(email)) {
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
      } catch (err) {
        setFormError(authErrorMessage(err));
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setHomeNameError("");
      setAddressError("");
      setSuburbError("");
      setCostError("");
      setEmailError("");
      setPasswordError("");
      setFormError("");

      const homeName = (homeNameRef.current?.value ?? "").trim();
      const address = (addressRef.current?.value ?? "").trim();
      const costText = (costRef.current?.value ?? "").trim();
      const costCents = dollarsToCents(costText);

      let hasError = false;
      if (!homeName) {
        setHomeNameError("Enter the name of the home");
        hasError = true;
      }
      if (!address) {
        setAddressError("Enter the address");
        hasError = true;
      }
      if (!suburb) {
        setSuburbError("Choose a suburb");
        hasError = true;
      }
      if (!costText || costCents === null) {
        setCostError("Enter a dollar amount, for example 484500");
        hasError = true;
      } else if (costCents > 10_000_000_000) {
        setCostError("Enter $100,000,000 or less");
        hasError = true;
      }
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
      } else if (password.length < 8) {
        setPasswordError("Password must be at least 8 characters");
        hasError = true;
      }

      if (hasError) {
        if (!homeName) {
          homeNameRef.current?.focus();
        } else if (!address) {
          addressRef.current?.focus();
        } else if (!suburb) {
          suburbSelectRef.current?.focus();
        } else if (
          !costText ||
          costCents === null ||
          costCents > 10_000_000_000
        ) {
          costRef.current?.focus();
        } else if (!email || !EMAIL_RE.test(email)) {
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
          account_type: "home",
          email,
          password,
          home: {
            name: homeName,
            street_address: address,
            suburb,
            cost_cents: costCents as number,
            services: selectedServices,
          },
        });
        queryClient.setQueryData(["me"], newUser);
      } catch (err) {
        setFormError(authErrorMessage(err));
      } finally {
        setIsSubmitting(false);
      }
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
          <AccountTypeChoice
            value={accountType}
            onChange={handleTypeChange}
            descriptions={{
              general: "I want to find and compare homes",
              home: "I want to list my aged care home",
            }}
          />
          {accountType === "general" ? (
            <GeneralFields nameRef={nameRef} nameError={nameError} />
          ) : (
            <HomeFields
              homeNameRef={homeNameRef}
              addressRef={addressRef}
              suburb={suburb}
              onSuburbChange={setSuburb}
              suburbSelectRef={suburbSelectRef}
              costRef={costRef}
              services={selectedServices}
              onServicesChange={setSelectedServices}
              homeNameError={homeNameError}
              addressError={addressError}
              suburbError={suburbError}
              costError={costError}
            />
          )}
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
            hint="At least 8 characters"
            autoComplete="new-password"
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
            {isSubmitting ? "Signing up…" : "Sign up"}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{" "}
          <LinkButton
            to={
              rawNext ? `/login?next=${encodeURIComponent(rawNext)}` : "/login"
            }
            variant="text"
            size="md"
          >
            Log in
          </LinkButton>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
