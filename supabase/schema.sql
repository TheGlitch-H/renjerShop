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
  price numeric,
  in_stock boolean not null default true,
  description_fa text,
  description_en text,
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

-- 7) دسترسی نقش‌ها به جدول‌ها (در پروژه‌های جدید Supabase خودکار داده نمی‌شود)
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products to anon, authenticated;
grant insert, update, delete on public.categories, public.products to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
-- فقط یک بار در SQL Editor اجرا کن (برای پروژه‌ای که قبلاً ساخته‌ای)

-- 1) تاریخچه قیمت
create table if not exists public.price_history (
  id bigint generated always as identity primary key,
  product_id uuid not null references public.products(id) on delete cascade,
  price numeric not null,
  changed_at timestamptz not null default now()
);
create index if not exists price_history_product_idx on public.price_history (product_id, changed_at);

create or replace function public.log_price() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.price is not null and (tg_op = 'INSERT' or new.price is distinct from old.price) then
    insert into public.price_history (product_id, price) values (new.id, new.price);
  end if;
  return new;
end $$;

drop trigger if exists products_log_price on public.products;
create trigger products_log_price after insert or update of price on public.products
  for each row execute function public.log_price();

-- قیمت فعلی محصولات موجود را به‌عنوان اولین نقطه تاریخچه ثبت کن
insert into public.price_history (product_id, price, changed_at)
select p.id, p.price, now() from public.products p
where p.price is not null and not exists (select 1 from public.price_history h where h.product_id = p.id);

-- 2) تنظیمات سایت
create table if not exists public.settings (key text primary key, value jsonb not null);
insert into public.settings (key, value) values ('show_price_chart', 'true'::jsonb) on conflict (key) do nothing;

-- 3) تغییر گروهی قیمت (فقط ادمین)
create or replace function public.apply_price_change(p_percent numeric, p_category uuid default null, p_round numeric default 1000)
returns integer language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  if p_percent is null or p_percent <= -100 then raise exception 'invalid percent'; end if;
  if p_round is null or p_round < 1 then p_round := 1; end if;
  update public.products
     set price = greatest(round(price * (1 + p_percent / 100) / p_round) * p_round, 0)
   where price is not null and (p_category is null or category_id = p_category);
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function public.apply_price_change(numeric, uuid, numeric) from public, anon;
grant execute on function public.apply_price_change(numeric, uuid, numeric) to authenticated;

-- 4) امنیت و دسترسی
alter table public.price_history enable row level security;
alter table public.settings enable row level security;
drop policy if exists "public read price_history" on public.price_history;
drop policy if exists "public read settings" on public.settings;
drop policy if exists "admin write settings" on public.settings;
create policy "public read price_history" on public.price_history for select using (true);
create policy "public read settings" on public.settings for select using (true);
create policy "admin write settings" on public.settings for all using (public.is_admin()) with check (public.is_admin());
grant select on public.price_history, public.settings to anon, authenticated;
grant insert, update, delete on public.settings to authenticated;
