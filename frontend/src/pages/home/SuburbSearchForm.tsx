import type { FormEvent } from "react";
import { useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "../../components/button";
import { MapPinIcon } from "../../components/icons";
import { SUBURBS } from "../../lib/suburbs";

const selectId = "suburb-select";
const errorId = "suburb-error";

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="8.5" cy="8.5" r="5.5" />
      <line x1="13" y1="13" x2="18" y2="18" />
    </svg>
  );
}

export function SuburbSearchForm() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const selectRef = useRef<HTMLSelectElement>(null);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const suburb = (new FormData(e.currentTarget).get("suburb") ??
      "") as string;
    if (!suburb) {
      setError("Choose a suburb to search");
      selectRef.current?.focus();
      return;
    }
    void navigate(`/results?${new URLSearchParams({ suburb }).toString()}`);
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="rounded-2xl border border-line bg-white p-6 shadow-sm"
    >
      <label
        htmlFor={selectId}
        className="block text-sm font-semibold text-ink"
      >
        Suburb
      </label>
      <div className="mt-1 flex flex-col gap-3 md:flex-row md:items-start md:gap-4">
        <div className="flex flex-col gap-1 md:flex-1">
          <div className="relative">
            <MapPinIcon
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <select
              id={selectId}
              name="suburb"
              ref={selectRef}
              defaultValue=""
              aria-invalid={error ? "true" : undefined}
              aria-describedby={error ? errorId : undefined}
              onChange={() => setError(null)}
              className={`h-13 w-full cursor-pointer appearance-none rounded-[10px] border bg-white pl-9 pr-10 text-base text-ink focus:outline-none focus:ring-2 focus:ring-focus/20 ${error ? "border-danger" : "border-field"}`}
            >
              <option value="" disabled>
                Choose a suburb
              </option>
              {SUBURBS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
            >
              <path d="M4 6l4 4 4-4" />
            </svg>
          </div>
          {error && (
            <p id={errorId} className="text-sm text-danger">
              {error}
            </p>
          )}
        </div>
        <Button type="submit" size="xl" width="full-on-mobile">
          <SearchIcon />
          Search homes
        </Button>
      </div>
    </form>
  );
}
