"""
Mission core for the simulation API.

Wraps the organisers' engine (src/simulation/kovai_engine.py) without changing it, and reproduces the
loop in run_mission.py one tick per call:

    for t in range(max_ticks):
        inject orders whose request_tick == t
        state = sim.get_state()            <- what the agents see for tick t
        actions = agent.decide(state)
        weather = "STORMY" if 100 <= t <= 150 else None
        sim.step(actions, weather)

Create a mission  -> orders for tick 0 are injected, the tick-0 state is returned.
Step a mission    -> the actions for tick t are applied, t moves on, the next tick's orders are injected,
                     and the state for the new tick is returned.

Standard library only, so it runs and tests without the web packages.
"""

import math
import random
import threading
import uuid
from pathlib import Path

from src.simulation.kovai_engine import KovaiSim
from run_mission import load_fleet, load_orders

REPO_ROOT = Path(__file__).resolve().parent.parent
DATASETS = {
    "full": (REPO_ROOT / "data" / "fleet.csv", REPO_ROOT / "data" / "orders.csv"),
    "sample": (REPO_ROOT / "data" / "sample" / "fleet_sample.csv", REPO_ROOT / "data" / "sample" / "orders_sample.csv"),
}
VALID_ACTIONS = {"MOVE", "PICKUP", "DELIVER", "CHARGE"}
HUB = (0, 0)

# The engine draws its random weather from Python's global random. Each mission keeps its own random
# state and swaps it in under this lock, so missions do not disturb each other's weather sequence.
_ENGINE_LOCK = threading.Lock()


class SimApiError(Exception):
    def __init__(self, message, status_code=400):
        super().__init__(message)
        self.status_code = status_code


def load_dataset(dataset):
    if dataset not in DATASETS:
        raise SimApiError(f"Unknown dataset '{dataset}'. Use one of: {', '.join(DATASETS)}")
    fleet_path, orders_path = DATASETS[dataset]
    return load_fleet(str(fleet_path)), load_orders(str(orders_path))


def load_raw_orders(dataset):
    """The orders CSV rows exactly as written, column names and all, keyed by order_id."""
    import csv

    if dataset not in DATASETS:
        raise SimApiError(f"Unknown dataset '{dataset}'. Use one of: {', '.join(DATASETS)}")
    with open(DATASETS[dataset][1], mode="r", newline="") as f:
        return {int(row["order_id"]): dict(row) for row in csv.DictReader(f)}


def _jsonable(value):
    """Tuples become lists so the response is plain JSON."""
    if isinstance(value, dict):
        return {k: _jsonable(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [_jsonable(v) for v in value]
    return value


class Mission:
    def __init__(self, fleet, orders, seed=42, max_ticks=1000, storm_from=100, storm_to=150, mission_id=None):
        self.mission_id = mission_id or str(uuid.uuid4())
        self.fleet = fleet
        self.orders = orders
        self.seed = seed
        self.max_ticks = max_ticks
        self.storm_from = storm_from
        self.storm_to = storm_to
        self.tick = 0
        self.finished = False
        self.finish_reason = None

        with _ENGINE_LOCK:
            saved = random.getstate()
            random.seed(seed)
            self.sim = KovaiSim(fleet_config=fleet)
            self.rng_state = random.getstate()
            random.setstate(saved)
        self._inject_orders(self.tick)

    # ----- reads -----

    def state(self):
        """The engine's own state, plus the orders being carried and the mission clock. Read-only."""
        state = self.sim.get_state()
        state["in_flight_orders"] = [
            {"id": o["id"], "text": o["text"], "mass": o["mass"], "destination": o["destination"], "drone": o.get("drone")}
            for o in self.sim.orders
            if o["status"] == "PICKED_UP"
        ]
        state["mission"] = self.summary()
        return state

    def weather(self):
        """The weather the next step's actions fly in: the engine applies actions before it changes the weather."""
        return {"tick": self.tick, "weather": self.sim.weather}

    def summary(self):
        return {
            "mission_id": self.mission_id,
            "tick": self.tick,
            "max_ticks": self.max_ticks,
            "drone_count": len(self.fleet),
            "order_count": len(self.orders),
            "released_orders": sum(1 for o in self.orders if o["tick"] <= self.tick),
            "finished": self.finished,
            "finish_reason": self.finish_reason,
        }

    def report(self):
        stats = self.sim.get_state()["stats"]
        crashed = sorted(name for name, d in self.sim.drones.items() if d.status == "CRASHED")
        delivered = stats["deliveries"]
        return {
            **self.summary(),
            "deliveries": delivered,
            "service_level": round(delivered / max(1, len(self.orders)), 4),
            "distance_traveled": stats["distance_traveled"],
            "battery_used": stats["battery_used"],
            "efficiency_score": round(stats["distance_traveled"] / max(1, stats["battery_used"]), 2),
            "crashes": len(crashed),
            "crashed_drones": crashed,
        }

    # ----- the clock -----

    def step(self, actions):
        if self.finished:
            raise SimApiError(f"Mission has finished ({self.finish_reason})", status_code=409)

        clean_actions, warnings = self._validate(actions or {})
        weather = "STORMY" if self.storm_from <= self.tick <= self.storm_to else None
        before = self._snapshot_for_events()

        with _ENGINE_LOCK:
            saved = random.getstate()
            random.setstate(self.rng_state)
            try:
                self.sim.step(actions=clean_actions, weather_override=weather)
            finally:
                self.rng_state = random.getstate()
                random.setstate(saved)

        events = self._events(before, clean_actions)
        applied_tick = self.tick

        delivered_all = self.sim.get_state()["stats"]["deliveries"] == len(self.orders) and all(d.current_load == 0 for d in self.sim.drones.values())
        self.tick += 1
        if delivered_all:
            self.finished, self.finish_reason = True, "all_orders_delivered"
        elif self.tick >= self.max_ticks:
            self.finished, self.finish_reason = True, "max_ticks_reached"
        if not self.finished:
            self._inject_orders(self.tick)

        return {"applied_tick": applied_tick, "events": events, "warnings": warnings, "state": self.state()}

    # ----- helpers -----

    def _inject_orders(self, tick):
        for order in self.orders:
            if order["tick"] == tick:
                self.sim.inject_order(order["id"], order["text"], order["mass"], order["dest"])

    def _validate(self, actions):
        """Accepts actions in the engine's own shape. MOVE targets arriving as JSON lists become tuples,
        because the engine compares positions with (0, 0) and a list never equals a tuple."""
        clean, warnings = {}, []
        for drone_id, act in actions.items():
            if drone_id not in self.sim.drones:
                warnings.append(f"{drone_id}: no such drone in this mission, ignored")
                continue
            if not isinstance(act, dict) or act.get("action") not in VALID_ACTIONS:
                warnings.append(f"{drone_id}: action must be one of {sorted(VALID_ACTIONS)}, ignored")
                continue
            params = dict(act.get("params") or {})
            if act["action"] == "MOVE":
                target = params.get("target")
                if not isinstance(target, (list, tuple)) or len(target) != 2:
                    warnings.append(f"{drone_id}: MOVE needs params.target as [x, y], ignored")
                    continue
                params["target"] = (float(target[0]), float(target[1]))
            if act["action"] == "PICKUP":
                if "order_id" not in params:
                    warnings.append(f"{drone_id}: PICKUP needs params.order_id, ignored")
                    continue
                params["order_id"] = int(params["order_id"])
            clean[drone_id] = {"action": act["action"], "params": params}
        return clean, warnings

    def _snapshot_for_events(self):
        return {
            "orders": {o["id"]: (o["status"], o.get("drone")) for o in self.sim.orders},
            "drones": {name: (d.status, d.battery, d.position) for name, d in self.sim.drones.items()},
        }

    def _events(self, before, actions):
        events = []
        for o in self.sim.orders:
            old_status = before["orders"].get(o["id"], (None, None))[0]
            if old_status == o["status"]:
                continue
            if o["status"] == "PICKED_UP":
                events.append({"type": "PICKED_UP", "order_id": o["id"], "drone": o.get("drone")})
            elif o["status"] == "DELIVERED":
                events.append({"type": "DELIVERED", "order_id": o["id"], "drone": o.get("drone")})
        for name, d in self.sim.drones.items():
            old_status, old_battery, old_pos = before["drones"][name]
            if d.status == "CRASHED" and old_status != "CRASHED":
                events.append({"type": "CRASHED", "drone": name, "position": d.position})
            act = actions.get(name)
            if act and act["action"] == "PICKUP" and not any(e.get("drone") == name and e["type"] == "PICKED_UP" for e in events):
                events.append({"type": "PICKUP_REFUSED", "drone": name, "order_id": act["params"]["order_id"]})
            if act and act["action"] == "MOVE" and d.status != "CRASHED" and d.position == act["params"]["target"] and old_pos != d.position:
                events.append({"type": "ARRIVED", "drone": name, "position": d.position})
            if act and act["action"] == "CHARGE" and d.battery == old_battery and d.position != HUB:
                events.append({"type": "CHARGE_REFUSED", "drone": name, "reason": "not at the hub"})
        return events


def _custom_fleet(rows):
    """The caller's drones, checked and shaped as load_fleet returns them."""
    fleet, seen = [], set()
    for d in rows:
        name = str(d.get("name") or "").strip()
        if not name or name in seen:
            raise SimApiError(f"Drone names must be present and unique: '{name}'")
        seen.add(name)
        try:
            capacity, speed, discharge = float(d["capacity"]), float(d["speed"]), float(d["discharge_rate"])
        except (KeyError, TypeError, ValueError):
            raise SimApiError(f"Drone '{name}' needs numeric capacity, speed and discharge_rate")
        if capacity <= 0 or speed <= 0 or discharge <= 0:
            raise SimApiError(f"Drone '{name}': capacity, speed and discharge_rate must be above 0")
        fleet.append({"name": name, "type": str(d.get("type") or ""), "capacity": capacity, "speed": speed, "discharge_rate": discharge})
    return fleet


def _custom_orders(rows):
    """The caller's orders, checked and shaped as load_orders returns them."""
    orders, seen = [], set()
    for o in rows:
        try:
            order_id = int(o["id"])
            mass = float(o["mass"])
            dest = (float(o["dest"][0]), float(o["dest"][1]))
            tick = int(o.get("tick") or 0)
        except (KeyError, IndexError, TypeError, ValueError):
            raise SimApiError(f"Order {o.get('id')} needs an integer id, a numeric mass and a dest of [x, y]")
        if order_id in seen:
            raise SimApiError(f"Order ids must be unique: {order_id}")
        if mass <= 0 or tick < 0:
            raise SimApiError(f"Order {order_id}: mass must be above 0 and tick 0 or more")
        seen.add(order_id)
        orders.append({"id": order_id, "text": str(o.get("text") or ""), "mass": mass, "dest": dest, "tick": tick})
    return orders


class MissionStore:
    """Missions held in this process's memory. Restarting the server ends them."""

    def __init__(self):
        self._missions = {}
        self._lock = threading.Lock()

    def create(self, dataset="full", drone_count=None, order_count=None, drone_names=None, order_ids=None, seed=42, max_ticks=1000, storm_from=100, storm_to=150, fleet=None, orders=None):
        """A mission on a dataset, or on the caller's own drones and orders: `fleet` and `orders`, when given,
        replace the dataset's (rows shaped as load_fleet and load_orders return them)."""
        custom_fleet, custom_orders = fleet, orders
        if custom_fleet is not None and custom_orders is not None:
            fleet, orders = [], []
        else:
            fleet, orders = load_dataset(dataset)
        if custom_fleet is not None:
            fleet = _custom_fleet(custom_fleet)
        elif drone_names:
            unknown = set(drone_names) - {d["name"] for d in fleet}
            if unknown:
                raise SimApiError(f"Unknown drones: {sorted(unknown)}")
            fleet = [d for d in fleet if d["name"] in set(drone_names)]
        elif drone_count:
            fleet = fleet[:drone_count]
        if custom_orders is not None:
            orders = _custom_orders(custom_orders)
        elif order_ids:
            unknown = set(order_ids) - {o["id"] for o in orders}
            if unknown:
                raise SimApiError(f"Unknown orders: {sorted(unknown)}")
            orders = [o for o in orders if o["id"] in set(order_ids)]
        elif order_count:
            orders = orders[:order_count]
        if not fleet or not orders:
            raise SimApiError("A mission needs at least one drone and one order")

        mission = Mission(fleet, orders, seed=seed, max_ticks=max_ticks, storm_from=storm_from, storm_to=storm_to)
        with self._lock:
            self._missions[mission.mission_id] = mission
        return mission

    def get(self, mission_id):
        with self._lock:
            mission = self._missions.get(mission_id)
        if mission is None:
            raise SimApiError(f"Mission {mission_id} not found", status_code=404)
        return mission

    def delete(self, mission_id):
        with self._lock:
            if self._missions.pop(mission_id, None) is None:
                raise SimApiError(f"Mission {mission_id} not found", status_code=404)

    def list(self):
        with self._lock:
            return [m.summary() for m in self._missions.values()]


def to_json(value):
    return _jsonable(value)
