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

export function CompareBars(_props: CompareBarsProps) {
  return null;
}
