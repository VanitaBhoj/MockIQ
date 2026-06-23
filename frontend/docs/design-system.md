# InterviewIQ Product Design System

## Product character

InterviewIQ is a calm, credible placement-preparation workspace. Interfaces should feel focused and editorial: clear hierarchy, generous whitespace, precise controls, and restrained use of color. Decoration never competes with interview content or performance data.

## Color system

All product colors are semantic CSS variables exposed through Tailwind.

- **Primary / Indigo 600**: primary actions, active navigation, focus, selected data.
- **Slate 950–50**: text, borders, page canvas, and neutral surfaces.
- **Green 600 / 50**: completed work and healthy performance.
- **Amber 600 / 50**: time pressure, pending tasks, and improvement areas.
- **Red 600 / 50**: destructive actions and errors only.
- **White**: primary cards and elevated navigation.

Text and interactive states maintain WCAG AA contrast. Color is always paired with text or an icon.

## Typography

The interface uses the native modern system stack for fast, consistent rendering.

- Display: 48–64px, 650–700 weight, tight tracking.
- Page title: 30–36px, 650–700 weight, tight tracking.
- Section title: 18–22px, 600–650 weight.
- Body: 14–16px, 400–500 weight, 1.5–1.7 line height.
- Labels and metadata: 12–14px, 500–600 weight.
- Numeric metrics use tabular figures.

## Spacing and layout

- Base spacing unit: 4px.
- Page gutters: 16px mobile, 24px tablet, 32px desktop.
- Content maximum: 1280px.
- Section gap: 24px; card grid gap: 16–20px.
- Application shell: 256px sidebar and 64px sticky header.
- Cards use 14–16px radii, 20–24px internal padding, subtle borders, and low soft shadows.

## Component standards

- Primary buttons are reserved for the page's dominant action.
- Inputs are 44px high with visible labels and a 3px accessible focus halo.
- Cards group one concept and avoid nested visual noise.
- Badges communicate status with semantic foreground/background pairs.
- Empty, loading, error, and permission states use the same framed state pattern.
- Charts use indigo as the lead series and slate/green/amber for supporting series.

## Responsive strategy

- Mobile (<640px): single column, full-width actions, collapsible navigation.
- Tablet (640–1024px): two-column metrics, stacked primary workspaces.
- Desktop (1024px+): persistent sidebar, split interview arena, multi-column analytics.
- Wide (1280px+): charts and supporting panels may sit side-by-side; text measure remains constrained.

Interview and form controls preserve logical reading order at every breakpoint. Tables and dense filters scroll or wrap without clipping.

## Motion and accessibility

- Transitions are limited to color, shadow, opacity, and small transforms at 150–200ms.
- `prefers-reduced-motion` disables non-essential animation.
- Every control has keyboard focus, descriptive labels, and a minimum 40–44px target.
- Full-screen/focus experiences never remove access to exit or submit controls.
