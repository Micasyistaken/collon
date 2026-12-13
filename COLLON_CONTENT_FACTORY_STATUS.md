# COMPLETED — 2026-12-13, engineering pilot

No production deployment. Local static edition from 2026-12-16 UTC, SHA256 870c17fe08c3e55bbbb926a6dfe6a78e7af51edc291462ee0f37f98cbd345a03. Published days are immutable. No account migration or production writes. No ongoing Codex supervision needed. Optional Windows idle schedule previewed only, not installed. Worker idle. See [operator commands](docs/factory.md).

- src/sources/factory.js, src/factory/, scripts/factory.js and factory-schedule.ps1. Isolated KnowledgeService, 148 categories synced. 66 registry snapshots plus 10 sports batches. Local data/factory excludes raw, private ledger, drafts, runtime and weights from distribution. 540 sports candidates scanned to date. Next optional start raises cap by 180 up to 750. Extend reviewed catalog before further expansion.
- 163 countries x 3 World Bank WDI indicators, 2022 CC BY 4.0, population / land / density consistency checks. Wikidata P569 CC0 compared with bot facts, Baresi 1958 spot checked against https://www.inter.it/it/archivio_giocatore/G0038/giuseppe-baresi . GBIF Backbone species checks, tourism references, individually reviewed Commons CC0. Evidence in validated/<version>/manifest.json. Not all facts have a second independent source. Quarantine 184 including 98 athlete provenance, 44 peer gaps, 15 athlete conflicts or missing matches, 2 density mismatches, 14 ties, 7 taxonomy and 4 photo exclusions. No LLM output approved for gameplay.
- Windows 11 Ryzen 7800X3D 32 GB, Radeon RX 9070 XT unused. Qwen2.5 1.5B Q4_K_M CPU pilot 6 in 22.753s, 1815 MiB sampled peak, 4 review and 2 held. Two further pairs 6.835s and 7.661s, 3 review and 1 held. 7.75 MB working files excluding runtime and weights. 441677 B content including 368472 B JPEG.
- dist/assets/daily-factory.js, daily-editions.js, daily-extra-c/d/e and e-engine, daily-trivia, daily-moreless, daily-journey.css, index.html. Local 5-game changes below. All other 36 retain [previous counts](docs/daily-master-capacity.md). Do not sum shared pools.

| Game | Eligible before → after | Observed over 1825 days |
|---|---|---|
| MoreLess | 16 → 505 observations | 489 new values, 11471 distinct comparison pairs |
| Trivia Walk | 3600 → 4422 | 4155 distinct questions, all 822 new |
| Revealed | 3600 → 4422 shared | 607 distinct new |
| Food Atlas | 15 → 18 dishes with photos | 1824 orders |
| Animals | 67 → 110 species, six new reveal photos | 110 species |

- Fixed legacy animal order, photo acceptance and attribution paths. No consecutive equal keyed sets across 41 games, not proof of unique individual questions or solvability. Scripts daily-capacity.mjs, factory-browser.js, test/factory*.test.js. Baseline 132, final npm test 142 passed. npm run validate, npm run build, node scripts/factory.js verify and simulate passed. No separate lint/typecheck script. Playwright 492 layout checks, five adapted games played to results with reload in EN 320/TR 1440. Pause/stop/resume/skipped scheduling verified. GATES-content-factory.md records direct execution, not Unlazy-bound attestations. No live QA, unattended overnight test or energy measurement. Future content needs reviewed sources and deliberate local release. Existing unrelated changes preserved.