import { useId } from "react";
import { MAX_COMPARE } from "../../features/compare/constants";
import { Button } from "./Button";
import type { ButtonSize, ButtonWidth } from "./buttonStyles";

interface CompareToggleProps {
  facilityName: string;
  isSelected: boolean;
  isFull: boolean;
  onToggle: () => void;
  size?: ButtonSize;
  width?: ButtonWidth;
}

export function CompareToggle({
  facilityName,
  isSelected,
  isFull,
  onToggle,
  size,
  width,
}: CompareToggleProps) {
  const descId = useId();
  const isDisabled = isFull && !isSelected;

  return (
    <>
      <Button
        aria-pressed={isSelected}
        aria-describedby={isDisabled ? descId : undefined}
        variant={isSelected ? "primary" : "outline"}
        size={size}
        width={width}
        disabled={isDisabled}
        onClick={onToggle}
      >
        <span aria-hidden="true">
          {isSelected ? "✓ Added to compare" : "+ Compare"}
        </span>
        <span className="sr-only">
          {`${isSelected ? "✓ Added to compare" : "+ Compare"} ${facilityName}`}
        </span>
      </Button>
      {isDisabled && (
        <span id={descId} className="sr-only">
          You can compare up to {MAX_COMPARE} homes
        </span>
      )}
    </>
  );
}
