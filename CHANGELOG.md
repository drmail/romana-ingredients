# Changelog

All notable changes to `romana-ingredients` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.2] - 2026-12-16

### Fixed
- `defaultUnitForIngredient` (`src/units.mjs`): enforced strict whole-word/token matching so ingredients containing short substrings (`gouda`, `couscous`, `margarina`/`margarină`, `calamar`) accurately return `"g"` while `ou`, `ouă`, `mar`, `măr` continue returning `"buc"`.
- Universal runtime support (`src/index.mjs`): replaced Node-only `node:fs` `readFileSync` with a standard ESM dataset module (`data/ingredients-ro.mjs`) compatible out of the box with Node.js, modern browsers, and Cloudflare Workers.
- TypeScript `isolatedModules` / `verbatimModuleSyntax` compatibility (`src/index.d.ts`): separated type-only re-exports (`export type { UnitDefinition, BaseUnitConversion }`) from value exports and added fail-closed `.d.ts` parity/type-reference verification (`scripts/check-dts-parity.mjs`).

## [1.0.1] - 2026-12-16

### Added
- `CHANGELOG.md` included in the published npm tarball.
- GitHub Community Health standards (issue templates, PR template, `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, `SECURITY.md`, Dependabot).
- Keyless npm OIDC Trusted Publishing with cryptographic provenance attestations (`.github/workflows/publish.yml`).

## [1.0.0] - 2026-12-15

### Added
- Initial public MIT release with 636 canonical Romanian culinary ingredients across 27 categories (`data/ingredients-ro.json`), diacritic-insensitive resolution/search, and Romanian kitchen unit conversions (`romana-ingredients/units`).
