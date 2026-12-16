export type {
  UnitDefinition,
  BaseUnitConversion,
} from "./units.js";

export {
  unitOptions,
  normalizeUnit,
  unitDefinition,
  unitsCompatible,
  toBaseUnit,
  fromBaseUnit,
  unitLabel,
  defaultUnitForIngredient,
} from "./units.js";

export interface IngredientEntry {
  readonly id: string;
  readonly label: string;
  readonly category: string;
  readonly parent: string | null;
  readonly aliases: readonly string[];
  readonly defaultUnit: string;
  readonly defaultStorage: string;
  readonly tier: string;
}

export interface SearchIngredientsOptions {
  limit?: number;
  category?: string;
}

export declare const DATASET_VERSION: string;
export declare const DATASET_LOCALE: string;
export declare const INGREDIENTS: readonly IngredientEntry[];
export declare const INGREDIENT_COUNT: number;
export declare const INGREDIENT_CATEGORIES: readonly string[];

export declare function normalizeRoText(value: string): string;
export declare function getIngredientById(id: string): IngredientEntry | null;
export declare function resolveIngredient(query: string): IngredientEntry | null;
export declare function searchIngredients(query: string, options?: SearchIngredientsOptions): IngredientEntry[];
export declare function getIngredientsByCategory(category: string): IngredientEntry[];
export declare function getChildIngredients(parentId: string): IngredientEntry[];
