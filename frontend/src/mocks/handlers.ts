import { http, HttpResponse } from "msw";
import type { Facility } from "../api/client";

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

export const handlers = [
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
