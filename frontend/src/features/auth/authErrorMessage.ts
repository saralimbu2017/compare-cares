import { ApiError } from "../../api/client";

export function authErrorMessage(err: unknown): string {
  if (!err) return "";
  if (err instanceof ApiError) {
    if (err.status === 403)
      return "Your session has expired. Please try again.";
    if (err.status === 401 || err.status === 422) return err.message;
    return "Something went wrong. Please try again.";
  }
  return "Something went wrong. Please try again.";
}
