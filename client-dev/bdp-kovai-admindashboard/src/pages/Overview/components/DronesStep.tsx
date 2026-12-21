import { useState } from "react";
import { toast } from "react-toastify";
import { Button, Text } from "@app/ui";
import { Download, Drone as DroneIcon, Plus, Sparkles } from "lucide-react";
import FilterSelect, { fieldClass } from "@app/components/FilterSelect";
import NumberInput from "@app/components/NumberInput";
import { api, DRONE_TYPES, type CreateDroneRequest, type Drone, type DroneType } from "@app/api";
import { DRONE_TYPE_COLOR } from "@app/constants/colors";
import { DATASET_OPTIONS, Popup, StepCard, labelClass, wide } from "./shared";

/** The simulator's three models. Generated drones use these numbers; a drone added by hand starts from them. */
const MODELS: Record<DroneType, { capacity_kg: number; speed: number; discharge_rate: number }> = {
  Speedster: { capacity_kg: 2, speed: 3, discharge_rate: 2 },
  Standard: { capacity_kg: 5, speed: 2, discharge_rate: 3 },
  Heavy: { capacity_kg: 10, speed: 1, discharge_rate: 5 },
};
const MAX_GENERATED = 200;

/** Names for new drones of a type, numbered on from the highest one already there: Speedster_001, Speedster_002... */
function newDrones(type: DroneType, count: number, existing: Drone[]): CreateDroneRequest[] {
  const used = existing.map((d) => new RegExp(`^${type}_(\\d+)$`).exec(d.drone_name)?.[1]).filter(Boolean).map(Number);
  const from = Math.max(0, ...used);
  return Array.from({ length: count }, (_, i) => ({ drone_name: `${type}_${String(from + i + 1).padStart(3, "0")}`, drone_type: type, ...MODELS[type] }));
}

type DroneForm = { drone_name: string; drone_type: DroneType; capacity_kg: number | null; speed: number | null; discharge_rate: number | null };

interface Props {
  drones: Drone[];
  loading: boolean;
  locked?: string;
  onChanged: () => void;
}

/** Step 2: the fleet as a count per model. Start it by importing or generating, then add single drones by hand. */
export default function DronesStep({ drones, loading, locked, onChanged }: Props) {
  const [popup, setPopup] = useState<"" | "import" | "generate" | "add">("");
  const [busy, setBusy] = useState(false);
  const [dataset, setDataset] = useState("full");
  const [counts, setCounts] = useState<Record<DroneType, number | null>>({ Speedster: 4, Standard: 3, Heavy: 3 });
  const [form, setForm] = useState<DroneForm>({ drone_name: "", drone_type: "Speedster", ...MODELS.Speedster });
  const total = DRONE_TYPES.reduce((sum, t) => sum + (counts[t] ?? 0), 0);
  const started = drones.length > 0;

  /** Runs one action; closes the pop-up when it worked, unless it is the add form, which stays open for the next drone. */
  const run = async (work: () => Promise<string>, keepOpen = false) => {
    setBusy(true);
    try {
      toast.success(await work());
      if (!keepOpen) setPopup("");
      onChanged();
    } catch (e: any) {
      toast.error(e.message || "That did not work");
    } finally {
      setBusy(false);
    }
  };

  const importDrones = () =>
    run(async () => {
      const res = await api.importSimData(dataset, "drones");
      return `${res.drones_created} drones imported`;
    });

  const generate = () => {
    if (total === 0) return toast.error("Give a count for at least one model");
    if (total > MAX_GENERATED) return toast.error(`At most ${MAX_GENERATED} drones at a time`);
    return run(async () => {
      const made = await api.bulkCreateDrones(DRONE_TYPES.flatMap((t) => newDrones(t, counts[t] ?? 0, drones)));
      return `${made.length} drones generated`;
    });
  };

  const add = () => {
    if (!form.drone_name.trim()) return toast.error("Give the drone a name");
    if (!(form.capacity_kg! > 0) || !(form.speed! > 0) || !(form.discharge_rate! > 0)) return toast.error("Capacity, speed and discharge must be above 0");
    return run(async () => {
      const drone = await api.createDrone({ ...form, drone_name: form.drone_name.trim() } as CreateDroneRequest);
      setForm({ ...form, drone_name: "" });
      return `${drone.drone_name} added`;
    }, true);
  };

  const cancel = (
    <Button variant="secondary" onClick={() => setPopup("")} className="h-9! px-3! rounded-md!">
      Close
    </Button>
  );

  return (
    <StepCard
      step={2}
      title="Drones"
      hint={loading ? "Loading..." : started ? `${drones.length} drones in the fleet. Add more by hand, or clear in step 1 to start over.` : "Start the fleet by importing the simulator's drones or generating your own mix."}
      locked={locked}
      testId="drones-step"
    >
      <div className="grid! grid-cols-2! lg:grid-cols-4! gap-3! mb-3!" data-testid="drone-summary">
        <div className="border! border-border! rounded-md! p-3! flex! items-center! gap-3! bg-surface-elevated!">
          <span className="w-9! h-9! rounded-md! flex! items-center! justify-center! flex-shrink-0! bg-brand!">
            <DroneIcon className="w-5! h-5! text-content-inverse!" />
          </span>
          <div className="min-w-0!">
            <Text className="text-xl! font-bold! text-content! leading-tight!" data-testid="drone-count-total">{drones.length}</Text>
            <Text className="text-xs! text-content-secondary!">Total drones · {drones.reduce((sum, d) => sum + d.capacity_kg, 0)} kg capacity</Text>
          </div>
        </div>
        {DRONE_TYPES.map((t) => {
          const color = DRONE_TYPE_COLOR[t];
          return (
            <div key={t} className="border! border-border! rounded-md! p-3! flex! items-center! gap-3!">
              <span className="w-9! h-9! rounded-md! flex! items-center! justify-center! flex-shrink-0!" style={{ backgroundColor: `${color}1f` }}>
                <DroneIcon className="w-5! h-5!" style={{ color }} />
              </span>
              <div className="min-w-0!">
                <Text className="text-xl! font-bold! text-content! leading-tight!" data-testid={`drone-count-${t}`}>{drones.filter((d) => d.drone_type === t).length}</Text>
                <Text className="text-xs! text-content-secondary!">
                  {t} · {MODELS[t].capacity_kg} kg · speed {MODELS[t].speed} · {MODELS[t].discharge_rate}%/unit
                </Text>
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex! gap-2! items-center! flex-wrap!">
        <Button variant="accent" onClick={() => setPopup("import")} disabled={started} className="gap-2! h-9! px-3! rounded-md!" data-testid="open-import-drones">
          <Download className="w-4! h-4!" />
          Import
        </Button>
        <Text className="text-xs! text-content-secondary!">or</Text>
        <Button variant="accent" onClick={() => setPopup("generate")} disabled={started} className="gap-2! h-9! px-3! rounded-md!" data-testid="open-generate-drones">
          <Sparkles className="w-4! h-4!" />
          Generate
        </Button>
        <Text className="text-xs! text-content-secondary!">then</Text>
        <Button variant="secondary" onClick={() => setPopup("add")} className="gap-2! h-9! px-3! rounded-md!" data-testid="open-add-drone">
          <Plus className="w-4! h-4!" />
          Add a drone
        </Button>
      </div>

      {popup === "import" && (
        <Popup
          title="Import drones"
          hint="Brings in the simulator's own fleet."
          onClose={() => setPopup("")}
          testId="import-drones-popup"
          footer={
            <>
              {cancel}
              <Button variant="primary" onClick={importDrones} disabled={busy} className="h-9! px-4! rounded-md!" data-testid="import-drones-button">
                {busy ? "Importing..." : "Import drones"}
              </Button>
            </>
          }
        >
          <FilterSelect label="Dataset" value={dataset} options={DATASET_OPTIONS} onChange={setDataset} allLabel="" className={wide} />
        </Popup>
      )}

      {popup === "generate" && (
        <Popup
          title="Generate drones"
          hint="How many of each model. They are named Speedster_001, Standard_001 and so on."
          onClose={() => setPopup("")}
          testId="generate-drones-popup"
          footer={
            <>
              {cancel}
              <Button variant="primary" onClick={generate} disabled={busy} className="h-9! px-4! rounded-md!" data-testid="generate-drones-button">
                {busy ? "Generating..." : `Generate ${total} drones`}
              </Button>
            </>
          }
        >
          {DRONE_TYPES.map((t) => (
            <label key={t} className={`${labelClass} ${wide}`}>
              {t} ({MODELS[t].capacity_kg} kg, speed {MODELS[t].speed}, {MODELS[t].discharge_rate}%/unit)
              <NumberInput value={counts[t]} integer onChange={(n) => setCounts({ ...counts, [t]: n })} className={fieldClass} testId={`generate-${t}`} />
            </label>
          ))}
        </Popup>
      )}

      {popup === "add" && (
        <Popup
          title="Add a drone"
          hint="One drone with your own numbers. The model fills in its usual values. The form stays open to add another."
          onClose={() => setPopup("")}
          testId="add-drone-popup"
          footer={
            <>
              {cancel}
              <Button variant="primary" onClick={add} disabled={busy} className="h-9! px-4! rounded-md!" data-testid="save-drone">
                {busy ? "Adding..." : "Add drone"}
              </Button>
            </>
          }
        >
          <label className={labelClass}>
            Name
            <input value={form.drone_name} onChange={(e) => setForm({ ...form, drone_name: e.target.value })} className={fieldClass} placeholder="Falcon_01" data-testid="drone-name" />
          </label>
          <FilterSelect label="Model" value={form.drone_type} options={DRONE_TYPES} allLabel="" onChange={(v) => setForm({ ...form, drone_type: v as DroneType, ...MODELS[v as DroneType] })} />
          <label className={labelClass}>
            Capacity (kg)
            <NumberInput value={form.capacity_kg} onChange={(n) => setForm({ ...form, capacity_kg: n })} className={fieldClass} />
          </label>
          <label className={labelClass}>
            Speed (units per tick)
            <NumberInput value={form.speed} onChange={(n) => setForm({ ...form, speed: n })} className={fieldClass} />
          </label>
          <label className={`${labelClass} ${wide}`}>
            Discharge (% battery per unit flown)
            <NumberInput value={form.discharge_rate} onChange={(n) => setForm({ ...form, discharge_rate: n })} className={fieldClass} />
          </label>
        </Popup>
      )}
    </StepCard>
  );
}
