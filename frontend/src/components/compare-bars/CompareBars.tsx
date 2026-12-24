import { useId } from "react";
import { barWidth } from "./barWidth";

interface CompareBarsItem {
  id: number;
  name: string;
  value: number;
  label: string;
}

interface CompareBarsProps {
  title: string;
  scaleLabel: string;
  max: number;
  items: CompareBarsItem[];
}

export function CompareBars({
  title,
  scaleLabel,
  max,
  items,
}: CompareBarsProps) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId}>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h3 id={headingId} className="font-display font-semibold text-ink">
          {title}
        </h3>
        <span className="text-sm text-muted">{scaleLabel}</span>
      </div>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id}>
            <div className="flex justify-between gap-2 text-sm">
              <span className="text-ink">{item.name}</span>
              <span className="tabular-nums text-muted">{item.label}</span>
            </div>
            <div
              aria-hidden="true"
              className="mt-1 h-3 overflow-hidden rounded-full bg-mist"
            >
              <div
                className="h-full rounded-full bg-navy"
                style={{ width: `${barWidth(item.value, max)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
