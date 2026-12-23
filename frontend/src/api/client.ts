import type { components } from "./schema";

export type Facility = components["schemas"]["Facility"];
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

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`/api/v1${path}`, {
    credentials: "same-origin",
    headers: { Accept: "application/json" },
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

  return (await response.json()) as T;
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
