import type React from "react";
import { TextField } from "../../features/auth/TextField";

interface GeneralFieldsProps {
  nameRef: React.RefObject<HTMLInputElement | null>;
  nameError: string;
}

export function GeneralFields({ nameRef, nameError }: GeneralFieldsProps) {
  return (
    <TextField
      id="name"
      label="Name"
      type="text"
      autoComplete="name"
      inputRef={nameRef}
      error={nameError}
    />
  );
}
