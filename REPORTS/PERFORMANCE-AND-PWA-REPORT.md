# Performance and PWA Report

**Status:** Static asset/build checks **PASS**; runtime/browser performance and PWA installation **NOT TESTED**.

## Size and implementation

- Generated `dist/`: 32 files, 204,721 bytes total (316 KiB allocated).
- Largest image source: 40,732-byte WebP (1,237×1,536); project records currently contain no
  project-card images. Profile images are not lazy-loaded because the hero image
  is immediately visible; project image templates use `loading="lazy"`.
- Duplicate icon and profile-image copies exist at different paths. The two
  profile images were renamed from `.png` to `.webp` to match their RIFF/WebP
  bytes; both copies were retained. The complete media tree is small (about
  112 KB).
- Frontend remains vanilla modular JS/CSS; no bundler/minifier or new dependency
  was introduced. No Lighthouse, Web Vitals, network waterfall, or browser
  console measurement was available.

## Service worker and manifest

- Cache changed from `md-eyasin-identity-v6-dark` to `v7-dark`. Activation
  removes older caches with the project prefix.
- All 26 `CORE` paths resolve in the generated artifact, including the
  correctly named WebP profile image.
- Install precache tolerates individual offline/optional failures; profile data
  is network-first with cached fallback; static assets use cache-first behavior.
- Worker registration resolves to `/Founder-of-rethertack/sw.js`; worker scope
  and asset URLs derive from its project-subpath location.
- Manifest `start_url` and `scope` are `./`, dark colors are configured, and the
  relative SVG icon exists.
- All 32 generated files returned HTTP 200 when served locally beneath
  `/Founder-of-rethertack/`.
- Installation, offline launch/update behavior, cache migration, and real
  supported-browser behavior are **NOT TESTED**.

## Motion, theme, and accessibility

Reduced-motion styles are present and the showcase starts paused when
`prefers-reduced-motion` is enabled. Dark surfaces and control states were
inspected and residual light surfaces corrected. Contrast ratios, actual
scrollbar rendering, keyboard focus, touch targets, and performance impact of
animation were not measured in a browser.
