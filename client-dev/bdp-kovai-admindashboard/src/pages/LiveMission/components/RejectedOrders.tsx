import { Text } from "@app/ui";
import Collapsible from "@app/components/Collapsible";
import { useAppSelector } from "@app/redux/store";
import { CATEGORY_COLOR } from "@app/constants/colors";

/** The orders the order manager refused at intake, with its reason. They are not drawn on the map. */
export default function RejectedOrders() {
  const rejected = useAppSelector((s) => s.Mission.rejected);
  const rows = [...rejected].sort((a, b) => a.ref - b.ref);
  return (
    <Collapsible title="Rejected orders" summary={`${rows.length} not attempted`} defaultOpen={false} testId="rejected-orders">
      {rows.length === 0 ? (
        <Text className="text-sm! text-content-secondary! py-4! text-center!">No order has been rejected.</Text>
      ) : (
        <div className="max-h-[280px]! overflow-y-auto! text-xs!">
          {rows.map((o) => (
            <div key={o.ref} className="flex! items-start! gap-2! py-1.5! border-b! border-border-subtle!" data-testid="rejected-row">
              <span className="font-mono! font-semibold! text-content! w-14! flex-shrink-0!">#{o.ref}</span>
              <span className="w-16! flex-shrink-0! font-semibold!" style={{ color: CATEGORY_COLOR[o.category ?? ""] ?? "#64748b" }}>{o.category ?? "-"}</span>
              <span className="w-14! flex-shrink-0! text-content-secondary!">{o.mass != null ? `${o.mass} kg` : "-"}</span>
              <span className="w-20! flex-shrink-0! font-mono! text-content-secondary!">{o.x != null && o.y != null ? `(${o.x}, ${o.y})` : "-"}</span>
              <span className="text-content-secondary!">{o.reason ?? "No reason recorded"}</span>
            </div>
          ))}
        </div>
      )}
    </Collapsible>
  );
}
