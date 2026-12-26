import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { fakeReview, lotus, sara } from "../mocks/handlers";
import { server } from "../mocks/server";
import {
  addReview,
  getCurrentUser,
  getFacility,
  listFacilities,
  listMyHomes,
  listReviews,
  logIn,
  logOut,
  searchSuburbs,
  signUp,
} from "./client";

describe("API client", () => {
  it("sends the search text as q and returns the suburb names", async () => {
    let query: string | null = null;
    server.use(
      http.get("*/api/v1/suburbs", ({ request }) => {
        query = new URL(request.url).searchParams.get("q");
        return HttpResponse.json({ suburbs: ["North Melbourne"] });
      }),
    );

    expect(await searchSuburbs("nor")).toEqual(["North Melbourne"]);
    expect(query).toBe("nor");
  });

  it("returns the facilities in a suburb", async () => {
    expect(await listFacilities("North Melbourne")).toEqual([lotus]);
  });

  it("throws an ApiError with the API's code when a facility is missing", async () => {
    await expect(getFacility(999)).rejects.toMatchObject({
      name: "ApiError",
      status: 404,
      code: "not_found",
    });
  });

  it("still throws an ApiError when the error isn't JSON", async () => {
    server.use(
      http.get("*/api/v1/suburbs", () =>
        HttpResponse.html("<h1>Bad gateway</h1>", { status: 502 }),
      ),
    );

    await expect(searchSuburbs("nor")).rejects.toMatchObject({
      status: 502,
      code: "unknown",
    });
  });
});

describe("logging in and out", () => {
  const details = {
    email: "sara@example.com",
    password: "password123",
    account_type: "general" as const,
  };

  it("returns null when nobody is logged in", async () => {
    expect(await getCurrentUser()).toBeNull();
  });

  it("sends the login details as JSON with the CSRF token", async () => {
    let request: Request | undefined;
    server.use(
      http.post("*/api/v1/session", ({ request: received }) => {
        request = received.clone();
        return HttpResponse.json({ user: sara, csrf_token: "new-token" });
      }),
    );

    expect(await logIn(details)).toEqual(sara);
    expect(request?.headers.get("X-CSRF-Token")).toBe("test-token");
    expect(request?.headers.get("Content-Type")).toBe("application/json");
    expect(await request?.json()).toEqual(details);
  });

  it("throws the API's message when the password is wrong", async () => {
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

    await expect(logIn(details)).rejects.toMatchObject({
      status: 401,
      code: "invalid_credentials",
      message: "Invalid email or password",
    });
  });

  it("returns the new user after general sign-up", async () => {
    const signUpDetails = {
      account_type: "general" as const,
      name: "Sara",
      email: "sara@example.com",
      password: "password123",
    };
    expect(await signUp(signUpDetails)).toEqual(sara);
  });

  it("returns the new user after home sign-up", async () => {
    const signUpDetails = {
      account_type: "home" as const,
      email: "sara@example.com",
      password: "password123",
      home: {
        name: "My Home",
        suburb: "North Melbourne",
        street_address: "1 Test St",
        cost_cents: 35_000_000,
      },
    };
    expect(await signUp(signUpDetails)).toEqual(sara);
  });

  it("returns an empty list from listMyHomes", async () => {
    expect(await listMyHomes()).toEqual([]);
  });
});

describe("reviews", () => {
  it("returns an empty list of reviews for a facility", async () => {
    expect(await listReviews(lotus.id)).toEqual([]);
  });

  it("sends the review body and returns the new review", async () => {
    let sentBody: unknown;
    server.use(
      http.post("*/api/v1/facilities/:id/reviews", async ({ request }) => {
        sentBody = await request.json();
        return HttpResponse.json(fakeReview, { status: 201 });
      }),
    );

    expect(await addReview(lotus.id, "Great place")).toEqual(fakeReview);
    expect(sentBody).toEqual({ body: "Great place" });
  });
});

describe("logging out", () => {
  it("sends the CSRF token when logging out", async () => {
    let token: string | null = null;
    server.use(
      http.delete("*/api/v1/session", ({ request }) => {
        token = request.headers.get("X-CSRF-Token");
        return new HttpResponse(null, { status: 204 });
      }),
    );

    await logOut();
    expect(token).toBe("test-token");
  });
});
