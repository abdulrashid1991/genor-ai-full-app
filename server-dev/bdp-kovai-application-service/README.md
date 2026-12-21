# bdp-kovai-application-service

The KovaiDelivery backend: drones, delivery orders, missions, and the managers that decide every drone's action.
Built on the Blackdart service template (bdf-core / bdf-data / bdf-server, TypeORM on Postgres, type-graphql), runs locally as an Express server.

The Python simulator is the world: it moves drones, drains batteries and decides crashes. Everything that decides what a drone does lives here.

## How a tick works

The caller sends only `POST /simulation/missions/:id/tick`. The backend does the rest:

1. **Order manager** (`src/logic/agents/order_manager.ts`): each order seen for the first time is parsed from its raw input, scored from the category rules, and checked: can any drone type ever deliver it? If not it is rejected with the reason and never attempted.
2. **Trip planner** (`trip_planner.ts`): groups waiting orders into trips, like employees into cabs. The highest-priority order seeds a trip; nearby orders join while the trip batching rule (stops, angle, detour) and drone watch allow. The drone type that spends the least battery per order gets the trip.
3. **Drone controller** (`drone_controller.ts`), one per drone: proposes one action from where the drone is and what its trip still needs: pickup, take off, fly a leg, deliver, fly home, charge.
4. **Drone watch** (`drone_watch.ts`): judges every proposal against the drone rules and has the final say: proceed, charge first, reject, hold position, or turn back. Every call is stored in `drone_watch_audit`.
5. The allowed actions go to the simulator; its events update orders, trips and drones.

`src/logic/agents/mission_engine.ts` runs steps 1 to 4 with no database and no HTTP, so a whole mission can be run and measured without the database (`scripts/run-mission-offline.js`).

### Why no drone crashes

A drone that does not move uses no battery, and a crash happens only when the battery reaches 0.
Drone watch allows a move only if the battery left after it still covers the flight home in clear weather, plus 1% to land.
When the weather makes a move too expensive, the verdict is `Hold`: the drone waits where it is until the weather improves.
So a drone can always get home by moving only when the weather allows.

### One-way trips

An order no drone can return from, but one can reach, is flown one-way when the `ONE_WAY_TRIPS` drone rule is enabled. The drone delivers and stays parked at its last stop.
One-way trips are planned after round trips, and only once every order has arrived. Drone watch allows a one-way move only if the battery left after it covers the rest of the way in clear weather plus 1%; otherwise the drone holds.
The rule's threshold is the most drones that may be parked (empty: no limit).

Raising the `PF_SAFE_RETURN` and `IF_SAFE_RETURN` thresholds to 2 makes every flight storm-proof without holding, at the cost of reach.

### The two LLM tools

**Order parser** (`src/services/llm_order_parser.service.ts`): raw order text in, structured order out.
It calls the framework's LLM service (`BDFLLMService` from `@bd-framework/bdf-ai-core`, AWS Bedrock, Claude Sonnet 4.6), the same way bde-oracle-service does.

- It reads a system row or free text, such as "2 kg of insulin to sector (4, -7), needed urgently".
- Rules take precedence over the model. When the input is a system row, the row's own mass, destination and tag are kept, and anything the model read differently is noted on the order (`structured_json.note`).
- When the model cannot be reached, the rule parser's reading is used, so a mission never stops on the LLM.
- Each distinct order text is sent once per backend run; repeats come from a cache.

Turn it on with `ORDER_PARSER=llm` and the three `LLM_BEDROCK_*` values. Without it the rule parser in `src/logic/agents/tools.ts` is used.

| Method | Path | What it does |
|---|---|---|
| POST | `/1.0.0/tools/order-parser` | `{ raw_input }`: returns the structured order and the time taken. 422 when the order cannot be read. |
| GET | `/1.0.0/tools/order-parser` | The parser in use, and the LLM call, failure, cache and token counts since the backend started. |

**Crash predictor** (`src/services/llm_crash_predictor.service.ts`): the chance a drone runs out of battery on the rest of its route. Drone watch's `PF_LLM_CRASH_RISK` and `IF_LLM_CRASH_RISK` rules compare it with their threshold.

- The battery arithmetic is done in code and given to the model. The model judges what is uncertain: the weather turning during the flight.
- Clear-cut cases never reach the model: battery that covers the route in a storm is 0, battery that does not cover it in the current weather is 1.
- Drone watch asks it only when the mandatory rules already allow the flight, since they take precedence.
- Situations that are nearly the same (drone type, weather, battery to 5%, route need to 5%, flight time to 2 ticks) share one answer for the life of the backend.
- When the model cannot be reached, or after `CRASH_PREDICTOR_MAX_CALLS` calls (default 400), the margin formula (`MarginCrashPredictor` in `tools.ts`) is used.

Turn it on with `CRASH_PREDICTOR=llm`. Each new situation costs a model call of 2 to 5 seconds, so the first mission after a backend start is slow and later ones are fast.

| Method | Path | What it does |
|---|---|---|
| POST | `/1.0.0/tools/crash-predictor` | `{ drone: { type, speed, discharge }, battery, position, stops, weather }`: returns `probability` and `reason`. |
| GET | `/1.0.0/tools/crash-predictor` | The predictor in use and its call, cache and token counts. |

## Tables

| Table | Owner | Notes |
|---|---|---|
| `drone` | Drone | Drone facts and current condition only. Audit log on. |
| `delivery_order` | Order manager | Raw input kept before parsing, status with a timestamp per status. Audit log on. |
| `mission` | Clock | One simulation run: config, tick, weather, scores. |
| `mission_order` | Order manager | Priority score and score breakdown per order per mission; `deliverable` false when no drone can deliver it. |
| `trip` | Trip planner | One flight of a drone from the hub and back, with one or more orders. |
| `order_assignment` | Trip planner / drone | One order on one trip: its stop sequence and how it ended. |
| `drone_watch_audit` | Drone watch | Every drone to drone watch call. Append-only. |
| `order_rule` | Config | `CategoryScore` (category + score), `DroneCapability` (drone type + max mass + max distance), `TripBatching` (max stops + max detour + max angle). |
| `drone_rule` | Config | Pre-flight and in-flight checks: mandatory or advisory, threshold, action on fail, optional drone type. |

Order status: `Pending` -> `Dispatched` (on a trip) -> `InFlight` (took off) -> `Completed`.
`Returned` when drone watch turned the trip back; the order stays on that drone and flies again. `Rejected` when no drone can deliver it.

## API

GraphQL at `<BASE_URL>/graphql`. Every table has `Create`, `Update`, `Delete` (soft: sets `active` false), `Get` and `Search`.
`drone` and `delivery_order` also have `BulkCreate`, which skips rows already stored so a load can be re-run.
`drone_watch_audit` has only `Create`, `Get` and `Search`.

Auth is open for the demo. Send `x-actor: <agent name>` to name the caller.

## Simulation endpoints (REST)

Under `<BASE_URL>/1.0.0/simulation`. The backend talks to the simulation API (`sim_api` in the hackathon repo, default `http://127.0.0.1:8100`).

| Method | Path | What it does |
|---|---|---|
| POST | `/import` | `{ dataset, drones?, orders? }`: pulls the sim's drones, its orders, or both (the default) into `drone` and `delivery_order`. Orders are stored as raw input only. Rows already stored are skipped. |
| POST | `/clear` | Stops any mission still marked Running, then removes every drone and order and the per-mission rows that point at them (mission orders, trips, assignments, drone watch audit). Mission rows and their scores are kept. |
| POST | `/orders/generate` | `{ count, max_mass_kg, max_distance, last_tick, notes }`, all optional: the LLM (Sonnet, through bdf-ai-core) writes that many orders within the limits, 20 per call and 4 calls at a time. Every order is checked against the limits; gaps are filled at random and reported in `note`. The orders are stored as raw rows with references above 9000. Returns `orders_created`, `generated_by` (llm, mixed or random), token counts and `took_ms`. |
| POST | `/missions` | `{ mission_name, seed, max_ticks, dataset?, drone_ids?, order_ids?, drone_count?, order_count? }`: starts a mission on the database's drones and orders, so drones and orders added by hand fly too. With `dataset`, only that dataset's rows (imported first if missing); without it, every active drone and order. `drone_ids` / `order_ids` keep only those rows; the counts then take the first N. The simulator is given exactly these drones and orders, the chosen rows are reset, the enabled rules are loaded, and the tick-0 state is returned. An order must have a whole-number reference and a row with mass, x, y and request_tick. |
| POST | `/missions/:mission_id/tick` | No body. Runs one tick as described above. Returns the events, the sim state and `decisions`: trips planned, actions sent, and every drone watch call that was not allowed as asked. |
| GET | `/missions/:mission_id/weather` | The weather the next tick's actions fly in. |
| GET | `/missions/:mission_id/state` | The sim's live state. |
| GET | `/missions/:mission_id/report` | The sim's scores. |

A mission ends (`Completed`) when the sim finishes, at its last tick. When every order is delivered or rejected and every drone is home, parked or lost, the tick's `decisions.nothing_left` is true and the mission keeps ticking; the dashboard shows a warning. `decisions.parked_drones` lists the drones left at the last stop of a one-way trip.

A tick answers as soon as the simulator has stepped. What it changed joins a queue, and each database round stores every tick that queued up during the round before: the order, trip and assignment writes in tick order, then one insert of the drone watch records, one update of the drones (each drone's latest state only) and one of the mission row. `decisions.ticks_to_store` shows how many ticks are still to store. The mission's last tick waits for the queue to empty, so a finished mission is fully stored.

`decisions.rejected_orders` lists every rejected order with its reason. It is sent on ticks where the list changed and on every 50th tick; the dashboard keeps the last one and leaves those orders off the map.

A drone is at the hub only at exactly (0, 0), the simulator's own test for PICKUP and CHARGE. If a write fails, `decisions.store_error` carries it and the last tick fails with it.

A mission's planning state is held in memory, like the simulator's own mission. If the backend restarts mid-mission, the tick returns 410 and a new mission must be started.

## Environment

Create `.env.<ENV>` (ignored by git):

```
ENV=dev
SERVER=local
SERVICE_NAME=bdp-kovai-application-service
PORT=4000
BASE_URL=/kovai
DB_HOST=localhost
DB_PORT=5432
DB_USER_NAME=
DB_PASSWORD=
DB_MAIN_DATABASE=kovai
DB_SCHEMA=public
ALLOW_ALL_CORS=true
SIM_API_URL=http://127.0.0.1:8100
ORDER_PARSER=rule
CRASH_PREDICTOR=margin
LLM_BEDROCK_REGION=
LLM_BEDROCK_IAM_KEY=
LLM_BEDROCK_IAM_SECRET=
```

## Run

```
npm install
ENV=dev npm run create-tables
ENV=dev npm run create-default-rules
ENV=dev npm start
```

## Scripts

| Script | What it does |
|---|---|
| `node scripts/run-mission-offline.js` | A whole mission through the managers against the sim, no database. Options: `--dataset sample`, `--seed 7`, `--safe 2`, `--reserve 0`, `--risk 1`, `--stops 1`, `--detour 8`, `--angle 60`, `--one-way off` or `--one-way 20`, `--llm-predictor`, `--verbose`. |
| `node scripts/smoke-test.js` | A mission through the backend, then reads the tables back. `--dataset full` for 100 drones and 200 orders. |
| `node scripts/sim-client-log.js` | Calls each sim client method once and prints every request and response. |

## Default rules

Order rules: Medical 100, Urgent 80, Express 60, Fragile 40, Standard 20.
Drone capability: Speedster 2 kg / 25 units, Standard 5 kg / 16.6 units, Heavy 10 kg / 10 units (round trip on a full battery in clear weather).
Trip batching: at most 3 stops, each within 45 degrees of the first and adding at most 6 units.

Drone rules: see `src/bdp-kovai-data/repository/pg_init/default_rules.data.ts`.
Reserve thresholds are 0, the crash-risk limits are 1, and `ONE_WAY_TRIPS` is on with no cap: the settings that delivered the most with no crash.

`npm run create-default-rules` adds missing rules and leaves stored ones alone. `npm run reset-default-rules` also sets every stored default rule back to these values and switches it on.

## Measured (offline run, full dataset, default rules)

| Seed | Delivered | Crashes | Efficiency | Finished at tick |
|---|---|---|---|---|
| 42 | 146 / 200 | 0 | 0.26 | 1000 |
| 7 | 144 / 200 | 0 | 0.26 | 1000 |
| 99 | 146 / 200 | 0 | 0.31 | 1000 |

The organisers' baseline on seed 42: 84 delivered, 16 crashes, efficiency 0.26.
74 orders are flown as round trips. 107 more can be reached but not returned from: they are flown one-way and the drone stays parked at its last stop (about 63 drones). 19 are beyond any drone that can carry them and are rejected at intake.
The fleet's ceiling is 148: 67 far orders weigh over 5 kg and there are 34 Heavy drones.

| Setting | Delivered | Parked | Efficiency |
|---|---|---|---|
| Defaults | 146 | 63 | 0.26 |
| `--one-way 20` | 98 | 20 | 0.31 |
| `--one-way off` | 74 | 0 | 0.35 |
| `--one-way off --reserve 10 --risk 0.9` (the earlier defaults) | 62 | 0 | 0.36 |

The defaults were chosen by running these across seeds 42, 7, 99, 2024 and 5; none crashed a drone. Wider trip batching changed the result by one order at most.
