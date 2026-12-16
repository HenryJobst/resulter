---
name: Resulter
description: Orienteering results, readable at a glance like a posted result list
colors:
  flag-orange: "#f97316"
  flag-orange-ink: "#c2410c"
  flag-orange-night: "#fb923c"
  paper: "#ffffff"
  paper-shade: "#f9fafb"
  paper-band: "#f3f4f6"
  rule: "#e5e7eb"
  ink: "#111827"
  ink-soft: "#4b5563"
  ink-faint: "#6b7280"
  night: "#1f2937"
  night-deep: "#111827"
  night-ink: "#f3f4f6"
  highlight-bright: "#fbbf24"
  highlight-light: "#fef3c7"
typography:
  headline:
    fontFamily: "Fraunces, 'Times New Roman', serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Manrope, system-ui, -apple-system, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Manrope, system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Manrope, system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.43
    letterSpacing: "0.015em"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.flag-orange-ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  nav-item-active:
    backgroundColor: "{colors.flag-orange-ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "10px 16px"
  card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
  table-cell:
    textColor: "{colors.ink-soft}"
    padding: "12px 16px"
---

# Design System: Resulter

> [Deutsch](DESIGN.de.md) · **English**

## Overview

**Creative North Star: "The Posted Result List"**

People look up one name, one place, one time, days after the race and at their leisure. The result list comes first: sober, quick to read, with decoration kept to the edges. White paper (or a dark slate at night), dark text, thin rules, and one orange that marks where to act or look.

A serif for page headings gives the list a printed, club-event character; everything that is data or control is set in Manrope. Competitor views and organiser views share this vocabulary and differ in density and tools.

**Key Characteristics:**
- Tables and lists carry the page.
- One accent, orange, used sparingly.
- Flat surfaces separated by rules and tonal steps.
- Light and dark are equal, following the system setting.

This file describes the target. Where the shipped code differs, it says **Current code**.

## Colors

Neutral paper and ink with a single warm accent.

### Primary
- **Flag Orange** (`flag-orange`): accent for icons, borders, tints and focus.
- **Flag Orange Ink** (`flag-orange-ink`): orange surfaces that carry white text, and orange text on light backgrounds (about 5.2:1).
- **Flag Orange Night** (`flag-orange-night`): primary in dark mode, with dark text on it.

### Neutral
- **Paper, Paper Shade, Paper Band** (`paper`, `paper-shade`, `paper-band`): page, sidebar and footer, grouped areas.
- **Rule** (`rule`): dividers and borders.
- **Ink, Ink Soft, Ink Faint** (`ink`, `ink-soft`, `ink-faint`): primary, secondary and tertiary text.
- **Night, Night Deep, Night Ink** (`night`, `night-deep`, `night-ink`): dark-mode page, sidebar and footer, text.

### Highlight
- **Highlight Bright and Light** (`highlight-bright`, `highlight-light`): the deep-linked table row, first bright, then settling. Dark mode uses `#f59e0b` and `#854d0e`.

Status colours (success, warn, danger, info) come from the OpenVue Lara severities.

### Named Rules
**The White-on-Orange Rule.** White text sits only on Flag Orange Ink, never on Flag Orange (about 2.8:1, fails WCAG AA).

**Current code:** the OpenVue preset maps primary to `orange-500` with white contrast text, so the active navigation item and primary buttons fail this rule. App CSS uses Tailwind gray neutrals while OpenVue surfaces use slate.

## Typography

**Headline Font:** Fraunces (with Times New Roman)
**Body and Label Font:** Manrope (with system-ui)

Both are bundled locally through Fontsource.

### Hierarchy
- **Headline** (700, 1.875rem): page and section headings, `h1` and `h2`.
- **Title** (600, 1.25rem): panel and group headings.
- **Body** (400, 1rem): text and table cells.
- **Label** (600, 0.875rem): table headers, form labels. 0.75rem for small metadata.

### Named Rules
**The Serif Stops at Headings Rule.** Fraunces is for `h1` and `h2` only; names, times, controls and labels are Manrope.

Certificate fonts belong to the certificate output, not to the interface.

## Layout

A sticky top bar, a collapsible settings sidebar for administrators, a fluid main column with 48px padding (16px horizontal on phones), and a footer. Below 1024px the top navigation becomes a mobile menu. Breakpoints are Tailwind's defaults (640, 768, 1024, 1280px). Spacing steps are 8, 12, 16 and 24px. Dashboard cards form one, two or three columns.

## Elevation & Depth

Flat. Depth comes from rules and the Paper to Paper Band steps. Shadows are reserved for overlays (dialogs, dropdowns, toasts, menus).

### Named Rules
**The Still Surface Rule.** Nothing lifts or grows on hover; hover changes tint or border colour.

**Current code:** cards and panels carry soft shadows that deepen on hover, `.p-button:hover` scales to 1.05, the dashboard icon scales to 1.1.

## Shapes

Gently rounded: controls 6px, panels 8px, cards 12px. Pills for the active navigation item and count badges. The start page hero alone uses 18px. Borders are 1px.

## Components

### Buttons
Plain and steady. OpenVue `Button`, 6px radius, weight 600 label. Primary is filled orange; secondary and text variants are neutral; destructive actions use `severity="danger"`. Icon-only buttons are round and need an `aria-label`.

### Navigation
Text items with a PrimeIcons icon. The active item is a filled orange pill. The top bar is translucent paper with an 8px blur. The sidebar lists master data under a small uppercase heading.

### Cards and Panels
White, thin border, 12px (cards) or 8px (panels). A panel header names the race and holds its analysis actions on the right.

### Tables
The signature component. OpenVue `DataTable`: semibold 0.875rem headers, rule-separated and striped rows, a 5% orange hover tint, and the deep-link highlight row.

### Inputs
OpenVue Lara defaults: 1px border, 6px radius, the theme's focus ring.

### Dashboard Stat
Label above a large figure, with an orange icon on a pale orange tile. Clickable stats are keyboard-operable with a 2px orange focus outline.

## Do's and Don'ts

### Do:
- **Do** put the result list first and decoration at the edges.
- **Do** use `flag-orange-ink` wherever white text sits on orange.
- **Do** define every new surface for light and dark.
- **Do** build from OpenVue components and Tailwind utilities.
- **Do** keep a visible focus state and honour `prefers-reduced-motion`.

### Don't:
- **Don't** put white text on `flag-orange`.
- **Don't** add hover scaling or lifting.
- **Don't** set data or controls in Fraunces.
- **Don't** signal status by colour alone.
