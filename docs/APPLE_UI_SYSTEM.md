# CSDA Adaptive Apple-Style UI System

## Scope and governing constraints

This specification applies to the complete CSDA Pricing Toolkit. It adapts Apple HIG conventions without copying platform chrome or weakening CSDA semantic colors. Restrained spring behavior is allowed for controls, sheets, and navigation. Course cards remain non-spring and non-3D; their approved 650 ms zero-bounce opening remains authoritative. The Admin Course Editor remains opacity-only, with stable geometry and no zoom. Reduced Motion and Reduced Transparency always override decorative behavior.

## 1. Interaction and motion specification

### Direct response
- Interactive controls visibly respond on pointer-down, not after click.
- Press feedback begins in the same frame and uses `scale(.975)` plus a small luminance reduction.
- Pointer-up and pointer-cancel immediately release the pressed state.
- Press feedback is not applied to course cards or the Course Editor.
- Native scrolling remains available; controls use `touch-action: manipulation` rather than blocking gestures.

### Motion tiers
| Tier | Duration | Curve | Use |
|---|---:|---|---|
| Immediate | 55–140 ms | `cubic-bezier(.2,.85,.25,1)` | Press/release and control acknowledgment |
| Standard | 260 ms | same restrained spring approximation | Segmented controls, hover/focus, material transitions |
| Sheet | 420 ms maximum | same curve, no forced bounce | Non-card sheets and major navigation surfaces |

Animations begin from the browser’s current computed visual state. No queued keyframe sequence should block reversal. Where actual drag tracking is introduced later, transforms must be derived from live pointer displacement and handed to a bounded spring only after release.

### Edge physics
- Native browser scrolling supplies platform rubber-banding where the operating system supports it.
- The app must not simulate overscroll in JavaScript or trap scrolling.
- Future draggable sheets may use bounded snap points at approximately 40%, 72%, and 100% height, but must preserve keyboard navigation and must never hide required actions.

### Accessibility overrides
- `prefers-reduced-motion: reduce`: all added spring/press transitions are removed.
- `prefers-reduced-transparency: reduce`: translucent materials become opaque card surfaces.
- Focus indicators remain visible and use the semantic primary brand color blended toward white for contrast.

## 2. Component and material hierarchy

### Spacing tokens
- `--ios-space-1: 4px`
- `--ios-space-2: 8px`
- `--ios-space-3: 12px`
- `--ios-space-4: 16px`
- `--ios-space-5: 20px`
- `--ios-space-6: 24px`
- `--ios-space-8: 32px`

Use 16 px as the default inter-component rhythm and 20–24 px for card interiors and major section separation.

### Radius tokens
- Controls: `10px`
- Cards and notices: `16px`
- Sheets and large dialogs: `24px`
- Pills: `999px`

### Type roles
- Large title: responsive 28–34 px, negative optical tracking
- Title: 22 px
- Headline: 17 px
- Body: 15 px with comfortable line height
- Caption/field label: 12 px minimum
- Section eyebrow: 11 px, tracked uppercase

Typography uses the native system stack already supplied by the app. Text remains antialiased and uses tabular numerals for finance values.

### Color roles
Existing semantic tokens remain authoritative:
- Primary text: `--txt`
- Secondary text: `--sec`
- Tertiary text: `--ter`
- Primary action: `--primary-brand`
- Information/action blue: `--action-blue`
- Success: `--success`
- Warning: `--warning`
- Danger: `--danger`
- Card/background roles: `--card`, `--bg`, `--bg2`, `--bg3`

New material roles:
- Thin: 78% card surface mixed with transparency
- Regular: 88% card surface mixed with transparency
- Thick: 96% card surface mixed with transparency
- Separator: 14% primary text mixed with transparency

All semantic text/background combinations must continue to meet WCAG AA. Status meaning must never be conveyed only by translucency or color.

### Components
- Buttons and inputs: minimum 44 × 44 CSS px target.
- Segmented controls: inset grouped surface, 3 px interior padding, 9 px segment radius.
- Cards: opaque or thick material with one separator boundary and soft shadow.
- Modal/sheet: thick material, 24 px upper corners, adaptive bottom-sheet shape below 720 px.
- Sidebar: thin material with blur and opaque fallback.
- Alerts: preserve explicit icon, heading, and text; semantic color supplements rather than replaces language.

## 3. Edge states

### Loading
- Reserve at least 132 px so content does not shift.
- Use a status message plus the existing reduced-motion-aware progress indicator.
- Never disable closing or navigation solely because decorative loading motion is running.

### Empty
- State what is empty, why that may be expected, and the next safe action.
- Use centered but left-readable copy with one primary action at most.
- Do not represent empty operational data as zero success.

### Error
- Place the message next to the failed field/action and retain entered values.
- Use `role="alert"` for blocking errors and `role="status"` for routine confirmations.
- Explain the corrective action in plain language.
- Destructive failures must never silently retry or erase local state.

### Offline
- Keep saved local workflows usable.
- Identify operations requiring network or external verification.
- Do not imply that a payment, notification, or government submission was transmitted when it was only recorded locally.

## 4. Do / don’t rules

### Do
- Respond immediately on pointer-down.
- Keep controls interruptible and release on pointer-cancel.
- Maintain a 44 px minimum target.
- Use one material hierarchy per surface level.
- Keep 16 px vertical rhythm between peer sections.
- Preserve semantic status labels and WCAG AA contrast.
- Use native controls where they provide better keyboard, date, select, or mobile behavior.
- Respect Reduced Motion and Reduced Transparency.

### Don’t
- Do not add spring, bounce, 3D flip, or elastic motion to course cards.
- Do not add zoom or geometry animation to the Course Editor.
- Do not stack blur on blur without an opaque fallback.
- Do not use translucency behind dense tables where it harms legibility.
- Do not make tiny icon-only targets.
- Do not delay visual press feedback until click.
- Do not trap scroll or implement artificial rubber-banding.
- Do not use color alone for finance, TESDA, academic, or lifecycle state.
- Do not invent grading, completed-hour, GPA, or final TOR rules.
