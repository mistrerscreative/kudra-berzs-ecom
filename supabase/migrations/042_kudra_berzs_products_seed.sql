-- Seed KŪDRA & BĒRZS 1-of-1 Latvia Wood Lamps into Sundun-ecom public.products
-- Idempotent: safe to re-run in Supabase SQL Editor.

insert into public.products (
  slug,
  name,
  collection,
  material,
  color,
  price,
  sku,
  warehouse_location,
  stock_status,
  description,
  details,
  images,
  is_published,
  featured,
  sort_order,
  tags
) values
(
  'ceiling-s',
  'Daugava Mist Limb · I',
  'kudra-berzs',
  '140-Yr Silver Birch & Primeval Baltic Ash',
  'Natural Satin Birch',
  2400.00,
  'MF-2026-01',
  'Riga Atelier, Latvia',
  'in_stock',
  array[
    'Singular 75 cm winter-felled silver birch and primeval ash limb suspended on micro-aircraft cables, hand-hollowed to house a flush 2700K CRI 98 warm LED channel along the natural bark ridge.',
    'Curator Review: A single slender 75 cm winter-felled silver birch and ash bough with untouched papery bark, precision-milled underneath to embed a warm 2700K CRI 98 linear LED channel that appears to glow from within the living cleft.'
  ],
  '[
    {"label":"Mount","value":"ceiling"},
    {"label":"Scale","value":"SCALE S · 75 CM"},
    {"label":"Edition","value":"1 OF 1 · LOT I / IX PER ANNUM"},
    {"label":"Forest Origin","value":"Daugava Old-Growth Sanctuary (38 km SE of Riga)"},
    {"label":"Lighting","value":"Flush Recessed 2700K CRI 98 Warm LED Diffuser"},
    {"label":"Specs","value":"75 cm span · 950 lm · Recessed 2700K CRI 98 LED Channel"},
    {"label":"LED Strip","value":"60 cm"},
    {"label":"Suspension Cord","value":"120 cm"}
  ]'::jsonb,
  array['https://mistersbuilder.github.io/kudra-berzs-latvia-lamps/images/branch-ceiling-s-led.jpg'],
  true,
  true,
  1,
  array['kudra-berzs', 'ceiling', 'size-s', '1-of-1', 'led']
),
(
  'ceiling-m',
  'Gauja Ravine Arch · II',
  'kudra-berzs',
  '2,100-Yr Dark Peat Bog Oak & White Silver Birch',
  'Bog Oak & Birch',
  4200.00,
  'MF-2026-02',
  'Riga Atelier, Latvia',
  'in_stock',
  array[
    '115 cm sweeping double-bough of millennial dark bog oak and white silver birch, cured for 18 months and inlaid with a continuous warm optical-silicone LED ribbon following the wild grain.',
    'Curator Review: Two naturally sweeping boughs—one sub-fossilized dark bog oak, one pale silver birch—follow a dramatic 115 cm catenary curve, housing an unbroken warm LED seam along the lower arch.'
  ],
  '[
    {"label":"Mount","value":"ceiling"},
    {"label":"Scale","value":"SCALE M · 115 CM"},
    {"label":"Edition","value":"1 OF 1 · LOT II / IX PER ANNUM"},
    {"label":"Forest Origin","value":"Gauja Deep Sandstone Ravine (44 km NE of Riga)"},
    {"label":"Lighting","value":"Continuous Curved 2700K CRI 98 DALI Dimmable LED"},
    {"label":"Specs","value":"115 cm span · 1,550 lm · Continuous Curved 2700K CRI 98 LED"},
    {"label":"LED Strip","value":"100 cm"},
    {"label":"Suspension Cord","value":"150 cm"}
  ]'::jsonb,
  array['https://mistersbuilder.github.io/kudra-berzs-latvia-lamps/images/branch-ceiling-m-led.jpg'],
  true,
  true,
  2,
  array['kudra-berzs', 'ceiling', 'size-m', '1-of-1', 'led']
),
(
  'ceiling-xl',
  'Vidzeme Mystery Canopy · III',
  'kudra-berzs',
  '3,200-Yr Bog Oak, Silver Birch & Spalted Baltic Ash Trio',
  'Bog Oak & Spalted Ash',
  8900.00,
  'MF-2026-03',
  'Riga Atelier, Latvia',
  'in_stock',
  array[
    'The flagship 165 cm annual masterwork. Three naturally intertwined primeval branches form a floating forest canopy with hidden upper-bark LED halo washing and five hand-blown vintage Edison filament bulbs.',
    'Curator Review: The flagship 165 cm annual masterwork. Three naturally intertwined primeval branches form a floating forest canopy, combining hidden upper-bark LED halo washing with five hand-blown vintage Edison filament bulbs suspended on braided Riga linen cords.'
  ],
  '[
    {"label":"Mount","value":"ceiling"},
    {"label":"Scale","value":"SCALE XL · 165 CM"},
    {"label":"Edition","value":"1 OF 1 · LOT III / IX PER ANNUM"},
    {"label":"Forest Origin","value":"Vidzeme Primeval Ravine Sanctuary (50 km NE of Riga)"},
    {"label":"Lighting","value":"Upper-Bark 2700K LED Halo + 5× Hand-Blown Vintage Edison Bulbs"},
    {"label":"Specs","value":"165 cm span · 2,400 lm · 2700K LED Halo + 5× Hand-Blown Edison Bulbs"},
    {"label":"Bulbs","value":"5× ST64 Amber"},
    {"label":"LED Strip","value":"160 cm"},
    {"label":"Suspension Cord","value":"180 cm"}
  ]'::jsonb,
  array['https://mistersbuilder.github.io/kudra-berzs-latvia-lamps/images/branch-ceiling-xl-edison.jpg'],
  true,
  true,
  3,
  array['kudra-berzs', 'ceiling', 'size-xl', '1-of-1', 'edison', 'led']
),
(
  'wall-s',
  'Sigulda Hollow Halo · IV',
  'kudra-berzs',
  'Ancient Latvian Oak & Silver Birch Bark Relief',
  'Aged Oak & Bark',
  1850.00,
  'MF-2026-04',
  'Riga Atelier, Latvia',
  'in_stock',
  array[
    'Mounted on turned solid Riga brass standoffs, this 45 cm oak and birch fragment floats 35 mm off the wall, casting a warm amber aura that reveals every lichen ridge and bark fissure.'
  ],
  '[
    {"label":"Mount","value":"wall"},
    {"label":"Scale","value":"SCALE S · 45 CM"},
    {"label":"Edition","value":"1 OF 1 · LOT IV / IX PER ANNUM"},
    {"label":"Forest Origin","value":"Sigulda Ancient Cave Ridge (48 km E of Riga)"},
    {"label":"Lighting","value":"Concealed Rear 2700K CRI 98 Grazing Halo LED"},
    {"label":"Specs","value":"45 cm height · 520 lm · Rear 2700K Indirect Bark Halo LED"},
    {"label":"LED Strip","value":"40 cm"}
  ]'::jsonb,
  array['https://mistersbuilder.github.io/kudra-berzs-latvia-lamps/images/branch-wall-s-led.jpg'],
  true,
  false,
  4,
  array['kudra-berzs', 'wall', 'size-s', '1-of-1', 'led']
),
(
  'wall-m',
  'Jūrmala Solstice Drift · V',
  'kudra-berzs',
  'Millennial Bog Oak & Spalted Coastal Ash',
  'Coastal Peat Oak',
  3100.00,
  'MF-2026-05',
  'Riga Atelier, Latvia',
  'in_stock',
  array[
    'A 70 cm wind-twisted coastal bog-oak and ash limb pairing indirect wall-grazing LED warmth with a single suspended vintage filament bulb knotted around the natural fork.'
  ],
  '[
    {"label":"Mount","value":"wall"},
    {"label":"Scale","value":"SCALE M · 70 CM"},
    {"label":"Edition","value":"1 OF 1 · LOT V / IX PER ANNUM"},
    {"label":"Forest Origin","value":"Coastal Pine & Peat Sanctuary (32 km W of Riga)"},
    {"label":"Lighting","value":"Rear 2700K LED Wall-Wash + 1× Hand-Blown Edison Bulb"},
    {"label":"Specs","value":"70 cm span · 780 lm · Rear LED Halo + 1× Suspended Edison Bulb"},
    {"label":"Bulbs","value":"1× ST64 Amber"},
    {"label":"LED Strip","value":"60 cm"},
    {"label":"Suspension Cord","value":"60 cm"}
  ]'::jsonb,
  array['https://mistersbuilder.github.io/kudra-berzs-latvia-lamps/images/branch-wall-m-edison.jpg'],
  true,
  false,
  5,
  array['kudra-berzs', 'wall', 'size-m', '1-of-1', 'edison', 'led']
),
(
  'wall-xl',
  'Cēsis Sanctuary Limb · VI',
  'kudra-berzs',
  'Multi-Forked Ancient Oak & Figured Curly Birch',
  'Ancient Oak & Curly Birch',
  5600.00,
  'MF-2026-06',
  'Riga Atelier, Latvia',
  'in_stock',
  array[
    'Spanning 110 cm across the wall, this monumental three-forked oak and curly birch sculpture bathes the room in dual illumination: a continuous rear amber LED halo and three staggered vintage Edison filament bulbs.'
  ],
  '[
    {"label":"Mount","value":"wall"},
    {"label":"Scale","value":"SCALE XL · 110 CM"},
    {"label":"Edition","value":"1 OF 1 · LOT VI / IX PER ANNUM"},
    {"label":"Forest Origin","value":"Cēsis Primeval Escarpment (50 km NE of Riga)"},
    {"label":"Lighting","value":"Full-Length Rear 2700K LED Halo + 3× Vintage Edison Bulbs"},
    {"label":"Specs","value":"110 cm span · 1,420 lm · Rear LED Halo + 3× Vintage Edison Bulbs"},
    {"label":"Bulbs","value":"3× ST64 Amber"},
    {"label":"LED Strip","value":"100 cm"},
    {"label":"Suspension Cord","value":"100 cm"}
  ]'::jsonb,
  array['https://mistersbuilder.github.io/kudra-berzs-latvia-lamps/images/branch-wall-xl-edison.jpg'],
  true,
  true,
  6,
  array['kudra-berzs', 'wall', 'size-xl', '1-of-1', 'edison', 'led']
),
(
  'table-s',
  'Pierīga Root-Crown · VII',
  'kudra-berzs',
  'Natural Root-Crown of Silver Birch & Latvian Oak',
  'Natural Root-Crown',
  2200.00,
  'MF-2026-07',
  'Riga Atelier, Latvia',
  'in_stock',
  array[
    'Standing without any artificial plinth on its own three spreading forest roots, this 38 cm sculpture houses a warm glowing LED seam tucked deep inside the natural vertical wood split.'
  ],
  '[
    {"label":"Mount","value":"table"},
    {"label":"Scale","value":"SCALE S · H 38 CM"},
    {"label":"Edition","value":"1 OF 1 · LOT VII / IX PER ANNUM"},
    {"label":"Forest Origin","value":"Pierīga Moss & Birch Hollow (24 km S of Riga)"},
    {"label":"Lighting","value":"Embedded Inner-Cleft 2700K CRI 98 Warm LED Seam"},
    {"label":"Specs","value":"H 38 cm · Natural Spreading Tree Root Stand · Inner-Cleft 2700K LED"},
    {"label":"LED Strip","value":"40 cm"},
    {"label":"Suspension Cord","value":"150 cm"}
  ]'::jsonb,
  array['https://mistersbuilder.github.io/kudra-berzs-latvia-lamps/images/branch-table-roots-s-led.jpg'],
  true,
  false,
  7,
  array['kudra-berzs', 'table', 'size-s', '1-of-1', 'led']
),
(
  'table-m',
  'Ķemeri Bog Root-Arch · VIII',
  'kudra-berzs',
  '2,800-Yr Peat Bog Oak & Twisting Silver Birch Roots',
  'Peat Bog Oak Roots',
  3650.00,
  'MF-2026-08',
  'Riga Atelier, Latvia',
  'in_stock',
  array[
    'Rising 54 cm from an organic tripod of intertwined bog roots, the arched trunk cradles a single glowing vintage filament bulb suspended beneath an illuminated inner-bark LED seam.'
  ],
  '[
    {"label":"Mount","value":"table"},
    {"label":"Scale","value":"SCALE M · H 54 CM"},
    {"label":"Edition","value":"1 OF 1 · LOT VIII / IX PER ANNUM"},
    {"label":"Forest Origin","value":"Ķemeri Ancient Peat Bog Edge (41 km W of Riga)"},
    {"label":"Lighting","value":"Inner-Bark 2700K LED Strip + 1× Suspended Edison Bulb"},
    {"label":"Specs","value":"H 54 cm · Natural Bog-Root Base · Inner LED + 1× Hanging Edison Bulb"},
    {"label":"Bulbs","value":"1× ST64 Amber"},
    {"label":"LED Strip","value":"40 cm"},
    {"label":"Suspension Cord","value":"150 cm"}
  ]'::jsonb,
  array['https://mistersbuilder.github.io/kudra-berzs-latvia-lamps/images/branch-table-roots-m.jpg'],
  true,
  false,
  8,
  array['kudra-berzs', 'table', 'size-m', '1-of-1', 'edison', 'led']
),
(
  'table-xl',
  'Kurzeme Primeval Root-Tree · IX',
  'kudra-berzs',
  'Three Intertwined Birch, Bog Oak & Ash Limbs on Natural Roots',
  'Primeval Forest Trio',
  6800.00,
  'MF-2026-09',
  'Riga Atelier, Latvia',
  'in_stock',
  array[
    'A 78 cm museum-grade table and console installation. Three distinct Latvian forest species twist upward from a wide, self-stabilizing root base, carrying three warm vintage Edison bulbs at staggered heights.'
  ],
  '[
    {"label":"Mount","value":"table"},
    {"label":"Scale","value":"SCALE XL · H 78 CM"},
    {"label":"Edition","value":"1 OF 1 · LOT IX / IX PER ANNUM"},
    {"label":"Forest Origin","value":"Kurzeme Old-Growth Sanctuary (49 km W of Riga)"},
    {"label":"Lighting","value":"Recessed Trunk 2700K LED + 3× Hand-Blown Edison Bulbs"},
    {"label":"Specs","value":"H 78 cm · Wide Natural Forest Roots · LED Trunk + 3× Edison Bulbs"},
    {"label":"Bulbs","value":"3× ST64 Amber"},
    {"label":"LED Strip","value":"80 cm"},
    {"label":"Suspension Cord","value":"180 cm"}
  ]'::jsonb,
  array['https://mistersbuilder.github.io/kudra-berzs-latvia-lamps/images/branch-table-roots-xl-edison.jpg'],
  true,
  true,
  9,
  array['kudra-berzs', 'table', 'size-xl', '1-of-1', 'edison', 'led']
)
on conflict (slug) do nothing;
