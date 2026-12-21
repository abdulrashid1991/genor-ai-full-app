import { useEffect, useState } from "react";

interface NumberInputProps {
  value: number | null | undefined;
  onChange: (value: number | null) => void;
  /** Whole numbers only. */
  integer?: boolean;
  /** Allow a leading minus (coordinates). */
  negative?: boolean;
  className?: string;
  placeholder?: string;
  testId?: string;
}

const toText = (v: number | null | undefined) => (v === null || v === undefined || Number.isNaN(v) ? "" : String(v));
const toNumber = (t: string) => (t === "" || t === "-" || t === "." || t === "-." ? null : Number(t));

/**
 * A number field that keeps what was typed as text, so it can be emptied and never shows a leading zero.
 * Reports a number, or null while the field is empty.
 */
export default function NumberInput({ value, onChange, integer, negative, className, placeholder, testId }: NumberInputProps) {
  const [text, setText] = useState(toText(value));

  // Follow a value set from outside (a reset, a preset), but leave the text alone while it already means that value.
  useEffect(() => {
    setText((current) => (toNumber(current) === (value ?? null) ? current : toText(value)));
  }, [value]);

  const pattern = new RegExp(`^${negative ? "-?" : ""}\\d*${integer ? "" : "\\.?\\d*"}$`);

  return (
    <input
      type="text"
      inputMode={integer ? "numeric" : "decimal"}
      value={text}
      placeholder={placeholder}
      data-testid={testId}
      className={className}
      onChange={(e) => {
        const raw = e.target.value.trim();
        if (!pattern.test(raw)) return;
        const cleaned = raw.replace(/^(-?)0+(?=\d)/, "$1");
        setText(cleaned);
        onChange(toNumber(cleaned));
      }}
    />
  );
}
