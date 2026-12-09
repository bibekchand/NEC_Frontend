---
name: "Engineering License Preparation — Design System"
description: "A warm-paper daylight design system with a clean, tactile neo-cartoon polish: Fredoka brand titles, Quicksand headings, Nunito UI controls, Plus Jakarta Sans study copy, crisp 2px ink borders with hard-offset shadows, and a single dependable blue primary accent."
---

## Overview

NEC Prep looks like a well-organized desk in good daylight. The dominant surface is not pure white but a warm, paper-soft off-white (`#F6F5F4`) that takes the clinical edge off the screen and makes long study sessions feel like reading a calm, well-typeset document. Brand titles are set in **Fredoka**, headings in **Quicksand**, UI labels and buttons in **Nunito**, and study content in **Plus Jakarta Sans** in near-black ink. The whole system whispers in greys and blacks, then says exactly one thing in colour: a single, dependable blue (`#0075DE`) reserved strictly for primary calls-to-action, inline links, and active focus signals.

Against that quiet chrome, a decorative-only multi-colour sticker palette (sky, purple, pink, orange, teal, green) appears only in small discipline badges, category dots, and study-note icons—never as CTAs or structural fills. Surfaces are defined by `1px` hairlines (`#E6E6E6`) and barely-there layered shadows rather than heavy elevation.

## Colors

- **Primary:** Notion Blue (`#0075DE`, active `#005BAB`) — the single structural accent for primary CTAs, links, and active states.
- **Secondary:** Deep Indigo (`#213183`) — reserved for inverted dark-island hero moments when needed.
- **Surfaces:** Warm Paper (`#F6F5F4`) page canvas paired with pure White (`#FFFFFF`) cards and `1px` Hairline (`#E6E6E6`) borders.
- **Sticker Palette (Decorative Only):** Sky, Purple, Pink, Orange, Teal, and Green for discipline/topic dots and study note accents.

```yaml
colors:
  accent-sky: "#62AEF0"
  accent-purple: "#D6B6F6"
  accent-purple-deep: "#391C57"
  accent-pink: "#FF64C8"
  accent-orange: "#DD5B00"
  accent-orange-deep: "#793400"
  accent-teal: "#2A9D99"
  accent-green: "#1AAE39"
  accent-brown: "#523410"
  success: "#137333"
  on-success: "#FFFFFF"
  success-container: "#E6F4EA"
  on-success-container: "#0D5224"
  light:
    primary: "#0075DE"
    on-primary: "#FFFFFF"
    primary-container: "#005BAB"
    on-primary-container: "#FFFFFF"
    secondary: "#213183"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFF3EB"
    on-secondary-container: "#793400"
    tertiary: "#391C57"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#F5EEFD"
    on-tertiary-container: "#391C57"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F6F5F4"
    on-background: "#111110"
    surface: "#F6F5F4"
    surface-dim: "#E6E6E6"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F6F5F4"
    surface-container: "#EFEEEC"
    surface-container-high: "#E6E6E6"
    surface-container-highest: "#DDDDDD"
    on-surface: "#111110"
    surface-variant: "#EBF4FD"
    on-surface-variant: "#615D59"
    outline: "#615D59"
    outline-variant: "#E6E6E6"
    inverse-surface: "#213183"
    inverse-on-surface: "#FFFFFF"
    inverse-primary: "#62AEF0"
  dark:
    primary: "#62AEF0"
    on-primary: "#002B54"
    primary-container: "#005BAB"
    on-primary-container: "#FFFFFF"
    secondary: "#D6B6F6"
    on-secondary: "#391C57"
    secondary-container: "#213183"
    on-secondary-container: "#FFFFFF"
    tertiary: "#FF64C8"
    on-tertiary: "#4A002F"
    tertiary-container: "#391C57"
    on-tertiary-container: "#D6B6F6"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#191918"
    on-background: "#F6F5F4"
    surface: "#191918"
    surface-dim: "#121211"
    surface-bright: "#2A2927"
    surface-container-lowest: "#20201E"
    surface-container-low: "#262523"
    surface-container: "#2D2C2A"
    surface-container-high: "#363532"
    surface-container-highest: "#403F3C"
    on-surface: "#F6F5F4"
    surface-variant: "#2D2C2A"
    on-surface-variant: "#A39E98"
    outline: "#A39E98"
    outline-variant: "#363532"
    inverse-surface: "#F6F5F4"
    inverse-on-surface: "#191918"
    inverse-primary: "#0075DE"
```

## Typography

App branding is set in **Fredoka** (`700`) to echo the rounded vector mascot, display and section headings use **Quicksand** (`600`–`700`) for approachable engineering structure, UI controls and buttons use **Nunito** (`500`–`600`), and study questions, explanations, and notes use **Plus Jakarta Sans** (`400`) paired with **JetBrains Mono** for option keys (`A`, `B`, `C`, `D`) and tabular counters.

```yaml
typography:
  brand-md:
    fontFamily: "Fredoka"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.25px
  display-lg:
    fontFamily: "Quicksand"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Quicksand"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Quicksand"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Quicksand"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.25px
  title-md:
    fontFamily: "Quicksand"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.125px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Nunito"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  label-md:
    fontFamily: "Nunito"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Nunito"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.125px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Content is centred on a wide desktop container (`max-w-5xl` for syllabus grids, `max-w-3xl` for focused reading sheets) with generous outer gutters. Base unit is `8px`, with `24px` (`gutter-lg`) card padding and whitespace acting as the primary grouping device.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Elevation uses a **clean, tactile neo-cartoon** approach: cards and interactive controls sit on `#F6F5F4` with crisp `2px` ink borders (`#111110`) and crisp hard-offset bottom shadows (`0 3px 0 #111110`, or `0 3px 0 #005BAB` on primary buttons) that press down on click, keeping the page airy and easy on the eyes without muddy blur shadows.

## Shapes

Pill-shaped primary CTAs (`rounded-full`) pair with friendly `8px–12px` (`rounded-md` / `rounded-lg`) utility buttons and option rows, `16px` (`rounded-xl`) feature/question cards, and `4px–8px` (`rounded-xs` / `rounded-md`) form fields and option key badges.

```yaml
rounded:
  xs: 4px
  sm: 5px
  DEFAULT: 8px
  md: 8px
  lg: 12px
  xl: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and understated: `120ms` (`ease-out`) for option selection and hover states, `220ms` (`cubic-bezier(0.2, 0, 0, 1)`) for explanation/note reveals, and a subtle `scale(0.97)` press feel on primary pill CTAs.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Quiet-confident, clear, academic, and encouraging.
- **Capitalisation:** Sentence case for questions, options, and explanations; title case for disciplines and subjects.
- **Action labels:** Verb-led labels (`Start Practice`, `Next Question`, `Previous`, `Switch Topic`, `Hide Note`).

## Do's and Don'ts

### Do
- Reserve `primary` (`#0075DE`) strictly for primary actions, inline links, and active/focus signals.
- Keep the page on the warm `surface` (`#F6F5F4`) canvas and use pure white `surface-container-lowest` (`#FFFFFF`) for cards and fields.
- Let sticker-palette colours live only in small category dots, discipline icons, and decorative accents.
- Pair `Fredoka` for the app title with `Quicksand` headings, `Nunito` UI controls, and `Plus Jakarta Sans` body copy for high-contrast readability.
- Use `rounded-full` for primary CTAs, `rounded-xl` for feature/question cards, and `rounded-md` (`8px`) for utility buttons and form fields.

### Don't
- Don't paint a CTA or structural fill in any sticker-palette colour.
- Don't introduce a second structural accent alongside `primary`.
- Don't put `rounded-full` radii on form fields or text inputs—keep them at `rounded-md` (`8px`).
- Don't use muddy blurred drop-shadows; rely on crisp `2px` ink borders (`#111110`) and hard-offset bottom shadows (`0 3px 0 #111110`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
