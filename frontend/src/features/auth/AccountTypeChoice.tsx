interface AccountTypeChoiceProps {
  value: "general" | "home";
  onChange: (value: "general" | "home") => void;
  descriptions: { general: string; home: string };
}

export function AccountTypeChoice({
  value,
  onChange,
  descriptions,
}: AccountTypeChoiceProps) {
  return (
    <fieldset className="mb-6">
      <legend className="mb-2 block text-sm font-semibold text-ink">
        Account type
      </legend>
      <div className="flex flex-col gap-2">
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border-2 border-field px-4 has-[:checked]:border-focus has-[:checked]:bg-mint">
          <input
            type="radio"
            name="account-type"
            value="general"
            checked={value === "general"}
            onChange={() => onChange("general")}
            aria-labelledby="account-type-general-label"
            aria-describedby="account-type-general-desc"
          />
          <div>
            <span
              id="account-type-general-label"
              className="block text-sm font-semibold text-ink"
            >
              General user
            </span>
            <span id="account-type-general-desc" className="text-sm text-muted">
              {descriptions.general}
            </span>
          </div>
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border-2 border-field px-4 has-[:checked]:border-focus has-[:checked]:bg-mint">
          <input
            type="radio"
            name="account-type"
            value="home"
            checked={value === "home"}
            onChange={() => onChange("home")}
            aria-labelledby="account-type-home-label"
            aria-describedby="account-type-home-desc"
          />
          <div>
            <span
              id="account-type-home-label"
              className="block text-sm font-semibold text-ink"
            >
              Home user
            </span>
            <span id="account-type-home-desc" className="text-sm text-muted">
              {descriptions.home}
            </span>
          </div>
        </label>
      </div>
    </fieldset>
  );
}
