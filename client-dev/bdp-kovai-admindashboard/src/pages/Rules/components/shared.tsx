import type { ReactNode } from "react";
import { Button } from "@app/ui";
import NumberInput from "@app/components/NumberInput";

export const cellInput =
  "h-8! px-2! text-sm! text-content! bg-surface! border! border-border! rounded-md! focus:outline-none! focus:ring-2! focus:ring-brand-accent! w-full!";

export function Th({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return <th className={`px-2! py-2! text-left! font-semibold! text-content! text-xs! whitespace-nowrap! ${className}`}>{children}</th>;
}

export function Td({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return <td className={`px-2! py-1.5! align-middle! ${className}`}>{children}</td>;
}

export function SaveCell({ dirty, saving, onSave, onReset }: { dirty: boolean; saving: boolean; onSave: () => void; onReset: () => void }) {
  return (
    <div className="flex! gap-1! justify-end!">
      <Button variant="accent" size="sm" disabled={!dirty || saving} onClick={onSave} className="h-8! px-3! rounded-md! text-xs!">
        {saving ? "Saving" : "Save"}
      </Button>
      {dirty && (
        <Button variant="ghost" size="sm" onClick={onReset} className="h-8! px-2! rounded-md! text-xs!">
          Undo
        </Button>
      )}
    </div>
  );
}

/** Number input that keeps empty as null. */
export function NumCell({ value, onChange, step = "any", testId }: { value?: number | null; onChange: (v: number | null) => void; step?: string; testId?: string }) {
  return <NumberInput value={value} onChange={onChange} integer={step === "1"} testId={testId} className={`${cellInput} w-24!`} />;
}
