# Collon localization

English is the default language. The EN/TR control in the header saves the choice in `localStorage` under `collon_language`. The Turkish source data remains canonical for existing category IDs, quiz IDs, answer indexes, and question provenance. Switching languages only changes displayed text; it does not restart a quiz.

## Files

- `dist/assets/i18n-en.js` is the browser catalog for the current UI, categories, verified questions, and answer labels.
- `dist/assets/i18n-runtime.js` projects Turkish source text into English, handles changing values such as progress counts, and restores Turkish source text when TR is selected.
- `scripts/generate-i18n-once.mjs` generates the catalog from the current site and question pool. It uses `scripts/i18n-observed.json` and `scripts/i18n-translation-cache.json` as reviewed inputs/cache.
- `scripts/verify-i18n.mjs` checks that all current verified questions and answer labels have English entries, that answer choices remain distinct, and that provenance and answer indexes are not changed.

## Adding content

Keep new question facts and their sources in the existing verified question workflow. After changing the question pool or visible UI text, update the English catalog and review every new translation before release. Run `node scripts/generate-i18n-once.mjs`, `npm run build`, and `npm test`. The generator's external translation service is a drafting aid, not a fact source: verify names, question meaning, answer choices, and explanations against the approved source. Add a manual override for ambiguous terms. Do not use translation output to create new facts or change the answer index.

New dynamic UI phrases need an explicit rule in `i18n-runtime.js` or a direct English catalog entry. Arbitrary future user-authored text is not automatically translated. Check the full flow in both languages, including active quiz and results, and both light and dark themes.
