import { useState } from "react";
import { toast } from "react-toastify";
import { Button, Text } from "@app/ui";
import { CheckCircle2, Trash2 } from "lucide-react";
import { api } from "@app/api";
import { StepCard } from "./shared";

interface Props {
  droneCount: number;
  orderCount: number;
  /** The data carries results from an earlier mission, so it must be cleared before a new one. */
  used: boolean;
  /** A mission is running in this dashboard; clearing stops it. */
  running: boolean;
  onCleared: () => void;
}

/** Step 1: wipe the drones, orders and per-mission rows so the next mission starts from nothing. */
export default function ClearStep({ droneCount, orderCount, used, running, onCleared }: Props) {
  const [busy, setBusy] = useState(false);
  // The confirmation is part of the page: a browser pop-up can be answered for you by an embedded browser.
  const [asking, setAsking] = useState(false);
  const empty = droneCount === 0 && orderCount === 0;

  const clear = async () => {
    setAsking(false);
    setBusy(true);
    try {
      const res = await api.clearData();
      toast.success(`Cleared ${res.drones_cleared} drones and ${res.orders_cleared} orders`);
      onCleared();
    } catch (e: any) {
      toast.error(e.message || "Could not clear the data");
    } finally {
      setBusy(false);
    }
  };

  return (
    <StepCard step={1} title="Clear old data" testId="clear-step">
      <div className="flex! gap-3! items-center! flex-wrap!">
        {empty ? (
          <Text className="text-sm! text-content-secondary! flex! items-center! gap-2!">
            <CheckCircle2 className="w-4! h-4! text-success!" /> Nothing to clear. Add drones and deliveries below.
          </Text>
        ) : (
          <>
            <Text className={`text-sm! ${used || running ? "text-warning!" : "text-content-secondary!"}`} data-testid="clear-state">
              {running
                ? "A mission is running. Clearing stops it and removes its drones and orders."
                : used
                  ? `${droneCount} drones and ${orderCount} orders are left from an earlier mission. Clear them to start a new one.`
                  : `${droneCount} drones and ${orderCount} orders are ready and have not flown yet. Clear them only to start over.`}
            </Text>
            <Button variant={used || running ? "primary" : "secondary"} onClick={() => setAsking(true)} disabled={busy || asking} className="gap-2! h-9! px-3! rounded-md!" data-testid="clear-button">
              <Trash2 className="w-4! h-4!" />
              {busy ? "Clearing..." : "Clear old data"}
            </Button>
          </>
        )}
      </div>
      {asking && (
        <div className="mt-3! border! border-error! rounded-md! p-3! flex! gap-3! items-center! flex-wrap!" data-testid="clear-confirm">
          <Text className="text-sm! text-content! flex-1! min-w-[260px]!">
            This removes all {droneCount} drones and {orderCount} orders, and the trips, assignments and drone watch records of earlier missions.
            {running ? " The running mission is stopped." : ""} The list of past missions and their scores is kept. It cannot be undone.
          </Text>
          <Button variant="primary" onClick={clear} className="h-9! px-3! rounded-md! bg-error!" data-testid="clear-confirm-yes">Yes, clear everything</Button>
          <Button variant="secondary" onClick={() => setAsking(false)} className="h-9! px-3! rounded-md!" data-testid="clear-confirm-no">Cancel</Button>
        </div>
      )}
    </StepCard>
  );
}
