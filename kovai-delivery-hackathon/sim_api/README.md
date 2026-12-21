# Simulation API

The organisers' engine (`src/simulation/kovai_engine.py`) over HTTP, unchanged. Runs locally.
One `POST /missions/{id}/step` is one tick of the loop in `run_mission.py`, so a mission driven through the API
behaves exactly like `python run_mission.py`.

## Run

From the repo root:

```
pip install -r sim_api/requirements.txt
uvicorn sim_api.app:app --port 8100 --reload
```

Interactive docs: http://localhost:8100/docs

## Endpoints

| Method | Path | What it does |
|---|---|---|
| GET | `/health` | Up check |
| GET | `/fleet?dataset=full` | The drones of a dataset (`full` or `sample`) |
| GET | `/orders?dataset=full` | Every order with its raw text and request tick, for loading the order database |
| POST | `/missions` | Starts a mission and returns the tick-0 state |
| GET | `/missions` | Missions in memory |
| GET | `/missions/{id}/state` | Drones, released pending orders, orders being carried, weather, stats, clock |
| GET | `/missions/{id}/weather` | The weather the next step's actions fly in |
| POST | `/missions/{id}/step` | Applies all drone actions for this tick, returns events, warnings and the next state |
| GET | `/missions/{id}/report` | Deliveries, service level, distance, battery, efficiency, crashes |
| DELETE | `/missions/{id}` | Ends a mission |

### Start a mission

```json
POST /missions
{ "dataset": "full", "drone_count": 100, "order_count": 200, "seed": 42, "max_ticks": 1000, "storm_from": 100, "storm_to": 150 }
```

All fields are optional; the defaults are what `run_mission.py` uses. `drone_names` and `order_ids` pick specific rows instead of counts. `fleet` (`[{name, type, capacity, speed, discharge_rate}]`) and `orders` (`[{id, text, mass, dest: [x, y], tick}]`) replace the dataset's drones and orders with your own; the backend uses these to fly what is in its database.

### Step

```json
POST /missions/{id}/step
{
  "actions": {
    "Drone_001": { "action": "PICKUP", "params": { "order_id": 1001 } },
    "Drone_002": { "action": "MOVE", "params": { "target": [-14, 14] } },
    "Drone_003": { "action": "DELIVER", "params": {} },
    "Drone_004": { "action": "CHARGE", "params": {} }
  }
}
```

The response:

```json
{
  "applied_tick": 37,
  "events": [ { "type": "PICKED_UP", "order_id": 1001, "drone": "Drone_001" } ],
  "warnings": [],
  "state": { "time": 38, "weather": "CLEAR", "drones": {}, "pending_orders": [], "in_flight_orders": [], "stats": {}, "mission": {} }
}
```

Event types: `PICKED_UP`, `DELIVERED`, `ARRIVED`, `CRASHED`, `PICKUP_REFUSED`, `CHARGE_REFUSED`.
`state` keeps the engine's own keys unchanged and adds `in_flight_orders` and `mission`.

## Engine behaviour worth knowing

- Actions are applied in the current weather; the weather changes after them. The forced storm set for ticks 100 to 150 therefore hits the actions of ticks 101 to 151.
- Pickup and charging only work at the hub `[0, 0]`. A drone at 0% battery crashes and is gone for the rest of the mission.
- Battery use depends on distance, drone type and weather only, not on the load.
- Missions live in memory: restarting the server ends them.

## Tests

```
python -m sim_api.tests.test_core    # standard library only
python -m sim_api.tests.test_http    # needs requirements.txt
```

`test_core` drives a mission with the shipped baseline agent and checks it gives the same numbers as `run_mission.py`
(84 deliveries, 16 crashes, distance 1704.48, battery 6559.27, efficiency 0.26). It also checks that two missions
running side by side keep separate weather, and that actions sent as JSON lists work.
