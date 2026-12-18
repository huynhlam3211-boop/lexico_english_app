---
name: "Lexico Design System"
description: "Light-mode mobile vocabulary learning design system for Lexico, featuring a bright, luminous tangerine-orange identity (#FF8200, #FF951F, #FFB347), soft pastels, and #F8F9FD canvas with standardized Nunito Sans typography, 64px header, and minimalist icon-only bottom navigation."
---

## Overview

Lexico is a mobile-first Vietnamese-language English vocabulary and learning application. The visual language is soft, friendly, spacious, and energetic—anchored by a `#F8F9FD` light canvas, pure `#FFFFFF` elevated cards with `16px` corner radii and subtle shadows, and vibrant tangerine-orange (`#FF8200`, `#FF951F`, `#FFB347`) accents paired with soft pastel icon containers (`#FFE5CC`, `#D8DEFF`, `#EBD8FF`).

## Colors

The color system uses a bright, luminous tangerine-orange identity alongside the existing blue, purple, green, and neutral palettes:

- **Brand:** `primary` (`#FF8200`), `bright-orange` (`#FF951F`), `light-orange` (`#FFB347`), `soft-orange` (`#FFD099`), `pastel-orange` / `orange-pastel` (`#FFE5CC`), `orange-surface` (`#FFF5E9`), `orange-text` (`#D95800`), and `chart-orange` (`#FFD099`). Avoid dark orange, brown, mustard, or muted color overlays; use the `linear-gradient(135deg, #FF8200 0%, #FF951F 50%, #FFB347 100%)` gradient on the Learning Continuation Card with white typography and a white CTA.
- **Learning & Achievements:** `blue` (`#2563EB`) with `light-blue` (`#D8DEFF`), and `purple` (`#7C3AED`) with `light-purple` (`#EBD8FF`).
- **Neutral:** `background` (`#F8F9FD`), `surface` (`#FFFFFF`), `subtle-surface` (`#F1F5F9`), `divider` (`#E2E8F0`), `primary-text` (`#0F172A`), and `secondary-text` (`#64748B`).
- **Semantic:** `success` (`#10B981`) and `error` (`#EF4444`).
- **Mode Policy:** Light-mode only, preserving the original Figma appearance.

```yaml
colors:
  primary: "#FF8200"
  on-primary: "#0F172A"
  bright-orange: "#FF951F"
  light-orange: "#FFB347"
  soft-orange: "#FFD099"
  pastel-orange: "#FFE5CC"
  orange-pastel: "#FFE5CC"
  on-orange-pastel: "#9A3412"
  orange-surface: "#FFF5E9"
  orange-text: "#D95800"
  chart-orange: "#FFD099"
  primary-container: "#FFE5CC"
  on-primary-container: "#9A3412"
  blue: "#2563EB"
  light-blue: "#D8DEFF"
  on-light-blue: "#1E40AF"
  secondary: "#2563EB"
  on-secondary: "#FFFFFF"
  secondary-container: "#D8DEFF"
  on-secondary-container: "#1E40AF"
  purple: "#7C3AED"
  light-purple: "#EBD8FF"
  on-light-purple: "#5B21B6"
  tertiary: "#7C3AED"
  on-tertiary: "#FFFFFF"
  tertiary-container: "#EBD8FF"
  on-tertiary-container: "#5B21B6"
  background: "#F8F9FD"
  surface: "#FFFFFF"
  on-surface: "#0F172A"
  surface-subtle: "#F8F9FD"
  subtle-surface: "#F1F5F9"
  surface-container: "#F1F5F9"
  divider: "#E2E8F0"
  outline: "#94A3B8"
  outline-variant: "#E2E8F0"
  primary-text: "#0F172A"
  secondary-text: "#64748B"
  on-surface-variant: "#334155"
  on-surface-muted: "#64748B"
  success: "#10B981"
  on-success: "#054232"
  success-container: "#D1FAE5"
  on-success-container: "#065F46"
  error: "#EF4444"
  on-error: "#3C0909"
  error-container: "#FEE2E2"
  on-error-container: "#991B1B"
```

## Typography

**Nunito Sans** is used consistently across all screens with comfortable line heights, natural text wrapping, and clear hierarchy—avoiding excessively small text or unnecessary uppercase labels.

```yaml
typography:
  page-title:
    fontFamily: "Nunito Sans"
    fontSize: 24px
    fontWeight: 800
    lineHeight: 32px
    letterSpacing: -0.3px
  large-stat:
    fontFamily: "Nunito Sans"
    fontSize: 24px
    fontWeight: 800
    lineHeight: 30px
    letterSpacing: -0.3px
  headline-lg:
    fontFamily: "Nunito Sans"
    fontSize: 24px
    fontWeight: 800
    lineHeight: 32px
    letterSpacing: -0.3px
  section-title:
    fontFamily: "Nunito Sans"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Nunito Sans"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: -0.2px
  headline-sm:
    fontFamily: "Nunito Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  card-title:
    fontFamily: "Nunito Sans"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Nunito Sans"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  title-md:
    fontFamily: "Nunito Sans"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0px
  button-label:
    fontFamily: "Nunito Sans"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0px
  body:
    fontFamily: "Nunito Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-md:
    fontFamily: "Nunito Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Nunito Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
  secondary-text:
    fontFamily: "Nunito Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Nunito Sans"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Nunito Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Nunito Sans"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
  caption:
    fontFamily: "Nunito Sans"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Screens target a `390px` mobile frame with `16px` horizontal padding (`358px` content column):

- **Spacing System:** `20–24px` section spacing, `12px` card spacing, `16px` card internal padding, `44–48px` standard button height.
- **Header:** Standardized `64px` height, `16px` horizontal padding, official Lexico logo on the left, and aligned streak, XP, and profile avatar on the right.
- **Bottom Navigation:** `358px` × `64px` rounded white floating bar (`16px`–`20px` radius) with subtle shadow, 5 evenly distributed `24px` icons, `48×48px` center orange circular Flashcards button, `#FF8200` active icon, `#64748B` inactive icons, and zero visible text labels, dots, underlines, or background highlights. Scrollable content reserves `96px` bottom clearance.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  section-gap: 20px
  gutter-xl: 24px
  section: 24px
  page-margin: 16px
  header-height: 64px
  nav-height: 64px
  nav-clearance: 96px
```

## Elevation & Depth

Cards sit on `#F8F9FD` using soft ambient shadows (`0 2px 12px rgba(15, 23, 42, 0.04)`) and subtle `1px` `#E2E8F0` dividers rather than heavy borders or dashed outlines. The floating bottom navigation uses `0 8px 24px -4px rgba(15, 23, 42, 0.10)`.

## Shapes

Consistent `16px` card corner radius (`rounded-md`), `12px` inner element radius (`rounded`), `8px` small radius (`rounded-sm`), and `9999px` pill/avatar radius (`rounded-full`).

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Subtle, responsive transitions (`120ms` state changes, `240ms` surface enter) honoring `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Language & Tone:** Friendly, encouraging Vietnamese interface copy with authentic English course names (`Everyday English`).
- **Standardization Rules (Do's & Don'ts):**
  - **Do** use the official `Lexico Learning Logo.png` image asset for brand identification in the main header.
  - **Do** use the minimalist icon-only 5-slot bottom navigation bar (`358×64px`) with `#FF8200` active icon color, `#64748B` inactive icons, and the `48×48px` orange circular Flashcards button (`Orange Circle Tag Logo.png`).
  - **Do not** add visible text labels, active indicator dots, underlines, top bars, or background highlights to the bottom navigation.
  - **Do not** use dark brown branding or dashed borders.

## Components

- `components/typography.html` — Nunito Sans typographic scale
- `components/button.html` — Primary, secondary, icon, and with-icon actions
- `components/card.html` — Elevated, action, interactive, and Learning Continuation cards
- `components/brand-logo.html` — Official Lexico brand logo lockup
- `components/header.html` — Standardized 64px main, secondary, and session headers
- `components/bottom-navigation.html` — Minimalist icon-only 5-slot bottom navigation & center Flashcards button
