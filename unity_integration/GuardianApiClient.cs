using System;
using System.Text;
using System.Threading.Tasks;
using UnityEngine;
using UnityEngine.Networking;

namespace GuardianAR
{
    public class GuardianApiClient : MonoBehaviour
    {
        [SerializeField] private string baseUrl = "http://127.0.0.1:8000";

        public async Task<StressResponse> ScoreStress(StressRequest payload)
        {
            return await PostJson<StressRequest, StressResponse>("/v1/stress/score", payload);
        }

        public async Task<DecisionResponse> EvaluateDecision(DecisionRequest payload)
        {
            return await PostJson<DecisionRequest, DecisionResponse>("/v1/decision/evaluate", payload);
        }

        private async Task<TResponse> PostJson<TRequest, TResponse>(string path, TRequest payload)
        {
            string json = JsonUtility.ToJson(payload);
            using UnityWebRequest request = new UnityWebRequest(baseUrl + path, "POST");
            byte[] bodyRaw = Encoding.UTF8.GetBytes(json);
            request.uploadHandler = new UploadHandlerRaw(bodyRaw);
            request.downloadHandler = new DownloadHandlerBuffer();
            request.SetRequestHeader("Content-Type", "application/json");

            var operation = request.SendWebRequest();
            while (!operation.isDone)
            {
                await Task.Yield();
            }

            if (request.result != UnityWebRequest.Result.Success)
            {
                throw new Exception($"Guardian API error: {request.error} | {request.downloadHandler.text}");
            }

            return JsonUtility.FromJson<TResponse>(request.downloadHandler.text);
        }
    }
}
