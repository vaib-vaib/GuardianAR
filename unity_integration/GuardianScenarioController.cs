using System;
using System.Collections.Generic;
using TMPro;
using UnityEngine;

namespace GuardianAR
{
    public class GuardianScenarioController : MonoBehaviour
    {
        [Header("Networking")]
        [SerializeField] private GuardianApiClient apiClient;

        [Header("UI")]
        [SerializeField] private TMP_Text stressText;
        [SerializeField] private TMP_Text coachingText;
        [SerializeField] private TMP_Text feedbackText;

        [Header("AR Scene")]
        [SerializeField] private ARThreatSpawner threatSpawner;
        [SerializeField] private ARSafeRouteGuide safeRouteGuide;
        [SerializeField] private Transform safePointCalm;
        [SerializeField] private Transform safePointCritical;

        private string _sessionId;
        private int _latestStress;

        private void Start()
        {
            _sessionId = $"unity-session-{DateTimeOffset.UtcNow.ToUnixTimeSeconds()}";
            _latestStress = 50;
            feedbackText.text = "AR scenario started. Place threat and run stress check.";
        }

        public void OnPlaceThreat()
        {
            bool placed = threatSpawner != null && threatSpawner.TryPlaceThreatAtScreenCenter();
            feedbackText.text = placed
                ? "Threat actor placed in AR world."
                : "Could not place threat actor. Check AR plane detection and prefab bindings.";
        }

        public async void OnStressCheck()
        {
            try
            {
                var request = new StressRequest
                {
                    session_id = _sessionId,
                    scenario = "parking_lot_night",
                    threat_level = "medium",
                    recent_frames = BuildSyntheticFrames()
                };

                StressResponse response = await apiClient.ScoreStress(request);
                _latestStress = response.stress_score;

                stressText.text = $"Stress: {response.stress_score} ({response.stress_zone})";
                coachingText.text = response.coaching_prompt;
                UpdateSafeRouteByZone(response.stress_zone);
            }
            catch (Exception ex)
            {
                feedbackText.text = "Stress check failed: " + ex.Message;
            }
        }

        public async void OnActionSelected(string action)
        {
            try
            {
                var request = new DecisionRequest
                {
                    session_id = _sessionId,
                    scenario = "parking_lot_night",
                    threat_level = "medium",
                    stress_score = _latestStress,
                    action = action,
                    elapsed_seconds = UnityEngine.Random.Range(1.2f, 4.8f)
                };

                DecisionResponse response = await apiClient.EvaluateDecision(request);
                feedbackText.text =
                    $"Survival: {response.survival_score} | De-escalation: {response.deescalation_score}\n" +
                    $"Panic Recovery: {response.panic_recovery_score}\n" +
                    $"Coach: {response.feedback}";
            }
            catch (Exception ex)
            {
                feedbackText.text = "Decision eval failed: " + ex.Message;
            }
        }

        private void UpdateSafeRouteByZone(string stressZone)
        {
            if (safeRouteGuide == null)
            {
                return;
            }

            Transform target = stressZone == "critical" ? safePointCritical : safePointCalm;
            if (target != null)
            {
                safeRouteGuide.SetSafePoint(target);
            }
        }

        private List<SignalFrame> BuildSyntheticFrames()
        {
            int now = (int)DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
            return new List<SignalFrame>
            {
                new SignalFrame
                {
                    timestamp_ms = now,
                    face_tension = UnityEngine.Random.Range(0.35f, 0.9f),
                    voice_tremor = UnityEngine.Random.Range(0.2f, 0.8f),
                    gaze_stability = UnityEngine.Random.Range(0.3f, 0.95f),
                    response_delay_ms = UnityEngine.Random.Range(450, 1600),
                    posture_confidence = UnityEngine.Random.Range(0.2f, 0.9f)
                },
                new SignalFrame
                {
                    timestamp_ms = now + 200,
                    face_tension = UnityEngine.Random.Range(0.35f, 0.9f),
                    voice_tremor = UnityEngine.Random.Range(0.2f, 0.8f),
                    gaze_stability = UnityEngine.Random.Range(0.3f, 0.95f),
                    response_delay_ms = UnityEngine.Random.Range(450, 1600),
                    posture_confidence = UnityEngine.Random.Range(0.2f, 0.9f)
                }
            };
        }
    }
}
