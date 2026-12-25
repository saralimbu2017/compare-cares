import { HouseIcon } from "../../components/icons";
import { SuburbSearchForm } from "./SuburbSearchForm";

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="mt-0.5 shrink-0 text-green"
    >
      <path d="M4 10l5 5 7-7" />
    </svg>
  );
}

export function HeroSection() {
  return (
    <section className="bg-sage py-12 lg:py-20">
      <div className="mx-auto max-w-[1200px] px-4 lg:px-6">
        <div className="lg:grid lg:grid-cols-2 lg:items-center lg:gap-16">
          <div className="space-y-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-green">
              Aged care comparison · Melbourne
            </p>
            <h1 className="font-display text-[34px] font-bold leading-tight text-navy lg:text-[52px]">
              Find the right aged care home, with confidence
            </h1>
            <p className="text-[17px] leading-relaxed text-ink lg:text-[19px]">
              Compare cost, ratings and services for aged care homes across
              Melbourne. Free, and all in one place.
            </p>
            <SuburbSearchForm />
            <ul className="flex flex-col gap-2">
              <li className="flex items-start gap-2 text-sm font-medium text-ink">
                <CheckIcon />
                Free to use
              </li>
              <li className="flex items-start gap-2 text-sm font-medium text-ink">
                <CheckIcon />
                Compare up to 3 homes
              </li>
            </ul>
          </div>
          <div
            aria-hidden="true"
            className="hidden lg:flex lg:items-center lg:justify-center"
          >
            <div className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl bg-mint-strong">
              <HouseIcon className="h-32 w-32 text-green" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
