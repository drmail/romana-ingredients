import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  DATASET_VERSION,
  DATASET_LOCALE,
  INGREDIENTS,
  INGREDIENT_COUNT,
  INGREDIENT_CATEGORIES,
  normalizeRoText,
  getIngredientById,
  resolveIngredient,
  searchIngredients,
  getIngredientsByCategory,
  getChildIngredients,
  normalizeUnit,
  unitDefinition,
  unitsCompatible,
  toBaseUnit,
  fromBaseUnit,
  unitOptions,
  unitLabel,
  defaultUnitForIngredient,
} from "../src/index.mjs";

const PKG_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

describe("romana-ingredients dataset integrity", () => {
  it("loads all 636 canonical Romanian ingredients with unique IDs", () => {
    assert.equal(DATASET_LOCALE, "ro-RO");
    assert.ok(DATASET_VERSION);
    assert.equal(INGREDIENT_COUNT, 636);
    assert.equal(INGREDIENTS.length, 636);
    const ids = new Set(INGREDIENTS.map((item) => item.id));
    assert.equal(ids.size, INGREDIENTS.length);
  });

  it("contains 27 categories and strict Romanian diacritics (zero cedillas)", () => {
    assert.equal(INGREDIENT_CATEGORIES.length, 27);
    const raw = fs.readFileSync(path.join(PKG_ROOT, "data/ingredients-ro.json"), "utf8");
    assert.equal(/[\u015E\u015F\u0162\u0163]/.test(raw), false);
    assert.equal(raw.startsWith("\uFEFF"), false);
  });

  it("validates every entry has required typed fields", () => {
    for (const item of INGREDIENTS) {
      assert.equal(typeof item.id, "string");
      assert.ok(item.id.length > 0);
      assert.equal(typeof item.label, "string");
      assert.ok(item.label.length > 0);
      assert.equal(typeof item.category, "string");
      assert.ok(Array.isArray(item.aliases));
      assert.equal(typeof item.defaultUnit, "string");
      assert.equal(typeof item.defaultStorage, "string");
    }
  });
});

describe("diacritic normalization & ingredient resolution", () => {
  it("normalizes Romanian diacritics and separators consistently", () => {
    assert.equal(normalizeRoText("Ceapă galbenă"), "ceapa galbena");
    assert.equal(normalizeRoText("  făină_de-grâu!  "), "faina de grau");
    assert.equal(normalizeRoText("Cățel de usturoi"), "catel de usturoi");
  });

  it("resolves ingredients by canonical id, label, diacritic-free form, and alias", () => {
    assert.equal(getIngredientById("ceapa_galbena")?.label, "Ceapă galbenă");
    assert.equal(resolveIngredient("ceapa_galbena")?.id, "ceapa_galbena");
    assert.equal(resolveIngredient("Ceapă galbenă")?.id, "ceapa_galbena");
    assert.equal(resolveIngredient("ceapa galbena")?.id, "ceapa_galbena");
    assert.equal(resolveIngredient("cartofi dulci")?.id, "cartof_dulce");
    assert.equal(resolveIngredient("batate")?.id, "cartof_dulce");
    assert.equal(resolveIngredient(""), null);
    assert.equal(resolveIngredient("ingredient_inexistent_xyz"), null);
  });

  it("searches ingredients ranking exact > prefix > partial and respects category + limit", () => {
    const res = searchIngredients("ceapa", { limit: 5 });
    assert.ok(res.length > 0 && res.length <= 5);
    assert.ok(res.some((x) => x.id === "ceapa_galbena"));

    const rootOnly = searchIngredients("cartof", { category: "legume_radacinoase", limit: 10 });
    assert.ok(rootOnly.length >= 2);
    assert.ok(rootOnly.every((x) => x.category === "legume_radacinoase"));
    assert.deepEqual(searchIngredients("   "), []);
  });

  it("queries by category and parent taxonomy", () => {
    const roots = getIngredientsByCategory("legume_radacinoase");
    assert.ok(roots.length >= 2);
    assert.deepEqual(getIngredientsByCategory("nonexistent"), []);

    const onions = getChildIngredients("ceapa");
    assert.ok(onions.some((x) => x.id === "ceapa_galbena"));
    assert.deepEqual(getChildIngredients("no_parent"), []);
  });
});

describe("Romanian culinary unit normalization and conversions", () => {
  it("normalizes Romanian singular/plural and diacritic unit variants", () => {
    assert.equal(normalizeUnit("lingurițe"), "lingurita");
    assert.equal(normalizeUnit("Lingură"), "lingura");
    assert.equal(normalizeUnit("căni"), "cana");
    assert.equal(normalizeUnit("grame"), "g");
    assert.equal(normalizeUnit("kilograme"), "kg");
    assert.equal(normalizeUnit("căței"), "catel");
    assert.equal(normalizeUnit("legături"), "legatura");
  });

  it("checks unit compatibility across mass and volume families", () => {
    assert.equal(unitsCompatible("kg", "grame"), true);
    assert.equal(unitsCompatible("litri", "lingurițe"), true);
    assert.equal(unitsCompatible("cana", "ml"), true);
    assert.equal(unitsCompatible("kg", "ml"), false);
    assert.equal(unitsCompatible("buc", "felie"), false);
    assert.equal(unitsCompatible("", "g"), false);
  });

  it("converts accurately to and from base units", () => {
    assert.deepEqual(toBaseUnit(1.5, "kg"), {
      value: 1500,
      unit: "g",
      sourceUnit: "kg",
      approximate: false,
    });
    assert.deepEqual(toBaseUnit(2, "linguri"), {
      value: 30,
      unit: "ml",
      sourceUnit: "lingura",
      approximate: true,
    });
    assert.deepEqual(toBaseUnit(1, "cană"), {
      value: 250,
      unit: "ml",
      sourceUnit: "cana",
      approximate: true,
    });
    assert.equal(toBaseUnit(Number.NaN, "kg"), null);
    assert.equal(fromBaseUnit(1500, "kg"), 1.5);
    assert.equal(fromBaseUnit(250, "cana"), 1);
    assert.equal(fromBaseUnit(15, "lingura"), 1);
    assert.equal(fromBaseUnit(Number.POSITIVE_INFINITY, "g"), null);
  });

  it("returns Romanian diacritic labels, unit definitions, and default ingredient units", () => {
    assert.equal(unitLabel("lingurita"), "linguriță");
    assert.equal(unitLabel("cana"), "cană");
    assert.equal(unitLabel("catel"), "cățel");
    assert.equal(unitDefinition("kg")?.factor, 1000);
    assert.equal(unitDefinition("unknown_unit"), null);
    assert.ok(unitOptions.includes("lingurita"));
    assert.equal(defaultUnitForIngredient("usturoi proaspăt"), "catel");
    assert.equal(defaultUnitForIngredient("pătrunjel verde"), "legatura");
    assert.equal(defaultUnitForIngredient("foi de dafin"), "frunza");
    assert.equal(defaultUnitForIngredient("lapte integral"), "ml");
    assert.equal(defaultUnitForIngredient("făină albă"), "g");
    assert.equal(defaultUnitForIngredient("ou"), "buc");
    assert.equal(defaultUnitForIngredient("ouă"), "buc");
    assert.equal(defaultUnitForIngredient("mar"), "buc");
    assert.equal(defaultUnitForIngredient("măr"), "buc");
    assert.equal(defaultUnitForIngredient(""), null);
  });

  it("avoids false substring collisions on gouda, couscous, margarina/margarină, and calamar", () => {
    assert.equal(defaultUnitForIngredient("gouda"), "g");
    assert.equal(defaultUnitForIngredient("brânză gouda"), "g");
    assert.equal(defaultUnitForIngredient("couscous"), "g");
    assert.equal(defaultUnitForIngredient("margarina"), "g");
    assert.equal(defaultUnitForIngredient("margarină"), "g");
    assert.equal(defaultUnitForIngredient("calamar"), "g");
    assert.equal(defaultUnitForIngredient("inele de calamar"), "g");
    assert.equal(defaultUnitForIngredient("ou"), "buc");
    assert.equal(defaultUnitForIngredient("ouă"), "buc");
    assert.equal(defaultUnitForIngredient("mar"), "buc");
    assert.equal(defaultUnitForIngredient("măr"), "buc");
  });

  it("is universal ESM (zero node:fs in src/*) and keeps data/ingredients-ro.mjs in 1:1 parity with JSON", async () => {
    const indexSrc = fs.readFileSync(path.join(PKG_ROOT, "src/index.mjs"), "utf8");
    const unitsSrc = fs.readFileSync(path.join(PKG_ROOT, "src/units.mjs"), "utf8");
    assert.equal(/\bnode:fs\b|\breadFileSync\b/.test(indexSrc), false, "src/index.mjs must not import node:fs");
    assert.equal(/\bnode:/.test(unitsSrc), false, "src/units.mjs must not import node:*");

    const jsonData = JSON.parse(fs.readFileSync(path.join(PKG_ROOT, "data/ingredients-ro.json"), "utf8"));
    const esmMod = await import("../data/ingredients-ro.mjs");
    assert.deepEqual(esmMod.default, jsonData);

    const indexDts = fs.readFileSync(path.join(PKG_ROOT, "src/index.d.ts"), "utf8");
    assert.match(indexDts, /export\s+type\s*\{\s*UnitDefinition,\s*BaseUnitConversion,?\s*\}/);
  });

  it("has clean package hygiene (UTF-8 without BOM, zero dependencies, zero cedillas in source)", () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(PKG_ROOT, "package.json"), "utf8"));
    assert.equal(pkg.dependencies, undefined);
    for (const rel of ["src/index.mjs", "src/units.mjs", "src/index.d.ts", "src/units.d.ts", "README.md"]) {
      const text = fs.readFileSync(path.join(PKG_ROOT, rel), "utf8");
      assert.equal(text.startsWith("\uFEFF"), false, `${rel} must not contain BOM`);
      assert.equal(/[\u015E\u015F\u0162\u0163]/.test(text), false, `${rel} must not contain Romanian cedillas`);
    }
  });
});
