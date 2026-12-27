import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "../../mocks/server";
import { renderApp } from "../../test/renderApp";

describe("SignUpPage", () => {
  it("sets the page title", () => {
    renderApp("/signup");
    expect(document.title).toBe("Sign up | Compare Cares");
  });

  it("shows a Name field, an Email field, and a Password field", async () => {
    renderApp("/signup");
    expect(await screen.findByLabelText("Name")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  it("shows an error and focuses the name field when name is empty", async () => {
    const user = userEvent.setup();
    renderApp("/signup");
    await user.click(await screen.findByRole("button", { name: "Sign up" }));
    expect(screen.getByText("Enter your name")).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByLabelText("Name"));
  });

  it("shows an error and focuses the email field when email is empty", async () => {
    const user = userEvent.setup();
    renderApp("/signup");
    await user.type(await screen.findByLabelText("Name"), "Sara");
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(screen.getByText("Enter your email")).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByLabelText("Email"));
  });

  it("shows an error and focuses the password field when password is empty", async () => {
    const user = userEvent.setup();
    renderApp("/signup");
    await user.type(await screen.findByLabelText("Name"), "Sara");
    await user.type(screen.getByLabelText("Email"), "sara@example.com");
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(screen.getByText("Enter your password")).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByLabelText(/password/i));
  });

  it("shows an email format error and focuses the email field when email looks wrong", async () => {
    const user = userEvent.setup();
    renderApp("/signup");
    await user.type(await screen.findByLabelText("Name"), "Sara");
    await user.type(screen.getByLabelText("Email"), "notanemail");
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(
      screen.getByText("Enter an email like name@example.com"),
    ).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByLabelText("Email"));
  });

  it("shows an error when the password is too short", async () => {
    const user = userEvent.setup();
    renderApp("/signup");
    await user.type(await screen.findByLabelText("Name"), "Sara");
    await user.type(screen.getByLabelText("Email"), "sara@example.com");
    await user.type(screen.getByLabelText(/password/i), "short");
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(
      screen.getByText("Password must be at least 8 characters"),
    ).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByLabelText(/password/i));
  });

  it("disables the submit button while the request is in flight", async () => {
    const user = userEvent.setup();
    server.use(http.post("*/api/v1/users", () => new Promise(() => {})));
    renderApp("/signup");
    await user.type(await screen.findByLabelText("Name"), "Sara");
    await user.type(screen.getByLabelText("Email"), "sara@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(screen.getByRole("button", { name: "Signing up…" })).toBeDisabled();
  });

  it("does not send a second request when the button is clicked while submitting", async () => {
    let calls = 0;
    server.use(
      http.post("*/api/v1/users", () => {
        calls++;
        return new Promise(() => {});
      }),
    );
    const user = userEvent.setup();
    renderApp("/signup");
    await user.type(await screen.findByLabelText("Name"), "Sara");
    await user.type(screen.getByLabelText("Email"), "sara@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    const button = screen.getByRole("button", { name: "Sign up" });
    await user.click(button);
    await user.click(button);
    expect(calls).toBe(1);
  });

  it("shows the API message on a 422", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/v1/users", () =>
        HttpResponse.json(
          {
            error: {
              code: "validation_failed",
              message: "Email is invalid",
            },
          },
          { status: 422 },
        ),
      ),
    );
    renderApp("/signup");
    await user.type(await screen.findByLabelText("Name"), "Sara");
    await user.type(screen.getByLabelText("Email"), "bad@email.invalid");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(await screen.findByText("Email is invalid")).toBeInTheDocument();
  });

  it("shows a generic message on a network error", async () => {
    const user = userEvent.setup();
    server.use(http.post("*/api/v1/users", () => HttpResponse.error()));
    renderApp("/signup");
    await user.type(await screen.findByLabelText("Name"), "Sara");
    await user.type(screen.getByLabelText("Email"), "sara@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(
      await screen.findByText("Something went wrong. Please try again."),
    ).toBeInTheDocument();
  });

  it("shows a generic message on a 500", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/v1/users", () =>
        HttpResponse.json(
          { error: { code: "unknown", message: "Internal server error" } },
          { status: 500 },
        ),
      ),
    );
    renderApp("/signup");
    await user.type(await screen.findByLabelText("Name"), "Sara");
    await user.type(screen.getByLabelText("Email"), "sara@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(
      await screen.findByText("Something went wrong. Please try again."),
    ).toBeInTheDocument();
  });

  it("signs up a general user and goes to the home page", async () => {
    const user = userEvent.setup();
    renderApp("/signup");
    await user.type(await screen.findByLabelText("Name"), "Sara");
    await user.type(screen.getByLabelText("Email"), "sara@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    await waitFor(() =>
      expect(document.title).toBe(
        "Compare Cares | Find aged care homes in Melbourne",
      ),
    );
  });

  it("signs up a home user and goes to My home", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/v1/users", () =>
        HttpResponse.json(
          {
            user: { id: 2, email: "home@example.com", account_type: "home" },
            csrf_token: "new-tok",
          },
          { status: 201 },
        ),
      ),
    );
    renderApp("/signup");
    await user.type(await screen.findByLabelText("Name"), "Home User");
    await user.type(screen.getByLabelText("Email"), "home@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    server.use(
      http.get("*/api/v1/me", () =>
        HttpResponse.json({
          user: { id: 2, email: "home@example.com", account_type: "home" },
          csrf_token: "new-tok",
        }),
      ),
    );
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(
      await screen.findByRole("heading", { name: "My home" }),
    ).toBeInTheDocument();
  });

  it("shows a link to log in", () => {
    renderApp("/signup");
    expect(
      within(screen.getByRole("main")).getByRole("link", { name: "Log in" }),
    ).toBeInTheDocument();
  });

  it("the log-in link carries ?next= forward when present", async () => {
    renderApp(
      "/signup?next=%2Fresults%3Fsuburb%3DNorth%2BMelbourne%26facility%3D1",
    );
    const link = within(await screen.findByRole("main")).getByRole("link", {
      name: "Log in",
    });
    expect(link).toHaveAttribute(
      "href",
      "/login?next=%2Fresults%3Fsuburb%3DNorth%2BMelbourne%26facility%3D1",
    );
  });

  it("the log-in link has no ?next= param when sign-up has none", async () => {
    renderApp("/signup");
    const link = within(await screen.findByRole("main")).getByRole("link", {
      name: "Log in",
    });
    expect(link).toHaveAttribute("href", "/login");
  });

  it("signs up a general user and follows the ?next= param", async () => {
    const user = userEvent.setup();
    renderApp("/signup?next=%2F");
    await user.type(await screen.findByLabelText("Name"), "Sara");
    await user.type(screen.getByLabelText("Email"), "sara@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    await waitFor(() =>
      expect(document.title).toBe(
        "Compare Cares | Find aged care homes in Melbourne",
      ),
    );
  });

  it("shows a session-expired message on a 403", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/v1/users", () =>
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
    renderApp("/signup");
    await user.type(await screen.findByLabelText("Name"), "Sara");
    await user.type(screen.getByLabelText("Email"), "sara@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(
      await screen.findByText("Your session has expired. Please try again."),
    ).toBeInTheDocument();
  });

  it("signs up an admin and goes to the approve-homes page", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/v1/users", () =>
        HttpResponse.json(
          {
            user: { id: 3, email: "admin@example.com", account_type: "admin" },
            csrf_token: "new-tok",
          },
          { status: 201 },
        ),
      ),
    );
    renderApp("/signup");
    await user.type(await screen.findByLabelText("Name"), "Admin");
    await user.type(screen.getByLabelText("Email"), "admin@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    server.use(
      http.get("*/api/v1/me", () =>
        HttpResponse.json({
          user: { id: 3, email: "admin@example.com", account_type: "admin" },
          csrf_token: "new-tok",
        }),
      ),
    );
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(
      await screen.findByRole("heading", { name: "Homes to approve" }),
    ).toBeInTheDocument();
  });

  it("redirects an already-logged-in admin to the approve-homes page", async () => {
    server.use(
      http.get("*/api/v1/me", () =>
        HttpResponse.json({
          user: { id: 3, email: "admin@example.com", account_type: "admin" },
          csrf_token: "tok",
        }),
      ),
    );
    renderApp("/signup");
    expect(
      await screen.findByRole("heading", { name: "Homes to approve" }),
    ).toBeInTheDocument();
  });

  it("redirects an already-logged-in user to the home page", async () => {
    server.use(
      http.get("*/api/v1/me", () =>
        HttpResponse.json({
          user: { id: 1, email: "sara@example.com", account_type: "general" },
          csrf_token: "tok",
        }),
      ),
    );
    renderApp("/signup");
    await waitFor(() =>
      expect(document.title).toBe(
        "Compare Cares | Find aged care homes in Melbourne",
      ),
    );
  });

  it("toggles password visibility with the show/hide button", async () => {
    const user = userEvent.setup();
    renderApp("/signup");
    const input = await screen.findByLabelText(/password/i);
    expect(input).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(input).toHaveAttribute("type", "text");
    await user.click(screen.getByRole("button", { name: "Hide password" }));
    expect(input).toHaveAttribute("type", "password");
  });
});
