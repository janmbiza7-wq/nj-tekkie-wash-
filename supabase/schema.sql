-- NJ Tekkie Wash: run this entire script in Supabase SQL Editor.
-- After creating your own admin account, promote it using the UPDATE statement at the bottom.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  tracking_code text not null unique,
  customer_name text not null,
  phone text not null,
  email text not null,
  shoe_type text not null,
  shoe_color text not null,
  service_type text not null,
  collection_address text not null,
  delivery_address text,
  notes text,
  status text not null default 'booking_received'
    check (status in ('booking_received','collection_in_progress','shoes_received','washing_in_progress','quality_check','ready_for_collection','out_for_delivery','completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid references public.orders(id) on delete cascade,
  title text not null,
  message text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid not null unique references public.orders(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text not null check (char_length(comment) between 8 and 1200),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists orders_customer_id_idx on public.orders(customer_id);
create index if not exists notifications_customer_id_idx on public.notifications(customer_id);
create index if not exists reviews_approved_idx on public.reviews(approved, created_at desc);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, full_name, phone)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'phone')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.notifications enable row level security;
alter table public.reviews enable row level security;

-- Helper: checks administrator status without exposing profile data.
create or replace function public.is_nj_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profiles where id = auth.uid() and is_admin = true);
$$;

drop policy if exists "Profiles can be read by owner or admin" on public.profiles;
create policy "Profiles can be read by owner or admin" on public.profiles
for select to authenticated using (id = auth.uid() or public.is_nj_admin());

drop policy if exists "Customers can update own basic profile" on public.profiles;

create policy "Customers can update own basic profile" on public.profiles
for update to authenticated
using (id = auth.uid() or public.is_nj_admin())
with check (public.is_nj_admin() or (id = auth.uid() and is_admin = false));

drop policy if exists "Customers create own bookings" on public.orders;
create policy "Customers create own bookings" on public.orders
for insert to authenticated with check (customer_id = auth.uid());

drop policy if exists "Customers read own orders, admin reads all" on public.orders;
create policy "Customers read own orders, admin reads all" on public.orders
for select to authenticated using (customer_id = auth.uid() or public.is_nj_admin());

drop policy if exists "Admins update orders" on public.orders;
create policy "Admins update orders" on public.orders
for update to authenticated using (public.is_nj_admin()) with check (public.is_nj_admin());

drop policy if exists "Customers read own notifications, admin reads all" on public.notifications;
create policy "Customers read own notifications, admin reads all" on public.notifications
for select to authenticated using (customer_id = auth.uid() or public.is_nj_admin());

drop policy if exists "Admins create notifications" on public.notifications;
create policy "Admins create notifications" on public.notifications
for insert to authenticated with check (public.is_nj_admin());

drop policy if exists "Customers mark own notifications read" on public.notifications;
create policy "Customers mark own notifications read" on public.notifications
for update to authenticated using (customer_id = auth.uid()) with check (customer_id = auth.uid());

drop policy if exists "Public can read approved reviews" on public.reviews;
create policy "Public can read approved reviews" on public.reviews
for select to anon, authenticated using (approved = true or customer_id = auth.uid() or public.is_nj_admin());

drop policy if exists "Customers review their completed orders" on public.reviews;
create policy "Customers review their completed orders" on public.reviews
for insert to authenticated with check (
  customer_id = auth.uid()
  and exists(select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid() and o.status = 'completed')
);

drop policy if exists "Admins moderate reviews" on public.reviews;
create policy "Admins moderate reviews" on public.reviews
for update to authenticated using (public.is_nj_admin()) with check (public.is_nj_admin());

-- Enable realtime updates for the tracking and notifications tables.
do $$ begin
  alter publication supabase_realtime add table public.orders;
exception when duplicate_object then null; when others then null;
end $$;
do $$ begin
  alter publication supabase_realtime add table public.notifications;
exception when duplicate_object then null; when others then null;
end $$;

-- IMPORTANT: After signing up with njtekkiewash@gmail.com, run this once:
-- update public.profiles
-- set is_admin = true
-- where id = (select id from auth.users where email = 'njtekkiewash@gmail.com');
