import { useState } from "react";
import { Row } from "@app/ui";
import Collapsible from "@app/components/Collapsible";
import type { SimState } from "@app/api";
import DroneGrid, { DroneStatusLegend } from "@app/components/DroneGrid";
import FilterSelect from "@app/components/FilterSelect";
import { droneStatus } from "@app/utils/format";
import { useAppSelector } from "@app/redux/store";

/** Every drone of the mission as one icon: colour is its status, the bar its battery. Hover for load and position. */
export default function DroneList({ state }: { state: SimState }) {
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("name");
  // A drone left at the last stop of a one-way trip is shown as Parked; the simulator itself calls it idle.
  const parked = new Set(useAppSelector((s) => s.Mission.decisions?.parked_drones) ?? []);
  const all = Object.entries(state.drones).map(([name, d]) => ({ name, d, st: parked.has(name) ? ("Parked" as const) : droneStatus(d) }));
  const counts: Record<string, number> = {};
  for (const r of all) counts[r.st] = (counts[r.st] ?? 0) + 1;
  const rows = status ? all.filter((r) => r.st === status) : all;
  if (sort === "battery") rows.sort((a, b) => a.d.bat - b.d.bat);
  else rows.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

  return (
    <Collapsible
      title="Drones"
      summary={`${all.length} drones`}
      testId="drone-list"
      actions={
        <Row className="gap-3! items-center! flex-wrap!">
          <DroneStatusLegend counts={counts} value={status} onChange={setStatus} />
          <FilterSelect label="Sort" value={sort} options={[{ value: "name", label: "Name" }, { value: "battery", label: "Lowest battery" }]} onChange={setSort} allLabel="" />
        </Row>
      }
    >
      <div className="max-h-[300px]! overflow-y-auto!">
        <DroneGrid
          drones={rows.map(({ name, d, st }) => ({
            key: name,
            name,
            status: st,
            battery: d.bat,
            detail: `load ${d.load}/${d.capacity} kg · at (${d.pos[0].toFixed(1)}, ${d.pos[1].toFixed(1)})`,
          }))}
          emptyText="No drones with this status."
        />
      </div>
    </Collapsible>
  );
}
