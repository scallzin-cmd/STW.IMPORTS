-- STW.IMPORTS: execute no SQL Editor do projeto Supabase.
-- O UUID abaixo identifica a conta proprietária já criada.
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('Camisetas','Moletons','Calças','Calções','Chinelos')),
  price numeric(10,2) not null default 0 check (price >= 0),
  description text default '',
  image_url text default '',
  stock integer not null default 0 check (stock >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;
drop policy if exists "Produtos ativos são públicos" on public.products;
create policy "Produtos ativos são públicos" on public.products for select using (active = true);
drop policy if exists "Admins gerenciam produtos" on public.products;
drop policy if exists "Somente dono gerencia produtos" on public.products;
create policy "Somente dono gerencia produtos" on public.products for all to authenticated
using (auth.uid() = 'cde7ae77-af9b-490a-945e-87a04b6a9e92'::uuid)
with check (auth.uid() = 'cde7ae77-af9b-490a-945e-87a04b6a9e92'::uuid);

insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true)
on conflict (id) do nothing;
drop policy if exists "Fotos dos produtos são públicas" on storage.objects;
create policy "Fotos dos produtos são públicas" on storage.objects for select using (bucket_id = 'product-images');
drop policy if exists "Admins enviam fotos" on storage.objects;
create policy "Admins enviam fotos" on storage.objects for insert to authenticated
with check (bucket_id = 'product-images' and auth.uid() = 'cde7ae77-af9b-490a-945e-87a04b6a9e92'::uuid);
drop policy if exists "Admins atualizam fotos" on storage.objects;
create policy "Admins atualizam fotos" on storage.objects for update to authenticated
using (bucket_id = 'product-images' and auth.uid() = 'cde7ae77-af9b-490a-945e-87a04b6a9e92'::uuid)
with check (bucket_id = 'product-images' and auth.uid() = 'cde7ae77-af9b-490a-945e-87a04b6a9e92'::uuid);
drop policy if exists "Admins excluem fotos" on storage.objects;
create policy "Admins excluem fotos" on storage.objects for delete to authenticated
using (bucket_id = 'product-images' and auth.uid() = 'cde7ae77-af9b-490a-945e-87a04b6a9e92'::uuid);
