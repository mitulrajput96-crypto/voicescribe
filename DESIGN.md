# Design Brief

## Purpose & Differentiation
Minimalist speech-to-text tool. Single focal interaction (large record button) coupled with two-tier transcript display (gray interim → black final text). No decoration, only function. Designed for immediate voice capture with instant copy and export.

## Color Palette

| Token | Light | Dark | Usage |
|---|---|---|---|
| Primary | `0.65 0.15 200` (teal) | `0.75 0.18 200` | Record button, focal interaction |
| Destructive | `0.58 0.21 22` (red) | `0.68 0.19 22` | Clear/reset, error states |
| Muted | `0.88 0 0` (gray) | `0.28 0 0` | Interim text, secondary elements |
| Foreground | `0.12 0 0` (deep black) | `0.96 0 0` | Final transcript, primary text |
| Border | `0.85 0.01 0` (subtle gray) | `0.22 0.01 0` | Input focus, dividers |

## Typography

| Type | Font | Size | Weight | Usage |
|---|---|---|---|---|
| Display | Space Grotesk | 28px | 700 | Title, labels |
| Body | Plus Jakarta Sans | 14–16px | 400–500 | UI text, descriptions |
| Mono | JetBrains Mono | 14px | 400 | Transcribed text output |

## Structural Zones

| Zone | Surface | Treatment |
|---|---|---|
| Header | `bg-background` | Clean white/deep charcoal, no border |
| Recording (focal) | `bg-card` | Centered large record button with focus ring, language selector below |
| Transcript Zone | `bg-background` | Max-width text block, two-tier display (interim gray above final black) |
| Actions Bar | `bg-background` | Right-aligned copy + download + clear buttons, border-top |

## Shape & Spacing
- Border radius: `sm` (4px) for buttons, 0 for inputs
- Button targets: minimum 44px (touch-safe)
- Vertical rhythm: 2rem sections, 1rem internal padding
- Interim/final text split: 8px visual separation

## Component Patterns
- **Record Button**: Large, aria-pressed, toggles to "Stop". Fills primary color, scales on interaction.
- **Interim Text**: Gray (`text-muted-foreground`), updates live, max 600px width
- **Final Text**: Black/white (`text-foreground` + `font-semibold`), persists until cleared
- **Language Selector**: Dropdown, defaults to browser language, no icon clutter
- **Copy Button**: Text label "Copy", shows success state (green tint) for 2s
- **Download Button**: Text label "Download .txt", exports transcript with timestamp

## Motion
- All interactive elements: `transition-smooth` (0.3s cubic-bezier)
- Button press: 100ms scale-down feedback
- Copy confirmation: brief green flash on text layer
- No entrance animations on load; all motion is interactive response

## Constraints
- Keyboard navigation only (no mouse required)
- All text resizable to 200% without horizontal scroll
- WCAG AA contrast minimum maintained in light and dark
- Error messages in dedicated alert region
- Live region announcements for recording state changes
- Fallback message for browsers without Web Speech API

## Signature Detail
The interim/final transcript split creates a "listening state" visual—users see thoughts-in-progress (gray) become captured speech (bold black) in real-time. This split is the interface's defining moment: it shows the tool is actively transcribing, not just recording silence.
