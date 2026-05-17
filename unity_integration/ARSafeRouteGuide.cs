using UnityEngine;

namespace GuardianAR
{
    [RequireComponent(typeof(LineRenderer))]
    public class ARSafeRouteGuide : MonoBehaviour
    {
        [SerializeField] private Transform userCamera;
        [SerializeField] private Transform safePoint;

        private LineRenderer _lineRenderer;

        private void Awake()
        {
            _lineRenderer = GetComponent<LineRenderer>();
            _lineRenderer.positionCount = 2;
        }

        private void Update()
        {
            if (userCamera == null || safePoint == null)
            {
                _lineRenderer.enabled = false;
                return;
            }

            _lineRenderer.enabled = true;
            _lineRenderer.SetPosition(0, userCamera.position);
            _lineRenderer.SetPosition(1, safePoint.position);
        }

        public void SetSafePoint(Transform point)
        {
            safePoint = point;
        }
    }
}
