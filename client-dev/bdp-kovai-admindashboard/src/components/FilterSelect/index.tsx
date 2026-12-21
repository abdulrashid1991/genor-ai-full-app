import { cn } from "@app/utils/cn";

interface FilterSelectProps {
  label: string;
  value: string;
  options: readonly string[] | { value: string; label: string }[];
  onChange: (value: string) => void;
  allLabel?: string;
  className?: string;
  testId?: string;
}

/** A labelled native select for table filters. An empty value means "all". */
export default function FilterSelect({ label, value, options, onChange, allLabel = "All", className, testId }: FilterSelectProps) {
  const opts = (options as any[]).map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  return (
    <label className={cn("flex! flex-col! gap-1! text-xs! text-content-secondary! font-medium!", className)}>
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        data-testid={testId}
        className="h-9! px-2! text-sm! text-content! bg-surface! border! border-border! rounded-md! focus:outline-none! focus:ring-2! focus:ring-brand-accent! min-w-[130px]!"
      >
        {allLabel !== "" && <option value="">{allLabel}</option>}
        {opts.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export const fieldClass =
  "h-9! px-2! text-sm! text-content! bg-surface! border! border-border! rounded-md! focus:outline-none! focus:ring-2! focus:ring-brand-accent!";
