"""
Tests a running simulation API over real HTTP. Standard library only, so it runs with any Python.

Start the server first, from the repo root:
    .venv\\Scripts\\python -m uvicorn sim_api.app:app --port 8100

Then:
    python sim_api/tests/test_live.py                 # http://127.0.0.1:8100
    python sim_api/tests/test_live.py http://host:port

Covers every endpoint, the error cases, and a full mission on the sample dataset driven by a
simple dispatcher: pick up at the hub, fly, deliver, fly home, charge. It skips orders a drone cannot
reach and come back from in clear weather. Weather can still drain a drone mid-flight, so the
checks test the API, not the strategy: events, state and report must agree with each other.
"""

import json
import math
import sys
import urllib.error
import urllib.request

sys.stdout.reconfigure(line_buffering=True)

# 127.0.0.1, not localhost: on Windows localhost tries IPv6 first and uvicorn listens on IPv4 only,
# which costs 2 seconds per request.
BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8100").rstrip("/")
passed, failed = 0, 0


def call(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(BASE + path, data=data, method=method, headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as res:
            text = res.read().decode()
            return res.status, json.loads(text) if text else None
    except urllib.error.HTTPError as error:
        text = error.read().decode()
        try:
            return error.code, json.loads(text)
        except ValueError:
            return error.code, text


def check(name, condition, detail=""):
    global passed, failed
    if condition:
        passed += 1
        print(f"  PASS  {name}")
    else:
        failed += 1
        print(f"  FAIL  {name}  {detail}")


def section(title):
    print(f"\n== {title}")


def main():
    section("Server")
    try:
        status, body = call("GET", "/health")
    except urllib.error.URLError as error:
        print(f"Cannot reach {BASE}: {error.reason}. Is the server running?")
        sys.exit(2)
    check("GET /health", status == 200 and body["status"] == "ok", body)
    status, body = call("GET", "/datasets")
    check("GET /datasets lists full and sample", status == 200 and set(body["datasets"]) == {"full", "sample"}, body)

    section("Source data")
    status, fleet = call("GET", "/fleet?dataset=full")
    check("GET /fleet full: 100 drones", status == 200 and fleet["count"] == 100, fleet.get("count"))
    types = {d["type"] for d in fleet["drones"]}
    check("fleet has Speedster, Standard, Heavy", types == {"Speedster", "Standard", "Heavy"}, types)
    status, orders = call("GET", "/orders?dataset=full")
    check("GET /orders full: 200 orders", status == 200 and orders["count"] == 200, orders.get("count"))
    first = orders["orders"][0]
    check("each order carries its raw CSV row", set(first["raw"]) == {"order_id", "description", "mass", "x", "y", "request_tick"}, first.get("raw"))
    status, body = call("GET", "/fleet?dataset=nope")
    check("unknown dataset is a 400", status == 400 and "Unknown dataset" in body["error"], (status, body))

    section("Mission set-up")
    status, body = call("POST", "/missions", {"dataset": "sample", "drone_names": ["Nobody"]})
    check("unknown drone name is a 400", status == 400, (status, body))
    status, body = call("POST", "/missions", {"dataset": "full", "drone_count": 10, "order_count": 20})
    check("POST /missions with counts: 10 drones, 20 orders", status == 201 and len(body["drones"]) == 10 and body["mission"]["order_count"] == 20, status)
    call("DELETE", f"/missions/{body['mission']['mission_id']}")

    status, state = call("POST", "/missions", {"dataset": "sample", "max_ticks": 200})
    check("POST /missions sample", status == 201, (status, state))
    mission_id = state["mission"]["mission_id"]
    print(f"        mission {mission_id}")
    check("tick-0 state: 3 drones at the hub with full batteries", all(d["pos"] == [0, 0] and d["bat"] == 100 for d in state["drones"].values()), state["drones"])
    check("only orders due at tick 0 are released", sorted(o["id"] for o in state["pending_orders"]) == [2001, 2002], [o["id"] for o in state["pending_orders"]])
    status, body = call("GET", "/missions")
    check("GET /missions lists it", any(m["mission_id"] == mission_id for m in body["missions"]), body)
    status, body = call("GET", f"/missions/{mission_id}/weather")
    check("GET weather at tick 0 is CLEAR", status == 200 and body == {"tick": 0, "weather": "CLEAR"}, body)
    status, body = call("GET", f"/missions/{mission_id}/state")
    check("GET state matches the create response", status == 200 and body["mission"]["tick"] == 0, status)

    section("Bad actions are warned about, not applied")
    status, body = call("POST", f"/missions/{mission_id}/step", {"actions": {"Speedy": {"action": "FLY"}, "Ghost": {"action": "CHARGE"}, "Steady": {"action": "MOVE", "params": {}}}})
    warnings = " | ".join(body["warnings"])
    check("invalid action name warned", "Speedy" in warnings and "action must be one of" in warnings, warnings)
    check("unknown drone warned", "Ghost" in warnings, warnings)
    check("MOVE without a target warned", "Steady" in warnings and "target" in warnings, warnings)
    check("clock moved on to tick 1", body["applied_tick"] == 0 and body["state"]["mission"]["tick"] == 1, body["applied_tick"])
    status, body = call("POST", f"/missions/{mission_id}/step", {"actions": {"Speedy": {"action": "PICKUP", "params": {"order_id": 2003}}}})
    check("PICKUP of an order not yet released is refused", any(e["type"] == "PICKUP_REFUSED" for e in body["events"]), body["events"])

    section("Full mission on the sample dataset")
    state = body["state"]

    def reachable(drone, order):
        # Clear-weather out-and-back cost in battery %, against a full battery.
        return order["mass"] <= drone["capacity"] and 2 * math.dist([0, 0], order["destination"]) * drone["discharge"] <= 100

    carrying, claimed = {}, set()
    seen = {"PICKED_UP": [], "DELIVERED": [], "CRASHED": []}
    while not state["mission"]["finished"]:
        actions = {}
        for name, d in state["drones"].items():
            if d["status"] == "CRASHED":
                continue
            if d["load"] > 0:
                dest = carrying[name]
                actions[name] = {"action": "DELIVER"} if math.dist(d["pos"], dest) < 0.1 else {"action": "MOVE", "params": {"target": dest}}
            elif d["pos"] != [0, 0]:
                actions[name] = {"action": "MOVE", "params": {"target": [0, 0]}}
            elif d["bat"] < 100:
                actions[name] = {"action": "CHARGE"}
            else:
                order = next((o for o in state["pending_orders"] if o["id"] not in claimed and reachable(d, o)), None)
                if order:
                    claimed.add(order["id"])
                    carrying[name] = order["destination"]
                    actions[name] = {"action": "PICKUP", "params": {"order_id": order["id"]}}
        weather = state["weather"]  # actions apply in this tick's weather; the response carries the next tick's
        status, body = call("POST", f"/missions/{mission_id}/step", {"actions": actions})
        if status != 200:
            check("step", False, (status, body))
            break
        for event in body["events"]:
            if event["type"] in seen:
                seen[event["type"]].append(event)
                print(f"        tick {body['applied_tick']:>3}  {weather:<7} {event['type']:<10} {event.get('order_id') or '':<5} {event.get('drone', '')}")
        state = body["state"]

    unreachable = sorted(o["id"] for o in state["pending_orders"] if o["id"] not in claimed)
    print(f"        skipped as out of reach: {unreachable}")
    check("mission finished", state["mission"]["finished"] and state["mission"]["finish_reason"] in ("all_orders_delivered", "max_ticks_reached"), state["mission"])
    picked = {e["order_id"] for e in seen["PICKED_UP"]}
    delivered = {e["order_id"] for e in seen["DELIVERED"]}
    crashed = {e["drone"] for e in seen["CRASHED"]}
    check("at least one order picked up and delivered", len(delivered) > 0, seen)
    check("every delivered order was picked up first", delivered <= picked, (delivered, picked))
    lost = {o["id"] for o in state["in_flight_orders"]}
    check("every pickup ends delivered or still on a crashed drone", picked == delivered | lost, (picked, delivered, lost))
    check("in-flight orders are only on crashed drones", all(state["drones"][o["drone"]]["status"] == "CRASHED" for o in state["in_flight_orders"]), state["in_flight_orders"])
    check("CRASHED events match drone states", crashed == {n for n, d in state["drones"].items() if d["status"] == "CRASHED"}, crashed)

    status, report = call("GET", f"/missions/{mission_id}/report")
    check("GET report", status == 200, (status, report))
    check("report deliveries match DELIVERED events", report["deliveries"] == len(delivered), (report["deliveries"], len(delivered)))
    check("report service level is deliveries / orders", report["service_level"] == round(len(delivered) / 5, 2), report["service_level"])
    check("report crashes match CRASHED events", report["crashes"] == len(crashed) and set(report["crashed_drones"]) == crashed, report)
    expected_eff = round(report["distance_traveled"] / max(1, report["battery_used"]), 2)
    check("efficiency score is distance / battery", report["efficiency_score"] == expected_eff, report)
    print(f"        {report['tick']} ticks, {report['deliveries']}/5 delivered, {report['crashes']} crashed, "
          f"distance {report['distance_traveled']}, battery {report['battery_used']}%, efficiency {report['efficiency_score']}")

    status, body = call("POST", f"/missions/{mission_id}/step", {"actions": {}})
    check("stepping a finished mission is a 409", status == 409, (status, body))

    section("Clean-up")
    status, _ = call("DELETE", f"/missions/{mission_id}")
    check("DELETE mission", status == 204, status)
    status, body = call("GET", f"/missions/{mission_id}/state")
    check("deleted mission is a 404", status == 404, (status, body))

    print(f"\n{passed} passed, {failed} failed")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
