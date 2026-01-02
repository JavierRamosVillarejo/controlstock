-- Create inventory_movements table
create table public.inventory_movements (
  id uuid not null default gen_random_uuid (),
  created_at timestamp with time zone not null default now(),
  product_id bigint not null references products (id), -- Changed to bigint to match products.id
  quantity numeric not null,
  reason_type text not null,
  notes text null,
  constraint inventory_movements_pkey primary key (id)
);

-- Enable RLS
alter table public.inventory_movements enable row level security;

-- Create policy
create policy "Allow full access to inventory_movements"
  on public.inventory_movements
  for all
  using (true)
  with check (true);
