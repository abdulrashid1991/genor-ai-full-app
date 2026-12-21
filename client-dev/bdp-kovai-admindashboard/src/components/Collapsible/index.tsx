import { useState, type ReactNode } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Text } from "@app/ui";

interface CollapsibleProps {
  title: string;
  /** Shown after the title, also when closed: a count or a short summary. */
  summary?: ReactNode;
  /** Controls on the right of the header, shown only while open. */
  actions?: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
  testId?: string;
}

/** A card whose body opens and closes from its title. */
export default function Collapsible({ title, summary, actions, defaultOpen = true, children, testId }: CollapsibleProps) {
  const [open, setOpen] = useState(defaultOpen);
  const Chevron = open ? ChevronDown : ChevronRight;
  return (
    <div className="bg-surface! border! border-border! rounded-md! p-3!" data-testid={testId}>
      <div className="flex! justify-between! items-center! gap-3! flex-wrap!">
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex! items-center! gap-2! text-left!" data-testid={testId ? `${testId}-toggle` : undefined}>
          <Chevron className="w-4! h-4! text-content-secondary!" />
          <Text className="text-base! font-semibold! text-content!">{title}</Text>
          {summary !== undefined && <span className="text-xs! text-content-secondary!">{summary}</span>}
        </button>
        {open && actions}
      </div>
      {open && <div className="mt-3!">{children}</div>}
    </div>
  );
}
