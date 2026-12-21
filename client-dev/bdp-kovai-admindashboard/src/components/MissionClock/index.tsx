import { useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@app/redux/store";
import { tickMission } from "@app/redux/Mission/missionSlice";

/**
 * The mission clock. Mounted once at the app root so the tick loop keeps running while you move
 * between pages. Sends one tick, waits for its response, then sends the next. The wait between two ticks
 * counts the time the last one took to answer, so the clock runs at the chosen speed whenever the backend
 * answers faster than that, and as fast as the backend answers otherwise.
 */
export default function MissionClock() {
  const dispatch = useAppDispatch();
  const playing = useAppSelector((s) => s.Mission.playing);
  const tps = useAppSelector((s) => s.Mission.ticksPerSecond);
  const busy = useAppSelector((s) => s.Mission.busy);
  const tick = useAppSelector((s) => s.Mission.state?.time);

  const lastSent = useRef(0);

  useEffect(() => {
    if (!playing || busy) return;
    const wait = Math.max(0, 1000 / Math.max(0.5, tps) - (performance.now() - lastSent.current));
    const timer = setTimeout(() => {
      lastSent.current = performance.now();
      dispatch(tickMission());
    }, wait);
    return () => clearTimeout(timer);
  }, [playing, busy, tps, tick, dispatch]);

  return null;
}
