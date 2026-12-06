# FramePhysics 1.0.0

Photography meets physics. A free, independent photography and cinematography learning studio.

## Features

- Interactive depth of field, exposure, lens geometry and 2D/3D simulation.
- Equipment comparison, macro optics, focus-stack planning and cinematic shot timelines.
- Seven lessons, six practical challenges, local project management and offline application cache.
- JSON/CSV and preview PNG export; no account, paid feature or runtime dependency.

## Installation

Open https://maneeshnandan.github.io/FramePhysics/ in a modern browser, or extract the release ZIP and run:

```sh
cd FramePhysics-1.0.0
python3 -m http.server 8000 --directory site
```

Open http://localhost:8000. Use HTTPS or localhost for service workers. If GPU rendering is unavailable, select 2D mode. Save projects and export JSON before updating. Verify the archive with SHA256SUMS (for example, sha256sum -c SHA256SUMS on Linux).

## Scope

Stable means the published commit passed the automated release gate, including a public asset and live-render check. Optical models are educational approximations. Native PWA installation and physical GPU/device performance vary. No calibrated lens measurements, real focus-stack image fusion, encoded video export, independent penetration testing or WCAG certification are claimed.

GPL-3.0-only; source and issue tracker: https://github.com/ManeeshNandan/FramePhysics.
