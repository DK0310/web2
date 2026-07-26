# Product

## Register

product

## Users

Language learners working through **English / French / Japanese (romaji)** vocabulary — a student
studying at a desk (or the COMP1842 assessor watching the demo). They are in a focused,
self-directed task: build a personal word list, review it, and self-test. Sessions are
short and repeated. The primary job on any screen is unambiguous — *manage words* (list /
add / edit / delete), *search & filter*, or *quiz myself* — so the interface must make the
current task obvious and get out of the way.

Secondary context: this is **COMP1842 Web Programming 2, Part 2** coursework, presented via
a ≤7-minute video. Every design decision must be simple enough to **narrate and defend on
camera**, and must read clearly on a shared screen / projector.

## Product Purpose

A trilingual **vocabulary trainer**: full CRUD over word records (english, french, japanese,
category), server-side search across all three languages + category filter, a multiple-choice
**quiz** (English → French/Japanese, score + localStorage history), and a **stats** page
(totals + per-category breakdown). Success = the four coursework mark-boosters are delivered
in an interface that looks considered and distinctive rather than generic.

## Brand Personality

**Scholarly & precise.** Calm, exact, quietly confident — the feel of a well-set reference
book or a good dictionary. Serious but never stiff; refined but never fussy. The words
themselves are the subject, so the design should feel *literate*: typography-led, generous
with space, understated in colour. Voice: clear, plain, unhurried.

3 words: **scholarly · precise · calm**.

## Anti-references

- **Generic blue SaaS** — the default `#2563eb` + white-cards + rounded-everything look the
  app currently wears. This is the thing we are explicitly moving away from.
- **Corporate / enterprise** — cold, stiff, dashboard-for-managers energy.
- **Childish / cartoonish** — no toy colours, comic fonts, mascots, or juvenile styling; it
  must stay credible for a graded submission.
- **Cluttered / busy** — no dense ornament, competing panels, or visual noise.
- **AI-slop tells** — no decorative gradients, no gradient text, no glassmorphism, no
  identical icon-card grids, no per-section tracked-uppercase eyebrows, no purposeless
  boxes/shapes. If it looks auto-generated, it's wrong.

## Design Principles

1. **Words are the hero.** The vocabulary is the content and the ornament. Let typography and
   the words themselves carry the page; chrome and decoration stay minimal.
2. **Trilingual parity.** English, French and Japanese are equals — equal legibility, equal
   visual weight, distinguished by clear labelling and restrained cues, never by one language
   "winning" the colour.
3. **Quiet confidence.** Scholarly restraint over flourish. Nothing shouts. Hierarchy comes
   from type scale, weight and space — not from saturated fills or effects.
4. **Earned familiarity.** Standard, trustworthy affordances (per the product register): the
   tool disappears into the task. Delight is reserved for moments, not sprayed on every screen.
5. **Explainable craft.** Every choice must be narratable in the 7-minute video and defensible
   in a viva. Simple, legible code and design — no magic, no unexplainable cleverness.

## Accessibility & Inclusion

- **WCAG 2.1 AA contrast** — body text ≥ 4.5:1, large/bold ≥ 3:1, placeholders included.
  (Also improves legibility on projector/video.)
- **Reduced motion** — every animation has a `prefers-reduced-motion: reduce` fallback
  (crossfade or instant); motion only conveys state, never decorates.
- **Colourblind-safe** — never rely on colour alone: quiz right/wrong uses icon + text as well
  as colour; language and category cues carry labels, not just hue.
- **Keyboard & focus** — visible focus states; all actions operable by keyboard.
