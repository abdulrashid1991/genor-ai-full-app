import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import { Button } from "@app/ui";
import { Play } from "lucide-react";
import { fieldClass } from "@app/components/FilterSelect";
import NumberInput from "@app/components/NumberInput";
import { useAppDispatch, useAppSelector } from "@app/redux/store";
import { setPlaying, startMission } from "@app/redux/Mission/missionSlice";
import { StepCard, labelClass } from "./shared";

/** Step 4: name the run, fix its weather with a seed, and start it on every drone and order above. */
export default function MissionConfigForm({ droneCount, orderCount, locked }: { droneCount: number; orderCount: number; locked?: string }) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const busy = useAppSelector((s) => s.Mission.busy);
  const [name, setName] = useState(`Mission ${new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" })}`);
  const [seed, setSeed] = useState<number | null>(42);
  const [maxTicks, setMaxTicks] = useState<number | null>(1000);

  const missing = droneCount === 0 ? "Add drones in step 2 first." : orderCount === 0 ? "Add deliveries in step 3 first." : "";

  const start = async () => {
    if (seed === null) return toast.error("Give a seed");
    if (!(maxTicks! > 0)) return toast.error("Max ticks must be above 0");
    const res = await dispatch(startMission({ mission_name: name, seed, max_ticks: maxTicks! }));
    if (startMission.fulfilled.match(res)) {
      toast.success("Mission started");
      dispatch(setPlaying(true));
      navigate("/live");
    } else toast.error(res.error.message || "Could not start the mission");
  };

  return (
    <StepCard
      step={4}
      title="Start run"
      hint={`Flies all ${droneCount} drones and ${orderCount} orders. The seed fixes the weather, so the same seed repeats the same run. A storm is forced from tick 100 to 150.`}
      locked={locked || missing || undefined}
      testId="mission-config"
    >
      <div className="flex! gap-3! items-end! flex-wrap!">
        <label className={`${labelClass} flex-1! min-w-[200px]! max-w-[320px]!`}>
          Mission name
          <input value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} data-testid="config-mission_name" />
        </label>
        <label className={labelClass}>
          Seed
          <NumberInput value={seed} integer onChange={setSeed} className={`${fieldClass} w-28!`} testId="config-seed" />
        </label>
        <label className={labelClass}>
          Max ticks
          <NumberInput value={maxTicks} integer onChange={setMaxTicks} className={`${fieldClass} w-28!`} testId="config-max_ticks" />
        </label>
        <Button variant="primary" onClick={start} disabled={busy} className="gap-2! h-9! px-4! rounded-md!" data-testid="simulate-button">
          <Play className="w-4! h-4!" />
          {busy ? "Starting..." : "Start run"}
        </Button>
      </div>
    </StepCard>
  );
}
