import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "../../mocks/server";
import { lotusListing, sara } from "../../mocks/handlers";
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

  it("signs up a home user using the home form and lands on My home showing the home name", async () => {
    const homeUser = {
      id: 2,
      email: "owner@example.com",
      account_type: "home",
    };
    server.use(
      http.post("*/api/v1/users", () =>
        HttpResponse.json(
          { user: homeUser, csrf_token: "new-tok" },
          { status: 201 },
        ),
      ),
    );
    const user = userEvent.setup();
    renderApp("/signup?type=home");
    await user.type(
      await screen.findByLabelText("Name of the home"),
      "Rose House",
    );
    await user.type(screen.getByLabelText("Address"), "1 Example St");
    await user.selectOptions(
      screen.getByLabelText("Suburb"),
      "North Melbourne",
    );
    await user.type(screen.getByLabelText("Cost (AUD)"), "484500");
    await user.type(screen.getByLabelText("Email"), "owner@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    server.use(
      http.get("*/api/v1/me", () =>
        HttpResponse.json({ user: homeUser, csrf_token: "new-tok" }),
      ),
      http.get("*/api/v1/my-homes", () =>
        HttpResponse.json({
          homes: [{ ...lotusListing, name: "Rose House" }],
        }),
      ),
    );
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(await screen.findByText("Rose House")).toBeInTheDocument();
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

  // ── Account type choice ────────────────────────────────────────────────────

  it("selects General user by default", async () => {
    renderApp("/signup");
    expect(
      await screen.findByRole("radio", { name: "General user" }),
    ).toBeChecked();
  });

  it("shows no home fields by default", async () => {
    renderApp("/signup");
    await screen.findByLabelText("Name");
    expect(screen.queryByLabelText("Name of the home")).not.toBeInTheDocument();
  });

  it("choosing Home user shows the home fields and hides the Name field", async () => {
    const user = userEvent.setup();
    renderApp("/signup");
    await user.click(await screen.findByRole("radio", { name: "Home user" }));
    expect(screen.queryByLabelText("Name")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Name of the home")).toBeInTheDocument();
  });

  it("choosing General user again hides the home fields", async () => {
    const user = userEvent.setup();
    renderApp("/signup");
    await user.click(await screen.findByRole("radio", { name: "Home user" }));
    await user.click(screen.getByRole("radio", { name: "General user" }));
    expect(screen.getByLabelText("Name")).toBeInTheDocument();
    expect(screen.queryByLabelText("Name of the home")).not.toBeInTheDocument();
  });

  it("?type=home opens with Home user selected and shows the home form", async () => {
    renderApp("/signup?type=home");
    expect(
      await screen.findByRole("radio", { name: "Home user" }),
    ).toBeChecked();
    expect(screen.getByLabelText("Name of the home")).toBeInTheDocument();
  });

  it("keeps email and password when switching account type", async () => {
    const user = userEvent.setup();
    renderApp("/signup");
    await user.type(await screen.findByLabelText("Email"), "owner@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("radio", { name: "Home user" }));
    expect(screen.getByLabelText("Email")).toHaveValue("owner@example.com");
    expect(screen.getByLabelText(/password/i)).toHaveValue("password123");
  });

  it("clears error messages when switching account type", async () => {
    const user = userEvent.setup();
    renderApp("/signup");
    await user.click(await screen.findByRole("button", { name: "Sign up" }));
    expect(screen.getByText("Enter your name")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "Home user" }));
    expect(screen.queryByText("Enter your name")).not.toBeInTheDocument();
  });

  // ── Home form submission ───────────────────────────────────────────────────

  it("sends the correct payload for a home sign-up, with cost in cents and chosen services", async () => {
    let sent: unknown;
    server.use(
      http.post("*/api/v1/users", async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json(
          {
            user: { id: 2, email: "owner@example.com", account_type: "home" },
            csrf_token: "tok",
          },
          { status: 201 },
        );
      }),
    );
    const user = userEvent.setup();
    renderApp("/signup?type=home");
    await user.type(
      await screen.findByLabelText("Name of the home"),
      "Rose House",
    );
    await user.type(screen.getByLabelText("Address"), "1 Example St");
    await user.selectOptions(
      screen.getByLabelText("Suburb"),
      "North Melbourne",
    );
    await user.type(screen.getByLabelText("Cost (AUD)"), "484500");
    await user.click(screen.getByRole("checkbox", { name: "Food" }));
    await user.click(screen.getByRole("checkbox", { name: "Gym" }));
    await user.type(screen.getByLabelText("Email"), "owner@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    await waitFor(() =>
      expect(sent).toEqual({
        account_type: "home",
        email: "owner@example.com",
        password: "password123",
        home: {
          name: "Rose House",
          street_address: "1 Example St",
          suburb: "North Melbourne",
          cost_cents: 48_450_000,
          services: ["Food", "Gym"],
        },
      }),
    );
  });

  it("sends an empty services array when no services are chosen", async () => {
    let sent: unknown;
    server.use(
      http.post("*/api/v1/users", async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json(
          {
            user: { id: 2, email: "owner@example.com", account_type: "home" },
            csrf_token: "tok",
          },
          { status: 201 },
        );
      }),
    );
    const user = userEvent.setup();
    renderApp("/signup?type=home");
    await user.type(
      await screen.findByLabelText("Name of the home"),
      "Rose House",
    );
    await user.type(screen.getByLabelText("Address"), "1 Example St");
    await user.selectOptions(
      screen.getByLabelText("Suburb"),
      "North Melbourne",
    );
    await user.type(screen.getByLabelText("Cost (AUD)"), "484500");
    await user.type(screen.getByLabelText("Email"), "owner@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    await waitFor(() =>
      expect((sent as { home: { services: string[] } }).home.services).toEqual(
        [],
      ),
    );
  });

  it("shows all home form errors at once and focuses the first field", async () => {
    const user = userEvent.setup();
    renderApp("/signup?type=home");
    await user.click(await screen.findByRole("button", { name: "Sign up" }));
    expect(screen.getByText("Enter the name of the home")).toBeInTheDocument();
    expect(screen.getByText("Enter the address")).toBeInTheDocument();
    expect(
      screen.getByText("Choose a suburb", { selector: "p" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Enter a dollar amount, for example 484500"),
    ).toBeInTheDocument();
    expect(screen.getByText("Enter your email")).toBeInTheDocument();
    expect(screen.getByText("Enter your password")).toBeInTheDocument();
    expect(document.activeElement).toBe(
      screen.getByLabelText("Name of the home"),
    );
  });

  it("shows an error when cost exceeds $100,000,000", async () => {
    const user = userEvent.setup();
    renderApp("/signup?type=home");
    await user.type(
      await screen.findByLabelText("Name of the home"),
      "Rose House",
    );
    await user.type(screen.getByLabelText("Address"), "1 Example St");
    await user.selectOptions(
      screen.getByLabelText("Suburb"),
      "North Melbourne",
    );
    await user.type(screen.getByLabelText("Cost (AUD)"), "100000001");
    await user.type(screen.getByLabelText("Email"), "owner@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(screen.getByText("Enter $100,000,000 or less")).toBeInTheDocument();
  });

  it("a 422 on the home form keeps all fields typed", async () => {
    server.use(
      http.post("*/api/v1/users", () =>
        HttpResponse.json(
          {
            error: {
              code: "validation_failed",
              message: "Email is already taken",
            },
          },
          { status: 422 },
        ),
      ),
    );
    const user = userEvent.setup();
    renderApp("/signup?type=home");
    await user.type(
      await screen.findByLabelText("Name of the home"),
      "Rose House",
    );
    await user.type(screen.getByLabelText("Address"), "1 Example St");
    await user.selectOptions(
      screen.getByLabelText("Suburb"),
      "North Melbourne",
    );
    await user.type(screen.getByLabelText("Cost (AUD)"), "484500");
    await user.click(screen.getByRole("checkbox", { name: "Food" }));
    await user.type(screen.getByLabelText("Email"), "taken@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(
      await screen.findByText("Email is already taken"),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Name of the home")).toHaveValue("Rose House");
    expect(screen.getByLabelText("Address")).toHaveValue("1 Example St");
    expect(screen.getByLabelText("Suburb")).toHaveValue("North Melbourne");
    expect(screen.getByLabelText("Cost (AUD)")).toHaveValue("484500");
    expect(screen.getByRole("checkbox", { name: "Food" })).toBeChecked();
    expect(screen.getByLabelText("Email")).toHaveValue("taken@example.com");
  });

  it("does not send a second request when the button is clicked twice on the home form", async () => {
    let calls = 0;
    server.use(
      http.post("*/api/v1/users", () => {
        calls++;
        return new Promise(() => {});
      }),
    );
    const user = userEvent.setup();
    renderApp("/signup?type=home");
    await user.type(
      await screen.findByLabelText("Name of the home"),
      "Rose House",
    );
    await user.type(screen.getByLabelText("Address"), "1 Example St");
    await user.selectOptions(
      screen.getByLabelText("Suburb"),
      "North Melbourne",
    );
    await user.type(screen.getByLabelText("Cost (AUD)"), "484500");
    await user.type(screen.getByLabelText("Email"), "owner@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    const button = screen.getByRole("button", { name: "Sign up" });
    await user.click(button);
    await user.click(button);
    expect(calls).toBe(1);
  });

  it("general sign-up sends name, email, password and account_type general", async () => {
    let sent: unknown;
    server.use(
      http.post("*/api/v1/users", async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json(
          { user: sara, csrf_token: "tok" },
          { status: 201 },
        );
      }),
    );
    const user = userEvent.setup();
    renderApp("/signup");
    await user.type(await screen.findByLabelText("Name"), "Sara");
    await user.type(screen.getByLabelText("Email"), "sara@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: "Sign up" }));
    await waitFor(() =>
      expect(sent).toEqual({
        account_type: "general",
        name: "Sara",
        email: "sara@example.com",
        password: "password123",
      }),
    );
  });
});
