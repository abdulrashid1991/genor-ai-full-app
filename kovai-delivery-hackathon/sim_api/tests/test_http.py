"""
HTTP checks for the simulation API. Needs the packages in sim_api/requirements.txt.
Run from the repo root:  python -m sim_api.tests.test_http
"""

import contextlib
import io
import sys

from fastapi.testclient import TestClient

from sim_api.app import app

client = TestClient(app)


def check(condition, message):
    if not condition:
        print("FAILED:", message)
        sys.exit(1)


def main():
    check(client.get("/health").json()["status"] == "ok", "health")

    fleet = client.get("/fleet", params={"dataset": "full"}).json()
    orders = client.get("/orders", params={"dataset": "full"}).json()
    check(fleet["count"] == 100 and orders["count"] == 200, "full dataset counts")
    check(client.get("/fleet", params={"dataset": "nope"}).status_code == 400, "unknown dataset is a 400")

    created = client.post("/missions", json={"dataset": "full", "drone_count": 10, "order_count": 20})
    check(created.status_code == 201, f"create mission: {created.text}")
    state = created.json()
    mission_id = state["mission"]["mission_id"]
    check(len(state["drones"]) == 10 and state["mission"]["order_count"] == 20, "mission size")
    check(state["drones"]["Drone_000"]["pos"] == [0, 0], "positions come back as [x, y]")

    check(client.get(f"/missions/{mission_id}/weather").json()["weather"] == "CLEAR", "weather at tick 0")

    # Step until an order is released, then pick it up.
    with contextlib.redirect_stdout(io.StringIO()):
        while not state["pending_orders"]:
            state = client.post(f"/missions/{mission_id}/step", json={"actions": {}}).json()["state"]
        order = state["pending_orders"][0]
        drone = next(name for name, d in state["drones"].items() if d["capacity"] >= order["mass"])
        result = client.post(f"/missions/{mission_id}/step", json={"actions": {drone: {"action": "PICKUP", "params": {"order_id": order["id"]}}}}).json()
    check(any(e["type"] == "PICKED_UP" for e in result["events"]), f"pickup event: {result['events']}")
    check(any(o["id"] == order["id"] for o in result["state"]["in_flight_orders"]), "order shows as in flight")

    bad = client.post(f"/missions/{mission_id}/step", json={"actions": {drone: {"action": "FLY", "params": {}}}}).json()
    check(any("action must be one of" in w for w in bad["warnings"]), "bad action is warned about")

    report = client.get(f"/missions/{mission_id}/report").json()
    check(report["drone_count"] == 10 and "efficiency_score" in report, "report")

    check(client.delete(f"/missions/{mission_id}").status_code == 204, "delete")
    check(client.get(f"/missions/{mission_id}/state").status_code == 404, "deleted mission is a 404")
    print("HTTP endpoints: OK")


if __name__ == "__main__":
    main()
