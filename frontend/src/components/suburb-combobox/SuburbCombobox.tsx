import {
  ComboBox,
  FieldError,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
} from "react-aria-components";
import { useState } from "react";
import { useSuburbSearch } from "./useSuburbSearch";

interface SuburbComboboxProps {
  onSelect: (suburb: string) => void;
}

type SuburbItem = { id: string };

export function SuburbCombobox({ onSelect }: SuburbComboboxProps) {
  const [inputValue, setInputValue] = useState("");
  const { suburbs, isLoading, error } = useSuburbSearch(inputValue);
  const items = suburbs.map((s): SuburbItem => ({ id: s }));
  const isSearching = inputValue.trim().length >= 2;

  return (
    <div className="flex flex-col gap-1">
      <ComboBox<SuburbItem>
        allowsCustomValue
        allowsEmptyCollection={isSearching}
        defaultFilter={() => true}
        items={items}
        inputValue={inputValue}
        onInputChange={setInputValue}
        onSelectionChange={(key) => {
          if (key !== null) {
            const suburb = String(key);
            setInputValue(suburb);
            onSelect(suburb);
          }
        }}
      >
        <Label className="text-sm font-semibold text-ink">Suburb</Label>
        <div className="flex h-11 items-center rounded-[10px] border border-line bg-field px-3 focus-within:border-focus focus-within:ring-2 focus-within:ring-focus/20">
          <Input className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted" />
        </div>
        <Popover className="w-[--trigger-width] overflow-auto rounded-[10px] border border-line bg-white shadow-lg">
          {isLoading && (
            <p
              role="status"
              className="px-3 py-2 text-xs text-muted"
            >
              Searching…
            </p>
          )}
          {error && (
            <p role="alert" className="px-3 py-2 text-xs text-forest">
              {error}
            </p>
          )}
          <ListBox className="max-h-60 overflow-y-auto py-1">
            {(item: Record<string, string>) => (
              <ListBoxItem
                id={item.id}
                className="cursor-pointer px-3 py-2 text-sm text-ink outline-none hover:bg-mist focus:bg-mist selected:bg-mist-dark"
              >
                {item.id}
              </ListBoxItem>
            )}
          </ListBox>
        </Popover>
        <FieldError className="text-xs text-forest" />
      </ComboBox>
    </div>
  );
}
