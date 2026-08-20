"""
TrackShift Rule Compliance Checker
Validates AI recommendations against the technical regulations for energy deployment.
Returns PASS / WARN / FAIL badges for each rule, plus an overall verdict.
"""
from typing import Any


RULES = [
    {
        "id":          "MAX_DEPLOY_PER_LAP",
        "name":        "Max Deployment Per Lap",
        "description": "Cannot exceed maximum energy allocation in a single lap",
    },
    {
        "id":          "PUSH_TO_PASS_COOLDOWN",
        "name":        "Push-to-Pass Cooldown",
        "description": "3-lap mandatory cooldown after PUSH_TO_PASS activation",
    },
    {
        "id":          "MINIMUM_BATTERY_RESERVE",
        "name":        "Minimum Battery Reserve",
        "description": "Must maintain >10% battery to power critical systems at finish",
    },
    {
        "id":          "SAFETY_CAR_RESTRICTION",
        "name":        "Safety Car Restriction",
        "description": "ATTACK and PUSH_TO_PASS prohibited under Safety Car conditions",
    },
    {
        "id":          "DRS_ZONE_EFFECTIVENESS",
        "name":        "DRS Zone Deployment",
        "description": "PUSH_TO_PASS most effective in designated DRS zones only",
    },
]


class ComplianceChecker:
    def check(self, race_state: dict[str, Any], recommendation: dict[str, Any]) -> dict[str, Any]:
        player         = race_state["player_car"]
        safety_car     = race_state.get("safety_car", False)
        rec_mode       = recommendation.get("recommended_mode", "BALANCED")
        battery        = player["battery_pct"] / 100.0
        cooldown       = player.get("mode_cooldown", 0)
        laps_left      = recommendation.get("laps_remaining", 5)
        drs_available  = recommendation.get("drs_available", False)

        # Net battery change per lap for each mode (deploy cost - regen bonus)
        # Positive = battery drains, negative = battery recovers
        net_drain_per_lap = {
            "CONSERVE":     -0.013,  # recovers 1.3% per lap
            "BALANCED":      0.008,  # drains 0.8% per lap
            "ATTACK":        0.044,  # drains 4.4% per lap
            "PUSH_TO_PASS":  0.116,  # drains 11.6% per lap
        }
        drain = net_drain_per_lap.get(rec_mode, 0.008)
        projected_finish_battery = battery - drain * laps_left

        results = []
        for rule in RULES:
            status = "PASS"
            detail = None

            rid = rule["id"]

            if rid == "MAX_DEPLOY_PER_LAP":
                if rec_mode == "PUSH_TO_PASS" and battery < 0.14:
                    status = "FAIL"
                    detail = f"Insufficient battery ({battery*100:.0f}%) for max deployment"
                elif rec_mode == "ATTACK" and battery < 0.07:
                    status = "WARN"
                    detail = f"Battery critically low ({battery*100:.0f}%) for attack mode"

            elif rid == "PUSH_TO_PASS_COOLDOWN":
                if rec_mode == "PUSH_TO_PASS" and cooldown > 0:
                    status = "FAIL"
                    detail = f"Push-to-Pass locked — {cooldown} lap{'s' if cooldown > 1 else ''} cooldown remaining"
                elif cooldown > 0:
                    status = "WARN"
                    detail = f"Push-to-Pass unavailable for {cooldown} more lap{'s' if cooldown > 1 else ''}"

            elif rid == "MINIMUM_BATTERY_RESERVE":
                if projected_finish_battery < 0.05:
                    status = "FAIL"
                    detail = f"Projected finish battery: {projected_finish_battery*100:.0f}% (critical)"
                elif projected_finish_battery < 0.10:
                    status = "WARN"
                    detail = f"Projected finish battery: {projected_finish_battery*100:.0f}% (marginal)"

            elif rid == "SAFETY_CAR_RESTRICTION":
                if safety_car and rec_mode in ("ATTACK", "PUSH_TO_PASS"):
                    status = "FAIL"
                    detail = f"{rec_mode.replace('_',' ').title()} mode prohibited under Safety Car"

            elif rid == "DRS_ZONE_EFFECTIVENESS":
                if rec_mode == "PUSH_TO_PASS" and not drs_available:
                    status = "WARN"
                    detail = "PUSH_TO_PASS outside DRS zone — 40% reduced effectiveness"

            results.append({**rule, "status": status, "detail": detail})

        statuses = [r["status"] for r in results]
        if "FAIL" in statuses:
            overall = "FAIL"
        elif "WARN" in statuses:
            overall = "WARN"
        else:
            overall = "PASS"

        return {
            "overall_status": overall,
            "rules": results,
            "fail_count": statuses.count("FAIL"),
            "warn_count": statuses.count("WARN"),
            "projected_finish_battery": round(projected_finish_battery * 100, 1),
        }
