-- Haatly sales dashboard schema. Run in the Supabase SQL Editor.
-- This stores order summaries only; payment processing is not included.

create table if not exists public.marketplace_orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete restrict,
  order_status text not null default 'placed'
    check (order_status in ('placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned')),
  payment_method text not null default 'cod'
    check (payment_method in ('cod', 'bkash', 'nagad', 'rocket', 'card')),
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  subtotal numeric(12,2) not null check (subtotal >= 0),
  delivery_fee numeric(12,2) not null default 0 check (delivery_fee >= 0),
  discount numeric(12,2) not null default 0 check (discount >= 0),
  total numeric(12,2) not null check (total >= 0),
  currency text not null default 'BDT' check (currency = 'BDT'),
  items jsonb not null default '[]'::jsonb check (jsonb_typeof(items) = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists marketplace_orders_created_idx
  on public.marketplace_orders (created_at desc);
create index if not exists marketplace_orders_customer_idx
  on public.marketplace_orders (customer_id, created_at desc);
create index if not exists marketplace_orders_status_idx
  on public.marketplace_orders (order_status, payment_status);

alter table public.marketplace_orders enable row level security;
drop policy if exists "Customers can read own orders" on public.marketplace_orders;
create policy "Customers can read own orders" on public.marketplace_orders
  for select to authenticated using (customer_id = auth.uid());
drop policy if exists "Customers can place own orders" on public.marketplace_orders;
create policy "Customers can place own orders" on public.marketplace_orders
  for insert to authenticated with check (
    customer_id = auth.uid()
    and order_status = 'placed'
    and payment_status = 'pending'
  );

drop trigger if exists marketplace_orders_updated_at on public.marketplace_orders;
create trigger marketplace_orders_updated_at before update on public.marketplace_orders
  for each row execute function public.haatly_set_updated_at();

grant select, insert on public.marketplace_orders to authenticated;
revoke all on public.marketplace_orders from anon;

create or replace function public.haatly_admin_sales_dashboard()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  result jsonb;
begin
  if not public.haatly_is_marketplace_admin() then
    raise exception 'Marketplace admin access required.' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'orders_total', count(*),
    'orders_open', count(*) filter (where order_status in ('placed', 'confirmed', 'processing', 'shipped')),
    'orders_today', count(*) filter (where created_at >= date_trunc('day', now())),
    'orders_month', count(*) filter (where created_at >= date_trunc('month', now())),
    'orders_cancelled', count(*) filter (where order_status = 'cancelled'),
    'gmv_total', coalesce(sum(total) filter (where order_status <> 'cancelled'), 0),
    'gmv_month', coalesce(sum(total) filter (where order_status <> 'cancelled' and created_at >= date_trunc('month', now())), 0),
    'paid_total', coalesce(sum(total) filter (where payment_status = 'paid' and order_status <> 'cancelled'), 0),
    'average_order', coalesce(avg(total) filter (where order_status <> 'cancelled'), 0),
    'daily', coalesce((
      select jsonb_agg(jsonb_build_object('day', d.day, 'orders', d.orders, 'gmv', d.gmv) order by d.day)
      from (
        select day::date as day,
          (select count(*) from public.marketplace_orders o where o.created_at >= day and o.created_at < day + interval '1 day') as orders,
          coalesce((select sum(total) from public.marketplace_orders o where o.created_at >= day and o.created_at < day + interval '1 day' and o.order_status <> 'cancelled'), 0) as gmv
        from generate_series(date_trunc('day', now()) - interval '6 days', date_trunc('day', now()), interval '1 day') as calendar(day)
      ) d
    ), '[]'::jsonb),
    'recent_orders', coalesce((
      select jsonb_agg(jsonb_build_object(
        'reference', upper(substr(id::text, 1, 8)),
        'total', total,
        'order_status', order_status,
        'payment_method', payment_method,
        'payment_status', payment_status,
        'created_at', created_at
      ) order by created_at desc)
      from (select id, total, order_status, payment_method, payment_status, created_at
            from public.marketplace_orders order by created_at desc limit 8) recent
    ), '[]'::jsonb)
  ) into result
  from public.marketplace_orders;

  return result;
end;
$$;

revoke all on function public.haatly_admin_sales_dashboard() from public;
grant execute on function public.haatly_admin_sales_dashboard() to authenticated;
