-- Add client_id foreign key to purchases table
alter table public.purchases
  add column if not exists client_id uuid references public.clients(id) on delete set null;

-- Create index for fast lookups
create index if not exists idx_purchases_client_id on public.purchases(client_id);
create index if not exists idx_purchases_customer_email on public.purchases(customer_email);

-- Function: auto-link purchase to client by matching email
create or replace function public.fn_link_purchase_to_client()
returns trigger as $$
begin
  -- Try to find a client with matching email
  select id into new.client_id
  from public.clients
  where email = new.customer_email
  limit 1;

  return new;
end;
$$ language plpgsql security definer;

-- Trigger: run on every insert to purchases
create trigger purchases_link_client
  before insert on public.purchases
  for each row execute function public.fn_link_purchase_to_client();

-- Backfill: link existing purchases to clients by email
update public.purchases p
set client_id = c.id
from public.clients c
where p.customer_email = c.email
  and p.client_id is null;
