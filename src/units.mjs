const normUnit = (value) => String(value || "")
  .toLowerCase()
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .replace(/\./g, "")
  .replace(/\s+/g, " ")
  .trim();

const aliases = new Map(Object.entries({
  mg: "mg", miligram: "mg", miligrame: "mg",
  g: "g", gr: "g", gram: "g", grame: "g",
  kg: "kg", kilogram: "kg", kilograme: "kg",
  ml: "ml", mililitru: "ml", mililitri: "ml",
  cl: "cl", centilitru: "cl", centilitri: "cl",
  dl: "dl", decilitru: "dl", decilitri: "dl",
  l: "l", litru: "l", litri: "l",
  lingurita: "lingurita", lingurite: "lingurita",
  lingura: "lingura", linguri: "lingura",
  cana: "cana", cani: "cana",
  buc: "buc", bucata: "buc", bucati: "buc",
  felie: "felie", felii: "felie",
  catel: "catel", catei: "catel",
  legatura: "legatura", legaturi: "legatura",
  fir: "fir", fire: "fir",
  frunza: "frunza", frunze: "frunza",
  plic: "plic", plicuri: "plic",
  pachet: "pachet", pachete: "pachet",
  cutie: "cutie", cutii: "cutie",
  borcan: "borcan", borcane: "borcan",
  conserva: "conserva", conserve: "conserva",
  sticla: "sticla", sticle: "sticla",
  doza: "doza", doze: "doza",
  caserola: "caserola", caserole: "caserola",
  punga: "punga", pungi: "punga",
  sac: "sac", saci: "sac",
  tub: "tub", tuburi: "tub",
  bax: "bax", baxuri: "bax",
  bidon: "bidon", bidoane: "bidon",
  tava: "tava", tavi: "tava",
  flacon: "flacon", flacoane: "flacon",
  praf: "praf", varf: "varf", strop: "strop", stropi: "strop",
}));

const defs = {
  mg: { family: "mass", base: "g", factor: 0.001 },
  g: { family: "mass", base: "g", factor: 1 },
  kg: { family: "mass", base: "g", factor: 1000 },
  ml: { family: "volume", base: "ml", factor: 1 },
  cl: { family: "volume", base: "ml", factor: 10 },
  dl: { family: "volume", base: "ml", factor: 100 },
  l: { family: "volume", base: "ml", factor: 1000 },
  lingurita: { family: "volume", base: "ml", factor: 5, approximate: true },
  lingura: { family: "volume", base: "ml", factor: 15, approximate: true },
  cana: { family: "volume", base: "ml", factor: 250, approximate: true },
  buc: { family: "buc", base: "buc", factor: 1 },
  felie: { family: "felie", base: "felie", factor: 1 },
  catel: { family: "catel", base: "catel", factor: 1 },
  legatura: { family: "legatura", base: "legatura", factor: 1 },
  fir: { family: "fir", base: "fir", factor: 1 },
  frunza: { family: "frunza", base: "frunza", factor: 1 },
  plic: { family: "plic", base: "plic", factor: 1 },
  pachet: { family: "pachet", base: "pachet", factor: 1 },
  cutie: { family: "cutie", base: "cutie", factor: 1 },
  borcan: { family: "borcan", base: "borcan", factor: 1 },
  conserva: { family: "conserva", base: "conserva", factor: 1 },
  sticla: { family: "sticla", base: "sticla", factor: 1 },
  doza: { family: "doza", base: "doza", factor: 1 },
  caserola: { family: "caserola", base: "caserola", factor: 1 },
  punga: { family: "punga", base: "punga", factor: 1 },
  sac: { family: "sac", base: "sac", factor: 1 },
  tub: { family: "tub", base: "tub", factor: 1 },
  bax: { family: "bax", base: "bax", factor: 1 },
  bidon: { family: "bidon", base: "bidon", factor: 1 },
  tava: { family: "tava", base: "tava", factor: 1 },
  flacon: { family: "flacon", base: "flacon", factor: 1 },
  praf: { family: "praf", base: "praf", factor: 1 },
  varf: { family: "varf", base: "varf", factor: 1 },
  strop: { family: "strop", base: "strop", factor: 1 },
};

export const normalizeUnit = (unit) => aliases.get(normUnit(unit)) || normUnit(unit);

export const unitDefinition = (unit) => {
  const def = defs[normalizeUnit(unit)];
  return def ? { ...def } : null;
};

export const unitsCompatible = (a, b) => {
  const ua = normalizeUnit(a);
  const ub = normalizeUnit(b);
  if (!ua || !ub) return false;
  if (ua === ub) return true;
  const da = defs[ua];
  const db = defs[ub];
  return Boolean(da && db && da.family === db.family);
};

export const toBaseUnit = (quantity, unit) => {
  const q = Number(quantity);
  if (!Number.isFinite(q)) return null;
  const normalized = normalizeUnit(unit);
  if (!normalized) return { value: q, unit: "" };
  const def = defs[normalized];
  if (!def) return { value: q, unit: normalized };
  return {
    value: q * def.factor,
    unit: def.base,
    sourceUnit: normalized,
    approximate: Boolean(def.approximate),
  };
};

export const fromBaseUnit = (baseValue, targetUnit) => {
  const value = Number(baseValue);
  if (!Number.isFinite(value)) return null;
  const normalized = normalizeUnit(targetUnit);
  if (!normalized) return Math.round(value * 1000) / 1000;
  const def = defs[normalized];
  if (!def || !Number.isFinite(def.factor) || def.factor <= 0) {
    return Math.round(value * 1000) / 1000;
  }
  return Math.round((value / def.factor) * 1000) / 1000;
};

export const unitOptions = Object.freeze([
  "buc", "g", "kg", "ml", "l", "lingurita", "lingura", "cana", "felie", "catel",
  "legatura", "fir", "frunza", "plic", "pachet", "cutie", "borcan", "conserva",
  "sticla", "doza", "caserola", "punga", "sac", "tub", "bax", "bidon", "tava",
  "flacon", "praf", "strop",
]);

export const unitLabel = (unit) => ({
  lingurita: "linguriță",
  lingura: "lingură",
  cana: "cană",
  felie: "felie",
  catel: "cățel",
  legatura: "legătură",
  frunza: "frunză",
  conserva: "conservă",
  sticla: "sticlă",
  doza: "doză",
  caserola: "caserolă",
  punga: "pungă",
  tava: "tavă",
}[normalizeUnit(unit)] || normalizeUnit(unit));

export const defaultUnitForIngredient = (value) => {
  const text = String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!text) return null;
  const padded = ` ${text} `;
  const has = (...terms) => terms.some((term) => padded.includes(` ${term} `));

  if (has("usturoi", "catel de usturoi", "catei de usturoi")) return "catel";

  if (has("patrunjel", "marar", "leustean", "coriandru verde", "ceapa verde")) return "legatura";
  if (has("rozmarin", "cimbru proaspat")) return "fir";
  if (has("foaie de dafin", "foi de dafin", "dafin")) return "frunza";

  if (has(
    "ou", "oua", "rosie", "rosii", "cartof", "cartofi", "ceapa", "cepe", "ardei",
    "castravete", "castraveti", "morcov", "morcovi", "dovlecel", "dovlecei",
    "vanata", "vinete", "mar", "mere", "para", "pere", "portocala", "portocale",
    "lamaie", "lamai", "banana", "banane", "kiwi", "avocado",
    "grapefruit", "mandarina", "mandarine", "piersica", "piersici",
    "nectarina", "nectarine", "pruna", "prune", "caisa", "caise",
    "mango", "rodie", "rodii", "gutuie", "gutui", "sfecla", "sfecle",
    "varza", "verze", "salata verde", "conopida", "dovleac",
    "paine", "lipie", "lipii", "tortilla", "tortille",
  )) return "buc";

  if (has(
    "lapte", "ulei", "otet", "apa", "suc", "frisca lichida",
    "smantana pentru gatit", "sos de soia", "vin", "bere", "lapte vegetal",
  )) return "ml";

  if (has(
    "mozzarella", "telemea", "parmezan", "cascaval", "branza", "feta",
    "ricotta", "mascarpone", "gouda", "cheddar", "emmentaler", "gorgonzola",
    "halloumi", "unt", "margarina", "iaurt", "smantana",
    "pui", "porc", "vita", "vitel", "curcan", "rata", "miel", "iepure",
    "carne", "somon", "ton", "peste", "cod", "pastrav", "macrou",
    "sardina", "sardine", "creveti", "calamar", "calamari", "midii",
    "sunca", "salam", "bacon", "carnat", "carnati",
    "faina", "malai", "gris", "pesmet", "orez", "paste", "couscous", "cuscus",
    "bulgur", "quinoa", "ovaz", "fulgi", "fasole", "naut", "linte", "mazare",
    "zahar", "sare", "piper", "boia", "scortisoara", "cacao", "cafea",
    "drojdie", "praf de copt", "bicarbonat", "gelatina",
    "nuca", "nuci", "migdale", "alune", "fistic", "caju", "seminte",
    "ciocolata", "miere", "gem", "dulceata", "magiun",
    "spanac", "ciuperca", "ciuperci", "broccoli", "fasole verde", "porumb",
    "maslina", "masline", "capere", "pasta de tomate", "bulion",
  )) return "g";

  return null;
};
