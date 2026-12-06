# FramePhysics

**Photography meets physics.** An independent, open-source, browser-based photography optics laboratory.

[![Tests](https://github.com/ManeeshNandan/FramePhysics/actions/workflows/ci.yml/badge.svg)](https://github.com/ManeeshNandan/FramePhysics/actions/workflows/ci.yml)

[![Pages and release qualification](https://github.com/ManeeshNandan/FramePhysics/actions/workflows/pages.yml/badge.svg)](https://github.com/ManeeshNandan/FramePhysics/actions/workflows/pages.yml) · [GitHub releases](https://github.com/ManeeshNandan/FramePhysics/releases)

**Version 1.0.0.** An educational simulator, not a calibrated camera model. The stable release is published only after the exact source commit passes qualification and the public website check.

**[Open the live simulator](https://maneeshnandan.github.io/FramePhysics/)** · [2D compatibility mode](https://maneeshnandan.github.io/FramePhysics/?mode=2d)

If the live site returns HTTP 404, see [Pages deployment status](https://github.com/ManeeshNandan/FramePhysics/actions/workflows/pages.yml) and confirm GitHub Actions is the Pages source. The release requires successful public verification, not merely an uploaded artifact.

If an older offline version remains visible, save your work, close other FramePhysics tabs and reopen the site. When an update is ready, save your work and use Update app.

## Features

- PWA manifest and offline application cache, local library of 30 named projects, validated JSON import/export, reference and timeline restoration, and 720×420 PNG capture.
- Photography Academy: seven lessons with quizzes, six scored simulator challenges, difficulty filters, best scores, achievements and local browser progress.
- Thin-lens depth of field, hyperfocal distance, near/far limits, horizontal field of view and magnification.
- Equipment comparison with four sourced camera bodies and four prime lenses (Sony, Nikon, Canon, Fujifilm), custom sensor/lens fields, native mount checks and direct simulator application.
- Adjustable focal length, aperture, focus distance, sensor format, shutter speed and ISO.
- Native WebGL2 analytical 3D scenes with camera yaw, height and lateral position, movable subject/background, finite-focus perspective and sampled circular aperture and shutter.
- Cinematography studio with two-keyframe rack focus, lateral camera movement, height, yaw, focal length, shutter-angle timing, timeline scrubbing, adaptive playback, aspect masks, idealized anamorphic widening and shot CSV export.
- Macro optics and focus-stack planning with magnification, effective aperture, bellows loss, diffraction, overlap chart and CSV capture positions (not image fusion).
- Adjustable radial distortion, vignetting, lateral chromatic shift, diffraction approximation, polygonal aperture sampling and night scene preset.
- Four scene distance presets, illustrative layered Gaussian blur, directional motion blur, linear-light exposure and seeded synthetic ISO grain.
- Live RGB histogram computed from rendered pixels, clipping indicators, exposure meter and frozen reference comparison.
- Focus range diagram, shareable settings URL and downloadable JSON settings.
- Responsive interface, no account, external assets, analytics, backend or runtime dependencies.

## Run locally

Requires Python 3 for the development HTTP server. From the repository root:

```sh
python3 -m http.server 8000 --directory site
```

Open http://localhost:8000. For tests, use Node.js 22 or later:

```sh
npm test
```

## Hosting

The `site/` directory is the complete static application. A GitHub Actions Pages workflow is included; enable **Settings → Pages → Source → GitHub Actions** before running it. The intended URL is https://maneeshnandan.github.io/FramePhysics/ (availability depends on deployment).

## Scientific model

See [project guide](docs/projects.md), [academy guide](docs/academy.md), [model notes](docs/optics.md) and [equipment sources](docs/equipment.md). Equipment profiles are nominal optical presets, not measured lens/sensor calibration. 3D mode traces analytic geometry through a sampled ideal thin lens; the 2D fallback is a fixed stylized illustration. Neither is a calibrated photographic simulation. Exposure is linear-light relative to an assumed scene EV; grain and directional Gaussian motion are illustrative models, not calibrated sensor or shutter models. Measured lens profiles, arbitrary object editing and full light transport are not implemented. WebGL2 availability and sampling performance vary by device.

## Qualification

The release gate runs numerical checks and Chromium, Firefox and WebKit browser tests, including Chromium SwiftShader rendering, offline reload, project import/export and responsive layouts. Run `npm ci --ignore-scripts`, `npx playwright install --with-deps chromium firefox webkit`, and `npm run test:browser`. Playwright is a development dependency only. See [qualification criteria](docs/qualification.md) and [CI results](https://github.com/ManeeshNandan/FramePhysics/actions). The Pages workflow verifies deployed file hashes and a live mobile-width browser render after publication. The stable GitHub release is published automatically only after all deployment qualification steps succeed. See [release notes and installation](docs/release-1.0.md). Run `npm run benchmark` for CPU image-processing timings.

## License

GPL-3.0-only. See [LICENSE](LICENSE).

Independent implementation; no source copied from the referenced depth-of-field project.
