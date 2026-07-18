# Design

> Visual system for the Vocabulary Trainer. Strategic intent lives in [PRODUCT.md](PRODUCT.md);
> this file is the "how it looks" reference. Implemented in
> `frontend/src/assets/styles/main.scss` (tokens + base) and scoped component styles.

## Theme

**"The Dictionary" — editorial, scholarly, light & airy.** Type-led: the vocabulary words
are the content and the ornament. Hierarchy comes from a serif/sans split, a fixed type
scale, generous space, and hairline rules — never from boxes, fills, gradients, or icons.
Register: **product** (the UI serves the task). **Light is the default**; a matching **dark
edition** is available as an opt-in preference (Phase 6c) — same scholarly identity, re-derived
colour tokens (see *Dark theme* below).

## Color

OKLCH throughout. Strategy: **Restrained** — neutral paper + ink, one oxblood accent used
only for primary actions, current selection, and state. No blue, no cream, no gradients.

| Token | OKLCH | Role |
|-------|-------|------|
| `--paper` | `0.988 0.002 260` | page background — clean near-white, a hair cool (deliberately not cream) |
| `--surface` | `1 0 0` | raised fields (inputs, option buttons) |
| `--ink` | `0.26 0.012 55` | primary text / headwords (15:1 on paper) |
| `--ink-soft` | `0.44 0.012 55` | secondary text, leads, labels (7.5:1) |
| `--muted` | `0.52 0.01 55` | meta, column headers, category labels (≥4.5:1, incl. hover rows) |
| `--rule` | `0.90 0.004 60` | hairline dividers |
| `--rule-strong` | `0.80 0.006 60` | header rules, input borders |
| `--accent` | `0.44 0.13 25` | **oxblood** — primary actions, active nav, sort caret, stat bars |
| `--accent-strong` | `0.37 0.13 25` | accent hover/pressed |
| `--on-accent` | `0.99 0.004 60` | text on the accent fill (8:1) |
| `--success` / `--success-tint` | `0.46 0.10 150` / `0.95 0.03 150` | quiz correct (paired with text) |
| `--danger` / `--danger-tint` | `0.50 0.16 27` / `0.95 0.03 27` | destructive + quiz wrong (paired with text) |

All text combinations verified **WCAG AA** (≥4.5:1 body; ≥3:1 large/UI).

### Dark theme (Phase 6c)

A night edition of "The Dictionary" — same identity, inverted ground: warm near-black "paper",
warm off-white ink, and the **oxblood accent lightened** so it reads on the dark surface (with
dark text on the accent fill). Only the colour tokens change; type, shape and motion are shared.
Applied via `:root[data-theme='dark']` in `main.scss`; the `theme` store toggles `data-theme` on
`<html>` and remembers the choice. **Light stays the default.**

| Token | OKLCH (dark) | Role |
|-------|--------------|------|
| `--paper` | `0.20 0.008 70` | page background — deep warm charcoal (not pure black) |
| `--surface` | `0.25 0.008 70` | raised fields, a step lighter than paper |
| `--ink` | `0.93 0.008 80` | primary text (14.7:1 on paper) |
| `--ink-soft` | `0.80 0.008 80` | secondary text (9.7:1) |
| `--muted` | `0.70 0.008 80` | meta / headers (6.8:1, incl. hover rows) |
| `--rule` / `--rule-strong` | `0.34 0.006 70` / `0.45 0.008 70` | dividers / borders |
| `--accent` | `0.64 0.135 25` | oxblood, lightened (5.1:1 on paper) |
| `--accent-strong` | `0.72 0.135 25` | hover / pressed |
| `--on-accent` | `0.16 0.01 40` | dark text on the accent fill (5.4:1) |
| `--success` / `--danger` | `0.72 0.12 150` / `0.68 0.15 27` | quiz correct / wrong (paired with text) |

All dark pairings verified **WCAG AA** for resting text (borders/hover ≥3:1). `color-scheme: dark`
is set so native controls and scrollbars follow.

## Typography

Serif carries **content** (headwords, headings, translations, quiz prompts & options,
figures); sans carries **chrome** (nav, labels, buttons, meta, table headers). Contrast axis
pairing (serif + sans), self-hosted via Fontsource — no CDN.

- `--font-serif`: **Source Serif 4 Variable**, Georgia, serif
- `--font-sans`: **Inter Variable**, system-ui, sans-serif

Fixed rem scale (~1.2 ratio, product register — not fluid):
`--text-xs .75 · --text-sm .8125 · --text-base 1 · --text-lg 1.1875 · --text-xl 1.5 · --text-2xl 1.875 · --text-3xl 2.5` (rem).
Display headings capped at `--text-3xl` (2.5rem); heading letter-spacing `-0.01em`;
`text-wrap: balance` on headings.

## Layout & shape

- Container: `max-width` ~860px, centered, generous vertical rhythm.
- **Radius `--radius: 3px`** — crisp, never pill (editorial precision).
- Structure is **rules, not boxes**: hairline dividers and ledger rules replace cards.
- Responsive is structural: the Words ledger collapses to stacked dictionary entries below
  640px (via `data-label` pseudo-labels); filters stack; no fluid type.

## Components

- **Masthead**: serif wordmark + quiet sans nav; active tab = oxblood text + underline rule.
  Includes a quiet **light/dark toggle** (a text nav action — no icon/emoji).
- **Buttons**: `.btn` solid oxblood (primary); `.btn--secondary` hairline outline;
  `.btn--danger` quiet text → red on hover. `.action` = link-like inline text button.
- **Fields** (`.form`, `.field`): white surface, hairline border, 3px radius, oxblood focus ring.
- **Ledger** (Words): sans column headers over a strong rule, sortable (keyboard + `aria-sort`,
  CSS-drawn caret — not an icon font); serif headword, serif translations, muted category label
  (plain text, no pill), quiet row actions, hairline row dividers.
- **Quiz**: card-less; category label + large serif prompt; 2-col hairline option buttons
  (serif); answered state tints correct/wrong **and** states it in text (colourblind-safe).
  Phase 6c adds a "weak words" setup mode and quiet **Listen** text buttons (audio, no icon).
- **Flashcards** (Phase 6c): a single flip card — hairline-bordered surface, large serif
  headword front, two translations on the back (serif value + sans language label + Listen);
  quiet Previous/Next, a text **Star** toggle (☆/★ mark + label, never colour-only). The flip
  is a 240ms 3D transform with a `prefers-reduced-motion` fallback.
- **Stats**: serif figure + thin oxblood bars (`transform: scaleX`, GPU-composited). Phase 6c
  adds a quiz-performance panel (metric figures + daily-goal bar + weak-words list).
- **Favorites**: a text **Star**/**Starred** toggle with a hollow/filled star mark, in the word
  ledger and on flashcards; a "Favorites only" filter. Colour is never the sole signal.

## Motion

State-only, 150–250ms, `--ease: cubic-bezier(0.22,1,0.36,1)` (ease-out-quart). No decorative
or page-load choreography. Global `prefers-reduced-motion: reduce` fallback zeroes transitions.

## Accessibility

WCAG **AA** contrast (verified from tokens); visible focus rings on all interactives;
sort headers keyboard-operable with `aria-sort`; **colour never the sole signal** (quiz
feedback and language/category cues all carry text labels); **no decorative icons or emoji**.
