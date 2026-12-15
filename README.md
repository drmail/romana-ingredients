# `romana-ingredients`

[![npm version](https://img.shields.io/npm/v/romana-ingredients.svg)](https://www.npmjs.com/package/romana-ingredients)
[![CI](https://github.com/drmail/romana-ingredients/actions/workflows/ci.yml/badge.svg)](https://github.com/drmail/romana-ingredients/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

Zero-dependency canonical **Romanian culinary ingredient taxonomy** (`636` ingredients across `27` categories, with strict `ro-RO` diacritics and diacritic-insensitive aliases) and **Romanian kitchen unit conversion utilities** (MIT License).

Works in **Node.js >= 18** with full ESM exports and TypeScript definitions (`.d.ts`).

```bash
npm install romana-ingredients
```

---

## Features / Ce include

- **636 canonical Romanian ingredients** (`data/ingredients-ro.json`) with `id`, `label` (strict `ă, â, î, ș, ț`), `category`, `parent`, `aliases`, `defaultUnit`, `defaultStorage`, and `tier`.
- **Diacritic-insensitive resolution & search** (`resolveIngredient`, `searchIngredients`, `normalizeRoText`) — matches `"Ceapă galbenă"`, `"ceapa galbena"`, `"cartofi dulci"`, or `"batate"` cleanly.
- **Romanian kitchen units** (`romana-ingredients/units`) — normalizes `linguriță` (`5 ml`), `lingură` (`15 ml`), `cană` (`250 ml`), `cățel`, `legătură`, `frunză`, `g/kg`, `ml/l`, checks unit compatibility (`unitsCompatible`), converts to/from base units (`toBaseUnit`, `fromBaseUnit`), and suggests natural default units (`defaultUnitForIngredient`).
- **Zero dependencies**, deterministic, strict UTF-8 without BOM.

---

## Usage

```js
import {
  INGREDIENT_COUNT,
  resolveIngredient,
  searchIngredients,
  normalizeUnit,
  toBaseUnit,
  fromBaseUnit,
  unitLabel,
  defaultUnitForIngredient,
} from "romana-ingredients";

console.log(INGREDIENT_COUNT); // 636

resolveIngredient("ceapa galbena");
// -> { id: 'ceapa_galbena', label: 'Ceapă galbenă', category: 'legume_radacinoase', ... }

searchIngredients("cartof", { limit: 3 });
// -> [ { id: 'cartof', ... }, { id: 'cartof_dulce', ... }, ... ]

normalizeUnit("lingurițe");           // 'lingurita'
unitLabel("lingurita");               // 'linguriță'
toBaseUnit(2, "linguri");             // { value: 30, unit: 'ml', sourceUnit: 'lingura', approximate: true }
fromBaseUnit(250, "cană");            // 1
defaultUnitForIngredient("usturoi");  // 'catel'
```

## Subpath Import (Units Only)

```js
import { normalizeUnit, toBaseUnit, unitsCompatible } from "romana-ingredients/units";
```

## Testing

```bash
npm test
```

## Changelog

See [CHANGELOG.md](./CHANGELOG.md). Releases are published from GitHub Actions with npm OIDC Trusted Publishing and provenance attestations.

## License

MIT License — covers exclusively the canonical ingredient taxonomy dataset and unit conversion code in this repository.
