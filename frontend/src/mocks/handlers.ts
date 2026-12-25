import { http, HttpResponse } from "msw";
import type { Facility, User } from "../api/client";

export const lotus: Facility = {
  id: 1,
  name: "Lotus Retirement Home",
  suburb: "North Melbourne",
  street_address: null,
  image_url: null,
  rating: 2,
  cost_cents: 48_450_000,
  currency: "AUD",
  services: ["Food", "Gym"],
};

export const sara: User = { id: 1, email: "sara@example.com" };

export const handlers = [
  // A visitor by default. Tests that need a logged-in user override this.
  http.get("*/api/v1/me", () =>
    HttpResponse.json({ user: null, csrf_token: "test-token" }),
  ),
  http.post("*/api/v1/session", () =>
    HttpResponse.json({ user: sara, csrf_token: "new-token" }),
  ),
  http.delete(
    "*/api/v1/session",
    () => new HttpResponse(null, { status: 204 }),
  ),
  http.post("*/api/v1/users", () =>
    HttpResponse.json({ user: sara, csrf_token: "new-token" }, { status: 201 }),
  ),
  http.get("*/api/v1/suburbs", () =>
    HttpResponse.json({ suburbs: ["North Melbourne", "Northcote"] }),
  ),
  http.get("*/api/v1/facilities", () =>
    HttpResponse.json({ facilities: [lotus] }),
  ),
  http.get("*/api/v1/facilities/:id", ({ params }) =>
    params.id === String(lotus.id)
      ? HttpResponse.json(lotus)
      : HttpResponse.json(
          { error: { code: "not_found", message: "Not found" } },
          { status: 404 },
        ),
  ),
];
