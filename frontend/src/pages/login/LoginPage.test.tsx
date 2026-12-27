import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "../../mocks/server";
import { renderApp } from "../../test/renderApp";

describe("LoginPage", () => {
  it("sets the page title", () => {
    renderApp("/login");
    expect(document.title).toBe("Log in | Compare Cares");
  });

  it("shows an Email field and a Password field", async () => {
    renderApp("/login");
    expect(await screen.findByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
  });

  it("shows an error and focuses the email field when email is empty", async () => {
    const user = userEvent.setup();
    renderApp("/login");
    await user.click(await screen.findByRole("button", { name: "Log in" }));
    expect(screen.getByText("Enter your email")).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByLabelText("Email"));
  });

  it("shows an error and focuses the password field when password is empty", async () => {
    const user = userEvent.setup();
    renderApp("/login");
    await user.type(await screen.findByLabelText("Email"), "sara@example.com");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(screen.getByText("Enter your password")).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByLabelText("Password"));
  });

  it("shows an email format error and focuses the email field when email looks wrong", async () => {
    const user = userEvent.setup();
    renderApp("/login");
    await user.type(await screen.findByLabelText("Email"), "notanemail");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(
      screen.getByText("Enter an email like name@example.com"),
    ).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByLabelText("Email"));
  });

  it("disables the submit button while the request is in flight", async () => {
    const user = userEvent.setup();
    server.use(http.post("*/api/v1/session", () => new Promise(() => {})));
    renderApp("/login");
    await user.type(await screen.findByLabelText("Email"), "sara@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(screen.getByRole("button", { name: "Logging in…" })).toBeDisabled();
  });

  it("does not send a second request when the button is clicked while submitting", async () => {
    let calls = 0;
    server.use(
      http.post("*/api/v1/session", () => {
        calls++;
        return new Promise(() => {});
      }),
    );
    const user = userEvent.setup();
    renderApp("/login");
    await user.type(await screen.findByLabelText("Email"), "sara@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    const button = screen.getByRole("button", { name: "Log in" });
    await user.click(button);
    await user.click(button);
    expect(calls).toBe(1);
  });

  it("shows the API message on a 401", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/v1/session", () =>
        HttpResponse.json(
          {
            error: {
              code: "invalid_credentials",
              message: "Invalid email or password",
            },
          },
          { status: 401 },
        ),
      ),
    );
    renderApp("/login");
    await user.type(await screen.findByLabelText("Email"), "wrong@example.com");
    await user.type(screen.getByLabelText("Password"), "wrongpassword");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(
      await screen.findByText("Invalid email or password"),
    ).toBeInTheDocument();
  });

  it("shows a session-expired message on a 403", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/v1/session", () =>
        HttpResponse.json(
          {
            error: {
              code: "invalid_csrf_token",
              message: "CSRF token mismatch",
            },
          },
          { status: 403 },
        ),
      ),
    );
    renderApp("/login");
    await user.type(await screen.findByLabelText("Email"), "sara@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(
      await screen.findByText("Your session has expired. Please try again."),
    ).toBeInTheDocument();
  });

  it("shows a generic message on a network error", async () => {
    const user = userEvent.setup();
    server.use(http.post("*/api/v1/session", () => HttpResponse.error()));
    renderApp("/login");
    await user.type(await screen.findByLabelText("Email"), "sara@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(
      await screen.findByText("Something went wrong. Please try again."),
    ).toBeInTheDocument();
  });

  it("shows a generic message on a 500", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/v1/session", () =>
        HttpResponse.json(
          { error: { code: "unknown", message: "Internal server error" } },
          { status: 500 },
        ),
      ),
    );
    renderApp("/login");
    await user.type(await screen.findByLabelText("Email"), "sara@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(
      await screen.findByText("Something went wrong. Please try again."),
    ).toBeInTheDocument();
  });

  it("logs in a general user and follows the ?next= param", async () => {
    const user = userEvent.setup();
    renderApp("/login?next=%2F");
    await user.type(await screen.findByLabelText("Email"), "sara@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    await waitFor(() =>
      expect(document.title).toBe(
        "Compare Cares | Find aged care homes in Melbourne",
      ),
    );
  });

  it("logs in a home user and goes to My home", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/v1/session", () =>
        HttpResponse.json({
          user: { id: 2, email: "home@example.com", account_type: "home" },
          csrf_token: "new-tok",
        }),
      ),
    );
    renderApp("/login");
    await user.type(await screen.findByLabelText("Email"), "home@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    server.use(
      http.get("*/api/v1/me", () =>
        HttpResponse.json({
          user: { id: 2, email: "home@example.com", account_type: "home" },
          csrf_token: "new-tok",
        }),
      ),
    );
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(
      await screen.findByRole("heading", { name: "My home Approval" }),
    ).toBeInTheDocument();
  });

  it("logs in an admin and goes to the approve-homes page", async () => {
    const user = userEvent.setup();
    renderApp("/login");
    await user.type(await screen.findByLabelText("Email"), "admin@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    server.use(
      http.post("*/api/v1/session", () =>
        HttpResponse.json({
          user: { id: 3, email: "admin@example.com", account_type: "admin" },
          csrf_token: "new-tok",
        }),
      ),
      http.get("*/api/v1/me", () =>
        HttpResponse.json({
          user: { id: 3, email: "admin@example.com", account_type: "admin" },
          csrf_token: "new-tok",
        }),
      ),
    );
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(
      await screen.findByRole("heading", { name: "Homes to approve" }),
    ).toBeInTheDocument();
  });

  it("redirects an already-logged-in general user to the home page", async () => {
    server.use(
      http.get("*/api/v1/me", () =>
        HttpResponse.json({
          user: { id: 1, email: "sara@example.com", account_type: "general" },
          csrf_token: "tok",
        }),
      ),
    );
    renderApp("/login");
    await waitFor(() =>
      expect(document.title).toBe(
        "Compare Cares | Find aged care homes in Melbourne",
      ),
    );
  });

  it("shows account type radio buttons for a general user and a home user", async () => {
    renderApp("/login");
    expect(
      await screen.findByRole("radio", { name: "General user" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("radio", { name: "Home user" }),
    ).toBeInTheDocument();
  });

  it("shows a link to sign up", () => {
    renderApp("/login");
    expect(
      within(screen.getByRole("main")).getByRole("link", { name: "Sign up" }),
    ).toBeInTheDocument();
  });

  it("the sign-up link carries ?next= forward when present", async () => {
    renderApp(
      "/login?next=%2Fresults%3Fsuburb%3DNorth%2BMelbourne%26facility%3D1",
    );
    const link = within(await screen.findByRole("main")).getByRole("link", {
      name: "Sign up",
    });
    expect(link).toHaveAttribute(
      "href",
      "/signup?next=%2Fresults%3Fsuburb%3DNorth%2BMelbourne%26facility%3D1",
    );
  });

  it("the sign-up link has no ?next= param when login has none", async () => {
    renderApp("/login");
    const link = within(await screen.findByRole("main")).getByRole("link", {
      name: "Sign up",
    });
    expect(link).toHaveAttribute("href", "/signup");
  });

  it("redirects an already-logged-in home user to My home", async () => {
    server.use(
      http.get("*/api/v1/me", () =>
        HttpResponse.json({
          user: { id: 2, email: "home@example.com", account_type: "home" },
          csrf_token: "tok",
        }),
      ),
    );
    renderApp("/login");
    expect(
      await screen.findByRole("heading", { name: "My home Approval" }),
    ).toBeInTheDocument();
  });

  it("toggles password visibility with the show/hide button", async () => {
    const user = userEvent.setup();
    renderApp("/login");
    const input = await screen.findByLabelText("Password");
    expect(input).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(input).toHaveAttribute("type", "text");
    await user.click(screen.getByRole("button", { name: "Hide password" }));
    expect(input).toHaveAttribute("type", "password");
  });
});
