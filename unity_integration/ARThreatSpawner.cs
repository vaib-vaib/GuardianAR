using System.Collections.Generic;
using UnityEngine;
using UnityEngine.XR.ARFoundation;
using UnityEngine.XR.ARSubsystems;

namespace GuardianAR
{
    [RequireComponent(typeof(ARRaycastManager))]
    public class ARThreatSpawner : MonoBehaviour
    {
        [SerializeField] private Camera arCamera;
        [SerializeField] private GameObject threatPrefab;
        [SerializeField] private float spawnDistance = 2.0f;

        private ARRaycastManager _raycastManager;
        private GameObject _activeThreat;
        private static readonly List<ARRaycastHit> Hits = new();

        private void Awake()
        {
            _raycastManager = GetComponent<ARRaycastManager>();
        }

        public bool TryPlaceThreatAtScreenCenter()
        {
            if (threatPrefab == null || arCamera == null)
            {
                return false;
            }

            Vector2 screenCenter = new(Screen.width / 2f, Screen.height / 2f);

            if (_raycastManager.Raycast(screenCenter, Hits, TrackableType.PlaneWithinPolygon))
            {
                Pose hitPose = Hits[0].pose;
                PlaceThreat(hitPose.position, hitPose.rotation);
                return true;
            }

            Vector3 fallback = arCamera.transform.position + arCamera.transform.forward * spawnDistance;
            Quaternion facing = Quaternion.LookRotation(arCamera.transform.position - fallback, Vector3.up);
            PlaceThreat(fallback, facing);
            return true;
        }

        private void PlaceThreat(Vector3 position, Quaternion rotation)
        {
            if (_activeThreat != null)
            {
                Destroy(_activeThreat);
            }

            _activeThreat = Instantiate(threatPrefab, position, rotation);
        }

        public Transform GetThreatTransform()
        {
            return _activeThreat != null ? _activeThreat.transform : null;
        }
    }
}
