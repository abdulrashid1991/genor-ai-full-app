import type { ReactNode } from "react";
import { Text } from "@app/ui";
import { X } from "lucide-react";

/** A numbered step of the setup page. locked: greyed out and not clickable, with the reason shown. */
export function StepCard({ step, title, hint, locked, children, testId }: { step: number; title: string; hint?: ReactNode; locked?: string; children: ReactNode; testId?: string }) {
  return (
    <section className="bg-surface! border! border-border! rounded-md! p-4!" data-testid={testId}>
      <div className="flex! items-start! gap-3! mb-3!">
        <span className="w-7! h-7! rounded-full! bg-brand! text-content-inverse! text-sm! font-semibold! flex! items-center! justify-center! flex-shrink-0!">{step}</span>
        <div className="min-w-0!">
          <Text className="text-base! font-semibold! text-content!">{title}</Text>
          {(locked || hint) && <Text className={`text-xs! ${locked ? "text-warning!" : "text-content-secondary!"}`}>{locked || hint}</Text>}
        </div>
      </div>
      <div className={locked ? "opacity-40! pointer-events-none! select-none!" : ""} aria-disabled={!!locked}>
        {children}
      </div>
    </section>
  );
}

/** A pop-up over the page for one way of filling a step. Closes on the X, the backdrop or Escape. */
export function Popup({ title, hint, onClose, children, footer, testId }: { title: string; hint?: string; onClose: () => void; children: ReactNode; footer: ReactNode; testId?: string }) {
  return (
    <div
      className="fixed! inset-0! z-50! bg-black/40! flex! items-center! justify-center! p-4!"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-testid={testId}
    >
      <div className="bg-surface! rounded-lg! shadow-xl! w-full! max-w-lg! max-h-[90vh]! overflow-y-auto!">
        <div className="flex! justify-between! items-start! gap-3! p-4! border-b! border-border!">
          <div>
            <Text className="text-base! font-semibold! text-content!">{title}</Text>
            {hint && <Text className="text-xs! text-content-secondary! mt-0.5!">{hint}</Text>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="text-content-secondary! hover:text-content! p-1!">
            <X className="w-4! h-4!" />
          </button>
        </div>
        <div className="p-4! grid! grid-cols-2! gap-3!">{children}</div>
        <div className="flex! justify-end! gap-2! p-4! border-t! border-border!">{footer}</div>
      </div>
    </div>
  );
}

export const labelClass = "flex! flex-col! gap-1! text-xs! text-content-secondary! font-medium!";
export const DATASET_OPTIONS = [
  { value: "full", label: "full (100 drones, 200 orders)" },
  { value: "sample", label: "sample (3 drones, 5 orders)" },
];
export const wide = "col-span-2!";
