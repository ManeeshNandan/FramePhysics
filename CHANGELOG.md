# Changelog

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
