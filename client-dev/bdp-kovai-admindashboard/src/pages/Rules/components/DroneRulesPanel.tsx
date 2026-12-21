import { useState } from "react";
import { toast } from "react-toastify";
import { Card, CardBody, Text } from "@app/ui";
import { api, DRONE_TYPES, RULE_FAIL_ACTIONS, RULE_STAGES, type DroneRule } from "@app/api";
import { NumCell, SaveCell, Td, Th, cellInput } from "./shared";

export default function DroneRulesPanel({ rules, onSaved }: { rules: DroneRule[]; onSaved: (r: DroneRule) => void }) {
  const [edits, setEdits] = useState<Record<string, Partial<DroneRule>>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const val = (r: DroneRule) => ({ ...r, ...edits[r.drone_rule_id] });
  const set = (id: string, patch: Partial<DroneRule>) => setEdits((e) => ({ ...e, [id]: { ...e[id], ...patch } }));
  const reset = (id: string) => setEdits(({ [id]: _, ...rest }) => rest);

  const save = async (r: DroneRule) => {
    const v = val(r);
    setSaving(r.drone_rule_id);
    try {
      const saved = await api.updateDroneRule({
        drone_rule_id: r.drone_rule_id,
        rule_name: v.rule_name,
        description: v.description ?? undefined,
        stage: v.stage,
        mandatory: v.mandatory,
        drone_type: v.drone_type || null,
        threshold: v.threshold,
        on_fail: v.on_fail,
        sort_order: v.sort_order,
        enabled: v.enabled,
      });
      onSaved(saved);
      reset(r.drone_rule_id);
      toast.success(`${r.rule_code} saved`);
    } catch (e: any) {
      toast.error(e.message || "Save failed");
    } finally {
      setSaving(null);
    }
  };

  return (
    <Card className="bg-surface! border! border-border! rounded-md!" data-testid="drone-rules">
      <CardBody className="p-4!">
        <Text className="text-base! font-semibold! text-content!">Drone rules</Text>
        <Text className="text-xs! text-content-secondary! mb-3!">
          A failed mandatory rule decides the verdict on its own (on fail). Advisory rules only warn and feed the LLM score. An empty drone type applies to every type.
        </Text>
        <div className="overflow-x-auto! border! border-border! rounded-md!">
          <table className="w-full! text-sm!">
            <thead className="bg-surface-elevated! border-b! border-border!">
              <tr>
                <Th>Code</Th><Th>Name</Th><Th>Stage</Th><Th>Mandatory</Th><Th>Threshold</Th><Th>On fail</Th><Th>Drone type</Th><Th>Enabled</Th><Th />
              </tr>
            </thead>
            <tbody className="divide-y! divide-border!">
              {rules.map((r) => {
                const v = val(r);
                return (
                  <tr key={r.drone_rule_id} className={v.enabled ? "" : "opacity-60!"} data-testid={`drone-rule-${r.rule_code}`}>
                    <Td className="font-mono! text-xs! whitespace-nowrap!">
                      <span title={v.description ?? ""}>{r.rule_code}</span>
                    </Td>
                    <Td className="min-w-[200px]!"><input className={cellInput} value={v.rule_name} title={v.description ?? ""} onChange={(e) => set(r.drone_rule_id, { rule_name: e.target.value })} /></Td>
                    <Td>
                      <select className={`${cellInput} w-28!`} value={v.stage} onChange={(e) => set(r.drone_rule_id, { stage: e.target.value as any })}>
                        {RULE_STAGES.map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </Td>
                    <Td className="text-center!"><input type="checkbox" checked={v.mandatory} onChange={(e) => set(r.drone_rule_id, { mandatory: e.target.checked })} /></Td>
                    <Td><NumCell value={v.threshold} onChange={(n) => set(r.drone_rule_id, { threshold: n })} testId={`threshold-${r.rule_code}`} /></Td>
                    <Td>
                      <select className={`${cellInput} w-32!`} value={v.on_fail} onChange={(e) => set(r.drone_rule_id, { on_fail: e.target.value as any })}>
                        {RULE_FAIL_ACTIONS.map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </Td>
                    <Td>
                      <select className={`${cellInput} w-28!`} value={v.drone_type ?? ""} onChange={(e) => set(r.drone_rule_id, { drone_type: (e.target.value || null) as any })}>
                        <option value="">All types</option>
                        {DRONE_TYPES.map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </Td>
                    <Td className="text-center!"><input type="checkbox" checked={v.enabled} onChange={(e) => set(r.drone_rule_id, { enabled: e.target.checked })} /></Td>
                    <Td><SaveCell dirty={!!edits[r.drone_rule_id]} saving={saving === r.drone_rule_id} onSave={() => save(r)} onReset={() => reset(r.drone_rule_id)} /></Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  );
}
