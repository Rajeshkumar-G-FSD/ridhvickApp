-- Run this entire script in Supabase SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  brand text not null check (brand in ('AVRO','PARQUE','REZON','WEAVORA','CREWON','VAYRO')),
  category text,
  description text,
  image_url text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  contact_name text not null,
  email text not null,
  phone text not null,
  brand text,
  product text,
  quantity text,
  location text,
  message text,
  status text not null default 'New' check (status in ('New','Contacted','Quoted','Closed')),
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
alter table public.products enable row level security;
alter table public.enquiries enable row level security;
create policy "admins can read own admin record" on public.admin_users for select to authenticated using (user_id = auth.uid());
create policy "public can view published products" on public.products for select to anon, authenticated using (published = true or exists(select 1 from public.admin_users a where a.user_id = auth.uid()));
create policy "admins manage products" on public.products for all to authenticated using (exists(select 1 from public.admin_users a where a.user_id = auth.uid())) with check (exists(select 1 from public.admin_users a where a.user_id = auth.uid()));
create policy "admins read enquiries" on public.enquiries for select to authenticated using (exists(select 1 from public.admin_users a where a.user_id = auth.uid()));
create policy "admins update enquiries" on public.enquiries for update to authenticated using (exists(select 1 from public.admin_users a where a.user_id = auth.uid())) with check (exists(select 1 from public.admin_users a where a.user_id = auth.uid()));
-- After creating your user in Supabase Authentication, add its UUID here:
-- insert into public.admin_users(user_id) values ('YOUR-AUTH-USER-UUID');
-- Optional storage bucket for product images:
insert into storage.buckets (id,name,public) values ('product-images','product-images',true) on conflict (id) do nothing;
create policy "public read product images" on storage.objects for select using (bucket_id = 'product-images');
create policy "admin upload product images" on storage.objects for insert to authenticated with check (bucket_id = 'product-images' and exists(select 1 from public.admin_users a where a.user_id = auth.uid()));
create policy "admin update product images" on storage.objects for update to authenticated using (bucket_id = 'product-images' and exists(select 1 from public.admin_users a where a.user_id = auth.uid()));
create policy "admin delete product images" on storage.objects for delete to authenticated using (bucket_id = 'product-images' and exists(select 1 from public.admin_users a where a.user_id = auth.uid()));
