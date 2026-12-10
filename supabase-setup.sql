-- SQL-скрипт для облачной синхронизации двух отдельных сайтов на Vercel:
-- 1) Сайт для гостей (monaco-coffee.vercel.app)
-- 2) Отдельный сайт для бариста (monaco-barista.vercel.app)
-- Вставьте этот скрипт в Supabase -> SQL Editor -> Run:

create table if not exists public.orders (
  id text primary key,
  order_number text not null,
  created_at timestamptz not null default now(),
  status text not null default 'new',
  items jsonb not null default '[]'::jsonb,
  subtotal integer not null default 0,
  discount integer not null default 0,
  total integer not null default 0,
  customer_name text not null,
  customer_phone text not null,
  delivery_method text not null default 'pickup',
  payment_method text not null default 'kaspi',
  branch text not null,
  comment text not null default '',
  telegram_sent boolean not null default false
);

alter table public.orders enable row level security;

create policy "Allow public insert orders"
  on public.orders for insert
  to anon
  with check (true);

create policy "Allow public select orders"
  on public.orders for select
  to anon
  using (true);

create policy "Allow public update orders"
  on public.orders for update
  to anon
  using (true);

create policy "Allow public delete orders"
  on public.orders for delete
  to anon
  using (true);
