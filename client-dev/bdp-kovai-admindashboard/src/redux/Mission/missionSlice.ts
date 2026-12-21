import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { api } from "@app/api";
import type { Mission, SimEvent, SimState, StartMissionRequest, TickDecisions, RejectedOrder } from "@app/api/types";

export interface FeedItem extends SimEvent {
  key: string;
  tick: number;
}

export interface MissionSliceState {
  mission: Mission | null;
  state: SimState | null;
  feed: FeedItem[];
  warnings: string[];
  playing: boolean;
  ticksPerSecond: number;
  /** From the last tick: trips in progress, orders by status, and ticks whose database writes are still running. */
  decisions: TickDecisions | null;
  /** Orders the order manager rejected, with the reason. Kept from the last tick that listed them. */
  rejected: RejectedOrder[];
  busy: boolean;
  error: string | null;
}

const initialState: MissionSliceState = {
  mission: null,
  state: null,
  feed: [],
  warnings: [],
  playing: false,
  ticksPerSecond: 5,
  decisions: null,
  rejected: [],
  busy: false,
  error: null,
};

const FEED_LIMIT = 300;
let feedSeq = 0;

export const startMission = createAsyncThunk("mission/start", async (request: StartMissionRequest) => {
  const res = await api.startMission(request);
  return { mission: res.mission, state: res.state };
});

export const loadMission = createAsyncThunk("mission/load", async (mission_id: string) => {
  const res = await api.getState(mission_id);
  return { mission: res.mission, state: res.state };
});

export const tickMission = createAsyncThunk("mission/tick", async (_: void, { getState }) => {
  const s = (getState() as { Mission: MissionSliceState }).Mission;
  if (!s.mission || !s.state) throw new Error("No mission running");
  return await api.tick(s.mission.mission_id);
});

const missionSlice = createSlice({
  name: "mission",
  initialState,
  reducers: {
    setPlaying(state, action: PayloadAction<boolean>) {
      state.playing = action.payload && !state.state?.mission.finished && state.mission?.status === "Running";
    },
    setTicksPerSecond(state, action: PayloadAction<number>) {
      state.ticksPerSecond = action.payload;
    },
    /** Forget the mission in view, after its data was cleared. */
    clearMission(state) {
      Object.assign(state, { mission: null, state: null, feed: [], warnings: [], decisions: null, rejected: [], playing: false, error: null });
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(startMission.pending, (state) => {
        state.busy = true;
        state.error = null;
      })
      .addCase(startMission.fulfilled, (state, { payload }) => {
        Object.assign(state, { ...payload, feed: [], warnings: [], decisions: null, rejected: [], playing: false, busy: false });
      })
      .addCase(startMission.rejected, (state, { error }) => {
        state.busy = false;
        state.error = error.message || "Could not start the mission";
      })
      .addCase(loadMission.fulfilled, (state, { payload }) => {
        Object.assign(state, { ...payload, feed: [], warnings: [], decisions: null, rejected: [], playing: false });
      })
      .addCase(tickMission.pending, (state) => {
        state.busy = true;
      })
      .addCase(tickMission.fulfilled, (state, { payload }) => {
        state.busy = false;
        state.mission = payload.mission;
        state.state = payload.state;
        state.warnings = payload.warnings;
        state.decisions = payload.decisions ?? null;
        if (payload.decisions?.rejected_orders) state.rejected = payload.decisions.rejected_orders;
        // Drone watch's interventions join the simulator's events in the feed.
        const watch: SimEvent[] = (payload.decisions?.watch_interventions ?? []).map((i) => ({
          type: "DRONE_WATCH",
          drone: i.drone,
          verdict: i.verdict,
          asked: i.asked,
          reason: i.reason,
        }));
        const items = [...watch, ...payload.events.filter((e) => e.type !== "ARRIVED")].map((e) => ({ ...e, tick: payload.applied_tick, key: `${payload.applied_tick}-${feedSeq++}` }));
        state.feed = [...items.reverse(), ...state.feed].slice(0, FEED_LIMIT);
        // The backend ends a mission as soon as nothing is left to do, before the simulator's own last tick.
        if (payload.state.mission.finished || payload.mission.status !== "Running") state.playing = false;
      })
      .addCase(tickMission.rejected, (state, { error }) => {
        state.busy = false;
        state.playing = false;
        state.error = error.message || "Tick failed";
      });
  },
});

export const { setPlaying, setTicksPerSecond, clearMission, clearError } = missionSlice.actions;
export default missionSlice.reducer;
