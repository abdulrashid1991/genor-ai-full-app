# bdp-kovai-admindashboard

KovaiDelivery mission control: the monitoring frontend for the drone delivery simulation.
Built from the lmsp admin dashboard template (Vite, React 19, Tailwind 4, Apollo, Redux Toolkit, react-router).

## Run

```
npm install
npm run dev      # http://localhost:5173/kovai/admindashboard/
npm run build
```

## Pages

| Path | Page |
|---|---|
| `/overview` | Mission setup, one page: 1 clear old data (required once the data has flown), 2 drones as a count per model with Import or Generate (a mix of the three models, made in the page), 3 deliveries with Import, Add one, or Generate with the LLM, 4 start run. While a mission is live it shows a link to it and the clear step only |
| `/live` | Grid map, play / pause / step and ticks per second, weather banner, KPI tiles, drone list, event feed with the simulator's events and drone watch's interventions (hold, charge, reject, turn back) |
| `/rules` | Order rules (CategoryScore, DroneCapability, TripBatching) and drone rules, editable |
| `/missions` | Past missions with their scores and report |

The dashboard runs the clock: `MissionClock` (mounted at the app root) sends one tick, waits for the response,
then schedules the next at the chosen speed, so the loop keeps running while you switch pages.
A tick sends no actions: the backend's order manager, trip planner, drone controllers and drone watch decide them.
The clock stops when the backend marks the mission Completed, which happens as soon as nothing is left to do.

## Mock or real backend

One switch, in `env/.env`:

```
VITE_USE_MOCK=false   # the backend below (the current setting)
VITE_USE_MOCK=true    # in-browser mock data and simulation
VITE_APPLICATION_SERVICE_URL=http://localhost:4000/kovai/graphql
VITE_SIMULATION_URL=http://localhost:4000/kovai/1.0.0/simulation
```

Restart `npm run dev` after changing it. The sidebar shows which source is live.

- `src/api/types.ts`: the backend's enums, entities, filters and simulation shapes.
- `src/api/real/graphql.ts`: `Search*` queries and `UpdateOrderRule` / `UpdateDroneRule` mutations (Apollo).
- `src/api/real/rest.ts`: `/simulation` import, missions, tick, weather, state, report.
- `src/mock/`: the mock backend. `sim.ts` ports the organisers' engine and the sim_api loop; `dataset.ts` reads copies of `data/fleet.csv`, `data/orders.csv` and the sample set.
- `src/api/index.ts`: exports `api`, the mock or the real one.
- `src/api/autopilot.ts`: the mock's stand-in policy, one action per drone. Only the mock uses it; the real backend decides its own actions.

## Not from the lmsp template

- No login, profile or lmsp domain pages; every route is open (the backend's auth is open for the demo).
- `vite-plugin-mkcert` is removed, so the dev server is plain http and installs no local certificate authority.
