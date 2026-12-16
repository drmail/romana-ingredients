#!/usr/bin/env node
/**
 * Zero-dependency ESM runtime <-> src/{index,units}.d.ts export, `export type`
 * (isolatedModules / verbatimModuleSyntax), universal non-Node runtime guard,
 * and strict TypeScript type-reference declaration checker.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, "..");

const TS_BUILTIN_TYPES = new Set([
  "string",
  "number",
  "boolean",
  "bigint",
  "symbol",
  "null",
  "undefined",
  "void",
  "never",
  "unknown",
  "any",
  "object",
  "true",
  "false",
  "readonly",
  "Array",
  "ReadonlyArray",
  "Record",
  "Readonly",
  "Partial",
  "Required",
  "Pick",
  "Omit",
]);

function stripComments(src) {
  return String(src || "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/[^\n]*/g, "");
}

export function verifyDtsFiles({
  indexMod,
  unitsMod,
  indexDts,
  unitsDts,
  indexSrc,
  unitsSrc,
}) {
  const issues = [];

  // 1. Universal runtime guard: zero `node:` built-in imports in src/*.mjs
  for (const [label, src] of [
    ["src/index.mjs", indexSrc],
    ["src/units.mjs", unitsSrc],
  ]) {
    if (/\bnode:[a-z0-9_-]+/i.test(src) || /\breadFileSync\b/.test(src)) {
      issues.push(`${label} contains Node-only built-in import (breaks browser/Cloudflare Workers compatibility)`);
    }
  }

  // 2. Collect type declarations and value declarations from units.d.ts
  const cleanUnits = stripComments(unitsDts);
  const unitsTypes = new Set();
  const unitsValues = new Map();
  for (const m of cleanUnits.matchAll(/\bexport\s+(?:interface|type)\s+([A-Za-z_$][A-Za-z0-9_$]*)\b/g)) {
    unitsTypes.add(m[1]);
  }
  for (const m of cleanUnits.matchAll(/^\s*export\s+(?:declare\s+)?(function|const|let|var)\s+([A-Za-z_$][A-Za-z0-9_$]*)\b/gm)) {
    unitsValues.set(m[2], m[1] === "function" ? "function" : "value");
  }

  for (const [name, val] of Object.entries(unitsMod)) {
    if (name === "default") continue;
    const kind = typeof val === "function" ? "function" : "value";
    if (unitsValues.get(name) !== kind) {
      issues.push(`src/units.d.ts mismatch for '${name}': runtime=${kind}, d.ts=${unitsValues.get(name) || "missing"}`);
    }
  }

  // 3. Verify index.d.ts uses `export type { ... }` for type-only re-exports (TS1205 isolatedModules guard)
  const cleanIndex = stripComments(indexDts);
  for (const m of cleanIndex.matchAll(/\bexport\s*\{([^}]*)\}\s*from\s*["'][^"']+["']/g)) {
    const fullMatch = m[0];
    if (/^\s*export\s+type\b/.test(fullMatch)) continue;
    for (const part of m[1].split(",")) {
      const sym = part.trim().split(/\s+as\s+/)[0].trim();
      if (unitsTypes.has(sym)) {
        issues.push(`Type '${sym}' re-exported via value 'export { ... }' in src/index.d.ts; must use 'export type { ${sym} }'`);
      }
    }
  }

  // 4. Collect all value exports in index.d.ts (own + re-exported)
  const indexValues = new Map();
  for (const m of cleanIndex.matchAll(/^\s*export\s+(?:declare\s+)?(function|const|let|var)\s+([A-Za-z_$][A-Za-z0-9_$]*)\b/gm)) {
    indexValues.set(m[2], m[1] === "function" ? "function" : "value");
  }
  for (const m of cleanIndex.matchAll(/\bexport\s*\{([^}]*)\}\s*from\s*["']\.\/units\.js["']/g)) {
    if (/^\s*export\s+type\b/.test(m[0])) continue;
    for (const part of m[1].split(",")) {
      const sym = part.trim();
      if (!sym) continue;
      if (unitsValues.has(sym)) indexValues.set(sym, unitsValues.get(sym));
    }
  }

  const runtimeIndexEntries = Object.entries(indexMod).filter(([k]) => k !== "default");
  for (const [name, val] of runtimeIndexEntries) {
    const kind = typeof val === "function" ? "function" : "value";
    if (indexValues.get(name) !== kind) {
      issues.push(`src/index.d.ts mismatch for '${name}': runtime=${kind}, d.ts=${indexValues.get(name) || "missing"}`);
    }
  }
  for (const name of indexValues.keys()) {
    if (!(name in indexMod)) {
      issues.push(`Extra value declaration '${name}' in src/index.d.ts not exported by src/index.mjs`);
    }
  }

  // 5. Undeclared type-reference check across both .d.ts files
  for (const [label, rawDts] of [
    ["src/units.d.ts", cleanUnits],
    ["src/index.d.ts", cleanIndex],
  ]) {
    const clean = rawDts
      .replace(/'(?:\\.|[^'\\])*'/g, "''")
      .replace(/"(?:\\.|[^"\\])*"/g, '""');
    const declared = new Set();
    for (const m of clean.matchAll(/\b(?:export\s+)?(?:declare\s+)?(?:interface|type)\s+([A-Za-z_$][A-Za-z0-9_$]*)\b/g)) {
      declared.add(m[1]);
    }
    for (const m of clean.matchAll(/\bexport\s+type\s*\{([^}]*)\}/g)) {
      for (const p of m[1].split(",")) {
        const sym = p.trim().split(/\s+as\s+/).pop().trim();
        if (sym) declared.add(sym);
      }
    }
    const zones = [];
    for (const m of clean.matchAll(/:\s*([^;=,)\n}]+)/g)) zones.push(m[1]);
    for (const m of clean.matchAll(/\btype\s+[A-Za-z_$][A-Za-z0-9_$]*\s*=\s*([^;]+);/g)) zones.push(m[1]);
    for (const zone of zones) {
      const stripped = zone.replace(/\b(?:readonly\s+)?[A-Za-z_$][A-Za-z0-9_$]*\s*\??\s*:/g, ":");
      for (const idm of stripped.matchAll(/\b([A-Za-z_$][A-Za-z0-9_$]*)\b/g)) {
        const id = idm[1];
        if (!TS_BUILTIN_TYPES.has(id) && !declared.has(id)) {
          issues.push(`Undeclared TypeScript type reference '${id}' in ${label}`);
        }
      }
    }
  }

  return { ok: issues.length === 0, exportCount: runtimeIndexEntries.length, issues };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const indexMod = await import(pathToFileURL(path.join(PKG_ROOT, "src/index.mjs")).href);
  const unitsMod = await import(pathToFileURL(path.join(PKG_ROOT, "src/units.mjs")).href);
  const report = verifyDtsFiles({
    indexMod,
    unitsMod,
    indexDts: fs.readFileSync(path.join(PKG_ROOT, "src/index.d.ts"), "utf8"),
    unitsDts: fs.readFileSync(path.join(PKG_ROOT, "src/units.d.ts"), "utf8"),
    indexSrc: fs.readFileSync(path.join(PKG_ROOT, "src/index.mjs"), "utf8"),
    unitsSrc: fs.readFileSync(path.join(PKG_ROOT, "src/units.mjs"), "utf8"),
  });
  if (!report.ok) {
    console.error(`[dts-parity] FAIL (${report.issues.length} issue(s)):`);
    for (const issue of report.issues) console.error(`  - ${issue}`);
    process.exit(1);
  }
  console.log(`[dts-parity] PASS: ${report.exportCount} runtime exports + export type + universal ESM verified`);
}
