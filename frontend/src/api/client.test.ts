import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { lotus } from "../mocks/handlers";
import { server } from "../mocks/server";
import { getFacility, listFacilities, searchSuburbs } from "./client";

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
