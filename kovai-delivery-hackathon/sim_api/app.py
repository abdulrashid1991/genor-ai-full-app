"""
KovaiDelivery simulation API: the organisers' engine exposed over HTTP, unchanged.

Run from the repo root:
    uvicorn sim_api.app:app --port 8100 --reload
Docs at http://localhost:8100/docs
"""

from typing import Any, Dict, List, Optional

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from sim_api.core import DATASETS, MissionStore, SimApiError, load_dataset, load_raw_orders, to_json

app = FastAPI(
    title="KovaiDelivery Simulation API",
    version="1.0.0",
    description="Wraps src/simulation/kovai_engine.py without changing it. One POST /step is one tick of run_mission.py.",
)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

store = MissionStore()


@app.exception_handler(SimApiError)
async def sim_api_error(_: Request, error: SimApiError):
    return JSONResponse(status_code=error.status_code, content={"error": str(error)})


# ----- request bodies -----


class CreateMissionBody(BaseModel):
    dataset: str = Field("full", description="full (100 drones, 200 orders) or sample (3 drones, 5 orders)")
    drone_count: Optional[int] = Field(None, ge=1, description="Take the first N drones of the dataset")
    order_count: Optional[int] = Field(None, ge=1, description="Take the first N orders of the dataset")
    drone_names: Optional[List[str]] = Field(None, description="Pick drones by name instead of drone_count")
    order_ids: Optional[List[int]] = Field(None, description="Pick orders by id instead of order_count")
    seed: int = Field(42, description="run_mission.py uses 42")
    max_ticks: int = Field(1000, ge=1)
    storm_from: int = Field(100, description="First tick of the forced STORMY window")
    storm_to: int = Field(150, description="Last tick of the forced STORMY window")
    fleet: Optional[List[Dict[str, Any]]] = Field(None, description="Your own drones instead of the dataset's: [{name, type, capacity, speed, discharge_rate}]")
    orders: Optional[List[Dict[str, Any]]] = Field(None, description="Your own orders instead of the dataset's: [{id, text, mass, dest: [x, y], tick}]")


class DroneAction(BaseModel):
    action: str = Field(..., description="MOVE, PICKUP, DELIVER or CHARGE")
    params: Dict[str, Any] = Field(default_factory=dict, description="MOVE: {target: [x, y]}. PICKUP: {order_id}. DELIVER and CHARGE: {}")


class StepBody(BaseModel):
    actions: Dict[str, DroneAction] = Field(default_factory=dict, description="Drone name to its action for this tick. Drones left out do nothing.")


# ----- source data -----


@app.get("/health")
def health():
    return {"status": "ok", "missions": len(store.list())}


@app.get("/datasets")
def datasets():
    return {"datasets": list(DATASETS)}


@app.get("/fleet")
def fleet(dataset: str = "full"):
    """The drones of a dataset, as the engine loads them."""
    drones, _ = load_dataset(dataset)
    return {"dataset": dataset, "count": len(drones), "drones": drones}


@app.get("/orders")
def orders(dataset: str = "full"):
    """Every order of a dataset as the engine loads it, plus `raw`: the CSV row exactly as written.
    For loading the order database, not for the agents: during a mission the agents only see an order
    once its tick arrives, in the mission state."""
    _, rows = load_dataset(dataset)
    raw = load_raw_orders(dataset)
    return {"dataset": dataset, "count": len(rows), "orders": [{**to_json(row), "raw": raw[row["id"]]} for row in rows]}


# ----- missions -----


@app.post("/missions", status_code=201)
def create_mission(body: CreateMissionBody):
    """Starts a mission. Orders for tick 0 are released; the response is the state the agents act on for tick 0."""
    mission = store.create(**body.model_dump())
    return to_json(mission.state())


@app.get("/missions")
def list_missions():
    return {"missions": store.list()}


@app.get("/missions/{mission_id}/state")
def mission_state(mission_id: str):
    """Drones, released pending orders, orders being carried, weather, stats and the mission clock."""
    return to_json(store.get(mission_id).state())


@app.get("/missions/{mission_id}/weather")
def mission_weather(mission_id: str):
    """The weather the next step's actions will fly in."""
    return store.get(mission_id).weather()


@app.post("/missions/{mission_id}/step")
def mission_step(mission_id: str, body: StepBody):
    """Applies every drone's action for the current tick in one engine step, moves the clock on and returns
    the events (picked up, delivered, arrived, crashed, refused), any warnings, and the state for the next tick."""
    actions = {name: act.model_dump() for name, act in body.actions.items()}
    return to_json(store.get(mission_id).step(actions))


@app.get("/missions/{mission_id}/report")
def mission_report(mission_id: str):
    """Deliveries, service level, distance, battery used, efficiency score (as run_mission.py computes it) and crashes."""
    return store.get(mission_id).report()


@app.delete("/missions/{mission_id}", status_code=204)
def delete_mission(mission_id: str):
    store.delete(mission_id)
