// Bridge between Sundun-ecom Supabase `public.products` and KŪDRA & BĒRZS storefront schema.
// Works identically in browser (GitHub Pages / Vercel) and Node.js serverless functions (/api/catalog).

const ANGLE_META = [
  { angle: "hero", label: "Studio Front" },
  { angle: "three-quarter", label: "45° Three-Quarter" },
  { angle: "detail", label: "Craftsmanship Macro" },
  { angle: "profile", label: "Side Profile" }
];

function detailValue(details, ...keys) {
  if (!Array.isArray(details)) return "";
  const lowerKeys = keys.map((k) => k.toLowerCase());
  for (const d of details) {
    const label = String(d?.label || "").trim().toLowerCase();
    if (lowerKeys.includes(label) && d?.value) {
      return String(d.value).trim();
    }
  }
  return "";
}

function inferMount(product) {
  const fromDetail = detailValue(product.details, "mount", "type", "category").toLowerCase();
  if (fromDetail === "ceiling" || fromDetail === "wall" || fromDetail === "table") return fromDetail;
  const tags = Array.isArray(product.tags) ? product.tags.map((t) => String(t).toLowerCase()) : [];
  if (tags.includes("wall")) return "wall";
  if (tags.includes("table")) return "table";
  if (tags.includes("ceiling")) return "ceiling";
  const slug = String(product.slug || "").toLowerCase();
  if (slug.startsWith("wall")) return "wall";
  if (slug.startsWith("table")) return "table";
  return "ceiling";
}

function inferSize(product) {
  const tags = Array.isArray(product.tags) ? product.tags.map((t) => String(t).toLowerCase()) : [];
  if (tags.includes("size-xl")) return "xl";
  if (tags.includes("size-m")) return "m";
  if (tags.includes("size-s")) return "s";
  const scale = detailValue(product.details, "scale", "size").toLowerCase();
  if (scale.includes("xl")) return "xl";
  if (scale.includes("scale m") || scale === "m") return "m";
  if (scale.includes("scale s") || scale === "s") return "s";
  const slug = String(product.slug || "").toLowerCase();
  if (slug.endsWith("-xl")) return "xl";
  if (slug.endsWith("-m")) return "m";
  return "s";
}

function parseCm(str) {
  const m = /(\d+)/.exec(String(str || ""));
  return m ? Number(m[1]) : 0;
}

export function mapSupabaseProductToPiece(product, index = 0) {
  const mount = inferMount(product);
  const size = inferSize(product);
  const images = Array.isArray(product.images) ? product.images.filter(Boolean) : [];
  const primaryImg = images[0] || "images/branch-ceiling-s-led.jpg";

  const gallery = images.length > 0
    ? images.map((src, idx) => ({
        angle: ANGLE_META[idx]?.angle || `view-${idx + 1}`,
        label: ANGLE_META[idx]?.label || `Studio View ${idx + 1}`,
        src
      }))
    : [{ angle: "hero", label: "Studio Front", src: primaryImg }];

  const descriptions = Array.isArray(product.description) ? product.description.filter(Boolean) : [];
  const desc = descriptions[0] || "";
  const critique = descriptions[1] || desc;

  const edition = detailValue(product.details, "edition") || `1 OF 1 · LOT ${index + 1}`;
  const scale = detailValue(product.details, "scale") || `SCALE ${size.toUpperCase()}`;
  const forest = detailValue(product.details, "forest origin", "origin") || "Mystery Forest · Latvia";
  const lighting = detailValue(product.details, "lighting") || "2700K CRI 98 Warm Architectural Illumination";
  const specs = detailValue(product.details, "specs") || lighting;
  const timber = product.material || detailValue(product.details, "timber", "material") || "Latvian Primeval Timber";
  const bulbsRaw = detailValue(product.details, "bulbs");
  const bulbCount = parseCm(bulbsRaw);
  const ledLengthCm = parseCm(detailValue(product.details, "led strip", "led"));
  const cordLengthCm = parseCm(detailValue(product.details, "suspension cord", "cord"));

  const serial = product.sku
    ? (String(product.sku).startsWith("#") ? String(product.sku) : `#${product.sku}`)
    : `#MF-${String(index + 1).padStart(2, "0")}`;

  const cardSpecs = [
    "Edition 1/1",
    scale.replace(/^SCALE\s+[A-Z]+\s*·\s*/i, ""),
    timber.split("&")[0].trim().slice(0, 22),
    bulbsRaw || (ledLengthCm ? `${ledLengthCm} cm LED` : "CRI 98 LED")
  ].filter(Boolean);

  return {
    id: product.slug || product.id,
    supabaseId: product.id,
    mount,
    size,
    sizeBadge: scale,
    lot: edition.startsWith("EDITION") ? edition : `EDITION ${edition}`,
    cardLot: edition,
    serial,
    name: product.name,
    price: Number(product.price) || 0,
    img: primaryImg,
    gallery,
    desc,
    cardSpecs,
    specs,
    forestShort: forest.split("(")[0].trim(),
    forest,
    harvest: `Winter Solstice · Piece ${index + 1}`,
    timber,
    lighting,
    bulbStyle: bulbCount > 0 ? "st64-amber" : "none",
    bulbCount,
    ledLengthCm,
    cordLengthCm,
    stockStatus: product.stock_status || "in_stock",
    critique
  };
}

export async function fetchSupabaseProducts({
  supabaseUrl,
  supabaseAnonKey,
  collection = "kudra-berzs",
  allowAllFallback = true,
  fetchImpl = fetch
}) {
  const cleanUrl = String(supabaseUrl || "").replace(/\/+$/, "");
  if (!cleanUrl || !supabaseAnonKey) {
    throw new Error("Missing supabaseUrl or supabaseAnonKey");
  }

  const headers = {
    apikey: supabaseAnonKey,
    Authorization: `Bearer ${supabaseAnonKey}`,
    Accept: "application/json"
  };

  async function query(filterCollection) {
    const params = new URLSearchParams({
      select: "*",
      is_published: "eq.true",
      order: "sort_order.asc,created_at.desc"
    });
    if (filterCollection) {
      params.set("or", `(collection.eq.${filterCollection},collection.is.null)`);
    }
    const resp = await fetchImpl(`${cleanUrl}/rest/v1/products?${params.toString()}`, { headers });
    if (!resp.ok) {
      throw new Error(`Supabase products HTTP ${resp.status}`);
    }
    const rows = await resp.json();
    return Array.isArray(rows) ? rows : [];
  }

  let rows = await query(collection);
  if (rows.length === 0 && collection && allowAllFallback) {
    rows = await query("");
  }

  return {
    source: "supabase",
    updatedAt: new Date().toISOString(),
    pieces: rows.map((row, idx) => mapSupabaseProductToPiece(row, idx))
  };
}
