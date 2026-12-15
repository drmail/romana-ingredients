# Contributing to `romana-ingredients`

Thank you for helping improve `romana-ingredients` — the open canonical Romanian
culinary ingredient taxonomy and kitchen unit conversion library.

## Engineering & Linguistic Guardrails

1. **Zero runtime dependencies:** Keep the package pure ESM (`Node.js >= 18`) with zero external dependencies.
2. **Strict `ro-RO` diacritics:** Always use comma-below `ș` (`U+0219`) and `ț` (`U+021B`), never legacy cedillas (`U+015F`/`U+0163`). All files must be UTF-8 without BOM.
3. **Unique canonical IDs & clean aliases:** Every entry in `data/ingredients-ro.json` must have a unique ASCII `id`, valid `category`, canonical `label`, and clean lowercase/diacritic-insensitive aliases.
4. **TypeScript definitions:** Keep `src/index.d.ts` and `src/units.d.ts` aligned with all exports in `src/index.mjs` and `src/units.mjs`.
5. **Scope boundary:** Contributions cover only canonical ingredient metadata and unit conversion logic (no copyrighted recipe collections).

## Local Workflow

```bash
# Requires Node.js >= 18 (CI runs Node 20 and Node 22)
npm test
```

## Pull Request Checklist

- [ ] `npm test` passes locally with zero failures.
- [ ] New ingredients or units include corresponding assertions under `test/`.
- [ ] Changes adhere to our [Code of Conduct](./CODE_OF_CONDUCT.md).
