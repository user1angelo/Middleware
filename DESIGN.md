# Design

<!-- impeccable:design-schema 1 -->

## Surface

`Thesis_Defense_Deck_src.html` (editable source) / `Thesis_Defense_Deck.html` (final, fonts embedded as base64 — open this one). Single-file, click/keyboard-navigable slide deck, 18 slides, built code-led (no image generation available in this session).

## Direction Contract

**THESIS.** Present the thesis's technical rigor as a live, legible instrument, refusing both the "hacker green terminal" cliché and the generic gradient-SaaS pitch-deck look that cybersecurity presentations default to.

**OWN-WORLD.** Engineering-schematic / SOC-console register, restrained color strategy: graphite/slate neutrals + one disciplined accent (signal amber, the color real alerting systems use for priority). Hairline 1px borders, sharp 2px corners (not rounded cards), mono-numeral data tables, SVG architecture diagrams drawn as code (no illustration/photography). IBM Plex Sans (headings/body) + IBM Plex Mono (data/labels/code) — both workhorse faces appropriate to a Read-mode surface, self-hosted (no CDN dependency; the deck must run offline/air-gapped).

**STORY.** The panel understands what was built and why (opening → system → results), then is walked firmly through exactly how the two August 6 advisor-feedback items were resolved, with the evidence (methodology, real data, source-traced findings) foregrounded above all else. The "Changes" section (slides 9–17) is the dominant block by design.

**FIRST VIEWPORT.** Full-bleed dark title slide: persistent top chrome bar (brand mark + section chip + slide counter, functions as live wayfinding during Q&A), large bold headline leading immediately (no eyebrow/kicker — banned per craft-floor), one-line subhead, a three-column footer (Researchers / Adviser / Institution) anchored by a hairline rule.

**FORM.** Code-led (no comp — no image generation available this session). Signature interaction: slide-to-slide crossfade + 14px vertical shift, exponential ease-out, 450ms — the deck's one authored motion, reused consistently rather than scattered per-element. Thin amber progress bar (top edge, `transform: scaleX`, not `width`) as functional position wayfinding.

**FINISH.** Unreviewed and undocumented is unfinished. This build's finish pass: the mechanical detector (`impeccable detect`) run to a clean exit (0 — only an advisory remains); real findings fixed (contrast, decorative glow shadows, eyebrow-above-heading × 3, layout-animated progress bar, long uppercase diagram captions, sub-11px functional labels); two narrow false-positive exceptions disclosed and recorded in `.impeccable/config.json` (`tiny-text` and `cramped-padding`, both scoped to this file only, both with written reasons). No comp exists to diff against (code-led). No raster assets were generated — all visuals are code-drawn SVG, so no asset-provenance step applies.

## Color System — Restrained

```
--bg:        #12161b   deep graphite (not pure black)
--bg-raised: #181e25
--bg-sunk:   #0a0d10
--line:      rgba(231,236,241,.09)   hairline dividers
--line-strong: rgba(231,236,241,.18) borders
--ink:       #e9eef3   primary text
--ink-dim:   #a9b4bf   secondary text        (8.6:1 on --bg)
--ink-faint: #818e9a   tertiary/meta text    (5.4:1 on --bg, 5.0:1 on --bg-raised)
--amber:     #ffb53c   the one accent — alerts, change-emphasis, active states
--amber-ink: #d6ae70   amber used as text    (8.8:1 on --bg)
--amber-wash: rgba(255,181,60,.10)
--cyan:      #6fd0cc   structural/diagram ink only (control/data-plane labeling) — never competes with amber for emphasis
```

All text colors verified ≥4.5:1 against both `--bg` and `--bg-raised` (WCAG AA body-text floor).

## Type

- Display/headings: IBM Plex Sans 600/700, tight tracking (-0.015 to -0.03em), clamp-scaled.
- Body: IBM Plex Sans 400, 1rem–1.2rem, line-height 1.5–1.62.
- Data/labels/code: IBM Plex Mono 400/500/600, uppercase reserved for genuinely short labels only (long phrases stay sentence-case — enforced after the detector caught forced-uppercase on >30-char readout labels).
- Functional/meta text (chips, table headers, tags, nav hints, footer labels) floors at 11px. Diagram node captions inside fixed-viewBox SVGs (8.5–10.5px) are a disclosed, scoped exception — see `.impeccable/config.json`.

## Components

- **Topbar** (persistent): brand dot+wordmark left; section chip (color-coded: default / cyan=SYSTEM / amber=CHANGES) + `NN / 18` mono counter right. This is deck chrome/wayfinding, not a per-heading kicker — the latter is banned and was removed everywhere it had crept in (title, both dividers).
- **spec-list / obj-list / req-list**: label-left, detail-right row lists with hairline top-borders — the deliberate alternative to icon+heading+text card grids (banned for this surface).
- **datatable**: mono tabular-nums, sticky header, hairline row dividers, amber for emphasized numeric cells, flush-to-border convention (cell padding provides the inset; see `.impeccable/config.json` reason for the `cramped-padding` exception).
- **quote-block**: 2px amber left rule, used only for the two verbatim advisor-feedback quotes and the closing "Net Result" — not a general callout style.
- **diagram-frame + inline SVG**: all architecture/pipeline diagrams are code-drawn rects/lines/text, not illustrations.
- **readout**: left-ruled numeral + sentence-case mono label, used sparingly (3 instances total) for genuinely load-bearing statistics — not the generic stat-card-grid template.

## Motion

One signature interaction only: the slide transition (crossfade + 14px vertical shift, 450ms, exponential ease-out via `cubic-bezier(.16,1,.3,1)`), driven by `transform`/`opacity` (not layout properties). The progress bar uses `transform: scaleX` for the same reason.

## Known constraints carried forward

- Fonts are embedded as base64 in the final HTML only (`Thesis_Defense_Deck.html`); the editable `_src.html` references `/*__FONT_FACES__*/` as a placeholder — re-splice via the same approach if editing (see session history) rather than hand-pasting ~185KB of base64.
- Built and verified at 1440×900 (desktop/projector). The `@media (max-width:900px)` rule exists as a basic safety net, not a designed mobile experience — this surface's real use case is a single presenter's laptop/projector, not a phone.
