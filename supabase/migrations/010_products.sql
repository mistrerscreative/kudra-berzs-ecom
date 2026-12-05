-- Products table
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  collection text,
  material text,
  color text,
  price numeric(10,2) not null,
  compare_at_price numeric(10,2),
  sku text,
  warehouse_location text,
  stock_status text not null default 'in_stock',
  description text[] default '{}',
  details jsonb default '[]',
  images text[] default '{}',
  image_alt_texts jsonb default '{}',
  related_slugs text[] default '{}',

  -- SEO
  seo_title text,
  meta_description text,
  canonical_url text,
  og_image text,
  og_title text,
  og_description text,
  structured_data jsonb,

  -- Placement / visibility
  is_published boolean not null default false,
  featured boolean not null default false,
  sort_order int not null default 0,
  placement text,

  -- Pricing features
  discount_percent numeric(5,2),
  discount_start timestamptz,
  discount_end timestamptz,

  -- Merchandising
  upsell_slugs text[] default '{}',
  cross_sell_slugs text[] default '{}',
  tags text[] default '{}',

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_products_slug on public.products(slug);
create index if not exists idx_products_is_published on public.products(is_published);
create index if not exists idx_products_featured on public.products(featured);
create index if not exists idx_products_collection on public.products(collection);
create index if not exists idx_products_material on public.products(material);

-- Updated_at trigger
create or replace function public.fn_products_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger products_updated_at
  before update on public.products
  for each row execute function public.fn_products_updated_at();

-- RLS
alter table public.products enable row level security;

create policy "Public can read published products"
  on public.products for select
  using (is_published = true);

create policy "Admins can do everything with products"
  on public.products for all
  using (true)
  with check (true);

-- Seed existing products
insert into public.products (slug, name, collection, material, price, images, description, details, related_slugs, is_published, sort_order) values
(
  'cabin-chest',
  'The Cabin Chest',
  'Travel Essentials Collection',
  'Baltic Oak',
  2200.00,
  array['/collection-c/main-chest-holder.png', '/collection-c/chet-c1.png', '/collection-c/chet-c2.png', '/collection-c/chet-c3.png'],
  array['Our signature silhouette — a clean-lined chest in natural Baltic oak with hand-forged brass clasps and a velvet-lined interior. Built for those who believe every departure deserves ceremony and every return deserves a place to rest what matters most.', 'Each chest is shaped from air-dried hardwood, joined without screws or nails using traditional dovetail joinery, and finished with natural lacquers that take three weeks to cure. The brass hardware is hand-cast from moulds modelled on 18th-century originals and left uncoated to develop a living patina.', 'No two pieces are alike. The grain, the knots, the subtle colour variations — these are the signatures of a material that was once alive and a craftsman who shaped it by hand.'],
  '[{"label":"Dimensions","value":"600 × 1000 × 500 mm"},{"label":"Weight","value":"12 kg"},{"label":"Wood","value":"Baltic oak, air-dried 6+ months"},{"label":"Joinery","value":"Hand-cut dovetail, no fasteners"},{"label":"Hardware","value":"Hand-cast solid brass, uncoated"},{"label":"Finish","value":"Natural lacquer, 3-week cure"},{"label":"Interior","value":"Unbleached linen lining"}]'::jsonb,
  array['classic-voyager', 'sovereign', 'diplomat'],
  true, 1
),
(
  'classic-voyager',
  'The Classic Voyager',
  'Travel Essentials Collection',
  'Baltic Oak',
  2200.00,
  array['/chest 1.png', '/collection-c/chet-c1.png', '/collection-c/main-chest-holder.png', '/collection-c/chet-c3.png'],
  array['Our signature silhouette — a clean-lined chest in natural oak with hand-forged brass clasps and a velvet-lined interior designed for those who believe every departure deserves ceremony.', 'Shaped from air-dried Baltic oak and joined without screws or nails using traditional dovetail joinery. The brass fittings are hand-cast from moulds modelled on 18th-century originals, left uncoated so they develop a warm, living patina over years of use.', 'The Classic Voyager is where our story began — a single prototype in a small Baltic workshop that set the standard for everything that followed.'],
  '[{"label":"Dimensions","value":"550 × 950 × 450 mm"},{"label":"Weight","value":"11 kg"},{"label":"Wood","value":"Baltic oak, air-dried 6+ months"},{"label":"Joinery","value":"Hand-cut dovetail, no fasteners"},{"label":"Hardware","value":"Hand-forged brass clasps"},{"label":"Finish","value":"Natural lacquer, 3-week cure"},{"label":"Interior","value":"Velvet-lined"}]'::jsonb,
  array['cabin-chest', 'diplomat', 'sovereign'],
  true, 2
),
(
  'sovereign',
  'The Sovereign',
  'Heritage Collection',
  'Dark Walnut',
  3400.00,
  array['/chest 2.png', '/collection-h/chet-h1.png', '/collection-h/main-chest-holder-h.png', '/collection-h/chet-h2.png'],
  array['A commanding full-size trunk with deep-relief carvings inspired by Baltic folk motifs — every panel tells a story passed down through generations of woodworkers.', 'Crafted from dark walnut, hand-selected for its rich, warm grain. Each carving is executed freehand by a single artisan over the course of several weeks, ensuring no two Sovereign chests bear the same pattern.', 'The Sovereign is our most ambitious piece — a statement of heritage and permanence, built to anchor a room and carry meaning across generations.'],
  '[{"label":"Dimensions","value":"700 × 1200 × 550 mm"},{"label":"Weight","value":"18 kg"},{"label":"Wood","value":"Dark walnut, air-dried 8+ months"},{"label":"Joinery","value":"Hand-cut dovetail, no fasteners"},{"label":"Hardware","value":"Antique brass hinges, hand-cast"},{"label":"Finish","value":"Dark walnut stain, hand-rubbed oil"},{"label":"Interior","value":"Unbleached linen lining"}]'::jsonb,
  array['classic-voyager', 'diplomat', 'cabin-chest'],
  true, 3
),
(
  'diplomat',
  'The Diplomat',
  'Travel Essentials Collection',
  'Natural Cherry',
  2800.00,
  array['/chest 3.png', '/collection-c/chet-c2.png', '/collection-c/main-chest-holder.png', '/collection-c/chet-c1.png'],
  array['A deeper-bodied trunk with reinforced leather corners and double-hinged lid, conceived for extended stays where one must arrive with everything in perfect order.', 'Built from natural cherry — a wood prized for its warm reddish tone that deepens beautifully with age and light exposure. The leather reinforcements are cut from full-grain hide and hand-stitched with waxed linen thread.', 'The Diplomat speaks to a certain kind of traveller: one who values substance over speed, who understands that how you carry your things says as much as the things themselves.'],
  '[{"label":"Dimensions","value":"650 × 1100 × 500 mm"},{"label":"Weight","value":"14 kg"},{"label":"Wood","value":"Natural cherry, air-dried 6+ months"},{"label":"Joinery","value":"Hand-cut dovetail, no fasteners"},{"label":"Hardware","value":"Double-hinge brass, leather corners"},{"label":"Finish","value":"Natural oil finish, hand-rubbed"},{"label":"Interior","value":"Velvet-lined with cedar tray"}]'::jsonb,
  array['classic-voyager', 'sovereign', 'cabin-chest'],
  true, 4
),
(
  'signature-chest',
  'The Signature Chest',
  'Featured Piece',
  'Baltic Oak',
  4800.00,
  array['/sign-chest.png', '/signature-chest.png', '/collection-c/main-chest-holder.png', '/collection-h/main-chest-holder-h.png'],
  array['Natural hardwood, hand-cast brass hardware, and traditional lacquer finishing. Each piece is individually numbered and made to order — a statement of craft that anchors any room it enters.', E'The Signature Chest represents the pinnacle of our workshop''s art. Built from air-dried Baltic oak selected for exceptional grain character, every surface is hand-planed to a silk finish before receiving multiple coats of natural lacquer, each cured over three weeks.', 'Hand-cast brass hardware, modelled on 18th-century originals, is left uncoated to develop a living patina unique to each owner. The interior is lined in unbleached linen, with a removable cedar tray for delicate items. Traditional dovetail joinery throughout — no screws, no nails, no compromise.'],
  '[{"label":"Dimensions","value":"750 × 1300 × 600 mm"},{"label":"Weight","value":"22 kg"},{"label":"Wood","value":"Baltic oak, air-dried 8+ months"},{"label":"Joinery","value":"Hand-cut dovetail, no fasteners"},{"label":"Hardware","value":"Hand-cast solid brass, uncoated"},{"label":"Finish","value":"Natural lacquer, 3-week cure"},{"label":"Interior","value":"Unbleached linen with cedar tray"}]'::jsonb,
  array['classic-voyager', 'sovereign', 'diplomat'],
  true, 0
);

-- Mark signature-chest as featured
update public.products set featured = true, placement = 'homepage_hero' where slug = 'signature-chest';
