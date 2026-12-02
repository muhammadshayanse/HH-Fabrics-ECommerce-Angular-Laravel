---
name: "HH fabrics — Quiet Luxury Textile Storefront"
description: "Tailored, textile-led design system for HH fabrics, a Pakistani men's unstitched shalwar kameez fabric brand."
---

## Overview

HH fabrics embodies **quiet luxury**: tailored, textile-led, calm, and trustworthy. Designed for discerning shoppers browsing unstitched men's shalwar kameez cloth (Fantasy Latha, Four Season, and Wash & Wear), the interface compensates for the inability to touch cloth online through generous whitespace, macro fabric photography, honest color notes, and clear suit-length details.

The aesthetic pairs warm linen grounds with deep espresso typography, hairline 1px dividers, and restrained taupe-gold accents. Copy is refined, warm, and confident—written in clear, plain English throughout.

## Colors

The palette is drawn directly from the HH fabrics monogram and linen packaging: deep espresso brown for structure and ink, linen off-white for breathing room, warm linen for tactile surfaces, and taupe gold used sparingly for highlights, badges, and active indicators.

- **Espresso Brown (`#3B2F2A`):** Primary brand ink, headings, body text, and primary action buttons.
- **Taupe Gold (`#B59F83`):** Restrained accent for badges, stars, active states, hairline dividers, and hover highlights.
- **Linen Off-White (`#F5F1EA`):** Default page background.
- **Warm Linen (`#D9D2C7`):** Card surfaces, section bands, and subtle borders.
- **Olive (`#6B7F5A`) & Muted Red (`#A8483B`):** Semantic status indicators for stock availability and form alerts only.

```yaml
colors:
  espresso-brown: "#3B2F2A"
  taupe-gold: "#B59F83"
  linen-off-white: "#F5F1EA"
  warm-linen: "#D9D2C7"
  accent: "#B59F83"
  on-accent: "#241915"
  success: "#6B7F5A"
  on-success: "#0B0B0B"
  error: "#A8483B"
  on-error: "#FFFFFF"
  light:
    primary: "#3B2F2A"
    on-primary: "#FFFFFF"
    primary-container: "#51443E"
    on-primary-container: "#F5F1EA"
    secondary: "#6D5B43"
    on-secondary: "#FFFFFF"
    secondary-container: "#EAE3D8"
    on-secondary-container: "#3B2F2A"
    background: "#F5F1EA"
    on-background: "#3B2F2A"
    surface: "#F5F1EA"
    on-surface: "#3B2F2A"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#EFEAE1"
    surface-container: "#D9D2C7"
    surface-container-high: "#CFC7BA"
    on-surface-variant: "#5E524C"
    outline: "#8C7F78"
    outline-variant: "#D9D2C7"
```

## Typography

**Playfair Display** (weights 500–600) brings refined editorial serif poise to hero headlines, collection titles, and product names. **Inter** (weights 400–600) handles all body copy, UI controls, navigation, forms, tables, labels, and pricing with crisp legibility at every size. Small uppercase labels with `0.1em` letter spacing echo the "HH fabrics" wordmark.

```yaml
typography:
  display-lg:
    fontFamily: "Playfair Display"
    fontSize: 52px
    fontWeight: 600
    lineHeight: 60px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 34px
    fontWeight: 600
    lineHeight: 39px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Playfair Display"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 46px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: 0px
  headline-md-desktop:
    fontFamily: "Playfair Display"
    fontSize: 30px
    fontWeight: 600
    lineHeight: 35px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Playfair Display"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Playfair Display"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  title-lg-desktop:
    fontFamily: "Playfair Display"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.4px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 1.2px
```

## Layout & Spacing

Mobile-first single-column layout (`390px`) with generous vertical breathing room and a `16px` page margin; scales to a `12-column` fluid grid (`1440px` max-width) on desktop. All spacing follows a `4px` / `8px` base rhythm. Touch targets for interactive controls meet a `44px` minimum height.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 40px
  page-margin: 16px
```

## Elevation & Depth

Flat, tactile hierarchy driven by **tonal surface shifts** (`#F5F1EA` background → `#FFFFFF` or `#EFEAE1` cards → `#D9D2C7` warm linen bands) and **1px hairline dividers** (`outline-variant`). Shadows are soft and ambient only on floating bars or sticky headers; never pair heavy shadows with thick borders.

## Shapes

Restrained, tailored geometry: `4px` (`sm`) for primary and secondary buttons, `8px` (`DEFAULT`) for product cards and collection panels, and `9999px` (`full`) for color swatch dots and small pill badges.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Calm, unhurried transitions. Hover and tap feedback resolves in `150ms` using `ease-out`; drawers and carousels decelerate smoothly over `250ms`. Only `transform`, `opacity`, and color properties animate.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Refined, warm, confident, and unhurried. Short sentences. No loud sales hype.
- **Language:** Plain, refined English only across all customer and admin screens.
- **Honesty:** Always surface suit length (`4.5 m`), fabric line (`Fantasy Latha`, `Four Season`), and screen color accuracy notes.
- **Currency & Numbers:** Pakistani Rupees formatted as `Rs. 4,850` with `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
