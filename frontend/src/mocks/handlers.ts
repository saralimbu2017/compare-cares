import { http, HttpResponse } from "msw";
import type { Facility, HomeListing, Review, User } from "../api/client";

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

export const northMelbourneHomes: Facility[] = [
  {
    id: 2,
    name: "Autumn Grove",
    suburb: "North Melbourne",
    street_address: "10 Autumn St",
    image_url: null,
    rating: 7,
    cost_cents: 55_000_000,
    currency: "AUD",
    services: ["Food", "Physio Therapy", "Gym"],
  },
  {
    id: 3,
    name: "Riverside Gardens",
    suburb: "North Melbourne",
    street_address: "20 River Rd",
    image_url: null,
    rating: 8,
    cost_cents: 62_000_000,
    currency: "AUD",
    services: ["Food", "Housekeeping", "Swimming Pool"],
  },
  {
    id: 4,
    name: "Magnolia Court",
    suburb: "North Melbourne",
    street_address: "5 Magnolia Ave",
    image_url: null,
    rating: 6,
    cost_cents: 47_000_000,
    currency: "AUD",
    services: ["Food", "Gym", "Movie Theatre"],
  },
  {
    id: 5,
    name: "The Elms",
    suburb: "North Melbourne",
    street_address: "88 Elm St",
    image_url: null,
    rating: 9,
    cost_cents: 71_000_000,
    currency: "AUD",
    services: ["Food", "Gym", "Swimming Pool", "Library and Internet"],
  },
];

export const sara: User = {
  id: 1,
  email: "sara@example.com",
  account_type: "general",
};

export const sampleReview: Review = {
  id: 1,
  author_name: "sara@example.com",
  body: "A great place to live.",
  created_at: "2026-12-25T00:00:00.000Z",
};

export const lotusListing: HomeListing = {
  ...lotus,
  status: "pending",
  submitted_at: "2026-12-25T00:00:00.000Z",
  contact_email: "owner@example.com",
};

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
  http.get("*/api/v1/my-homes", () => HttpResponse.json({ homes: [] })),
  http.get("*/api/v1/facilities/:id/reviews", () =>
    HttpResponse.json({ reviews: [] }),
  ),
  http.post("*/api/v1/facilities/:id/reviews", () =>
    HttpResponse.json(sampleReview, { status: 201 }),
  ),
  http.get("*/api/v1/admin/homes", () =>
    HttpResponse.json({ homes: [lotusListing] }),
  ),
  http.patch("*/api/v1/admin/homes/:id", ({ params }) =>
    HttpResponse.json({
      ...lotusListing,
      id: Number(params.id),
      status: "approved",
    }),
  ),
];
