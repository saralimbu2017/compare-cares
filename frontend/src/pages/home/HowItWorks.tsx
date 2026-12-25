interface Step {
  title: string;
  text: string;
}

const steps: Step[] = [
  {
    title: "Search your area",
    text: "Choose your suburb to see the aged care homes there.",
  },
  {
    title: "Compare side by side",
    text: "Line up cost, services and ratings for up to three homes.",
  },
  {
    title: "Share your shortlist",
    text: "Send the link to your family, so everyone sees the same comparison.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-white py-16 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-4 lg:px-6">
        <div className="mb-10 max-w-2xl">
          <h2 className="font-display text-3xl font-bold text-navy">
            How it works
          </h2>
          <p className="mt-3 text-[17px] text-ink">
            Three steps from search to a shortlist you can share with your
            family.
          </p>
        </div>
        <ol className="flex flex-col gap-6 md:flex-row md:gap-8">
          {steps.map((step, i) => (
            <li key={step.title} className="flex gap-4 md:flex-col">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-mint font-display text-lg font-bold text-forest">
                {i + 1}
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-navy">
                  {step.title}
                </h3>
                <p className="mt-1 text-base text-muted">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
