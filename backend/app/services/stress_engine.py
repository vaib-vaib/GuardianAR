from __future__ import annotations

from statistics import mean

from app.models import (
    ActionType,
    DecisionRequest,
    DecisionResponse,
    SessionMetric,
    SessionSummaryRequest,
    SessionSummaryResponse,
    StressBreakdown,
    StressRequest,
    StressResponse,
)


class StressEngine:
    """Rule-based stress and coaching engine for hackathon MVP."""

    FACE_WEIGHT = 0.30
    VOICE_WEIGHT = 0.20
    DELAY_WEIGHT = 0.20
    GAZE_WEIGHT = 0.15
    POSTURE_WEIGHT = 0.15

    def score_stress(self, payload: StressRequest) -> StressResponse:
        frames = payload.recent_frames

        face = mean(frame.face_tension for frame in frames)
        voice = mean(frame.voice_tremor for frame in frames)
        delay_norm = min(mean(frame.response_delay_ms for frame in frames) / 2000.0, 1.0)
        gaze_risk = 1.0 - mean(frame.gaze_stability for frame in frames)
        posture_risk = 1.0 - mean(frame.posture_confidence for frame in frames)

        threat_multiplier = {
            "low": 0.9,
            "medium": 1.0,
            "high": 1.1,
        }[payload.threat_level.value]

        weighted = (
            face * self.FACE_WEIGHT
            + voice * self.VOICE_WEIGHT
            + delay_norm * self.DELAY_WEIGHT
            + gaze_risk * self.GAZE_WEIGHT
            + posture_risk * self.POSTURE_WEIGHT
        )

        stress_score = max(0, min(int(round(weighted * threat_multiplier * 100)), 100))

        if stress_score < 35:
            zone = "calm"
            coaching_prompt = (
                "You are in control. Keep distance, scan exits, and use a clear verbal boundary."
            )
            actions = [
                ActionType.VERBAL_BOUNDARY,
                ActionType.MOVE_TO_LIGHT,
                ActionType.SEEK_HELP,
            ]
        elif stress_score < 70:
            zone = "elevated"
            coaching_prompt = "Breathe in for 4 seconds, out for 4. Step back and move toward a safer route."
            actions = [
                ActionType.STEP_BACK,
                ActionType.MOVE_TO_LIGHT,
                ActionType.SEEK_HELP,
            ]
        else:
            zone = "critical"
            coaching_prompt = (
                "High stress detected. Focus on one action now: create distance and move to the nearest exit."
            )
            actions = [
                ActionType.RUN_TO_EXIT,
                ActionType.SEEK_HELP,
                ActionType.STEP_BACK,
            ]

        return StressResponse(
            stress_score=stress_score,
            stress_zone=zone,
            coaching_prompt=coaching_prompt,
            recommended_actions=actions,
            breakdown=StressBreakdown(
                face_tension=round(face, 3),
                voice_tremor=round(voice, 3),
                response_delay=round(delay_norm, 3),
                gaze_instability=round(gaze_risk, 3),
                posture_risk=round(posture_risk, 3),
            ),
        )

    def score_decision(self, payload: DecisionRequest) -> DecisionResponse:
        base_scores = {
            ActionType.FREEZE: (25, 20),
            ActionType.STEP_BACK: (70, 65),
            ActionType.VERBAL_BOUNDARY: (65, 75),
            ActionType.MOVE_TO_LIGHT: (85, 80),
            ActionType.SEEK_HELP: (90, 78),
            ActionType.RUN_TO_EXIT: (88, 60),
        }

        survival, deescalation = base_scores[payload.action]

        if payload.elapsed_seconds <= 2.0:
            speed_bonus = 10
        elif payload.elapsed_seconds <= 4.0:
            speed_bonus = 5
        else:
            speed_bonus = -5

        stress_penalty = int((payload.stress_score - 40) / 6) if payload.stress_score > 40 else 0

        survival_score = max(0, min(100, survival + speed_bonus - stress_penalty))
        deescalation_score = max(0, min(100, deescalation + int(speed_bonus / 2)))
        panic_recovery_score = max(0, min(100, 100 - payload.stress_score + 20))

        if payload.stress_score >= 70:
            next_action = ActionType.RUN_TO_EXIT
            feedback = "You acted under pressure. Prioritize distance creation and rapid movement to safety."
        elif payload.stress_score >= 35:
            next_action = ActionType.MOVE_TO_LIGHT
            feedback = "Good response. Keep breathing rhythm and move to a visible, populated area."
        else:
            next_action = ActionType.VERBAL_BOUNDARY
            feedback = "Strong composure. Assert boundaries clearly and maintain situational scanning."

        return DecisionResponse(
            survival_score=survival_score,
            deescalation_score=deescalation_score,
            panic_recovery_score=panic_recovery_score,
            feedback=feedback,
            next_best_action=next_action,
        )

    def summarize_session(self, payload: SessionSummaryRequest) -> SessionSummaryResponse:
        avg_reaction_ms = mean(payload.reaction_times_ms)
        avg_stress = mean(payload.stress_scores)
        peak_stress = max(payload.stress_scores)
        safe_action_ratio = payload.safe_actions / payload.total_actions

        first_half = payload.stress_scores[: max(1, len(payload.stress_scores) // 2)]
        second_half = payload.stress_scores[len(first_half) :]
        second_half = second_half or first_half

        first_avg = mean(first_half)
        second_avg = mean(second_half)

        if second_avg < first_avg - 5:
            trend = "improving"
        elif second_avg > first_avg + 5:
            trend = "declining"
        else:
            trend = "stable"

        metrics = [
            SessionMetric(name="reaction_time", value=round(avg_reaction_ms, 1), unit="ms"),
            SessionMetric(name="average_stress", value=round(avg_stress, 1), unit="score"),
            SessionMetric(name="peak_stress", value=round(peak_stress, 1), unit="score"),
            SessionMetric(name="safe_action_ratio", value=round(safe_action_ratio * 100, 1), unit="percent"),
        ]

        summary = (
            f"In this {payload.scenario.value} run, average stress was {avg_stress:.1f}/100 with "
            f"{safe_action_ratio * 100:.1f}% safety-aligned actions. Resilience trend is {trend}."
        )

        return SessionSummaryResponse(
            session_id=payload.session_id,
            scenario=payload.scenario,
            metrics=metrics,
            resilience_trend=trend,
            ai_summary=summary,
        )
