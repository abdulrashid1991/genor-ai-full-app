import { cn } from "@app/utils/cn";
import { CATEGORY_COLOR, STATUS_COLOR } from "@app/constants/colors";

/** A small coloured label for enum values (category, drone status, verdict...). */
export default function Pill({ value, color, className }: { value?: string | null; color?: string; className?: string }) {
  if (!value) return <span className="text-content-muted!">-</span>;
  const c = color ?? CATEGORY_COLOR[value] ?? STATUS_COLOR[value] ?? "#64748b";
  return (
    <span
      className={cn("inline-flex! items-center! gap-1.5! px-2! py-0.5! rounded-full! text-xs! font-medium! whitespace-nowrap!", className)}
      style={{ backgroundColor: `${c}1a`, color: c }}
    >
      <span className="w-1.5! h-1.5! rounded-full!" style={{ backgroundColor: c }} />
      {value}
    </span>
  );
}
