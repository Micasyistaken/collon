# Daily Game Hardening Implementation Plan

> **For agentic workers:** Use systematic debugging and test-driven development for each confirmed defect; independent agents audit disjoint game groups, then the root agent integrates fixes and reruns the complete suite.

**Goal:** Make every playable daily route complete, understandable, repeatable on the same UTC day, and safe for EN/TR desktop and mobile use.

**Architecture:** Preserve the existing six game engines and route catalog. Audit the five core games and groups A–F independently. Fix confirmed defects at their owning engine or the shared retry/route layer, then verify cross-engine behavior together.

**Tech Stack:** Static HTML/CSS/JavaScript, Node test runner, Playwright CLI.

**Spec:** User request on 2026-12-11; `PRODUCT.md`, `DESIGN.md`, and `AGENTS.md`.

## Inventory and acceptance

- 41 playable daily routes (core 5, A 5, B 5, C 5, D 10, E 10, F 1); 4 visibly labelled upcoming routes are outside playable inventory.
- For every playable route: load, meaningful interaction, win/loss/answer feedback, same-day retry, UTC rollover, language and mobile usability, no browser console error.
- Numeric and factual answers must match the displayed puzzle and cited source. No answer may be copied from reference game sites.

## Tasks

1. Agents independently audit core/A/B, C/D, and E/F. Each returns per-route pass, defect or unverified with reproduction details.
2. Root reproduces each defect, writes a regression check, applies the smallest consistent fix, then rechecks the route.
3. Run `npm test`, `npm run validate`, `npm run build`, and the daily browser checks. Audit dark/light and desktop/mobile after fixes.
4. Reconcile all 41 route outcomes, rerun retry and UTC rollover, record remaining limitations, then deploy only if the complete local acceptance passes.
