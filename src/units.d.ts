export interface UnitDefinition {
  family: string;
  base: string;
  factor: number;
  approximate?: boolean;
}

export interface BaseUnitConversion {
  value: number;
  unit: string;
  sourceUnit?: string;
  approximate?: boolean;
}

export declare const unitOptions: readonly string[];
export declare function normalizeUnit(unit: string): string;
export declare function unitDefinition(unit: string): UnitDefinition | null;
export declare function unitsCompatible(a: string, b: string): boolean;
export declare function toBaseUnit(quantity: number, unit: string): BaseUnitConversion | null;
export declare function fromBaseUnit(baseValue: number, targetUnit: string): number | null;
export declare function unitLabel(unit: string): string;
export declare function defaultUnitForIngredient(value: string): string | null;
