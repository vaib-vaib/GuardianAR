# Unity Integration (AR Foundation)

Drop these scripts into your Unity project under `Assets/Scripts/GuardianAR/`.

## Scripts

- `GuardianApiModels.cs`: request/response DTOs.
- `GuardianApiClient.cs`: HTTP client wrapper for backend endpoints.
- `GuardianScenarioController.cs`: scenario flow + UI + AR-safe-route adaptation.
- `ARThreatSpawner.cs`: places threat actor in world space using AR plane raycasts.
- `ARSafeRouteGuide.cs`: renders world-anchored path from user to safe zone.

## AR Setup (Required)

1. Create a Unity 2022+ project with `AR Foundation` and platform plugin (`ARCore XR Plugin` for Android).
2. In scene, add:
- `AR Session`
- `AR Session Origin (XR Origin)` with `AR Camera`
- `AR Plane Manager`
- `AR Raycast Manager`
3. Create a `ThreatActor` prefab (capsule or character model).
4. Add an empty GameObject `ScenarioController` with:
- `GuardianApiClient`
- `GuardianScenarioController`
5. Add `ARThreatSpawner` on the object that has `ARRaycastManager`.
6. Add `LineRenderer` + `ARSafeRouteGuide` for safe route arrow/line.
7. Create two world anchors (`SafePointCalm`, `SafePointCritical`) and assign them.

## Inspector Bindings

- `GuardianScenarioController.apiClient` -> `GuardianApiClient`
- `GuardianScenarioController.threatSpawner` -> `ARThreatSpawner`
- `GuardianScenarioController.safeRouteGuide` -> `ARSafeRouteGuide`
- `ARThreatSpawner.arCamera` -> `AR Camera`
- `ARThreatSpawner.threatPrefab` -> `ThreatActor`

## Demo Buttons

Wire UI buttons to:

- `OnPlaceThreat()`
- `OnStressCheck()`
- `OnActionSelected("step_back")`
- `OnActionSelected("move_to_light")`
- `OnActionSelected("seek_help")`
- `OnActionSelected("run_to_exit")`

## Demo Path

- Place threat actor in AR world.
- Run stress check (with synthetic or live CV/audio signal inputs).
- Show adaptive prompt and route target changes by stress zone.
- Select action and display outcome feedback.
