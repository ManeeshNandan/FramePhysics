# Changelog

## 1.0.0 — Stable release source

- Freeze the existing feature set and align application, manifest cache, and package versions.
- Gate stable publication on exact-commit numerical, browser, audit, benchmark, Pages deployment and public-site verification.
- Produce a portable ZIP and SHA-256 checksum with the stable GitHub release; never overwrite existing release tags.

Publication status is recorded in GitHub Releases and Actions, not inferred from the version string.

## 1.0.0-rc.2 — Reproducible deployment qualification

- Commit the actual RC1 CI-generated npm lockfile; switch qualification to npm ci.
- Verify public deployed file SHA-256 hashes and render a mobile-width live 2D smoke test after Pages deployment.
- Add visible version marker and explicit service worker update prompt.
- Add two release consistency tests (139 total).

## 1.0.0-rc.1 — Stable-release candidate

- Repair explicit SVG raster dimensions and add full-frame coverage and reference consistency checks.
- Replace browser-specific offline emulation with actual local-origin shutdown testing across all engines.
- Add local-only requests and literal untrusted project-name checks, CPU processing benchmark, npm audit gate, and dependency lock capture.
- Add two regression unit checks (137 total); stable release remains gated on exact-commit browser, audit and deployment evidence.

## 0.9.0 — Release qualification preview

- Add browser matrix and mandatory Chromium software WebGL shader checks, offline reload, project/PNG round-trip, academy and viewport checks.
- Add deployment gate, scoped content security policy, skip navigation, image roles, slider descriptions, and overflow fixes.
- Cache frozen reference rendering and use an exposure lookup table; preserve fractional shared settings and avoid duplicate SVG namespaces.
- Add three qualification unit checks (135 total); browser results are tracked separately.

## 0.8.0 — Offline workspace and projects

- Add scoped PWA manifest, SVG icon, service worker and versioned offline cache.
- Add local project library, validated JSON import/export, reference and two-keyframe timeline restoration.
- Add PNG capture, installation status and project navigation.
- Add 22 project checks and one cache coverage test (132 total).

## 0.7.0 — Photography Academy

- Add seven structured lessons with quizzes and simulator demonstrations or related lab links.
- Add six practical camera challenges, deterministic goal scoring, fixed-scene validation and best scores.
- Add difficulty filters, local progress persistence, achievements and reset controls.
- Add 18 academy tests, including actual optical solution and anti-bypass cases (109 total).

## 0.6.0 — Cinematography studio

- Add two-keyframe rack focus and camera-pose interpolation, timeline scrub, paced preview playback and CSV shot export.
- Add frame rate/shutter-angle controls, cinematic crop masks and idealized anamorphic horizontal field widening in 3D.
- Support fractional shutter denominators and shareable current cinema settings; preserve existing optical, macro and equipment labs.
- Add 18 cinematography checks (91 total).

## 0.5.0 — Advanced photography lab

- Add close-focus optics and bounded focus-stack planner with coverage diagram and CSV capture positions.
- Add adjustable distortion, vignetting, lateral chromatic shift and diffraction post-processing to both view modes.
- Add polygonal aperture sampling and night scene in 3D mode.
- Add 18 advanced numerical and image-processing checks (73 total).

## 0.4.0 — Equipment comparison lab

- Add four manufacturer-sourced camera and four prime lens profiles, custom profiles, and two independent numerical comparison panels.
- Check native mount, nominal image circle, aperture limits and minimum focus distance; apply a validated configuration to the live simulator.
- Add diagonal and horizontal crop equivalence, equivalent DOF aperture, and custom sensor dimensions to shared settings.
- Add 15 equipment checks (55 total) and profile provenance documentation.

## 0.3.0 — Interactive 3D optics lab

- Add native WebGL2 analytic ray renderer with thin-lens aperture sampling and shutter-time sampling.
- Add finite-focus perspective, camera height/yaw/lateral controls, subject and background positioning, center-focus shortcut, and three quality modes.
- Retain 2D fallback, exposure/histogram integration and shareable scene settings.
- Serialize preview scheduling and correct SVG fallback visibility.
- Add 13 camera geometry checks (40 total).

## 0.2.0 — Exposure laboratory

- Add scene EV, manual preview bias, directional motion and deterministic ISO grain.
- Compute RGB histogram and clipping statistics from rasterized preview pixels.
- Add frozen reference comparison and 14 new numerical checks (27 total).
- Fix local start command and label ISO-normalized EV accurately.

## 0.1.0 — Initial development preview

- Implement independent thin-lens optical engine and exposure value calculation.
- Add responsive illustrative viewfinder, camera controls, focus diagram, URL sharing and settings export.
- Add 13 deterministic optical tests, model documentation and CI/Pages workflows.
