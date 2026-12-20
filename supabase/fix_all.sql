-- این فایل را کامل در Supabase ← SQL Editor اجرا کن. چندبار اجرا شدنش مشکلی ندارد.

-- پایه‌ها (اگر قبلاً ساخته شده باشند دست نمی‌خورند)
create table if not exists public.admins (email text primary key);
create or replace function public.is_admin() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.admins where email = (auth.jwt() ->> 'email'));
$$;

-- ستون‌های قیمت، موجودی و توضیحات
alter table public.products
  add column if not exists price numeric,
  add column if not exists in_stock boolean not null default true,
  add column if not exists description_fa text,
  add column if not exists description_en text;

-- دسترسی نقش‌ها
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products to anon, authenticated;
grant insert, update, delete on public.categories, public.products to authenticated;
grant execute on function public.is_admin() to anon, authenticated;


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

-- تازه‌کردن کش Supabase تا جدول‌های جدید دیده شوند
notify pgrst, 'reload schema';
