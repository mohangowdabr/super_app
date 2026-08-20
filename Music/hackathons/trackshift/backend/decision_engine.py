"""
TrackShift Decision Engine
Rules-based energy mode advisor + overtake risk-reward analyzer with XAI output.
Every recommendation includes a weighted factor breakdown for explainability.
"""
import random
import math
from typing import Any

ENERGY_MODES = ["CONSERVE", "BALANCED", "ATTACK", "PUSH_TO_PASS"]

MODE_META = {
    "CONSERVE":     {"color": "#4fc3f7", "label": "Conserve",     "icon": "❄️"},
    "BALANCED":     {"color": "#66bb6a", "label": "Balanced",     "icon": "⚖️"},
    "ATTACK":       {"color": "#ffa726", "label": "Attack",       "icon": "⚡"},
    "PUSH_TO_PASS": {"color": "#ef5350", "label": "Push to Pass", "icon": "🔥"},
}


class DecisionEngine:
    """
    Weighted scoring engine for energy mode recommendation and overtake analysis.
    All weights are explicit for XAI purposes.
    """

    # ── Energy mode factor weights ────────────────────────────────────────────
    ENERGY_WEIGHTS = {
        "battery_level":    0.30,
        "laps_remaining":   0.25,
        "gap_closeness":    0.20,
        "tyre_condition":   0.15,
        "rival_pressure":   0.10,
    }

    # ── Overtake factor weights ───────────────────────────────────────────────
    OVERTAKE_WEIGHTS = {
        "gap_score":        0.30,
        "drs_bonus":        0.25,
        "battery_score":    0.20,
        "tyre_score":       0.15,
        "urgency_score":    0.10,
    }

    def recommend(self, race_state: dict[str, Any]) -> dict[str, Any]:
        player = race_state["player_car"]
        rival  = race_state["rival_car"]
        track  = race_state["track"]

        lap           = race_state["lap"]
        total_laps    = race_state["total_laps"]
        laps_left     = max(1, total_laps - lap)
        battery       = player["battery_pct"] / 100.0
        tyre_wear     = player["tyre_wear_pct"] / 100.0
        gap_ahead     = player["gap_ahead"]        # seconds; -1 = leading
        drs_active    = player["drs_active"]
        cooldown      = player.get("mode_cooldown", 0)
        rival_mode    = rival["deployment_mode"]
        safety_car    = race_state.get("safety_car", False)
        sector        = track.get("current_sector", 1)
        drs_zone      = sector in [1, 3] and race_state.get("drs_enabled", False)
        drs_available = drs_active or (drs_zone and 0 < gap_ahead <= 1.0)

        # ── Recommend energy mode ─────────────────────────────────────────────
        energy_rec = self._score_energy_modes(
            battery, laps_left, total_laps, gap_ahead, tyre_wear,
            rival_mode, safety_car, cooldown
        )

        # ── Overtake analysis ─────────────────────────────────────────────────
        overtake_rec = self._analyze_overtake(
            battery, tyre_wear, gap_ahead, drs_available, laps_left, rival_mode
        )

        # ── XAI factor breakdown ──────────────────────────────────────────────
        factors = self._compute_xai_factors(
            battery, tyre_wear, gap_ahead, drs_available, laps_left, total_laps, rival_mode
        )

        # ── Natural language reasoning ────────────────────────────────────────
        why = self._generate_why(
            lap, total_laps, gap_ahead, battery, drs_available,
            energy_rec, overtake_rec, laps_left, rival_mode, safety_car
        )

        return {
            # Energy
            "recommended_mode":   energy_rec["mode"],
            "mode_confidence":    energy_rec["confidence"],
            "mode_color":         MODE_META[energy_rec["mode"]]["color"],
            "mode_icon":          MODE_META[energy_rec["mode"]]["icon"],
            "mode_reasoning":     energy_rec["reasoning"],
            "mode_scores":        energy_rec["scores"],
            # Overtake
            "overtake_score":         overtake_rec["score"],
            "overtake_action":        overtake_rec["action"],
            "success_probability":    overtake_rec["success_probability"],
            "energy_cost_pct":        overtake_rec["energy_cost"],
            "net_positive_laps":      overtake_rec["net_positive_laps"],
            "overtake_reasoning":     overtake_rec["reasoning"],
            "overtake_color":         overtake_rec["color"],
            # XAI
            "factors": factors,
            # Meta
            "why_text":        why,
            "laps_remaining":  laps_left,
            "drs_available":   drs_available,
            "cooldown_active": cooldown > 0,
        }

    # ─────────────────────────────────────────────────────────────────────────
    def _score_energy_modes(
        self, battery, laps_left, total_laps, gap_ahead,
        tyre_wear, rival_mode, safety_car, cooldown
    ) -> dict:
        lap_frac = laps_left / total_laps

        rival_pressure = {"ATTACK": 0.8, "PUSH_TO_PASS": 1.0, "BALANCED": 0.4, "CONSERVE": 0.0}.get(rival_mode, 0.4)
        gap_norm = (max(0.0, 3.0 - gap_ahead) / 3.0) if gap_ahead > 0 else 0.0

        scores: dict[str, float] = {}

        for mode in ENERGY_MODES:
            s = 0.0

            if mode == "CONSERVE":
                s += (1.0 - battery) * 0.55          # useful when low on battery
                s += (1.0 - lap_frac) * 0.25         # useful early in race
                s += (1.0 - gap_norm) * 0.15         # useful when gap is large
                s += 0.05 if rival_mode == "CONSERVE" else 0.0

            elif mode == "BALANCED":
                s += 0.45                             # always a solid baseline
                s += (battery - 0.25) * 0.30
                s -= abs(battery - 0.55) * 0.25
                s += 0.05 if not safety_car else 0.0

            elif mode == "ATTACK":
                if safety_car:
                    s -= 0.5                          # penalise during SC
                else:
                    s += battery * 0.42
                    s += gap_norm * 0.30
                    s += lap_frac * 0.18
                    s += 0.10 if rival_pressure < 0.5 else 0.0

            elif mode == "PUSH_TO_PASS":
                if safety_car or cooldown > 0:
                    s -= 1.0                          # illegal / on cooldown
                else:
                    s += battery * 0.38
                    s += (max(0.0, 1.5 - gap_ahead) / 1.5) * 0.38 if 0 < gap_ahead <= 1.5 else 0.0
                    s += lap_frac * 0.20
                    s += 0.10 if rival_mode == "CONSERVE" else 0.0
                    s -= 0.15   # inherent risk premium

            scores[mode] = round(max(0.0, min(1.0, s)), 3)

        best = max(scores, key=scores.get)
        conf = scores[best]

        reasoning_map = {
            "CONSERVE":     f"Battery at {battery*100:.0f}% — preserving energy for {laps_left} remaining laps",
            "BALANCED":     "Stable race conditions — balanced deployment optimal",
            "ATTACK":       f"Gap of {gap_ahead:.1f}s ahead — attack mode to close the gap",
            "PUSH_TO_PASS": f"Critical window — {gap_ahead:.1f}s gap, maximum deployment",
        }

        return {"mode": best, "confidence": round(conf, 2), "reasoning": reasoning_map[best], "scores": scores}

    # ─────────────────────────────────────────────────────────────────────────
    def _analyze_overtake(
        self, battery, tyre_wear, gap_ahead, drs_available, laps_left, rival_mode
    ) -> dict:
        leading = gap_ahead <= 0

        if leading:
            return {
                "score": 0, "action": "LEADING", "success_probability": 0.0,
                "energy_cost": 0.0, "net_positive_laps": 0,
                "reasoning": "You are in the lead — focus on defence", "color": "#4fc3f7",
            }

        # Gap score curve
        if gap_ahead < 0.3:
            gap_score = 0.55   # too close — dirty air turbulence
        elif gap_ahead <= 1.0:
            gap_score = 1.0    # DRS prime window
        elif gap_ahead <= 2.0:
            gap_score = 0.68
        elif gap_ahead <= 3.5:
            gap_score = 0.38
        else:
            gap_score = 0.10   # not feasible

        drs_score    = 1.0 if drs_available else 0.35
        battery_sc   = min(1.0, battery * 1.2)
        tyre_sc      = max(0.0, 1.0 - tyre_wear * 1.1)
        urgency_sc   = min(1.0, laps_left / 8.0)      # more urgent with fewer laps

        rival_vulnerability = {
            "CONSERVE": 0.90, "BALANCED": 0.58, "ATTACK": 0.28, "PUSH_TO_PASS": 0.08
        }.get(rival_mode, 0.5)

        w = self.OVERTAKE_WEIGHTS
        raw = (
            gap_score    * w["gap_score"] +
            drs_score    * w["drs_bonus"] +
            battery_sc   * w["battery_score"] +
            tyre_sc      * w["tyre_score"] +
            urgency_sc   * w["urgency_score"]
        )

        # Blend rival vulnerability in
        blended = raw * 0.80 + rival_vulnerability * 0.20

        # Small stochastic variation (races are unpredictable)
        prob = blended + random.gauss(0, 0.025)
        prob = max(0.04, min(0.96, round(prob, 2)))
        score = int(prob * 100)

        energy_cost = round(6.0 + (1.0 - gap_score) * 6.0, 1)
        net_positive_laps = max(0, int((prob - 0.38) * 9))

        if score >= 65:
            action = "ATTEMPT"
            color  = "#00ff87"
            reason = (
                f"High probability ({score}%) — DRS {'active' if drs_available else 'zone'}, "
                f"gap {gap_ahead:.1f}s, rival on {rival_mode.lower().replace('_',' ')}"
            )
        elif score >= 42:
            action = "WAIT"
            color  = "#ffaa00"
            reason = f"Marginal window ({score}%) — wait for DRS or rival to ease mode"
        else:
            action = "ABORT"
            color  = "#ff4444"
            reason = f"Low probability ({score}%) — conserve energy, gap too large"

        return {
            "score": score,
            "action": action,
            "success_probability": prob,
            "energy_cost": energy_cost,
            "net_positive_laps": net_positive_laps,
            "reasoning": reason,
            "color": color,
        }

    # ─────────────────────────────────────────────────────────────────────────
    def _compute_xai_factors(
        self, battery, tyre_wear, gap_ahead, drs_available, laps_left, total_laps, rival_mode
    ) -> dict:
        """Produce normalised 0-1 factor scores for the XAI panel."""
        gap_factor = max(0.0, 1.0 - max(0.0, gap_ahead - 0.5) / 4.5) if gap_ahead > 0 else 0.4

        return {
            "Battery Level":       round(battery, 2),
            "Gap Closeness":       round(gap_factor, 2),
            "DRS Available":       1.0 if drs_available else 0.25,
            "Tyre Condition":      round(max(0.0, 1.0 - tyre_wear), 2),
            "Race Urgency":        round(min(1.0, (total_laps - laps_left) / total_laps + 0.1), 2),
            "Rival Vulnerability": round(
                {"CONSERVE": 0.90, "BALANCED": 0.55, "ATTACK": 0.28, "PUSH_TO_PASS": 0.08}.get(rival_mode, 0.5),
                2
            ),
        }

    # ─────────────────────────────────────────────────────────────────────────
    def _generate_why(
        self, lap, total_laps, gap_ahead, battery, drs_available,
        energy_rec, overtake_rec, laps_left, rival_mode, safety_car
    ) -> str:
        parts = [f"Lap {lap}/{total_laps}."]

        if safety_car:
            parts.append("⚠️ Safety Car — attack modes restricted.")

        if gap_ahead > 0:
            drs_note = " DRS active." if drs_available else ""
            parts.append(f"Gap ahead: {gap_ahead:.2f}s.{drs_note}")
        else:
            parts.append("Currently leading — protect the gap.")

        parts.append(f"Battery: {battery*100:.0f}%.")
        parts.append(f"Rival on {rival_mode.replace('_',' ').title()}.")

        mode = energy_rec["mode"]
        parts.append(f"→ Recommended: {mode.replace('_',' ').title()} ({energy_rec['confidence']*100:.0f}% confidence).")

        if gap_ahead > 0 and overtake_rec["action"] == "ATTEMPT":
            parts.append(
                f"Overtake: {overtake_rec['success_probability']*100:.0f}% success probability. "
                f"Energy cost ≈{overtake_rec['energy_cost']:.0f}%. "
                f"Net positive over next {max(1, overtake_rec['net_positive_laps'])} lap(s)."
            )
        elif gap_ahead > 0 and overtake_rec["action"] == "WAIT":
            parts.append("Overtake: marginal window — hold position, wait for better conditions.")
        elif gap_ahead > 0:
            parts.append("Overtake: not advisable — focus on energy conservation.")

        return " ".join(parts)
