import type React from "react";
import { TextField } from "../../features/auth/TextField";
import { SERVICES } from "../../lib/services";
import { SUBURBS } from "../../lib/suburbs";

interface HomeFieldsProps {
  homeNameRef: React.RefObject<HTMLInputElement | null>;
  addressRef: React.RefObject<HTMLInputElement | null>;
  suburb: string;
  onSuburbChange: (s: string) => void;
  suburbSelectRef: React.RefObject<HTMLSelectElement | null>;
  costRef: React.RefObject<HTMLInputElement | null>;
  services: string[];
  onServicesChange: (services: string[]) => void;
  homeNameError: string;
  addressError: string;
  suburbError: string;
  costError: string;
}

export function HomeFields({
  homeNameRef,
  addressRef,
  suburb,
  onSuburbChange,
  suburbSelectRef,
  costRef,
  services,
  onServicesChange,
  homeNameError,
  addressError,
  suburbError,
  costError,
}: HomeFieldsProps) {
  return (
    <>
      <TextField
        id="home-name"
        label="Name of the home"
        inputRef={homeNameRef}
        error={homeNameError}
      />
      <TextField
        id="address"
        label="Address"
        inputRef={addressRef}
        error={addressError}
      />
      <div className="mb-4">
        <label
          htmlFor="suburb"
          className="mb-1 block text-sm font-semibold text-ink"
        >
          Suburb
        </label>
        <div className="relative">
          <select
            id="suburb"
            ref={suburbSelectRef}
            value={suburb}
            onChange={(e) => onSuburbChange(e.target.value)}
            aria-invalid={suburbError ? "true" : undefined}
            aria-describedby={suburbError ? "suburb-error" : undefined}
            className={`h-13 w-full cursor-pointer appearance-none rounded-lg border bg-white px-3 pr-10 text-base text-ink ${suburbError ? "border-danger" : "border-field"}`}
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
        {suburbError && (
          <p
            id="suburb-error"
            role="alert"
            className="mt-1 text-sm text-danger"
          >
            {suburbError}
          </p>
        )}
      </div>
      <TextField
        id="cost"
        label="Cost (AUD)"
        hint="For example 484500"
        inputMode="decimal"
        inputRef={costRef}
        error={costError}
      />
      <fieldset className="mb-4">
        <legend className="mb-1 block text-sm font-semibold text-ink">
          Services
        </legend>
        <p className="mb-2 text-sm text-muted">
          Select every service the home offers
        </p>
        <div className="grid grid-cols-2 gap-x-4">
          {SERVICES.map((service) => (
            <label
              key={service}
              className="flex min-h-11 cursor-pointer items-center gap-2"
            >
              <input
                type="checkbox"
                value={service}
                checked={services.includes(service)}
                onChange={(e) => {
                  if (e.target.checked) {
                    onServicesChange([...services, service]);
                  } else {
                    onServicesChange(services.filter((s) => s !== service));
                  }
                }}
              />
              <span className="text-sm text-ink">{service}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );
}
