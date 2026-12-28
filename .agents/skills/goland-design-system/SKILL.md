---
name: goland-design-system
description: Design system and visual verification workflow for the GO.Land website, synthesized from Apple Human Interface Guidelines (HIG) and Google Material Design 3 (M3).
---

# GO.Land Frontend Design & Visual Check Skill

Always read `/DESIGN.md` before creating or modifying any HTML, CSS, or JS in this repository.

## Rules
1. **Token-only styling:** Reference `--space-*`, `--radius-*`, `--text-*`, `--color-*`, `--ease-*`, and `--dur-*` from `styles.css`. Do not introduce arbitrary spacing, radii, or font sizes.
2. **Canonical responsive structure:** Follow the 5 M3 window size classes (`<600px`, `600–839px`, `840–1199px`, `1200–1599px`, `≥1600px`). Use single-pane layouts on compact/medium and two-pane List-Detail / Supporting Pane on expanded+.
3. **Apple HIG hierarchy & safe areas:** Protect edge insets, preserve generous whitespace, keep prose at 40–60ch, keep floating controls differentiated over media, and guarantee 44×44px minimum hit areas.
4. **Compositor-first motion:** Prefer `transform`, `opacity`, and `clip-path`. Respect `prefers-reduced-motion: reduce` and gate hover physics with `@media (hover: hover) and (pointer: fine)`.
5. **Mandatory screenshot verification loop:** Before claiming completion, run `node verify/capture.mjs`, inspect the captured screenshots for desktop (1440×900), tablet (768×1024), and mobile (390×844), check console errors and horizontal overflow, fix any visual issues, and re-run capture until clean.
