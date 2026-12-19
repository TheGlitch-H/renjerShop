-- 1) جدول‌ها
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name_fa text not null,
  name_en text not null,
  created_at timestamptz default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name_fa text not null,
  name_en text not null,
  type_fa text,
  type_en text,
  category_id uuid references public.categories(id) on delete set null,
  width_mm numeric,
  height_mm numeric,
  depth_mm numeric,
  weight_g numeric,
  images text[] not null default '{}',
  model_url text,
  created_at timestamptz default now()
);

create table if not exists public.admins (email text primary key);

-- 2) تابع بررسی ادمین بودن
create or replace function public.is_admin() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.admins where email = (auth.jwt() ->> 'email'));
$$;

-- 3) امنیت سطح ردیف (RLS)
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.admins enable row level security;

create policy "public read categories" on public.categories for select using (true);
create policy "public read products" on public.products for select using (true);
create policy "admin write categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write products" on public.products for all using (public.is_admin()) with check (public.is_admin());
-- جدول admins هیچ policy ندارد، یعنی از بیرون قابل خواندن نیست.

-- 4) ذخیره فایل (حداکثر ۳ مگابایت برای هر فایل)
insert into storage.buckets (id, name, public, file_size_limit)
values ('media', 'media', true, 3145728)
on conflict (id) do nothing;

create policy "admin upload media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
create policy "admin update media" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin());
create policy "admin delete media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());

-- 5) دسته‌بندی‌های اولیه
insert into public.categories (name_fa, name_en) values
  ('پاوربانک', 'Power banks'),
  ('شارژر', 'Chargers'),
  ('کیس گوشی', 'Phone cases'),
  ('کابل', 'Cables'),
  ('هولدر و پایه', 'Holders & stands');

-- 6) ایمیل‌های ادمین را اینجا بنویس (حداکثر ۳ تا) و بعد اجرا کن:
-- insert into public.admins (email) values ('a@example.com'), ('b@example.com'), ('c@example.com');
