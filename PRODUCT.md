# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static single-file HTML/CSS/JS (delegated: best fit for a portable, offline-capable, no-build slide deck that opens directly in a browser for a live defense).

## Users

[Inferred from brief] The four student researchers presenting, and the thesis panel (faculty adviser + panelists) evaluating the defense of "An Extensible SOAR SDK with SDN Enforcement for Automated Response to Ransomware Alerts" at De La Salle University. The panel's job is to judge whether the Aug 6, 2026 advisor feedback (re-doing the SDK usability evaluation with a third-party evaluator; fixing Tables 6-7/6-8 to analyze pipeline stages independently) was properly addressed.

## Product Purpose

A clickable, full-screen HTML slide deck used live during a thesis defense. It walks the panel through the thesis (opening, objective, scope, system overview/implementation) and then gives dominant emphasis to the specific revisions made in response to the Aug 6 feedback, with the evidence (methodology, data, source-level findings) needed to convince the panel those items are resolved.

## Positioning

[Inferred] Not a commercial product — a one-time academic presentation artifact. What a generic template deck could not credibly copy: real extracted data (actual latency tables, confusion matrices, Cognitive Dimensions ratings, source-code-traced findings) presented with enough design craft to read as rigorous rather than slapped together, on a cybersecurity/systems-research topic.

## Operating Context

Presented live, projected to a screen/TV in a defense room, navigated by the presenter via keyboard (arrow keys) or click. Single HTML file, must open directly in a browser with no build step and ideally no network dependency (ransomware/security topic — should work air-gapped, as the thesis's own test environment is).

## Capabilities and Constraints

- ~15–20 full-screen slides, clickable/keyboard navigation, one HTML file.
- Content is provided verbatim by the user from the thesis (Chapters 1, 3–7); design must accommodate dense technical content: architecture diagrams, data tables with real numbers (e.g. Tables 6-7, 6-8), confusion matrices, Likert-scale results.
- The "changes" section (Aug 6 feedback: Cognitive Dimensions re-evaluation methodology + Tables 6-7/6-8 fix) must dominate in slide count/depth relative to opening/objective/scope/system overview.
- Must stay legible when projected to a room: large type, strong contrast, tables that don't require squinting.

## Evidence on Hand

Full thesis text already extracted and available verbatim (Chapters 1, 3–7, including real data: Tables 6-1 through 6-18, confusion matrices, latency charts, the Cognitive Dimensions questionnaire design and results, source-code excerpts). No fabricated data — all figures used must come from the supplied thesis text.

## Product Principles

1. Technical credibility over decoration — real numbers and real architecture, not generic stock icons or vague infographics.
2. The "changes" section is the thing being graded; it must visibly outweigh the rest of the deck in both slide count and depth.
3. Must read cleanly at a distance when projected — large type, high contrast, no dense paragraph walls on-slide.
4. Self-contained single file, zero build step, opens directly in any browser.

## Accessibility & Inclusion

Must be legible when projected to a room from a distance (large type scale, strong contrast). No other accessibility requirement specified.
