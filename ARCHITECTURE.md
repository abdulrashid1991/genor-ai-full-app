# KovaiDelivery: architecture, approach and why

## The problem

The hackathon gives a simulator of 100 drones and 200 delivery orders around one hub, with weather that changes, and a simple baseline that assigns orders greedily. The task is to replace the baseline with a multi-agent system. The engine itself may not be changed. Runs are scored on efficiency, service level and crashes.

The baseline on seed 42 delivers 84 orders and crashes 16 drones.

## Our answer in one paragraph

We kept the organisers' engine exactly as it is and used it only for what it is: the physics. It moves drones, drains batteries, changes the weather and decides crashes. Every decision is made outside it, in a TypeScript backend with three owners: an **order manager**, a **drone controller** per drone, and a **drone watch** that has the final say on every action. Orders a drone can reach but not return from are flown one-way and the drone stays parked there. Their rules live in database tables, so behaviour is changed from the dashboard, not in code. An LLM is used where it reads or judges better than a formula, and never where a wrong answer could crash a drone.

Result on the full dataset: **146 delivered, 0 crashes, efficiency 0.26** on seed 42, and 144 to 146 delivered with no crash on four other seeds. Flying round trips only, the same system delivers 74 with no crash at efficiency 0.35.

## The three parts

```
 Dashboard (React)                 Backend (TypeScript, Node, Express)            Simulator (Python)
 ---------------------             ------------------------------------           ---------------------
 Setup   Live mission    GraphQL   CRUD for every table                           sim_api  (FastAPI)
 Rules   Missions       -------->  /simulation: import, clear, generate,    HTTP    create mission
                         REST        start mission, tick                  ------->  step one tick
                                   The agents: order manager, trip planner,         weather, state, report
                                     drone controller, drone watch                      |
                                   LLM tools: order parser, crash predictor,        kovai_engine.py
                                     order generator                                 (organisers' engine,
                                        |                |                            not modified)
                                   PostgreSQL        AWS Bedrock
                                   (orders, drones,  (Claude Sonnet 4.6)
                                    trips, rules,
                                    audit)
```

| Part | Folder | Built with |
|---|---|---|
| Simulator | `kovai-delivery-hackathon` | The organisers' Python engine, plus `sim_api`, a thin FastAPI layer we added |
| Backend | `server-dev/bdp-kovai-application-service` | TypeScript, Express, TypeORM, type-graphql, on the Blackdart service template |
| Dashboard | `client-dev/bdp-kovai-admindashboard` | React 19, Vite, Tailwind, Apollo, Redux Toolkit |
| Database | PostgreSQL | 9 tables |

### What we took from the Python project, and what we did not

Taken: the source data (drones and orders), the weather, and the engine that moves drones, drains battery and decides crashes.

Not taken: the baseline's decision code. All planning and safety is ours.

`sim_api` exposes the engine over HTTP without touching it: create a mission, send one tick's actions, read state and scores. It also accepts a custom fleet and custom orders, which is how drones and orders created in the dashboard fly in the real engine.

**Why:** the rule was that the engine must not be modified. Wrapping it kept that promise in the strictest way, and kept the scores honest: the numbers on the dashboard come from the organisers' own code.

## What happens in one tick

The dashboard sends only "tick". The backend does the rest.

1. **Order manager.** Each new order is read from its raw text into mass, destination and category, then given a priority score from the category rules (Medical 100, Urgent 80, Express 60, Fragile 40, Standard 20). It then asks one question: can any drone model carry this mass that far and come back? If not, the order is rejected with the reason and never attempted.
2. **Trip planner.** Waiting orders are grouped into trips, like employees into cabs. The highest-priority order starts a trip; nearby orders join while the batching rule allows (at most 3 stops, within 45 degrees of the first, adding at most 6 units). The drone model that spends the least battery per order gets the trip.
3. **Drone controller**, one per drone. It proposes one action from where the drone is and what its trip still needs: pick up, fly a leg, deliver, fly home, charge.
4. **Drone watch.** It judges every proposal against the drone rules and answers: proceed, charge first, reject, hold position, or turn back. Every call is stored.
5. The allowed actions go to the simulator. Its events update orders, trips and drones in the database.

An order whose trip was turned back stays with the same drone and flies again.

## Why no drone crashes

A crash happens only when a battery reaches zero, and a drone that does not move uses no battery. Two facts follow:

- Drone watch allows a move only if the battery left after it still covers the flight home in clear weather, plus a margin to land.
- When the weather makes a move too expensive, the answer is **hold**: the drone waits where it is until the weather improves.

"At the hub" means exactly (0, 0), as the simulator tests it: it refuses to load or charge a drone anywhere else, however close. A drone that stops a rounding error short of the hub counts as still away and gets one more move home.

So a drone can always get home by moving only when the weather allows. This is a rule that holds by construction, not a probability we tuned, which is why the result is zero crashes on every seed we ran.

## One-way trips

Only 74 of the 200 orders can be delivered by a drone that also flies home: the others are too far for a model that can carry them. A further 107 can still be reached. For those, the drone delivers and stays parked at its last stop for the rest of the mission. It is not lost and not crashed; it is simply not coming back.

- The order manager marks such an order one-way instead of rejecting it.
- One-way trips start only after every order has arrived, and round trips are always planned first, so no drone is given up while it could still do returnable work.
- A one-way drone can carry several one-way orders that lie along its way.
- Drone watch applies the same idea as for round trips: a move is allowed only if the battery left after it still covers the rest of the way in clear weather, plus a margin. Otherwise the drone holds.

This is one rule, `ONE_WAY_TRIPS`, on the Rules page. Its threshold is the most drones that may be parked; empty means no limit. Disabling it gives round trips only.

| One-way trips | Delivered | Drones parked | Efficiency |
|---|---|---|---|
| No limit (default) | 146 / 200 | 63 | 0.26 |
| At most 20 drones | 98 / 200 | 20 | 0.31 |
| Off | 74 / 200 | 0 | 0.35 |

The fleet sets the ceiling at 148: 67 of the far orders weigh over 5 kg, only a Heavy can carry them, and there are 34 Heavy drones.

## Why the design is this way

**Three owners with one referee.** The order manager wants deliveries, each drone controller wants to finish its trip, and neither is trusted with safety. Drone watch is the only one that can let an action through, and it does not care about deliveries. Keeping the goals apart means a planning mistake cannot become a crash.

**Rules in tables, not in code.** Scores, drone limits, batching and every safety check are rows in `order_rule` and `drone_rule`. Each safety check is marked mandatory or advisory, has a threshold and an action on failure. The Rules page edits them, so the trade-off between reach and safety can be tested by changing a number and running the same seed again.

**Mandatory rules outrank the LLM.** The LLM is advisory. A mandatory rule that fails stops the action whatever the model says, and the model is only asked when the mandatory rules already allow the flight.

**Reject early.** Of the 200 orders, 19 are beyond the reach of any drone model that can carry them, even one way. They are rejected at intake with the reason recorded, and never attempted. Attempting orders like these is what crashes the baseline's drones.

**Every decision is recorded.** `drone_watch_audit` holds every call to drone watch: tick, drone, action, verdict, the rule that failed, and where the answer came from. The Live page shows the ones that changed an action.

**Plain REST and GraphQL.** Every table has create, update, delete, get and search over GraphQL. The simulation and the tools are REST endpoints. The agents use the same endpoints anyone else can call, so each piece can be tested alone.

## Where the LLM is used

All calls go through the Blackdart framework's LLM service to Claude Sonnet 4.6 on AWS Bedrock.

| Tool | What it does | What protects the mission |
|---|---|---|
| Order parser | Reads an order's raw text, such as "2 kg of insulin to sector (4, -7), needed urgently", into mass, destination and category | When the input already carries structured values, those are kept and any difference is noted. If the model cannot be reached, a rule-based parser is used. |
| Crash predictor | Estimates the chance a drone runs out of battery on the rest of its route, given that the weather may turn | The battery arithmetic is done in code and handed to the model. Clear cases never reach it. Mandatory rules are checked first. A formula takes over if the model fails or after a call limit. |
| Order generator | Writes realistic test orders within limits you set, for the Setup page | Every order is checked against the limits. Gaps are filled at random and reported. |

The parser and the predictor are switched on with `ORDER_PARSER=llm` and `CRASH_PREDICTOR=llm` in the backend's `.env.dev`. Without them the mission runs on rules alone, so a mission never depends on the model being reachable.

**Why this split:** reading free text and writing varied orders are things a language model does well. Battery arithmetic is not, so code does it. A wrong guess in parsing costs one order; a wrong guess in safety costs a drone, so safety never rests on the model.

## Data model

| Table | What it holds |
|---|---|
| `drone` | The drone's facts and its current condition |
| `delivery_order` | The raw order as received, the parsed order, and its status with a time per status |
| `mission` | One run: its settings, tick, weather and scores |
| `mission_order` | An order's priority score in a mission, and whether any drone can deliver it |
| `trip` | One flight of a drone from the hub and back, with one or more orders |
| `order_assignment` | One order on one trip: its stop number and how it ended |
| `drone_watch_audit` | Every drone watch decision. Append-only. |
| `order_rule` | Category scores, drone capability, trip batching |
| `drone_rule` | The pre-flight and in-flight safety checks |

Order status: Pending, Dispatched (on a trip), InFlight, Completed. Returned when drone watch turned the trip back. Rejected when no drone can deliver it.

## Results

Full dataset (100 drones, 200 orders), default rules.

| Seed | Delivered | Crashes | Efficiency |
|---|---|---|---|
| 42 | 146 / 200 | 0 | 0.26 |
| 7 | 144 / 200 | 0 | 0.26 |
| 99 | 146 / 200 | 0 | 0.31 |
| Baseline, seed 42 | 84 / 200 | 16 | 0.26 |

Medical orders: 37 of 43 delivered on every seed; the other 6 are among the 19 no drone can reach.

How the defaults were chosen: we ran the full dataset across seeds while changing the reserve, the crash-risk limit, the batching limits and the one-way cap. The most deliveries with no crash came from no extra reserve on top of the landing margin, the advisory crash-risk limit at 1, and one-way trips with no cap. Wider batching (more stops, larger detours) changed the result by one order at most, so the batching defaults were kept.

## Trade-offs and limits

- **One-way trips give up drones.** 63 of the 100 drones end the mission parked away from the hub, and efficiency falls from 0.35 to 0.26 because one-way drones also fly in wind when their battery allows. The cap on the Rules page sets this trade.
- **A returned order stays with its drone.** Handing it to another free drone is not built.
- **A mission in flight lives in memory**, in both the backend and the simulator. Restarting either ends it; a new mission must be started. Finished missions are fully stored.
- **Database writes run behind the tick.** A tick answers as soon as the simulator has stepped. What it changed joins a queue, and each database round stores every tick that queued up during the round before: the order, trip and assignment changes in tick order, then one insert of the drone watch records, one update of the drones and one of the mission row. A clock faster than the database gets larger rounds, not a longer queue, so the last tick waits for one round at most. The cost: within a round only each drone's latest position and battery is stored, not every step.
- **The dashboard's speed is a ceiling.** It sends a tick only after the last one answered, so busy ticks run slower than the chosen speed. The Live page shows the speed really reached.
- **The LLM crash predictor is slow on first use**, 2 to 5 seconds for each new situation, so it is off by default. The formula gives the same safety.
- **No login.** Access is open for the demo.
- **One shared database.** Clearing data clears it for everyone using it.

## Where to read the code

| What | Where |
|---|---|
| The agents | `server-dev/bdp-kovai-application-service/src/logic/agents/` |
| One tick, start, clear, generate | `.../src/logic/simulation.logic.ts` |
| LLM tools | `.../src/services/llm_*.service.ts` |
| Default rules | `.../src/bdp-kovai-data/repository/pg_init/default_rules.data.ts` |
| Simulator API | `kovai-delivery-hackathon/sim_api/` |
| Dashboard pages | `client-dev/bdp-kovai-admindashboard/src/pages/` |

The backend's own `README.md` has the full endpoint list.
