import {
  ComboBox,
  FieldError,
  Header,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Popover,
  Text,
} from "react-aria-components";
import { type Key } from "react-aria-components";
import { useRef, useState, type Ref } from "react";
import { useSuburbSearch } from "./useSuburbSearch";
import { MapPinIcon } from "../icons";

interface SuburbComboboxProps {
  onSelect: (suburb: string | null) => void;
  defaultValue?: string;
  errorMessage?: string;
  inputRef?: Ref<HTMLInputElement>;
}

type SuburbItem = { id: string };

export function SuburbCombobox({
  onSelect,
  defaultValue,
  errorMessage,
  inputRef,
}: SuburbComboboxProps) {
  const [inputValue, setInputValue] = useState(defaultValue ?? "");
  const { suburbs, isLoading, error, noMatchesFor } =
    useSuburbSearch(inputValue);

  const items = suburbs.map((s): SuburbItem => ({ id: s }));

  // Tracks the last suburb that was selected so we can call onSelect(null)
  // if the user edits the text afterwards.
  const selectedSuburb = useRef<string | null>(defaultValue ?? null);

  function handleInputChange(value: string) {
    setInputValue(value);
    if (selectedSuburb.current !== null && value !== selectedSuburb.current) {
      selectedSuburb.current = null;
      onSelect(null);
    }
  }

  function handleChange(key: Key | null) {
    if (key !== null) {
      const suburb = String(key);
      selectedSuburb.current = suburb;
      setInputValue(suburb);
      onSelect(suburb);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <ComboBox<SuburbItem>
        allowsCustomValue
        allowsEmptyCollection
        defaultFilter={() => true}
        items={items}
        inputValue={inputValue}
        onInputChange={handleInputChange}
        onChange={handleChange}
        isInvalid={!!errorMessage}
        menuTrigger="input"
      >
        <Label className="text-sm font-semibold text-ink">Suburb</Label>
        <Text slot="description" className="text-xs text-muted">
          Start typing a suburb name
        </Text>
        <div className="flex h-13 items-center gap-2 rounded-[10px] border border-line bg-field px-3 focus-within:border-focus focus-within:ring-2 focus-within:ring-focus/20">
          <MapPinIcon aria-hidden="true" className="shrink-0 text-muted" />
          <Input
            ref={inputRef}
            placeholder="e.g. Carlton"
            className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
          />
        </div>
        <Popover className="w-(--trigger-width) overflow-auto rounded-[10px] border border-line bg-white shadow-lg">
          {isLoading && (
            <p role="status" className="px-3 py-2 text-xs text-muted">
              Searching…
            </p>
          )}
          {error && (
            <p role="alert" className="px-3 py-2 text-xs text-danger">
              {error}
            </p>
          )}
          <ListBox<SuburbItem>
            className="max-h-60 overflow-y-auto py-1"
            renderEmptyState={() =>
              noMatchesFor ? (
                <p className="px-3 py-2 text-xs text-muted">
                  {`No suburbs match "${noMatchesFor}". Try a nearby suburb.`}
                </p>
              ) : null
            }
          >
            <ListBoxSection>
              <Header className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-muted">
                Matching suburbs
              </Header>
              {items.map((item) => (
                <ListBoxItem
                  key={item.id}
                  id={item.id}
                  className="min-h-11 cursor-pointer px-3 py-3 text-sm text-ink outline-none hover:bg-mist data-focused:bg-mist data-selected:bg-mist"
                >
                  {item.id}
                </ListBoxItem>
              ))}
            </ListBoxSection>
          </ListBox>
        </Popover>
        <FieldError className="text-xs text-danger">{errorMessage}</FieldError>
      </ComboBox>
    </div>
  );
}
