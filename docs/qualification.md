# Release qualification

v0.9 is a qualification candidate, not a stable release. Required exact-commit evidence: all numerical tests and all required browser checks pass; Pages deploy and public smoke test succeed. Chromium SwiftShader executes the actual shader; Firefox and WebKit exercise the 2D application. Skips of the Chromium-only GPU test in other engines are intentional. Browser emulation is not physical iOS/Android hardware or GPU certification. Physical devices, assistive technology evaluation, native PWA installation and representative performance measurements remain separate checks. The CSP is a meta policy; GitHub Pages cannot supply all desired response headers (e.g. frame-ancestors). No independent penetration test or WCAG conformance claim.

Local browser qualification uses Playwright pinned to a development version; transitive dependency resolution is not yet locked. The application remains runtime-dependency-free. Record any failed jobs and resolve them before a stable tag. Reference caching and exposure lookup are optimizations, not measured speedup claims.

The browser qualification runner is pinned to Ubuntu 24.04 because Playwright 1.56.1 does not support the Ubuntu 26.04 default runner. This keeps browser installation within the supported OS matrix.
