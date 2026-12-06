# FramePhysics

**Photography meets physics.** An independent, open-source, browser-based photography optics laboratory.

[![Tests](https://github.com/ManeeshNandan/FramePhysics/actions/workflows/ci.yml/badge.svg)](https://github.com/ManeeshNandan/FramePhysics/actions/workflows/ci.yml)

**Version 0.2.0 — early development preview.** Not a calibrated camera simulator or a stable release.

## Features

- Thin-lens depth of field, hyperfocal distance, near/far limits, horizontal field of view and magnification.
- Adjustable focal length, aperture, focus distance, sensor format, shutter speed and ISO.
- Three scene distance presets, illustrative layered Gaussian blur, directional motion blur, linear-light exposure and seeded synthetic ISO grain.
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

See [model notes](docs/optics.md). The preview is a fixed stylized illustration, not a ray-traced or calibrated photographic simulation. Exposure is linear-light relative to an assumed scene EV; grain and directional Gaussian motion are illustrative models, not calibrated sensor or shutter models. Lens distortions and 3D scene editing are not implemented.

## Roadmap

- v0.3: perspective-correct 3D scenes and GPU depth-dependent blur
- v0.4: camera/lens comparison and documented equipment profiles
- Later: macro, cinematography, lessons, offline operation and browser validation

## License

GPL-3.0-only. See [LICENSE](LICENSE).

Independent implementation; no source copied from the referenced depth-of-field project.
