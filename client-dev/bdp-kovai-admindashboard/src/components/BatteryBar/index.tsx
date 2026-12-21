/** Battery percentage as a bar: green above 50, amber above 20, red below. */
export default function BatteryBar({ value, className = "" }: { value: number; className?: string }) {
  const v = Math.max(0, Math.min(100, value ?? 0));
  const color = v > 50 ? "#059669" : v > 20 ? "#d97706" : "#dc2626";
  return (
    <div className={`flex! items-center! gap-2! ${className}`}>
      <div className="flex-1! h-2! rounded-full! bg-surface-overlay! overflow-hidden! min-w-[60px]!">
        <div className="h-full! rounded-full! transition-all! duration-300!" style={{ width: `${v}%`, backgroundColor: color }} />
      </div>
      <span className="text-xs! font-mono! text-content-secondary! w-10! text-right!">{v.toFixed(0)}%</span>
    </div>
  );
}
