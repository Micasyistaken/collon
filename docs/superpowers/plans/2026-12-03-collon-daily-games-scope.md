# Collon Daily Games Scope

## Product goal

Make daily play a primary reason to visit Collon while preserving the current brand, quiz library, and EN/TR language switch. Five new games should be playable rather than cards that end in a placeholder.

## Source boundary

The supplied websites are gameplay references. The Collon implementation will use original code and daily selection. MapTap's terms explicitly disallow scraping and reverse engineering. No reusable daily puzzle feed has been verified for the other four sites. Collon must not copy third-party answer feeds, protected code, branding, or historical trivia. Geography may use public-domain Natural Earth boundaries and CC0 Wikidata names/coordinates; word puzzles need a reviewed original EN/TR word bank.

## Proposed experience

- Daily Word Chain: five one-guess association rounds, with English and Turkish clue sets.
- Daily Map: tap a location on a world map and see distance-based feedback.
- Daily Globe: guess a mystery country with warmer feedback for nearer guesses.
- Daily Flag: reveal and guess a flag in a limited number of attempts, with direction/distance feedback.
- Daily Five: six attempts to guess a five-letter word, with duplicate-letter handling and separate EN/TR banks.

The five games share a UTC daily key so visitors worldwide get a stable daily challenge. Answers and personal progress persist locally per date and language; geography targets can be shared between languages. Pages must show the current date, clear instructions, progress/attempts, a finished state, and a route back to Daily. The four pre-existing placeholder routes remain reachable but are visually secondary to playable games until their content exists.

## UI direction

Use Collon's current Cool White, Charcoal, Lime Green, and Ocean Blue roles in both themes. The daily index distinguishes the main playable challenge from four supporting games and makes the game status clear. Game surfaces keep controls near the puzzle, large touch targets, visible focus, readable feedback, and reduced-motion behavior. Do not imitate external page layouts or assets.

## Acceptance

1. All five routes load and support a complete win/loss flow in EN and TR.
2. Reloading or changing language preserves the active day's state; the next UTC day begins a new puzzle.
3. Daily selection is deterministic, with no third-party runtime dependency or unlicensed data feed.
4. Country/word answer validation handles aliases, diacritics, keyboard input, and duplicate letters correctly where applicable.
5. Desktop/mobile and light/dark browser checks, accessibility interaction checks, `npm test`, `npm run validate`, and design audit pass.
