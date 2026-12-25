export function safeNext(value: string | null): string {
  if (!value?.startsWith("/")) return "/";
  if (value.includes("\\")) return "/";

  let url: URL;
  try {
    url = new URL(value, window.location.origin);
  } catch {
    return "/";
  }

  const isElsewhere =
    url.origin !== window.location.origin || url.pathname.startsWith("//");
  return isElsewhere ? "/" : url.pathname + url.search + url.hash;
}
