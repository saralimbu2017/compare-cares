import { Link } from "react-router";
import { HouseIcon } from "../../components/icons/HouseIcon";

interface PhoneResultsHeaderProps {
  suburb: string;
}

export function PhoneResultsHeader({ suburb }: PhoneResultsHeaderProps) {
  return (
    <div className="grid grid-cols-[44px_1fr_44px] items-center border-b border-line">
      <Link
        to="/"
        aria-label="Home"
        className="flex h-11 w-11 items-center justify-center border-r border-line text-muted hover:text-navy"
      >
        <HouseIcon aria-hidden="true" />
      </Link>
      <h1 className="text-center font-display text-lg font-bold text-ink">
        {suburb}
      </h1>
      <div />
    </div>
  );
}
