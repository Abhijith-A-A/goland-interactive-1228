# GO.Land — Interactive Animated Venue Experience

A highly animated, interactive marketing showcase website for **GO.Land** (Wild West Laser Tag, free-roam **GO.Land VR Arena**, boutique timber **Bowling & Bar**, and **Birthday Loft Events**), built strictly using the **Jackmudr Official Design System Method** combining:

- **Apple Human Interface Guidelines (HIG)** — visual hierarchy, safe-area insets, frosted floating navigation, progressive disclosure, generous whitespace, and ≥ 44px touch targets
- **Google Material Design 3 (M3)** — 5 window-size-class breakpoints (`Compact`, `Medium`, `Expanded`, `Large`, `Extra-large`), canonical layouts (List-Detail journey, Supporting Pane planner, Feed gallery), unified spacing/shape/color tokens, and expressive spring physics motion

See [`DESIGN.md`](DESIGN.md) for the complete token system and [`.agents/skills/goland-design-system/SKILL.md`](.agents/skills/goland-design-system/SKILL.md) for the reusable design & visual verification workflow.

## Interactive Features

1. **Kinetic Hero World Switcher** — clip-path wipes, staggered masked headlines, geometric VR mural shards with pointer depth parallax, and an ambient canvas ember layer (`requestAnimationFrame`, pauses off-screen).
2. **Dual Scroll-Velocity Marquee** — opposing ribbons whose drift speed accelerates smoothly with scroll velocity.
3. **Scrollytelling List-Detail Journey** — sticky photographic stage with directional reveals, atmosphere lighting toggle (`Ambient` / `Arena Dusk` / `Golden Lodge`), and clickable hotspot markers anchored onto real venue landmarks.
4. **Playable Laser Tag Crossfire Range** — 20-second interactive preview directly inside the Saloon and Balcony photographs with squad vest colors (`Emerald` / `Ember`), laser beam vectors, recoil shake, combo multiplier, `localStorage` best score, and optional Web Audio synth toggle.
5. **Scroll-Choreographed Parallax Filmstrip** — dual horizontal strips driven by CSS `view-timeline` (with `IntersectionObserver`/scroll fallback).
6. **Spatial 3D Gallery Deck & Lightbox** — all 6 venue photos (WebP + JPG fallback) with 3D perspective cursor tilt, glare sheen, spring-pill category filters with View Transitions API morphing, and keyboard-accessible `<dialog>` lightbox.
7. **Bowling Lane Simulator** — charge-and-release power meter, spinning hardwood lane throw, pin physics scatter, and strike confetti burst.
8. **M3 Supporting-Pane Group Planner** — dynamic group size slider, occasion switcher, activity toggles with live proportional timeline bar, and copyable itinerary summary dialog.
9. **Live Design Tokens Inspector** — footer trigger opening the interactive `DESIGN.md` spec modal showing live viewport breakpoint class, clickable color tokens, spacing bars, and a playable spring motion test.

## Accessibility & Motion Discipline

- Compositor-first animations (`transform`, `opacity`, `clip-path`)
- Full `@media (prefers-reduced-motion: reduce)` fallbacks across CSS & JS
- Hover transforms gated inside `@media (hover: hover) and (pointer: fine)`
- Native semantic HTML5 `<dialog>`, `<picture>`, keyboard navigation, and skip link

## Verification

Verified via headless Chromium (`verify/capture.py`) at Desktop (`1440×900`), Tablet (`768×1024`), and Mobile (`390×844`): zero console/page errors, zero broken images, and zero horizontal overflow.
