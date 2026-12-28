# Final reference design QA — 2026-12-28

Reviewed the supplied 25.3-second desktop/mobile reel by extracting frames across the hero, work, experience, toolkit, map, contact and footer phases. Compared the visual layout and timing of each scene; the original source was not supplied, so this is a close recreation, not certification of a literal 100% match.

## Observed browser acceptance

| Area | Result |
| --- | --- |
| Navigation and viewport | Desktop 1348 CSS px content width; 320, 390 and 600 px iframe widths; no horizontal document overflow; portrait loaded; mobile menu and Escape work. Earlier 768 px tablet layout checked. |
| Hero | Initial and alternate heading, staggered letter roll, layered portrait and tag placement; rapid switch requests were originally lost during animation, fixed so latest choice wins and both directions settle. |
| Selected work | Six distinct cards and case-study dialogs, desktop curved selection display, scroll progress; keyboard Escape closes the dialog; mobile sticky stack and compact card controls. Fixed mouse-triggered dialog focus affecting the stack order; verified cards z-index 1–6 after close and scroll. Keyboard-focus elevation is preserved. |
| Experience | Six selectable company examples, next/previous controls, staggered data and logo reveal, animated connections; timed rotation when visible and no manual override. |
| Toolkit | All 16 desktop tools returned matching detail labels, 16 radial spokes; icon reveal and mobile rotating positions observed; manually selecting React paused the automatic interaction and showed its detail. |
| People | Detailed locally served Natural Earth world outline loaded; six animated cards settled with six lines, all six pins matched the correct cards. Mobile early selection shows the selected card and leaves five other cards available. |
| Contact | Both local placeholder dialogs open and close without provider contact. Compact 320 px call-to-action remains visible and fits. |
| Footer | Individual letter reveal entered the viewport, 11 characters including the space, scroll indicator reached 100%; all page images loaded. |

## Boundaries

This is local Chromium browser evidence with responsive iframe viewports, not physical-device or all-browser certification. Reduced-motion CSS and JS settings are implemented, but OS-level accessibility setting changes require further real-device acceptance. No real contact, scheduling, payment, or tracking is configured. Source data and imagery are fictional placeholders until personalized. No claim of exact original animations or actual professional experience.
