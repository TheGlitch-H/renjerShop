-- فقط اگر پروژه Supabase را قبلاً ساخته‌ای: این را یک بار در SQL Editor اجرا کن
alter table public.products
  add column if not exists price numeric,
  add column if not exists in_stock boolean not null default true,
  add column if not exists description_fa text,
  add column if not exists description_en text;
