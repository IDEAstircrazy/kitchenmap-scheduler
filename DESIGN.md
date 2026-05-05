# KitchenMap Scheduler — Design Brief

## Tone & Purpose
Professional restaurant operations platform. Kitchen managers and staff need quick, spatial visual reference to see who is assigned where. Dark mode by default — high focus, low eye strain in kitchen environment. Clean, modern, no skeuomorphism.

## Color Palette
| Token | OKLCH (dark) | Purpose |
|-------|------|----------|
| background | 0.13 0 0 | Deep charcoal, kitchen-ready focus |
| foreground | 0.92 0 0 | Off-white text, high contrast |
| primary (green) | 0.68 0.18 142 | Availability/active state, action highlights |
| secondary (cyan) | 0.65 0.15 230 | Secondary highlights, info states |
| success | 0.68 0.18 142 | Staff available (also used for badges) |
| warning | 0.72 0.14 70 | Pending availability (amber tone) |
| destructive | 0.55 0.22 25 | Unavailable/critical (deep red) |
| card | 0.16 0 0 | Elevated surfaces, slightly lighter than background |
| muted | 0.25 0 0 | Secondary surfaces, low emphasis |
| border | 0.25 0 0 | Subtle dividers |

## Typography
| Layer | Font | Use Case |
|-------|------|----------|
| Display | GeneralSans | Headers, canvas controls, calls-to-action |
| Body | GeneralSans | Form labels, employee names, schedule details |
| Mono | GeistMono | Admin config, technical info, time displays |

## Structural Zones
| Zone | Surface | Detail |
|------|---------|--------|
| Header/Top Nav | card bg, subtle border-b | Schedule controls, location selector, publish button |
| Sidebar (Employees) | card bg, border-r | Employee grid, filters, availability badges, drag sources |
| Canvas (Main) | background | Large floorplan area, station drop zones, drag targets |
| Footer | muted bg, border-t | Hints, autosave indicator, quick actions |

## Component Patterns
- **Avatars**: Circular (full) with photo, ring border. Size tiers: sm (8px), md (12px), lg (16px). Availability badge (dot) overlaid at top-right.
- **Badges**: Small colored dots (green=available, amber=pending, red=unavailable) with ring effect.
- **Stations**: Drop zone rectangles with dashed border, subtle hover state, active drag state (green border + glow).
- **Buttons**: Dense, actionable. Primary (green), secondary (cyan), destructive (red). No heavy shadows — sharp functional style.
- **Inputs**: Flat, dark background, subtle border. Focus ring: cyan/green accent.

## Motion & Interaction
- **Transitions**: Smooth 0.3s cubic-bezier(0.4, 0, 0.2, 1) for state changes (hover, focus).
- **Drag feedback**: Visual drop zone activation with border color shift + background tint.
- **Notifications**: Fade-in + subtle slide-up animation on state changes.
- **Pulse**: Soft pulse animation for pending/warning states.

## Spacing & Rhythm
Base 4px grid. Tight density for productivity: 8px gap for sidebar grid, 16px padding for cards, 24px section margins. No large breathing room — kitchen environment demands efficiency.

## Constraints
- No light mode. Dark mode only.
- No bootstrap/default colors. All tokens must use green/cyan/red intentionally.
- Radius: 0.375rem (6px) for cards/inputs, full for avatars only.
- Shadows: Subtle (shadow-subtle) or elevated (shadow-elevated) — never neon/glow.
- No decorative gradients or animations. Motion serves user feedback only.

## Signature Detail
Availability badge system (three-state visual language) as the primary affordance. Green dot = ready, amber = pending, red = unavailable. This becomes the scanning language for kitchen managers reviewing who's on shift at a glance.

## Responsive
Mobile-first design. Canvas scales down gracefully for mobile. Sidebar becomes bottom sheet or overlay on small screens. Touch-friendly avatar sizes (16px minimum tap target).
