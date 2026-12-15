import { readFileSync } from "node:fs";

export {
  normalizeUnit,
  unitDefinition,
  unitsCompatible,
  toBaseUnit,
  fromBaseUnit,
  unitOptions,
  unitLabel,
  defaultUnitForIngredient,
} from "./units.mjs";

const rawDataset = JSON.parse(
  readFileSync(new URL("../data/ingredients-ro.json", import.meta.url), "utf8"),
);

export const DATASET_VERSION = rawDataset.version;
export const DATASET_LOCALE = rawDataset.locale;

export const normalizeRoText = (value) => String(value || "")
  .toLowerCase()
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .replace(/[_-]+/g, " ")
  .replace(/[^a-z0-9 ]+/g, " ")
  .replace(/\s+/g, " ")
  .trim();

export const INGREDIENTS = Object.freeze(
  rawDataset.ingredients.map((entry) => Object.freeze({
    id: entry.id,
    label: entry.label,
    category: entry.category,
    parent: entry.parent ?? null,
    aliases: Object.freeze([...(entry.aliases || [])]),
    defaultUnit: entry.defaultUnit,
    defaultStorage: entry.defaultStorage,
    tier: entry.tier,
  })),
);

export const INGREDIENT_COUNT = INGREDIENTS.length;

export const INGREDIENT_CATEGORIES = Object.freeze(
  [...new Set(INGREDIENTS.map((item) => item.category))].sort(),
);

const byId = new Map();
const byNormalizedKey = new Map();

for (const item of INGREDIENTS) {
  byId.set(item.id, item);
  for (const candidate of [item.id, item.label, ...item.aliases]) {
    const key = normalizeRoText(candidate);
    if (key && !byNormalizedKey.has(key)) {
      byNormalizedKey.set(key, item);
    }
  }
}

export const getIngredientById = (id) => {
  if (typeof id !== "string" || !id.trim()) return null;
  return byId.get(id.trim()) || null;
};

export const resolveIngredient = (query) => {
  if (typeof query !== "string" || !query.trim()) return null;
  const trimmed = query.trim();
  if (byId.has(trimmed)) return byId.get(trimmed);
  const key = normalizeRoText(trimmed);
  if (!key) return null;
  return byNormalizedKey.get(key) || null;
};

export const searchIngredients = (query, options = {}) => {
  const key = normalizeRoText(query);
  if (!key) return [];
  const limit = Number.isInteger(options.limit) && options.limit > 0 ? options.limit : 20;
  const category = typeof options.category === "string" && options.category.trim()
    ? options.category.trim()
    : null;

  const exact = [];
  const prefix = [];
  const partial = [];

  for (const item of INGREDIENTS) {
    if (category && item.category !== category) continue;
    const keys = [item.id, item.label, ...item.aliases].map(normalizeRoText);
    if (keys.includes(key)) {
      exact.push(item);
    } else if (keys.some((k) => k.startsWith(key))) {
      prefix.push(item);
    } else if (keys.some((k) => k.includes(key))) {
      partial.push(item);
    }
  }

  return [...exact, ...prefix, ...partial].slice(0, limit);
};

export const getIngredientsByCategory = (category) => {
  if (typeof category !== "string" || !category.trim()) return [];
  const target = category.trim();
  return INGREDIENTS.filter((item) => item.category === target);
};

export const getChildIngredients = (parentId) => {
  if (typeof parentId !== "string" || !parentId.trim()) return [];
  const target = parentId.trim();
  return INGREDIENTS.filter((item) => item.parent === target);
};
