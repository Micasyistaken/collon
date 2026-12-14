# Collon swarm · 2026-12-14
Validated batch 856880d deployed and smoke-tested on https://collon.vercel.app/#/gunluk. Local commits only. Prior release fb9f534.
- Daily directory searches EN and TR names together, intersects filters and supports clearing empty matches. Updated dist/index.html and daily-studio.css.
- daily-records.js ignores empty guesses in six games, zero rounds in seven and malformed terminal states for resume. Updated daily-journey.js import and test/swarm-ledger.test.js. No save migration or content factory changes.
- npm test 160 passed, validate and build passed. Local Playwright Daily Roll loss 17/17 then retry win 1/17. Local and live 320/1280 search ROLL 1 match, clear 41, no page overflow. Live TR matched English title. No full gameplay rerun this batch.
- Next check unopened board states against first moves and prior saves, then cross-tab refresh and 41-game regression. Preserve weekly reserve. No scheduled continuation.
