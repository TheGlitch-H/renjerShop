# راه‌اندازی سایت لوازم جانبی گوشی (Supabase + Cloudflare Pages)

## ۱) Supabase
1. در supabase.com پروژه بساز.
2. در **SQL Editor** (نه SSMS یا SQL Server) محتوای `supabase/schema.sql` را اجرا کن.
3. ایمیل ادمین‌ها: `insert into public.admins (email) values ('a@example.com');`
4. در **Authentication ← Users ← Add user** برای هر ایمیل کاربر بساز (Auto Confirm روشن).
5. در **Authentication ← Sign In / Providers** گزینه Allow new users to sign up را خاموش کن.
6. از **Project Settings ← API** مقدار `Project URL` و `anon public key` را بردار.

## ۲) انتشار روی Cloudflare Pages

### روش الف: با GitHub (پیشنهادی، با هر تغییر خودکار منتشر می‌شود)
1. پروژه را در یک مخزن GitHub بگذار.
2. در dash.cloudflare.com: **Workers & Pages ← Create ← Pages ← Connect to Git**.
3. مخزن را انتخاب کن و این‌ها را وارد کن:
   - Framework preset: **Next.js (Static HTML Export)**
   - Build command: `npm run build`
   - Build output directory: `out`
4. در **Environment variables** این سه تا را اضافه کن:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NODE_VERSION` = `20`
5. **Save and Deploy**.
6. برای بیدار ماندن Supabase، در GitHub دو Secret به نام‌های `SUPABASE_URL` و `SUPABASE_ANON_KEY` بساز (فایل `.github/workflows/keepalive.yml` بقیه‌اش را انجام می‌دهد).

### روش ب: بدون GitHub (آپلود مستقیم)
1. Node.js 20 نصب کن.
2. در پوشه پروژه: `npm install`، فایل `.env.local` را از روی `.env.example` بساز و دو مقدار را پر کن.
3. `npm run build` را بزن؛ پوشه `out` ساخته می‌شود.
4. در Cloudflare: **Workers & Pages ← Create ← Pages ← Upload assets**، پوشه `out` را بکش و رها کن.
5. بیدار نگه داشتن Supabase: در uptimerobot.com یک مانیتور HTTP روی این آدرس بساز (هر ۵ دقیقه یا بیشتر):
   `https://YOUR-PROJECT.supabase.co/rest/v1/categories?select=id&limit=1&apikey=YOUR_ANON_KEY`

## نکات
- پنل ادمین: `https://دامنه-شما/admin` (لینکی از سایت به آن نیست).
- با هر تغییر در `.env` یا متغیرها، باید دوباره Build/Deploy کنی چون مقدارها موقع ساخت داخل سایت قرار می‌گیرند.
- GLB حداکثر ۳ مگابایت؛ برای ۵۰۰ مدل زیر ۱.۵ مگابایت نگه‌دار (gltf.report).
- متن‌ها و نام فروشگاه در `lib/i18n.js` هستند.

## به‌روزرسانی‌ها
- اگر پروژه Supabase از قبل داری، فایل‌های `supabase/migrate_v2.sql` (قیمت، موجودی، توضیحات) و بعد `supabase/migrate_v3.sql` (نمودار قیمت، تنظیمات، تغییر گروهی قیمت) را هر کدام **یک بار** در SQL Editor اجرا کن.
