# OneTap Design System

## Theme

Dark-first, restrained Material 3 product UI. Physical scene: a user glances at a phone one-handed under a dim streetlight and must recognize the count and log control instantly. Surfaces are near-black neutrals; a warm amber anchor makes the single primary action unmistakable without turning the whole interface warm.

## Color

Colors are authored as OKLCH design tokens and converted to platform-compatible values at build time where native APIs require ARGB/hex.

### Dark

- Background: `oklch(0.10 0 0)`
- Surface: `oklch(0.15 0.008 91)`
- Elevated: `oklch(0.20 0.010 91)`
- Ink: `oklch(0.96 0.006 91)`
- Muted: `oklch(0.72 0.012 91)`
- Primary: `oklch(0.78 0.16 91)`
- Primary ink: `oklch(0.12 0.02 91)`
- Accent/savings: `oklch(0.72 0.13 160)`
- Danger: `oklch(0.65 0.19 25)`

### Light

- Background: `oklch(1 0 0)`
- Surface: `oklch(0.965 0.004 91)`
- Elevated: `oklch(0.93 0.006 91)`
- Ink: `oklch(0.18 0.012 91)`
- Muted: `oklch(0.47 0.015 91)`
- Primary: `oklch(0.66 0.16 91)`
- Primary ink: `oklch(1 0 0)`
- Accent/savings: `oklch(0.50 0.13 160)`
- Danger: `oklch(0.54 0.19 25)`

## Typography

Use the platform sans family for speed, native familiarity, and broad script coverage. Tabular figures are enabled for metrics. Hierarchy: 40/44 primary count, 28/34 screen title, 20/26 section title, 16/24 body, 14/20 label, 12/16 metadata. Weight rather than decorative type separates levels.

## Layout

Use an 8 dp base grid with 16 dp screen gutters and safe-area-aware bottom spacing. Primary actions sit in the lower thumb zone. The dashboard uses one dominant daily region followed by compact rows and charts; avoid a repeated grid of identical metric cards. Phones are the primary layout, with max-width constraints and widened chart regions on tablets.

## Components

- Quick log: circular 72 dp amber control, plus icon, immediate pressed feedback, accessible label.
- Metrics: label/value pairs with tabular figures and no decorative icon unless it communicates state.
- Panels: 12–16 dp radius, tonal surface without combined wide shadow and border.
- Inputs: Material filled/outlined controls, 48 dp minimum height, persistent labels, inline validation.
- Charts: amber primary series, green savings series, muted grid, text or shape alternatives to color.
- Timeline rows: time, running count, and cost; swipe or overflow menu for correction, never on primary tap.

## Motion

Use 150–220 ms ease-out transitions for count changes, ring progress, and navigation state. Logging uses a short scale/compression response and count crossfade. Respect reduced motion by removing transforms and using instant state updates.

## Voice

Short, factual labels: “Today”, “Spent”, “Saved”, “Log cigarette”. Avoid “failure”, “cheat”, “relapse”, or congratulatory claims. Explain calculations where ambiguity exists.
