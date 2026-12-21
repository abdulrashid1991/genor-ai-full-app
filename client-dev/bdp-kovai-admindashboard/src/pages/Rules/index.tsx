import { useEffect, useState } from "react";
import { Stack } from "@app/ui";
import PageShell from "@app/components/PageShell";
import { api, type DroneRule, type OrderRule } from "@app/api";
import OrderRulesPanel from "./components/OrderRulesPanel";
import DroneRulesPanel from "./components/DroneRulesPanel";

export default function Rules() {
  const [orderRules, setOrderRules] = useState<OrderRule[]>([]);
  const [droneRules, setDroneRules] = useState<DroneRule[]>([]);

  useEffect(() => {
    api.searchOrderRules().then((r) => setOrderRules(r.items));
    api.searchDroneRules().then((r) => setDroneRules(r.items));
  }, []);

  return (
    <PageShell
      title="Rules"
      subtitle="Order rules set each order's priority and which drone types can carry it. Drone rules are drone watch's pre-flight and in-flight checks."
      testId="rules-page"
    >
      <Stack className="gap-4!">
        <OrderRulesPanel rules={orderRules} onSaved={(r) => setOrderRules((xs) => xs.map((x) => (x.order_rule_id === r.order_rule_id ? r : x)))} />
        <DroneRulesPanel rules={droneRules} onSaved={(r) => setDroneRules((xs) => xs.map((x) => (x.drone_rule_id === r.drone_rule_id ? r : x)))} />
      </Stack>
    </PageShell>
  );
}

// bde_kovai_page_rules_001_version: 1.0.0
