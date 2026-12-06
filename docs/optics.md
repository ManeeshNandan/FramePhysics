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
