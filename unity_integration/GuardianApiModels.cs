using System;
using System.Collections.Generic;

namespace GuardianAR
{
    [Serializable]
    public class SignalFrame
    {
        public int timestamp_ms;
        public float face_tension;
        public float voice_tremor;
        public float gaze_stability;
        public int response_delay_ms;
        public float posture_confidence;
    }

    [Serializable]
    public class StressRequest
    {
        public string session_id;
        public string scenario = "parking_lot_night";
        public string threat_level = "medium";
        public List<SignalFrame> recent_frames;
    }

    [Serializable]
    public class StressBreakdown
    {
        public float face_tension;
        public float voice_tremor;
        public float response_delay;
        public float gaze_instability;
        public float posture_risk;
    }

    [Serializable]
    public class StressResponse
    {
        public int stress_score;
        public string stress_zone;
        public string coaching_prompt;
        public List<string> recommended_actions;
        public StressBreakdown breakdown;
    }

    [Serializable]
    public class DecisionRequest
    {
        public string session_id;
        public string scenario = "parking_lot_night";
        public string threat_level = "medium";
        public int stress_score;
        public string action;
        public float elapsed_seconds;
    }

    [Serializable]
    public class DecisionResponse
    {
        public int survival_score;
        public int deescalation_score;
        public int panic_recovery_score;
        public string feedback;
        public string next_best_action;
    }
}
