// Build the typed product dataset for "Bhavana Beauty store".
// Reads the 6 source CSVs + product_images.json from data-src/,
// parses wholesale sizes/prices, applies a 75% markup as charm .99 pricing,
// downloads each product image locally, and writes src/data/products.json.
//
// Run: node scripts/build-data.mjs
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "data-src");
const IMG_DIR = path.join(ROOT, "public", "images");
const OUT = path.join(ROOT, "src", "data", "products.json");

const MARKUP = 1.6;

// retail pricing on the REGULAR wholesale base price, exact to the cent
function toListPrice(base) {
  return Math.round(base * MARKUP * 100) / 100;
}

// --- minimal RFC-4180-ish CSV parser ---
function parseCSV(text) {
  const rows = [];
  let row = [], field = "", inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQ = false;
      } else field += c;
    } else {
      if (c === '"') inQ = true;
      else if (c === ",") { row.push(field); field = ""; }
      else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
      else if (c === "\r") { /* skip */ }
      else field += c;
    }
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const norm = (s) =>
  (s || "")
    .toLowerCase()
    .replace(/[®™]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

function slugFromPath(p) {
  return p.replace(/^\//, "").replace(/\.html$/, "");
}

// normalized category for unified filtering
function normCategory(cat) {
  if (/^Leave-In/i.test(cat)) return "Leave-In";
  if (/^Serum/i.test(cat)) return "Serum & Oil";
  if (/^(Body|Self-?Tan|Bronz|Hand Care)/i.test(cat)) return "Body";
  if (/^(Lip|Tinted Lip)/i.test(cat)) return "Lip";
  return cat; // Shampoo, Conditioner, Dry Shampoo, Co-Wash, Mask, Treatment, Spray, Styling
}

// parse the "Sizes & Prices" cell into variants
function parseSizes(cell) {
  const out = [];
  for (const part of cell.split("|").map((s) => s.trim()).filter(Boolean)) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    const size = part.slice(0, eq).trim();
    const rest = part.slice(eq + 1).trim();
    if (/n\/a/i.test(rest)) {
      out.push({ size, basePrice: null, listPrice: null, available: false });
      continue;
    }
    const prices = [...rest.matchAll(/\$([\d,]+(?:\.\d{2})?)/g)].map((m) =>
      parseFloat(m[1].replace(/,/g, ""))
    );
    if (!prices.length) continue;
    const sale = /\(sale/i.test(rest);
    // regular base = the higher figure when a sale is shown, else the single figure
    const basePrice = sale ? Math.max(...prices) : prices[0];
    const salePriceAtSource = sale ? Math.min(...prices) : undefined;
    out.push({
      size,
      basePrice,
      salePriceAtSource,
      listPrice: toListPrice(basePrice),
      available: true,
    });
  }
  return out;
}

// manual name → image-slug aliases (CSV name differs slightly from scraped page title)
const ALIAS = {
  "Olaplex No.5 Leave-In Moisturize Mend Leave-In Conditioner": "olaplex-no5-leavein-moisturize-mend-leavein-conditioner",
  "Hempz Blackberry Lemongrass Herbal Body Moisturizer": "hempz-blackberry-lemon-herbal-body-moisturizer",
  "Hempz Fresh Coconut Watermelon Herbal Body Moisturizer": "hempz-fresh-coconut-watermelon-herbal-moisturizer",
  "Hempz Sweet Jasmine Rose Collagen Infused Herbal Body Moisturizer": "hempz-jasmine-rose-herbal-body-moisturizer",
  "Hempz Smoothing Koa Sweet Almond Herbal Body Moisturizer": "hempz-koa-almond-moisturizer",
};

// --- load image map (by normalized product name) ---
const imgJson = JSON.parse(fs.readFileSync(path.join(SRC, "product_images.json"), "utf8"));
const imgByName = new Map();
for (const r of imgJson) {
  if (r.name) imgByName.set(norm(r.name), { url: r.imageUrl, slug: slugFromPath(r.path) });
}

const BRANDS = [
  ["Redken", "redken_saloncentric.csv"],
  ["Pureology", "pureology_hydrate.csv"],
  ["amika", "amika.csv"],
  ["Matrix", "matrix.csv"],
  ["Olaplex", "olaplex.csv"],
  ["Biolage", "biolage.csv"],
  ["Hempz", "hempz.csv"],
  ["Kryolan", "kryolan.csv"],
  ["Dermalogica", "dermalogica.csv"],
];

// non-hair-care items that were filtered out of the per-brand catalogs
const DROP = [
  "Gear Blur Brush",
  "Shades ALK Swatchbook",
  "amika Hand Wash",
  "Mane Menders Strength Repair Wash + Care Set",
];

fs.mkdirSync(IMG_DIR, { recursive: true });
fs.mkdirSync(path.dirname(OUT), { recursive: true });

const products = [];
let imgOk = 0, imgMiss = 0, idSeq = 0;
const usedIds = new Set();

for (const [brand, file] of BRANDS) {
  const rows = parseCSV(fs.readFileSync(path.join(SRC, file), "utf8"));
  rows.shift(); // header
  for (const row of rows) {
    if (row.length < 4 || !row[1]) continue;
    const [category, name, description, sizesCell] = row;
    if (DROP.some((d) => name.includes(d))) continue;
    const variants = parseSizes(sizesCell);
    if (!variants.length) continue;

    const match = imgByName.get(norm(name));
    let slug = ALIAS[name] || (match ? match.slug : norm(name).replace(/\s+/g, "-"));
    if (usedIds.has(slug)) slug = `${slug}-${++idSeq}`;
    usedIds.add(slug);

    // images were pre-downloaded into public/images by the browser bundle step
    let image = null;
    const dest = path.join(IMG_DIR, `${slug}.jpg`);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 0) {
      image = `/images/${slug}.jpg`;
      imgOk++;
    } else {
      imgMiss++;
    }

    // product names already include the brand prefix — strip it for clean display
    const displayName = name
      .replace(new RegExp(`^${brand}\\s+`, "i"), "")
      .trim();

    products.push({
      id: slug,
      brand,
      category,
      normCategory: normCategory(category),
      name: displayName,
      description: (description || "").trim(),
      image,
      variants,
    });
  }
}

fs.writeFileSync(OUT, JSON.stringify(products, null, 2));
console.log(
  `Wrote ${products.length} products → ${path.relative(ROOT, OUT)} | images ok: ${imgOk}, missing: ${imgMiss}`
);
