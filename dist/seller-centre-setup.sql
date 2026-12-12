-- Haatly Seller Centre: run once in Supabase Dashboard > SQL Editor.
-- This schema stores seller applications and product drafts. It does not
-- connect marketplace checkout, shipping, refunds, or payouts.

create or replace function public.haatly_is_marketplace_admin()
returns boolean
language sql
stable
set search_path = public
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'marketplace_role' = 'admin', false);
$$;

create table if not exists public.seller_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  store_name text not null check (char_length(store_name) between 2 and 80),
  owner_name text not null check (char_length(owner_name) between 2 and 100),
  phone text not null check (char_length(phone) between 7 and 30),
  district text not null check (char_length(district) between 2 and 40),
  category text not null check (category in (
    'Tech & electronics', 'Style & beauty', 'Home & living',
    'Everyday essentials', 'Sports & outdoors', 'Kids & play'
  )),
  description text not null default '' check (char_length(description) <= 600),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.seller_products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.seller_profiles(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 140),
  category text not null check (category in (
    'Tech & electronics', 'Style & beauty', 'Home & living',
    'Everyday essentials', 'Sports & outdoors', 'Kids & play'
  )),
  description text not null default '' check (char_length(description) <= 2000),
  price numeric(12,2) not null check (price > 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  image_url text check (image_url is null or char_length(image_url) <= 1000),
  status text not null default 'draft' check (status in ('draft', 'pending_review', 'approved', 'rejected', 'paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace view public.haatly_public_seller_stores as
  select id, store_name, district, category, description, created_at
  from public.seller_profiles
  where status = 'approved';
grant select on public.haatly_public_seller_stores to anon, authenticated;

create or replace function public.haatly_seller_is_approved(seller uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.seller_profiles
    where id = seller and status = 'approved'
  );
$$;
revoke all on function public.haatly_seller_is_approved(uuid) from public;
grant execute on function public.haatly_seller_is_approved(uuid) to anon, authenticated;

alter table public.seller_products
  drop constraint if exists seller_products_image_required_for_review;
alter table public.seller_products
  add constraint seller_products_image_required_for_review
  check (status in ('draft', 'rejected', 'paused') or image_url is not null);

create index if not exists seller_products_seller_created_idx
  on public.seller_products (seller_id, created_at desc);
create index if not exists seller_products_status_idx
  on public.seller_products (status);

create or replace function public.haatly_set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.haatly_protect_seller_status()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  -- Supabase SQL Editor and service-role maintenance can perform admin review.
  if current_user in ('postgres', 'service_role') or public.haatly_is_marketplace_admin() then
    return new;
  end if;
  if new.status is distinct from old.status then
    if tg_table_name = 'seller_products' then
      if new.status = 'pending_review'
         and old.status in ('draft', 'rejected')
         and public.haatly_seller_is_approved(old.seller_id) then
        return new;
      end if;
    end if;
    raise exception 'Only a Haatly marketplace admin can change review status.';
  end if;
  return new;
end;
$$;

drop trigger if exists seller_profiles_updated_at on public.seller_profiles;
create trigger seller_profiles_updated_at before update on public.seller_profiles
  for each row execute function public.haatly_set_updated_at();
drop trigger if exists seller_profiles_protect_status on public.seller_profiles;
create trigger seller_profiles_protect_status before update on public.seller_profiles
  for each row execute function public.haatly_protect_seller_status();
drop trigger if exists seller_products_updated_at on public.seller_products;
create trigger seller_products_updated_at before update on public.seller_products
  for each row execute function public.haatly_set_updated_at();
drop trigger if exists seller_products_protect_status on public.seller_products;
create trigger seller_products_protect_status before update on public.seller_products
  for each row execute function public.haatly_protect_seller_status();

alter table public.seller_profiles enable row level security;
alter table public.seller_products enable row level security;

drop policy if exists "Seller can read own profile" on public.seller_profiles;
create policy "Seller can read own profile" on public.seller_profiles
  for select to authenticated using (id = auth.uid() or public.haatly_is_marketplace_admin());
drop policy if exists "Seller can submit own application" on public.seller_profiles;
create policy "Seller can submit own application" on public.seller_profiles
  for insert to authenticated with check (id = auth.uid() and status = 'pending');
drop policy if exists "Seller can update own profile" on public.seller_profiles;
create policy "Seller can update own profile" on public.seller_profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists "Marketplace admin can manage seller profiles" on public.seller_profiles;
create policy "Marketplace admin can manage seller profiles" on public.seller_profiles
  for all to authenticated using (public.haatly_is_marketplace_admin()) with check (public.haatly_is_marketplace_admin());

drop policy if exists "Seller can read own products" on public.seller_products;
create policy "Seller can read own products" on public.seller_products
  for select to authenticated using (seller_id = auth.uid() or public.haatly_is_marketplace_admin());
drop policy if exists "Public can read approved seller products" on public.seller_products;
create policy "Public can read approved seller products" on public.seller_products
  for select to anon, authenticated using (
    status = 'approved'
    and public.haatly_seller_is_approved(seller_id)
  );
drop policy if exists "Seller can create own draft listings" on public.seller_products;
create policy "Seller can create own draft listings" on public.seller_products
  for insert to authenticated with check (
    seller_id = auth.uid()
    and (status = 'draft' or (
      status = 'pending_review'
      and exists (select 1 from public.seller_profiles p where p.id = auth.uid() and p.status = 'approved')
    ))
  );
drop policy if exists "Seller can edit own listings" on public.seller_products;
create policy "Seller can edit own listings" on public.seller_products
  for update to authenticated using (seller_id = auth.uid()) with check (seller_id = auth.uid());
drop policy if exists "Marketplace admin can manage seller products" on public.seller_products;
create policy "Marketplace admin can manage seller products" on public.seller_products
  for all to authenticated using (public.haatly_is_marketplace_admin()) with check (public.haatly_is_marketplace_admin());

grant usage on schema public to authenticated;
grant select, insert, update on public.seller_profiles to authenticated;
grant select, insert, update on public.seller_products to authenticated;
grant select on public.seller_products to anon;

-- Public product photos are stored in a public bucket. Each seller can only
-- upload, replace, or delete files inside their own UUID folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('haatly-seller-product-images', 'haatly-seller-product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view seller product photos" on storage.objects;
create policy "Public can view seller product photos" on storage.objects
  for select to anon, authenticated using (bucket_id = 'haatly-seller-product-images');
drop policy if exists "Seller can upload own product photos" on storage.objects;
create policy "Seller can upload own product photos" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'haatly-seller-product-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
drop policy if exists "Seller can update own product photos" on storage.objects;
create policy "Seller can update own product photos" on storage.objects
  for update to authenticated using (
    bucket_id = 'haatly-seller-product-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  ) with check (
    bucket_id = 'haatly-seller-product-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
drop policy if exists "Seller can delete own product photos" on storage.objects;
create policy "Seller can delete own product photos" on storage.objects
  for delete to authenticated using (
    bucket_id = 'haatly-seller-product-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

