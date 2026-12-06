# Optical model

All optical formula inputs use millimeters internally. Focus distance s is measured from the ideal thin lens. Let f be focal length, N the f-number, c the acceptable circle of confusion, z the object distance.

- Hyperfocal H = f + f²/(N c).
- Near limit = s(H − f)/(H + s − 2f).
- Far limit = s(H − f)/(H − s) for s < H; infinity otherwise.
- Blur diameter on sensor = f² |s − z| / [N z (s − f)].
- Horizontal field of view = 2 atan(sensor width / (2f)); nominal infinity-focus approximation.
- Magnification = f/(s − f).
- ISO-normalized exposure value = log₂(N²/t) − log₂(ISO/100), where t is shutter seconds.

Circle-of-confusion presets (0.030, 0.020, 0.015 mm) are conventional approximate thresholds, not universal sharpness criteria. The scene uses fixed layers and Gaussian blur, capped for display performance; real point spread functions, occlusion, perspective, sensor noise, diffraction, lens transmission and focus breathing are not modeled. Brightness is an illustrative compressed mapping from exposure settings, not a light meter. No physical scene luminance is measured. Distances are expressed in meters in the UI.

## Exposure laboratory (v0.2)

Relative exposure stops = scene EV100 − ISO-normalized EV + preview bias. Bias is a digital preview offset, not automatic camera exposure compensation. RGB values are decoded from sRGB to linear light, multiplied by 2^stops, combined with seeded Gaussian noise, clamped and encoded back to sRGB. Noise standard deviation is 0.006 × sqrt(ISO/100) in normalized linear values; this is an educational heuristic, not a photon or sensor model. Motion smear in pixels = magnification at subject distance × lateral speed (mm/s) × shutter time × canvas width / sensor width. A horizontal Gaussian with variance equivalent to a uniform motion trail is combined with defocus; rendering is capped. RGB histogram uses 64 bins per channel, excluding transparent pixels; near-black means all channels ≤ 3, highlight clipping means any channel ≥ 252. These thresholds are display-code warnings, not RAW saturation. Reference comparison freezes settings, not camera hardware. Scene EV is assumed, not measured.

## 3D optical laboratory (v0.3)

Image distance v = f s/(s − f); tangent of horizontal half angle = sensor width/(2v). The renderer casts rays through a focus-plane point at axial distance s from sampled aperture origins (radius f/(2N), converted to meters). Rays converge at that plane. World-space geometry consists of ellipsoids, axis-aligned boxes and a plane with simple direct shading and atmospheric tint. The subject moves laterally over the shutter interval. Fixed 6/12 joint aperture-time samples approximate blur; draft mode uses one pinhole ray at mid-exposure. Sparse samples can produce visible ghosting and aliasing. This is not multi-bounce path tracing or a measured lens model. Camera yaw changes the axial depth of scene centers; nominal 2D motion metrics assume an on-axis subject. The scene controls move objects along world Z, not along the camera's rotated axis. The 2D fallback does not apply camera pose. Exposure and histogram operate on the rasterized image, not RAW sensor data.

## Equipment equivalence (v0.4)

Diagonal crop = hypot(36,24)/hypot(width,height); equivalent focal length = focal × diagonal crop; equivalent DOF f-number = aperture × diagonal crop (same framing, subject distance and output assumptions). The equivalent aperture is not an exposure setting. Horizontal equivalent = focal × 36/width. Custom sensor circle of confusion is 0.03/crop mm. The fixed 720×420 viewport uses sensor width and its own aspect ratio, so diagonal equivalence describes the full nominal sensor, not the viewport crop. Lens specifications constrain the comparison panel; the manual simulator remains a free optical model.

## Advanced photography (v0.5)

For a symmetric ideal lens at magnification m, focus distance from the principal plane = f(1+1/m), effective f-number = N(1+m), object field width = sensor width/m, bellows loss = 2 log2(1+m) stops. Airy first-zero diameter = 2.44 λ N_eff (550 nm default). Focus-stack planning inverts the near-limit equation and advances through overlapping acceptable-focus intervals. Capture positions are ideal object-space focus distances; not rail displacement, motor commands or merged images. The planner limits output to 200 frames in the UI and reports incomplete coverage. Real macro lenses have pupil magnification and internal focusing, neither measured here. Lens distortion uses a bounded inverse radial map in normalized image coordinates, lateral CA uses opposite radial shifts of red/blue, and vignetting is a linear-light corner attenuation. Diffraction preview uses a capped Gaussian approximation of the central Airy lobe in encoded RGB, not wave-optical convolution. Aperture polygons use approximate radial samples of an inscribed regular polygon (3–12 blades) in 3D mode only; sparse samples are not photorealistic. The night scene changes 3D lighting and EV defaults; its 2D fallback remains the generic illustration. No real image fusion or calibrated lens profiles are included.

## Cinematography (v0.6)

Shutter duration = angle/(360 × frame rate). Two captured poses interpolate axial focus distance, lateral camera position, height, yaw and focal length, either linearly or with smoothstep easing. Diopter interpolation blends reciprocal distance rather than meters. The timeline includes both endpoints; CSV contains round(duration × fps)+1 samples with uniform normalized spacing. Playback waits for completed renders and skips late samples; it is not a guaranteed real-time frame rate or encoded video export. Camera pose is constant within each sampled frame; only the existing subject motion is integrated over shutter time. Anamorphic mode scales horizontal ray angle tangent by the squeeze ratio, producing a simplified wider view and vertically elongated defocus in the display; it is not a measured anamorphic lens model. The aspect mask crops the fixed 720×420 preview without stretching; histogram measures the full frame before bars. 2D fallback applies masks but not camera pose or anamorphic optics. Current frame settings can be shared; the full timeline is exported as CSV rather than embedded in shared URLs.

## Academy (v0.7)

Exercises score the existing analytical thin-lens, exposure and nominal motion formulas, with fixed scene parameters. Scores do not validate real photographs or rendered image aesthetics. See the academy guide for details.
