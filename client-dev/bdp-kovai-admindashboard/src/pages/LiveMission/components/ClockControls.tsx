import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { Button, Row, Text } from "@app/ui";
import { Pause, Play, StepForward } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@app/redux/store";
import { setPlaying, setTicksPerSecond, tickMission } from "@app/redux/Mission/missionSlice";

const SPEEDS = [1, 2, 5, 10, 20, 40];

/** Ticks per second really reached, measured over the last three seconds of ticks. Null while paused or just started. */
function useActualSpeed(tick: number | undefined, playing: boolean): number | null {
  const samples = useRef<{ at: number; tick: number }[]>([]);
  const [speed, setSpeed] = useState<number | null>(null);
  useEffect(() => {
    if (!playing || tick === undefined) {
      samples.current = [];
      setSpeed(null);
      return;
    }
    const now = performance.now();
    samples.current = [...samples.current.filter((s) => now - s.at <= 3000), { at: now, tick }];
    const first = samples.current[0];
    setSpeed(now - first.at >= 500 ? ((tick - first.tick) * 1000) / (now - first.at) : null);
  }, [tick, playing]);
  return speed;
}

export default function ClockControls() {
  const dispatch = useAppDispatch();
  const { playing, ticksPerSecond, busy, state, mission, decisions, error, warnings } = useAppSelector((s) => s.Mission);
  const ended = !!mission && mission.status !== "Running";
  const finished = !!state?.mission.finished || ended;
  const actual = useActualSpeed(state?.time, playing);
  // The clock cannot outrun the backend: each tick waits for the one before it.
  const behind = actual !== null && actual < ticksPerSecond * 0.8;
  const progress = state ? (state.time / Math.max(1, state.mission.max_ticks)) * 100 : 0;

  const step = async () => {
    const r = await dispatch(tickMission());
    if (tickMission.rejected.match(r)) toast.error(r.error.message);
  };

  return (
    <div className="bg-surface! border! border-border! rounded-md! p-3!" data-testid="clock-controls">
      <Row className="gap-3! items-center! flex-wrap!">
        <Button
          variant={playing ? "secondary" : "primary"}
          onClick={() => dispatch(setPlaying(!playing))}
          disabled={finished}
          className="h-9! px-4! gap-2! rounded-md!"
          data-testid="play-button"
        >
          {playing ? <Pause className="w-4! h-4!" /> : <Play className="w-4! h-4!" />}
          {playing ? "Pause" : "Play"}
        </Button>
        <Button variant="secondary" onClick={step} disabled={playing || busy || finished} className="h-9! px-3! gap-2! rounded-md!" data-testid="step-button">
          <StepForward className="w-4! h-4!" />
          Step
        </Button>
        <div className="flex! items-center! gap-1! border! border-border! rounded-md! p-0.5!" data-testid="speed-control">
          {SPEEDS.map((s) => (
            <button
              key={s}
              onClick={() => dispatch(setTicksPerSecond(s))}
              className={`px-2! h-8! text-xs! font-mono! rounded! ${ticksPerSecond === s ? "bg-brand! text-content-inverse!" : "text-content-secondary! hover:bg-surface-elevated!"}`}
            >
              {s}
            </button>
          ))}
          <span className="text-xs! text-content-secondary! px-1!">ticks/s</span>
        </div>
        {actual !== null && (
          <span
            className={`text-xs! font-mono! px-2! h-8! rounded-md! border! flex! items-center! ${behind ? "border-warning! text-warning!" : "border-border! text-content-secondary!"}`}
            title={behind ? "The backend takes longer than this speed allows to answer a tick, so the clock runs as fast as it answers." : "Measured over the last three seconds."}
            data-testid="actual-speed"
          >
            now {actual.toFixed(1)} ticks/s
          </span>
        )}
        <div className="flex-1! min-w-[160px]!">
          <div className="h-2! bg-surface-overlay! rounded-full! overflow-hidden!">
            <div className="h-full! bg-brand-accent! transition-all!" style={{ width: `${progress}%` }} />
          </div>
          <Text className="text-xs! text-content-secondary! mt-1! font-mono!">
            tick {state?.time ?? 0} / {state?.mission.max_ticks ?? 0}
            {finished && ` · finished: ${state?.mission.finish_reason ?? "nothing left to do"}`}
            {decisions && ` · ${decisions.open_trips} trips in progress`}
            {decisions && decisions.ticks_to_store > 0 && ` · storing ${decisions.ticks_to_store} ticks`}
          </Text>
        </div>
      </Row>
      {decisions?.nothing_left && !finished && (
        <div className="mt-2! border! border-warning! rounded-md! px-3! py-2! text-xs! text-warning!" data-testid="nothing-left-warning">
          Nothing left to do: every order is delivered or rejected, and every drone is home or parked. The clock keeps running to tick {state?.mission.max_ticks}; press Pause to stop it.
        </div>
      )}
      {(error || decisions?.store_error || warnings.length > 0) && (
        <Text className="text-xs! text-error! mt-2!">{error || decisions?.store_error || warnings.slice(0, 3).join(" · ")}</Text>
      )}
    </div>
  );
}
