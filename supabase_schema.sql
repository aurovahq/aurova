begin;

drop table if exists public.products cascade;
drop table if exists public.articles cascade;
drop table if exists public.categories cascade;
drop table if exists public.palettes cascade;
drop table if exists public.banners cascade;
drop table if exists public.trends_categories cascade;
drop table if exists public.design_guides cascade;
drop table if exists public.orders cascade;

drop function if exists public.is_admin() cascade;

create or replace function public.is_admin() returns boolean
language sql
stable
as $$
select coalesce((auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean, false)
$$;

create table public.products (
  id text primary key,
  name text,
  price numeric,
  "originalPrice" numeric,
  "discountPercent" numeric,
  image text,
  category text,
  rating numeric,
  "reviewCount" int,
  "inStock" boolean,
  badge text,
  description text,
  colors text[],
  style text
);

create table public.articles (
  id text primary key,
  title text,
  excerpt text,
  image text,
  category text,
  date text,
  "readTime" text,
  body text,
  featured boolean
);

create table public.categories (
  id text primary key,
  name text,
  image text,
  count int
);

create table public.palettes (
  id text primary key,
  name text,
  description text,
  colors text[],
  mood text,
  "spaceType" text,
  image text
);

create table public.banners (
  id text primary key,
  title text,
  subtitle text,
  "buttonLabel" text,
  href text,
  image text,
  active boolean,
  placement text check (placement in ('home','trends'))
);

create table public.trends_categories (
  id text primary key,
  label text,
  value text,
  "iconName" text
);

create table public.design_guides (
  id text primary key,
  title text,
  description text,
  price numeric,
  "discountPrice" numeric,
  "pdfUrl" text,
  "coverImage" text,
  active boolean
);

create table public.orders (
  id text primary key,
  customer text,
  email text,
  items jsonb,
  "totalUsd" numeric,
  status text check (status in ('Processing','Shipped','Delivered','Cancelled')),
  date text
);

alter table public.products enable row level security;
alter table public.articles enable row level security;
alter table public.categories enable row level security;
alter table public.palettes enable row level security;
alter table public.banners enable row level security;
alter table public.trends_categories enable row level security;
alter table public.design_guides enable row level security;
alter table public.orders enable row level security;

create policy products_public_read
on public.products for select
to public
using (true);

create policy products_admin_write
on public.products for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy articles_public_read
on public.articles for select
to public
using (true);

create policy articles_admin_write
on public.articles for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy categories_public_read
on public.categories for select
to public
using (true);

create policy categories_admin_write
on public.categories for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy palettes_public_read
on public.palettes for select
to public
using (true);

create policy palettes_admin_write
on public.palettes for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy banners_public_read
on public.banners for select
to public
using (true);

create policy banners_admin_write
on public.banners for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy trends_categories_public_read
on public.trends_categories for select
to public
using (true);

create policy trends_categories_admin_write
on public.trends_categories for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy design_guides_public_read
on public.design_guides for select
to public
using (true);

create policy design_guides_admin_write
on public.design_guides for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy orders_authenticated_read
on public.orders for select
to authenticated
using (true);

create policy orders_authenticated_write
on public.orders for insert
to authenticated
with check (true);

create policy orders_authenticated_update
on public.orders for update
to authenticated
using (true)
with check (true);

create policy orders_authenticated_delete
on public.orders for delete
to authenticated
using (true);

commit;
