"""
Checks for the mission core. Standard library only.
Run from the repo root:  python -m sim_api.tests.test_core
"""

import contextlib
import io
import json
import sys

from sim_api.core import MissionStore, load_dataset, to_json
from src.agent.my_agent import KovaiAgent

# Numbers printed by `python run_mission.py` on the full dataset with the shipped baseline agent.
BASELINE_FULL = {"deliveries": 84, "distance_traveled": 1704.48, "battery_used": 6559.27, "efficiency_score": 0.26, "crashes": 16}


def run_baseline(mission, stop_at=None):
    """Drives a mission with the organisers' baseline agent, exactly as run_mission.py does."""
    agent = KovaiAgent()
    with contextlib.redirect_stdout(io.StringIO()):
        while not mission.finished and (stop_at is None or mission.tick < stop_at):
            actions = agent.decide(mission.state())
            mission.step(actions)
    return agent


def test_parity_with_run_mission():
    store = MissionStore()
    mission = store.create(dataset="full")
    run_baseline(mission)
    report = mission.report()
    for key, expected in BASELINE_FULL.items():
        assert report[key] == expected, f"{key}: got {report[key]}, run_mission.py gives {expected}"
    assert report["tick"] == 1000 and report["finish_reason"] == "max_ticks_reached"
    print("parity with run_mission.py: OK", {k: report[k] for k in BASELINE_FULL})


def test_missions_do_not_share_weather():
    """Two missions stepped in turn must each match a mission run alone."""
    store = MissionStore()
    solo = store.create(dataset="full")
    run_baseline(solo, stop_at=300)

    a, b = store.create(dataset="full"), store.create(dataset="full")
    agent_a, agent_b = KovaiAgent(), KovaiAgent()
    with contextlib.redirect_stdout(io.StringIO()):
        while a.tick < 300:
            a.step(agent_a.decide(a.state()))
            b.step(agent_b.decide(b.state()))
    assert a.report() == {**solo.report(), "mission_id": a.mission_id}
    assert b.report() == {**solo.report(), "mission_id": b.mission_id}
    print("missions keep separate weather: OK")


def test_json_actions_and_events():
    """Actions as they arrive over HTTP (lists, not tuples) still work, and events are reported."""
    store = MissionStore()
    mission = store.create(dataset="sample")
    state = to_json(mission.state())
    assert state["mission"]["tick"] == 0
    first_order = json.loads(json.dumps(mission.state()["pending_orders"]))[0] if mission.state()["pending_orders"] else None

    # Step until an order is released, then pick it up with Drone_001 and fly it there with list targets.
    while first_order is None:
        mission.step({})
        pending = mission.state()["pending_orders"]
        first_order = json.loads(json.dumps(pending[0])) if pending else None

    drone = next(name for name, d in mission.state()["drones"].items() if d["capacity"] >= first_order["mass"])
    result = mission.step({drone: {"action": "PICKUP", "params": {"order_id": first_order["id"]}}, "NoSuchDrone": {"action": "MOVE", "params": {"target": [1, 1]}}})
    assert any(e["type"] == "PICKED_UP" for e in result["events"]), result["events"]
    assert any("NoSuchDrone" in w for w in result["warnings"])

    target = first_order["destination"]
    for _ in range(200):
        result = mission.step({drone: {"action": "MOVE", "params": {"target": target}}})
        if any(e["type"] == "ARRIVED" for e in result["events"]):
            break
    result = mission.step({drone: {"action": "DELIVER", "params": {}}})
    assert any(e["type"] == "DELIVERED" for e in result["events"]), result["events"]

    for _ in range(200):
        result = mission.step({drone: {"action": "MOVE", "params": {"target": [0, 0]}}})
        if any(e["type"] == "ARRIVED" for e in result["events"]):
            break
    # A list target of [0, 0] must leave the drone at the hub so the engine lets it charge and pick up again.
    assert mission.sim.drones[drone].position == (0, 0)
    battery_before = mission.sim.drones[drone].battery
    mission.step({drone: {"action": "CHARGE", "params": {}}})
    assert mission.sim.drones[drone].battery > battery_before
    print("JSON actions, events and hub return: OK")


if __name__ == "__main__":
    load_dataset("full")
    tests = [test_parity_with_run_mission, test_missions_do_not_share_weather, test_json_actions_and_events]
    failed = 0
    for test in tests:
        try:
            test()
        except AssertionError as error:
            failed += 1
            print(f"FAILED {test.__name__}: {error}")
    sys.exit(1 if failed else 0)
