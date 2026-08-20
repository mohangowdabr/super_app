"""
TrackShift Race Simulator
Generates realistic lap-by-lap telemetry for a synthetic 20-lap circuit race.
10-car grid with full energy management, tyre wear physics, and rival AI.
"""
import random
import math
from typing import Optional

# ─── Circuit Definition ────────────────────────────────────────────────────────
TOTAL_LAPS = 20
CIRCUIT_NAME = "Circuit Alpha — Night Street Circuit"
BASE_LAP_TIME = 91.5  # seconds

SECTORS = [
    {"id": 1, "name": "Main Straight",      "type": "STRAIGHT",  "drs": True,  "km": 1.2},
    {"id": 2, "name": "Technical Complex",  "type": "TECHNICAL", "drs": False, "km": 1.8},
    {"id": 3, "name": "Power Exit",         "type": "STRAIGHT",  "drs": True,  "km": 1.0},
]

# ─── Deployment Modes ─────────────────────────────────────────────────────────
MODES = {
    "CONSERVE":     {"regen": 0.025, "deploy": 0.012, "speed_bonus": -0.40, "label": "Conserve",     "color": "#4fc3f7"},
    "BALANCED":     {"regen": 0.022, "deploy": 0.030, "speed_bonus":  0.00, "label": "Balanced",     "color": "#66bb6a"},
    "ATTACK":       {"regen": 0.018, "deploy": 0.062, "speed_bonus":  0.90, "label": "Attack",       "color": "#ffa726"},
    "PUSH_TO_PASS": {"regen": 0.014, "deploy": 0.130, "speed_bonus":  2.20, "label": "Push to Pass", "color": "#ef5350"},
}

# ─── Tyre Compounds ───────────────────────────────────────────────────────────
TYRES = {
    "SOFT":   {"wear_rate": 0.042, "peak_grip": 1.00, "cliff": 0.62},
    "MEDIUM": {"wear_rate": 0.026, "peak_grip": 0.93, "cliff": 0.74},
    "HARD":   {"wear_rate": 0.016, "peak_grip": 0.86, "cliff": 0.84},
}


# ─── Car Class ────────────────────────────────────────────────────────────────
class Car:
    def __init__(self, car_id, name, team, color, start_pos, tyre="MEDIUM", mode="BALANCED"):
        self.car_id = car_id
        self.name = name
        self.team = team
        self.color = color
        self.position = start_pos
        self.battery_pct = 0.82 + random.uniform(-0.06, 0.08)
        self.tyre_wear = random.uniform(0.0, 0.03)
        self.tyre_compound = tyre
        self.mode = mode
        self.gap_ahead = 0.0
        self.gap_behind = 0.0
        self.drs_active = False
        self.lap_time = BASE_LAP_TIME + random.uniform(-1.0, 1.0)
        self.best_lap = self.lap_time
        self.total_time = 0.0
        self.mode_cooldown = 0
        self.lap_times: list[float] = []
        self.incidents = 0

    # ── Physics ───────────────────────────────────────────────────────────────
    def _grip(self) -> float:
        t = TYRES[self.tyre_compound]
        w = self.tyre_wear
        cliff = t["cliff"]
        base = t["peak_grip"] - w * 0.08
        if w > cliff:
            base -= ((w - cliff) ** 1.8) * 2.4
        return max(0.35, base)

    def compute_lap_time(self) -> float:
        grip = self._grip()
        m = MODES[self.mode]
        batt_factor = 1.0 - max(0.0, 0.55 - self.battery_pct) * 0.28
        noise = random.gauss(0, 0.18)
        time = BASE_LAP_TIME / (grip * batt_factor) - m["speed_bonus"] + noise
        return max(84.0, round(time, 3))

    def advance_lap(self, override_mode: Optional[str] = None):
        if override_mode and override_mode in MODES:
            if self.mode_cooldown <= 0:
                if override_mode == "PUSH_TO_PASS":
                    self.mode_cooldown = 3
                self.mode = override_mode

        m = MODES[self.mode]
        t = TYRES[self.tyre_compound]

        # Battery
        net = m["regen"] - m["deploy"]
        self.battery_pct = max(0.04, min(1.0, self.battery_pct + net))

        # Tyre wear — battery stress increases degradation
        stress = 1.0 + max(0.0, 0.6 - self.battery_pct) * 0.5
        self.tyre_wear = min(1.0, self.tyre_wear + t["wear_rate"] * stress)

        # Cooldown
        if self.mode_cooldown > 0:
            self.mode_cooldown -= 1

        # Lap time
        self.lap_time = self.compute_lap_time()
        self.best_lap = min(self.best_lap, self.lap_time)
        self.total_time += self.lap_time
        self.lap_times.append(self.lap_time)

    def to_dict(self) -> dict:
        return {
            "car_id": self.car_id,
            "name": self.name,
            "team": self.team,
            "color": self.color,
            "position": self.position,
            "battery_pct": round(self.battery_pct * 100, 1),
            "tyre_wear_pct": round(self.tyre_wear * 100, 1),
            "tyre_compound": self.tyre_compound,
            "deployment_mode": self.mode,
            "mode_color": MODES[self.mode]["color"],
            "speed_kmh": round(278 + MODES[self.mode]["speed_bonus"] * 8, 1),
            "gap_ahead": round(self.gap_ahead, 3),
            "gap_behind": round(self.gap_behind, 3),
            "drs_active": self.drs_active,
            "lap_time": round(self.lap_time, 3),
            "best_lap": round(self.best_lap, 3),
            "total_time": round(self.total_time, 3),
            "mode_cooldown": self.mode_cooldown,
            "grip_pct": round(self._grip() * 100, 1),
            "lap_times": [round(t, 3) for t in self.lap_times],
        }


# ─── Race Simulator ───────────────────────────────────────────────────────────
GRID = [
    # car_id,  name,            team,               color,    pos, tyre,    mode
    ("P1",  "M. Verstappen",  "Red Bull Racing",    "#3671C6", 1, "MEDIUM", "BALANCED"),
    ("P2",  "L. Hamilton",    "Ferrari",            "#E8002D", 2, "MEDIUM", "ATTACK"),
    ("P3",  "C. Leclerc",     "Ferrari",            "#FF4545", 3, "SOFT",   "BALANCED"),  # PLAYER
    ("P4",  "C. Norris",      "McLaren",            "#FF8000", 4, "MEDIUM", "BALANCED"),
    ("P5",  "O. Piastri",     "McLaren",            "#FF8000", 5, "HARD",   "CONSERVE"),
    ("P6",  "G. Russell",     "Mercedes",           "#27F4D2", 6, "SOFT",   "ATTACK"),
    ("P7",  "F. Alonso",      "Aston Martin",       "#358C75", 7, "MEDIUM", "BALANCED"),
    ("P8",  "C. Sainz",       "Williams",           "#64C4FF", 8, "HARD",   "CONSERVE"),
    ("P9",  "S. Perez",       "Red Bull Racing",    "#3671C6", 9, "MEDIUM", "BALANCED"),
    ("P10", "L. Sargeant",    "Williams",           "#64C4FF",10, "HARD",   "CONSERVE"),
]

PLAYER_ID = "P3"


class RaceSimulator:
    def __init__(self):
        self.current_lap = 0
        self.total_laps = TOTAL_LAPS
        self.running = False
        self.paused = False
        self.finished = False
        self.safety_car = False
        self.drs_enabled = False
        self.current_sector = 1
        self.tick = 0
        self.race_events: list[str] = []

        self.cars: list[Car] = [Car(*cfg) for cfg in GRID]
        self._init_gaps()

    # ── Internal helpers ──────────────────────────────────────────────────────
    def _init_gaps(self):
        for i, car in enumerate(self.cars):
            car.gap_ahead = round(random.uniform(0.4, 2.8), 3) if i > 0 else -1.0
            car.gap_behind = round(random.uniform(0.4, 2.8), 3) if i < len(self.cars) - 1 else -1.0

    def _get_car(self, car_id: str) -> Car:
        for c in self.cars:
            if c.car_id == car_id:
                return c
        return self.cars[2]

    def get_player(self) -> Car:
        return self._get_car(PLAYER_ID)

    def get_rival(self) -> Car:
        """Car immediately ahead of the player."""
        player = self.get_player()
        target_pos = player.position - 1
        for c in self.cars:
            if c.position == target_pos:
                return c
        # Player is leading — return car behind
        for c in self.cars:
            if c.position == player.position + 1:
                return c
        return self.cars[1]

    def _ai_mode(self, car: Car) -> str:
        """Rival AI mode decision."""
        if car.battery_pct > 0.72 and 0 < car.gap_ahead <= 1.8 and car.mode_cooldown == 0:
            return "ATTACK"
        if car.battery_pct > 0.85 and 0 < car.gap_ahead <= 0.8 and car.mode_cooldown == 0:
            return "PUSH_TO_PASS"
        if car.battery_pct < 0.28:
            return "CONSERVE"
        if car.position == 1:
            return "BALANCED"
        return car.mode  # keep current

    def _update_positions(self):
        sorted_cars = sorted(self.cars, key=lambda c: c.total_time)
        for i, car in enumerate(sorted_cars):
            car.position = i + 1

        # Update gaps from total time deltas
        time_sorted = sorted(self.cars, key=lambda c: c.position)
        for i, car in enumerate(time_sorted):
            if i > 0:
                prev = time_sorted[i - 1]
                car.gap_ahead = round(max(0.05, car.total_time - prev.total_time), 3)
            else:
                car.gap_ahead = -1.0
            if i < len(time_sorted) - 1:
                nxt = time_sorted[i + 1]
                car.gap_behind = round(max(0.05, nxt.total_time - car.total_time), 3)
            else:
                car.gap_behind = -1.0

    def _check_drs(self):
        """Set DRS active flag for eligible cars."""
        for car in self.cars:
            in_drs_zone = self.current_sector in [1, 3]
            car.drs_active = (
                self.drs_enabled and
                in_drs_zone and
                0 < car.gap_ahead <= 1.0
            )

    def _random_events(self):
        """Inject occasional race events."""
        if 4 <= self.current_lap <= 16:
            if random.random() < 0.06:
                self.safety_car = True
                self.race_events.append(f"Lap {self.current_lap}: Safety Car deployed")
            else:
                self.safety_car = False

    # ── Public API ────────────────────────────────────────────────────────────
    def set_player_mode(self, mode: str) -> bool:
        player = self.get_player()
        if mode in MODES and player.mode_cooldown == 0:
            if mode == "PUSH_TO_PASS":
                player.mode_cooldown = 3
            player.mode = mode
            return True
        return False

    def advance_lap(self, player_mode: Optional[str] = None):
        if self.finished or self.paused:
            return

        self.current_lap += 1
        self.tick += 1
        self.current_sector = ((self.current_lap - 1) % 3) + 1
        self.drs_enabled = self.current_lap > 2
        self._random_events()

        for car in self.cars:
            if car.car_id == PLAYER_ID:
                car.advance_lap(override_mode=player_mode)
            else:
                suggested = self._ai_mode(car)
                car.advance_lap(override_mode=suggested)

        self._update_positions()
        self._check_drs()

        if self.current_lap >= self.total_laps:
            self.finished = True

    def get_race_state(self) -> dict:
        player = self.get_player()
        rival = self.get_rival()

        if self.current_lap == 0:
            phase = "STARTING"
        elif self.current_lap <= 5:
            phase = "EARLY"
        elif self.current_lap <= 12:
            phase = "MID"
        elif self.current_lap <= 17:
            phase = "LATE"
        elif self.current_lap < self.total_laps:
            phase = "FINAL"
        else:
            phase = "FINISHED"

        sector_type = {1: "STRAIGHT", 2: "TECHNICAL", 3: "STRAIGHT"}.get(self.current_sector, "STRAIGHT")

        return {
            "lap": self.current_lap,
            "total_laps": self.total_laps,
            "race_phase": phase,
            "safety_car": self.safety_car,
            "drs_enabled": self.drs_enabled,
            "tick": self.tick,
            "track": {
                "name": CIRCUIT_NAME,
                "current_sector": self.current_sector,
                "drs_zones": [True, False, True],
                "sector_type": sector_type,
                "sectors": SECTORS,
            },
            "player_car": player.to_dict(),
            "rival_car": rival.to_dict(),
            "all_cars": [c.to_dict() for c in sorted(self.cars, key=lambda x: x.position)],
            "events": self.race_events[-3:],
            "finished": self.finished,
        }

    def reset(self):
        self.__init__()
