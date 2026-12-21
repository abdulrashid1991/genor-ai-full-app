import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Button, Card, CardBody, Grid, Row, Text } from "@app/ui";
import { RefreshCw } from "lucide-react";
import PageShell from "@app/components/PageShell";
import DataTable from "@app/components/DataTable";
import Pill from "@app/components/Pill";
import { useAppDispatch, useAppSelector } from "@app/redux/store";
import { loadMission } from "@app/redux/Mission/missionSlice";
import { api, type Mission, type SimReport } from "@app/api";
import { num, pct, when } from "@app/utils/format";

export default function Missions() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const running = useAppSelector((s) => s.Mission.mission?.mission_id);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [selected, setSelected] = useState<Mission | null>(null);
  const [report, setReport] = useState<SimReport | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);

  const load = () => api.searchMissions().then((r) => setMissions(r.items));
  useEffect(() => {
    load();
  }, []);

  const open = async (m: Mission) => {
    setSelected(m);
    setReport(null);
    setReportError(null);
    try {
      const res = await api.getReport(m.mission_id);
      setReport(res.report);
      setSelected(res.mission);
    } catch (e: any) {
      // The sim keeps missions in memory only; older ones fall back to the scores stored on the mission row.
      setReportError(e.message || "Report not available");
    }
  };

  const resume = async (m: Mission) => {
    await dispatch(loadMission(m.mission_id));
    navigate("/live");
  };

  const s = selected;
  const tiles = s
    ? [
        ["Deliveries", `${report?.deliveries ?? s.deliveries} / ${report?.order_count ?? s.order_count}`],
        ["Service level", pct(report ? report.service_level : s.deliveries / Math.max(1, s.order_count))],
        ["Crashes", String(report?.crashes ?? s.crashes)],
        ["Distance", num(report?.distance_traveled ?? s.distance_traveled, 0)],
        ["Battery used", num(report?.battery_used ?? s.battery_used, 0)],
        ["Efficiency score", num(report?.efficiency_score ?? s.efficiency_score, 2)],
        ["Ticks", `${report?.tick ?? s.current_tick} / ${s.max_ticks}`],
        ["Finish", report?.finish_reason ?? s.status],
      ]
    : [];

  return (
    <PageShell
      title="Missions"
      subtitle="Every simulation run with its scores. Pick one to see its report."
      testId="missions-page"
      actions={
        <Button variant="secondary" onClick={load} className="h-9! px-3! gap-2! rounded-md!">
          <RefreshCw className="w-4! h-4!" /> Refresh
        </Button>
      }
    >
      {s && (
        <Card className="bg-surface! border! border-border! rounded-md!" data-testid="mission-report">
          <CardBody className="p-4!">
            <Row className="justify-between! items-start! mb-3! gap-3! flex-wrap!">
              <div>
                <Text className="text-lg! font-semibold! text-content!">{s.mission_name}</Text>
                <Text className="text-xs! text-content-secondary!">
                  {s.dataset} · {s.drone_count} drones · {s.order_count} orders · seed {s.seed} · started {when(s.started_at)}
                </Text>
              </div>
              <Row className="gap-2!">
                <Pill value={s.status} />
                {s.status === "Running" && s.mission_id !== running && (
                  <Button variant="primary" size="sm" className="h-8! px-3! rounded-md!" onClick={() => resume(s)}>Open live</Button>
                )}
              </Row>
            </Row>
            <Grid className="grid-cols-2! md:grid-cols-4! gap-3!">
              {tiles.map(([label, value]) => (
                <div key={label} className="bg-surface-elevated! rounded-md! p-3!">
                  <Text className="text-xl! font-bold! text-content!">{value}</Text>
                  <Text className="text-xs! uppercase! text-content-secondary!">{label}</Text>
                </div>
              ))}
            </Grid>
            {report && report.crashed_drones.length > 0 && (
              <Text className="text-xs! text-error! mt-3!">Crashed: {report.crashed_drones.join(", ")}</Text>
            )}
            {reportError && <Text className="text-xs! text-content-secondary! mt-3!">Live report unavailable ({reportError}); showing the stored scores.</Text>}
          </CardBody>
        </Card>
      )}

      <Card className="bg-surface! border! border-border! rounded-md!">
        <CardBody className="p-4!">
          <DataTable
            data={missions}
            pageSize={15}
            columns={[
              { key: "mission_name", header: "Mission", sortable: true, render: (v, r) => <button className="font-medium! text-brand-accent! hover:underline! text-left!" onClick={() => open(r)}>{v}</button> },
              { key: "status", header: "Status", sortable: true, render: (v) => <Pill value={v} /> },
              { key: "started_at", header: "Started", sortable: true, render: (v) => when(v) },
              { key: "dataset", header: "Dataset" },
              { key: "drone_count", header: "Drones", sortable: true },
              { key: "current_tick", header: "Ticks", sortable: true, render: (v, r) => `${v}/${r.max_ticks}` },
              { key: "deliveries", header: "Delivered", sortable: true, render: (v, r) => `${v}/${r.order_count}` },
              { key: "order_count", header: "Service level", render: (_, r) => pct(r.deliveries / Math.max(1, r.order_count)) },
              { key: "crashes", header: "Crashes", sortable: true },
              { key: "distance_traveled", header: "Distance", sortable: true, render: (v) => num(v, 0) },
              { key: "battery_used", header: "Battery", sortable: true, render: (v) => num(v, 0) },
              { key: "efficiency_score", header: "Efficiency", sortable: true, render: (v) => num(v, 2) },
            ]}
          />
        </CardBody>
      </Card>
    </PageShell>
  );
}

// bde_kovai_page_missions_001_version: 1.0.0
