-- Purchases table: captures purchase requests from the public product pages
create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  product_slug text not null,
  product_name text not null,
  product_price text not null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text,
  message text,
  status text not null default 'pending' check (status in ('pending', 'contacted', 'confirmed', 'completed', 'cancelled')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enable RLS
alter table public.purchases enable row level security;

-- Public can insert (anonymous purchase requests)
create policy "Anyone can submit a purchase request"
  on public.purchases for insert
  to anon, authenticated
  with check (true);

-- Admin can read all
create policy "Admin can read purchases"
  on public.purchases for select
  to authenticated
  using (
    exists (
      select 1 from auth.users
      where auth.users.id = auth.uid()
      and auth.users.raw_user_meta_data ->> 'role' in ('admin', 'master')
    )
  );

-- Admin can update
create policy "Admin can update purchases"
  on public.purchases for update
  to authenticated
  using (
    exists (
      select 1 from auth.users
      where auth.users.id = auth.uid()
      and auth.users.raw_user_meta_data ->> 'role' = 'admin'
    )
  );

-- Admin can delete
create policy "Admin can delete purchases"
  on public.purchases for delete
  to authenticated
  using (
    exists (
      select 1 from auth.users
      where auth.users.id = auth.uid()
      and auth.users.raw_user_meta_data ->> 'role' = 'admin'
    )
  );

-- Auto-update updated_at
create or replace function public.set_purchases_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger purchases_updated_at
  before update on public.purchases
  for each row execute function public.set_purchases_updated_at();
