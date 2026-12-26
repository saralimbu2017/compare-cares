import type { components } from "./schema";

export type Facility = components["schemas"]["Facility"];
export type HomeListing = components["schemas"]["HomeListing"];
export type User = components["schemas"]["User"];
export type Credentials = components["schemas"]["LogInDetails"];
export type GeneralSignUp = components["schemas"]["GeneralSignUp"];
export type HomeSignUp = components["schemas"]["HomeSignUp"];
export type Review = components["schemas"]["Review"];
type Session = components["schemas"]["Session"];
type ErrorBody = components["schemas"]["Error"];
type ErrorCode = ErrorBody["error"]["code"] | "unknown";

export class ApiError extends Error {
  readonly status: number;
  readonly code: ErrorCode;

  constructor(status: number, code: ErrorCode, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

async function request(path: string, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/json");
  const response = await fetch(`/api/v1${path}`, {
    ...init,
    credentials: "same-origin",
    headers,
  });

  if (!response.ok) {
    // A proxy or a crash can answer with HTML, so the body may not be JSON.
    const body = (await response.json().catch(() => null)) as ErrorBody | null;
    throw new ApiError(
      response.status,
      body?.error?.code ?? "unknown",
      body?.error?.message ?? "Something went wrong",
    );
  }

  return response;
}

async function getJson<T>(path: string): Promise<T> {
  const response = await request(path);
  return (await response.json()) as T;
}

// Sends a request that changes something. The token is fetched just before, so
// it's right even if the visitor logged in or out in another tab.
async function send(
  method: "POST" | "PATCH" | "DELETE",
  path: string,
  body?: object,
): Promise<Response> {
  const { csrf_token } = await getJson<Session>("/me");
  const headers = new Headers({ "X-CSRF-Token": csrf_token });
  if (body) headers.set("Content-Type", "application/json");
  return request(path, { method, headers, body: JSON.stringify(body) });
}

export async function searchSuburbs(query: string): Promise<string[]> {
  const params = new URLSearchParams({ q: query });
  const body = await getJson<{ suburbs: string[] }>(`/suburbs?${params}`);
  return body.suburbs;
}

export async function listFacilities(suburb: string): Promise<Facility[]> {
  const params = new URLSearchParams({ suburb });
  const body = await getJson<{ facilities: Facility[] }>(
    `/facilities?${params}`,
  );
  return body.facilities;
}

export function getFacility(id: number): Promise<Facility> {
  return getJson<Facility>(`/facilities/${id}`);
}

/** The logged-in user, or null for a visitor. */
export async function getCurrentUser(): Promise<User | null> {
  const session = await getJson<Session>("/me");
  return session.user;
}

export async function logIn(credentials: Credentials): Promise<User | null> {
  const response = await send("POST", "/session", credentials);
  return ((await response.json()) as Session).user;
}

export async function signUp(
  details: GeneralSignUp | HomeSignUp,
): Promise<User | null> {
  const response = await send("POST", "/users", details);
  return ((await response.json()) as Session).user;
}

export async function listMyHomes(): Promise<HomeListing[]> {
  const body = await getJson<{ homes: HomeListing[] }>("/my-homes");
  return body.homes;
}

export async function listReviews(facilityId: number): Promise<Review[]> {
  const body = await getJson<{ reviews: Review[] }>(
    `/facilities/${facilityId}/reviews`,
  );
  return body.reviews;
}

export async function addReview(
  facilityId: number,
  body: string,
): Promise<Review> {
  const response = await send("POST", `/facilities/${facilityId}/reviews`, {
    body,
  });
  return (await response.json()) as Review;
}

export async function logOut(): Promise<void> {
  await send("DELETE", "/session");
}

export async function listPendingHomes(): Promise<HomeListing[]> {
  const body = await getJson<{ homes: HomeListing[] }>("/admin/homes");
  return body.homes;
}

export async function reviewHome(
  id: number,
  status: "approved" | "rejected",
): Promise<HomeListing> {
  const response = await send("PATCH", `/admin/homes/${id}`, { status });
  return (await response.json()) as HomeListing;
}
