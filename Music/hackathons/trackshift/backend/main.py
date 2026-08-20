"""
TrackShift FastAPI Backend
WebSocket streaming + REST endpoints for race control, recommendations, and what-if scenarios.
"""
import asyncio
import json
from typing import Optional

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from simulator import RaceSimulator
from decision_engine import DecisionEngine
from compliance import ComplianceChecker

# ─── App ──────────────────────────────────────────────────────────────────────
app = FastAPI(title="TrackShift AI", version="1.0.0", description="AI Motorsport Intelligence Platform")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Singletons ───────────────────────────────────────────────────────────────
sim    = RaceSimulator()
engine = DecisionEngine()
checker = ComplianceChecker()


# ─── WebSocket Manager ────────────────────────────────────────────────────────
class WSManager:
    def __init__(self):
        self.connections: list[WebSocket] = []

    async def connect(self, ws: WebSocket):
        await ws.accept()
        self.connections.append(ws)

    def disconnect(self, ws: WebSocket):
        if ws in self.connections:
            self.connections.remove(ws)

    async def broadcast(self, data: dict):
        dead = []
        for ws in self.connections:
            try:
                await ws.send_json(data)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(ws)


ws_manager = WSManager()


# ─── Request Models ───────────────────────────────────────────────────────────
class ControlRequest(BaseModel):
    action: str                    # start | pause | reset | set_mode | advance
    mode: Optional[str] = None


class WhatIfRequest(BaseModel):
    battery_pct:    Optional[float] = None
    gap_ahead:      Optional[float] = None
    laps_remaining: Optional[int]   = None
    drs_available:  Optional[bool]  = None
    rival_mode:     Optional[str]   = None


# ─── Helpers ──────────────────────────────────────────────────────────────────
def _full_state() -> dict:
    race_state = sim.get_race_state()
    rec        = engine.recommend(race_state)
    compliance = checker.check(race_state, rec)
    return {"race": race_state, "recommendation": rec, "compliance": compliance}


# ─── REST Endpoints ───────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"status": "TrackShift AI online", "version": "1.0.0"}


@app.get("/race/state")
def get_state():
    return _full_state()


@app.post("/race/control")
def control(req: ControlRequest):
    global sim

    if req.action == "start":
        sim.running = True
        sim.paused  = False
    elif req.action == "pause":
        sim.paused = not sim.paused
    elif req.action == "reset":
        sim = RaceSimulator()
        sim.running = False
    elif req.action == "advance":
        sim.advance_lap()
    elif req.action == "set_mode" and req.mode:
        ok = sim.set_player_mode(req.mode)
        return {"success": ok, "mode": sim.get_player().mode}

    return {"action": req.action, "running": sim.running, "paused": sim.paused}


@app.post("/scenario/what-if")
def what_if(req: WhatIfRequest):
    """Compute a recommendation for a custom, user-defined scenario."""
    # Deep-copy current race state and patch with user overrides
    state = sim.get_race_state()

    if req.battery_pct is not None:
        state["player_car"]["battery_pct"] = max(1.0, min(100.0, req.battery_pct))
    if req.gap_ahead is not None:
        state["player_car"]["gap_ahead"] = req.gap_ahead
    if req.laps_remaining is not None:
        state["lap"] = max(0, state["total_laps"] - req.laps_remaining)
    if req.drs_available is not None:
        state["player_car"]["drs_active"] = req.drs_available
    if req.rival_mode is not None:
        state["rival_car"]["deployment_mode"] = req.rival_mode

    rec        = engine.recommend(state)
    compliance = checker.check(state, rec)

    return {
        "recommendation": rec,
        "compliance": compliance,
        "scenario": {
            "battery_pct":    state["player_car"]["battery_pct"],
            "gap_ahead":      state["player_car"]["gap_ahead"],
            "laps_remaining": req.laps_remaining or (state["total_laps"] - state["lap"]),
            "drs_available":  state["player_car"]["drs_active"],
            "rival_mode":     state["rival_car"]["deployment_mode"],
        },
    }


# ─── WebSocket Endpoint ───────────────────────────────────────────────────────
@app.websocket("/ws/telemetry")
async def telemetry_ws(websocket: WebSocket):
    await ws_manager.connect(websocket)

    # Send initial state immediately
    try:
        await websocket.send_json({"type": "connected", **_full_state()})
    except Exception:
        ws_manager.disconnect(websocket)
        return

    try:
        while True:
            # Non-blocking receive for client commands
            try:
                raw = await asyncio.wait_for(websocket.receive_text(), timeout=0.08)
                cmd = json.loads(raw)

                action = cmd.get("action", "")
                if action == "advance" and not sim.finished:
                    sim.advance_lap(player_mode=cmd.get("mode"))
                elif action == "set_mode":
                    sim.set_player_mode(cmd.get("mode", "BALANCED"))
                elif action == "reset":
                    sim.reset()
                elif action == "start":
                    sim.running = True
                    sim.paused  = False
                elif action == "pause":
                    sim.paused = not sim.paused

            except asyncio.TimeoutError:
                pass
            except Exception:
                pass

            # Auto-advance when running
            if sim.running and not sim.paused and not sim.finished:
                sim.advance_lap()

            # Broadcast state
            payload = {"type": "race_update", **_full_state()}
            try:
                await websocket.send_json(payload)
            except Exception:
                break

            await asyncio.sleep(1.2)   # ~1 lap per 1.2 seconds

    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)
