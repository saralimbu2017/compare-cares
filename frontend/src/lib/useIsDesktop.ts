import { useSyncExternalStore } from "react";

const query = "(min-width: 768px)"; // Tailwind's md

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** True from Tailwind's md width up. Use it only when CSS can't do the job. */
export function useIsDesktop(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
  );
}
