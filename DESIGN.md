# DESIGN.md — GO.Land Interactive Experience

> Design specification synthesized using the **Jackmudr Official Design System Method** (`Apple Human Interface Guidelines` + `Google Material Design 3`), tailored for a consumer entertainment venue and interactive showcase website.

---

## 1. Selected Design System Pairing

| System | Role in This Project | Source Reference |
| --- | --- | --- |
| **Apple Human Interface Guidelines (HIG)** | Visual hierarchy, generous negative space, safe-area inset handling, progressive disclosure, floating translucent navigation (`Liquid Glass`-style scroll edge elevation), minimum 44px touch targets, dynamic text scaling | `developer.apple.com/design/human-interface-guidelines/layout` |
| **Google Material Design 3 (M3)** | 5 canonical window-size-class breakpoints (`compact`, `medium`, `expanded`, `large`, `extra-large`), canonical layouts (Feed, List-Detail, Supporting Pane), fluid 12-column responsive grid, expressive spring physics motion tokens | `m3.material.io/foundations/layout/canonical-examples/overview` · `m3.material.io/styles/motion/overview/how-it-works` |

> **Why only these two?** Per the method, pairing Apple HIG + M3 avoids conflicts with enterprise grid systems (IBM Carbon, Ant Design, Fluent 2, Atlassian) which optimize for dense dashboards rather than expressive consumer media sites.

---

## 2. Unified Design Tokens

**Rule:** No arbitrary pixel values for spacing, radii, typography, or layout breakpoints inside component CSS. Every dimension references a token defined in `:root` in `styles.css`.

### 2.1 Color Palette (Derived from Venue Photography)

| Token | Value | Source / Role |
| --- | --- | --- |
| `--color-surface-void` | `#12100d` | Deep timber shadow ground (primary canvas) |
| `--color-surface-base` | `#1a1612` | Aged wood & dark stone base |
| `--color-surface-raised` | `#241f19` | Elevated card & sheet container |
| `--color-surface-high` | `#302820` | Interactive hover / control surface |
| `--color-surface-glass` | `rgba(26, 22, 18, 0.72)` | Apple HIG floating control bar over media |
| `--color-surface-cream` | `#f2eadc` | Daytime bowling & birthday loft limestone section |
| `--color-surface-cream-raised` | `#fbf7ef` | Elevated card on light canvas |
| `--color-ink-primary` | `#f6efe3` | Primary ink on dark timber surfaces |
| `--color-ink-secondary` | `#c7baa4` | Supporting copy on dark surfaces (≥ 7.2:1 contrast on `#1a1612`) |
| `--color-ink-muted` | `#9a8d78` | Metadata / captions on dark surfaces (≥ 4.6:1 contrast on `#1a1612`) |
| `--color-ink-dark` | `#1c1712` | Primary ink on warm cream surfaces |
| `--color-ink-dark-secondary` | `#534739` | Supporting copy on warm cream surfaces (≥ 7.4:1 contrast) |
| `--color-brand-forest` | `#2d6046` | GO.Land VR mural forest green |
| `--color-brand-forest-bright` | `#3f8c64` | Active forest accent on dark ground |
| `--color-brand-amber` | `#d98a32` | Saloon lantern & VR geometric gold |
| `--color-brand-amber-bright` | `#f0b35a` | Primary CTA highlight & warm glow |
| `--color-brand-terracotta` | `#b86b49` | Birthday loft balloon accent |
| `--color-signal-emerald` | `#3be882` | Green squad LED vest & arena hit feedback |
| `--color-signal-ember` | `#ee5244` | Red squad LED vest & sniper laser beam |
| `--color-border-subtle` | `rgba(246, 239, 227, 0.12)` | Hairline separator on dark surfaces |
| `--color-border-strong` | `rgba(246, 239, 227, 0.24)` | Active border on dark surfaces |
| `--color-border-light` | `rgba(28, 23, 18, 0.14)` | Hairline separator on cream surfaces |

### 2.2 Spacing Scale (4px / 8px Base Grid)

```css
--space-1: 0.25rem;   /*  4px */
--space-2: 0.5rem;    /*  8px */
--space-3: 0.75rem;   /* 12px */
--space-4: 1rem;      /* 16px */
--space-5: 1.25rem;   /* 20px */
--space-6: 1.5rem;    /* 24px */
--space-8: 2rem;      /* 32px */
--space-10: 2.5rem;   /* 40px */
--space-12: 3rem;     /* 48px */
--space-16: 4rem;     /* 64px */
--space-20: 5rem;     /* 80px */
--space-24: 6rem;     /* 96px */
--space-32: 8rem;     /* 128px */
```

### 2.3 Radius Scale (M3 Shape Hierarchy)

```css
--radius-xs: 0.375rem;  /*  6px — chips & tight badges */
--radius-sm: 0.625rem;  /* 10px — inputs & compact tiles */
--radius-md: 1rem;      /* 16px — media cards & panels */
--radius-lg: 1.5rem;    /* 24px — hero frames & modals */
--radius-xl: 2rem;      /* 32px — large stage containers */
--radius-pill: 9999px;  /* pill buttons, tabs, floating nav */
```

### 2.4 Typography Scale (Fluid Dynamic Type Ready)

- **Display Font:** `'Bricolage Grotesque', system-ui, sans-serif` — geometric character echoing the `GO.Land VR` wall lettering and rustic warmth.
- **Body Font:** `'Plus Jakarta Sans', system-ui, -apple-system, sans-serif` — crisp readability across compact and desktop screens (40–60ch optimal line length per M3).
- **Mono Font (HUD / Token Readouts Only):** `'JetBrains Mono', ui-monospace, monospace` — used strictly for timers, scores, and live design-token readouts.

```css
--text-xs:   clamp(0.75rem, 0.72rem + 0.15vw, 0.8125rem);
--text-sm:   clamp(0.875rem, 0.84rem + 0.18vw, 0.9375rem);
--text-base: clamp(1rem, 0.96rem + 0.2vw, 1.0625rem);
--text-lg:   clamp(1.125rem, 1.05rem + 0.35vw, 1.3125rem);
--text-xl:   clamp(1.375rem, 1.2rem + 0.75vw, 1.875rem);
--text-2xl:  clamp(1.875rem, 1.45rem + 1.8vw, 3rem);
--text-3xl:  clamp(2.5rem, 1.7rem + 3.4vw, 4.75rem);
--text-hero: clamp(3rem, 2rem + 4.8vw, 6.25rem);
```

### 2.5 Responsive Window Size Classes (Material Design 3)

| Class | Breakpoint | Columns | Page Margin | Canonical Pattern |
| --- | --- | --- | --- | --- |
| **Compact** | `< 600px` | 4 | `16px` (`--space-4`) | Single pane, stacked hero, bottom/drawer compact nav, 44px min touch targets |
| **Medium** | `600px – 839px` | 8 | `24px` (`--space-6`) | 2-column gallery cards, adaptive planner stack |
| **Expanded** | `840px – 1199px` | 12 | `32px` (`--space-8`) | Two-pane List-Detail journey & Supporting Pane planner |
| **Large** | `1200px – 1599px` | 12 | `48px` (`--space-12`) | Sticky visual stage + rich parallax filmstrip |
| **Extra-large** | `≥ 1600px` | 12 | `64px` (`--space-16`) | Centered max-width `1440px` stage inside edge-to-edge imagery |

### 2.6 Motion & Physics Tokens (M3 Expressive + Compositor-Only)

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);         /* crisp entrance / UI response */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);     /* morphing / clip-path wipes */
--ease-spring: cubic-bezier(0.34, 1.42, 0.64, 1);   /* playful expressive spring (tabs, chips, bursts) */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);      /* Apple-style modal/sheet curve */

--dur-press: 140ms;
--dur-fast: 200ms;
--dur-base: 340ms;
--dur-slow: 560ms;
--dur-stage: 780ms;
```

**Motion Safety Rules:**
1. Animate `transform`, `opacity`, and `clip-path` only (never `width`, `height`, `top`, `left`, `margin`, `padding`).
2. Gate hover transforms inside `@media (hover: hover) and (pointer: fine)`.
3. Ship `@media (prefers-reduced-motion: reduce)` fallbacks reducing spatial movement to gentle opacity transitions and pausing canvas loops.
4. Use CSS Scroll-Driven Animations (`scroll()`, `view()`) with `@supports` guards and clean `IntersectionObserver` / scroll listener fallbacks.
5. Never use `scale(0)` entrances — start from `scale(0.94)` + `opacity: 0`.

---

## 3. Safe Areas & Layout Rules (Apple HIG)

- Apply `viewport-fit=cover` and pad fixed chrome with `env(safe-area-inset-top)`, `env(safe-area-inset-left)`, `env(safe-area-inset-right)`, `env(safe-area-inset-bottom)`.
- Keep prose containers within `max-width: 60ch` so lines stay comfortably scannable across ultrawide displays.
- Maintain floating translucent navigation (`backdrop-filter: blur(18px) saturate(140%)`) over full-bleed imagery, never crowding links into two wrapped lines.
- Ensure every clickable target meets or exceeds `44×44px` on touch viewports.

---

## 4. Visual Verification Checklist

After every significant build or edit:
1. Render the live site in headless Chromium across:
   - Desktop **1440×900** (Full page + Hero + Interactive sections)
   - Tablet **768×1024**
   - Mobile **390×844**
2. Check zero console errors, zero broken images, zero horizontal overflow (`scrollWidth <= clientWidth`).
3. Visually inspect every screenshot for alignment, whitespace, contrast, text clipping, aspect-ratio distortion, and balanced visual hierarchy.
4. Exercise interactive controls (world switcher, laser range targets, gallery filter + lightbox, group planner, bowling lane simulator, design tokens inspector) and verify smooth DOM state changes.
5. Fix every defect found and re-verify before publishing.
