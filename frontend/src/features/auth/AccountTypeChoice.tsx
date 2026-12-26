interface AccountTypeChoiceProps {
  value: "general" | "home";
  onChange: (value: "general" | "home") => void;
}

export function AccountTypeChoice({ value, onChange }: AccountTypeChoiceProps) {
  return (
    <fieldset className="mb-6">
      <legend className="mb-2 block text-sm font-semibold text-ink">
        I am
      </legend>
      <div className="flex flex-col gap-2">
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border-2 border-field px-4 has-[:checked]:border-focus has-[:checked]:bg-mint">
          <input
            type="radio"
            name="account-type"
            value="general"
            checked={value === "general"}
            onChange={() => onChange("general")}
          />
          <span className="text-sm font-semibold text-ink">
            A family or carer
          </span>
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border-2 border-field px-4 has-[:checked]:border-focus has-[:checked]:bg-mint">
          <input
            type="radio"
            name="account-type"
            value="home"
            checked={value === "home"}
            onChange={() => onChange("home")}
          />
          <span className="text-sm font-semibold text-ink">
            An aged care home
          </span>
        </label>
      </div>
    </fieldset>
  );
}
