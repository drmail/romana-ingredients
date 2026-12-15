## Summary

<!-- Briefly describe what this PR changes and why. -->

## Related Issue

<!-- Link any related issue, e.g. Closes #12 -->

## Checklist

- [ ] `npm test` passes locally
- [ ] Package remains zero-dependency pure ESM (`"dependencies"` omitted)
- [ ] Romanian strings use strict comma-below diacritics (`ă, â, î, ș, ț`) with zero cedillas (`U+015F`/`U+0163`) and zero UTF-8 BOM
- [ ] Any API change updates `src/*.d.ts`, `README.md`, and unit tests
