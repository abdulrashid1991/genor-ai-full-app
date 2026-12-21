import { useState } from "react";
import { toast } from "react-toastify";
import { Card, CardBody, Text } from "@app/ui";
import { api, DRONE_TYPES, ORDER_CATEGORIES, type OrderRule } from "@app/api";
import { DRONE_TYPE_COLOR } from "@app/constants/colors";
import { NumCell, SaveCell, Td, Th, cellInput } from "./shared";

export default function OrderRulesPanel({ rules, onSaved }: { rules: OrderRule[]; onSaved: (r: OrderRule) => void }) {
  const [edits, setEdits] = useState<Record<string, Partial<OrderRule>>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const val = (r: OrderRule) => ({ ...r, ...edits[r.order_rule_id] });
  const set = (id: string, patch: Partial<OrderRule>) => setEdits((e) => ({ ...e, [id]: { ...e[id], ...patch } }));
  const reset = (id: string) => setEdits(({ [id]: _, ...rest }) => rest);

  const save = async (r: OrderRule) => {
    const v = val(r);
    setSaving(r.order_rule_id);
    try {
      const saved = await api.updateOrderRule({
        order_rule_id: r.order_rule_id,
        rule_name: v.rule_name,
        description: v.description ?? undefined,
        category: v.category,
        score: v.score,
        drone_type: v.drone_type,
        max_mass_kg: v.max_mass_kg,
        max_distance: v.max_distance,
        max_stops: v.max_stops,
        max_detour: v.max_detour,
        max_angle: v.max_angle,
        sort_order: v.sort_order,
        enabled: v.enabled,
      });
      onSaved(saved);
      reset(r.order_rule_id);
      toast.success(`${r.rule_code} saved`);
    } catch (e: any) {
      toast.error(e.message || "Save failed");
    } finally {
      setSaving(null);
    }
  };

  const categoryRules = rules.filter((r) => r.rule_kind === "CategoryScore");
  const capabilityRules = rules.filter((r) => r.rule_kind === "DroneCapability");
  const batchingRules = rules.filter((r) => r.rule_kind === "TripBatching");

  return (
    <Card className="bg-surface! border! border-border! rounded-md!" data-testid="order-rules">
      <CardBody className="p-4!">
        <Text className="text-base! font-semibold! text-content!">Order rules</Text>
        <Text className="text-xs! text-content-secondary! mb-3!">The order manager adds a category's score to an order's priority and rejects an order no drone type's capability covers. The trip planner groups orders into one trip within the batching limits.</Text>

        <Text className="text-sm! font-semibold! text-content! mb-2!">CategoryScore</Text>
        <div className="overflow-x-auto! border! border-border! rounded-md! mb-4!">
          <table className="w-full! text-sm!">
            <thead className="bg-surface-elevated! border-b! border-border!">
              <tr><Th>Code</Th><Th>Name</Th><Th>Category</Th><Th>Score</Th><Th>Order</Th><Th>Enabled</Th><Th /></tr>
            </thead>
            <tbody className="divide-y! divide-border!">
              {categoryRules.map((r) => {
                const v = val(r);
                return (
                  <tr key={r.order_rule_id} data-testid={`order-rule-${r.rule_code}`}>
                    <Td className="font-mono! text-xs!">{r.rule_code}</Td>
                    <Td><input className={cellInput} value={v.rule_name} onChange={(e) => set(r.order_rule_id, { rule_name: e.target.value })} /></Td>
                    <Td>
                      <select className={`${cellInput} w-32!`} value={v.category ?? ""} onChange={(e) => set(r.order_rule_id, { category: e.target.value as any })}>
                        {ORDER_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </Td>
                    <Td><NumCell value={v.score} onChange={(n) => set(r.order_rule_id, { score: n })} testId={`score-${r.rule_code}`} /></Td>
                    <Td><NumCell value={v.sort_order} step="1" onChange={(n) => set(r.order_rule_id, { sort_order: n ?? 0 })} /></Td>
                    <Td><input type="checkbox" checked={v.enabled} onChange={(e) => set(r.order_rule_id, { enabled: e.target.checked })} /></Td>
                    <Td><SaveCell dirty={!!edits[r.order_rule_id]} saving={saving === r.order_rule_id} onSave={() => save(r)} onReset={() => reset(r.order_rule_id)} /></Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <Text className="text-sm! font-semibold! text-content! mb-2!">DroneCapability</Text>
        <div className="overflow-x-auto! border! border-border! rounded-md!">
          <table className="w-full! text-sm!">
            <thead className="bg-surface-elevated! border-b! border-border!">
              <tr><Th>Code</Th><Th>Drone type</Th><Th>Max mass (kg)</Th><Th>Max distance</Th><Th>Description</Th><Th>Enabled</Th><Th /></tr>
            </thead>
            <tbody className="divide-y! divide-border!">
              {capabilityRules.map((r) => {
                const v = val(r);
                return (
                  <tr key={r.order_rule_id} data-testid={`order-rule-${r.rule_code}`}>
                    <Td className="font-mono! text-xs!">{r.rule_code}</Td>
                    <Td>
                      <div className="flex! items-center! gap-2!">
                        <span className="w-2.5! h-2.5! rounded-full! flex-shrink-0!" style={{ backgroundColor: DRONE_TYPE_COLOR[v.drone_type ?? ""] }} />
                        <select className={`${cellInput} w-28!`} value={v.drone_type ?? ""} onChange={(e) => set(r.order_rule_id, { drone_type: e.target.value as any })}>
                          {DRONE_TYPES.map((c) => <option key={c}>{c}</option>)}
                        </select>
                      </div>
                    </Td>
                    <Td><NumCell value={v.max_mass_kg} onChange={(n) => set(r.order_rule_id, { max_mass_kg: n })} /></Td>
                    <Td><NumCell value={v.max_distance} onChange={(n) => set(r.order_rule_id, { max_distance: n })} /></Td>
                    <Td className="text-xs! text-content-secondary! max-w-[320px]!">{v.description}</Td>
                    <Td><input type="checkbox" checked={v.enabled} onChange={(e) => set(r.order_rule_id, { enabled: e.target.checked })} /></Td>
                    <Td><SaveCell dirty={!!edits[r.order_rule_id]} saving={saving === r.order_rule_id} onSave={() => save(r)} onReset={() => reset(r.order_rule_id)} /></Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {batchingRules.length > 0 && (
          <>
            <Text className="text-sm! font-semibold! text-content! mb-2! mt-4!">TripBatching</Text>
            <div className="overflow-x-auto! border! border-border! rounded-md!">
              <table className="w-full! text-sm!">
                <thead className="bg-surface-elevated! border-b! border-border!">
                  <tr><Th>Code</Th><Th>Max stops</Th><Th>Max detour (units)</Th><Th>Max angle (degrees)</Th><Th>Description</Th><Th>Enabled</Th><Th /></tr>
                </thead>
                <tbody className="divide-y! divide-border!">
                  {batchingRules.map((r) => {
                    const v = val(r);
                    return (
                      <tr key={r.order_rule_id} data-testid={`order-rule-${r.rule_code}`}>
                        <Td className="font-mono! text-xs!">{r.rule_code}</Td>
                        <Td><NumCell value={v.max_stops} step="1" onChange={(n) => set(r.order_rule_id, { max_stops: n })} /></Td>
                        <Td><NumCell value={v.max_detour} onChange={(n) => set(r.order_rule_id, { max_detour: n })} /></Td>
                        <Td><NumCell value={v.max_angle} onChange={(n) => set(r.order_rule_id, { max_angle: n })} /></Td>
                        <Td className="text-xs! text-content-secondary! max-w-[320px]!">{v.description}</Td>
                        <Td><input type="checkbox" checked={v.enabled} onChange={(e) => set(r.order_rule_id, { enabled: e.target.checked })} /></Td>
                        <Td><SaveCell dirty={!!edits[r.order_rule_id]} saving={saving === r.order_rule_id} onSave={() => save(r)} onReset={() => reset(r.order_rule_id)} /></Td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </CardBody>
    </Card>
  );
}
