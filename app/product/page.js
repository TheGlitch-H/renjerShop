'use client';
import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ModelViewer from '@/components/ModelViewer';
import PriceChart from '@/components/PriceChart';
import { useApp } from '@/lib/i18n';
import { supabase, pick, priceText, fmt } from '@/lib/supabase';

export default function Page() {
  return (
    <Suspense fallback={<Header />}>
      <ProductPage />
    </Suspense>
  );
}

function ChartModal({ history, onClose }) {
  const { t, lang } = useApp();
  const btn = useRef(null);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    btn.current?.focus();
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  const prices = history.map((h) => Number(h.price));
  const stats = prices.length > 0 ? [
    [t('lowest'), Math.min(...prices)],
    [t('highest'), Math.max(...prices)],
    [t('current'), prices[prices.length - 1]]
  ] : [];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={t('priceChart')} onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-surface p-5 shadow-2xl sm:max-w-xl sm:rounded-2xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">{t('priceChart')}</h2>
          <button ref={btn} onClick={onClose} aria-label={t('close')} className="btn-ghost px-3">✕</button>
        </div>
        <PriceChart points={history} />
        {history.length > 1 && (
          <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
            {stats.map(([k, v]) => (
              <div key={k} className="rounded-md border border-line bg-bg px-2 py-2">
                <dt className="text-xs text-muted">{k}</dt>
                <dd className="font-semibold">{fmt(v, lang)}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}

function ProductPage() {
  const id = useSearchParams().get('id');
  const { t, lang } = useApp();
  const [p, setP] = useState(undefined);
  const [cat, setCat] = useState(null);
  const [view, setView] = useState('photos');
  const [idx, setIdx] = useState(0);
  const [history, setHistory] = useState(null); // null = نمودار توسط ادمین خاموش شده
  const [chartOpen, setChartOpen] = useState(false);

  useEffect(() => {
    if (!id) { setP(null); return; }
    supabase.from('products').select('*').eq('id', id).maybeSingle().then(async ({ data }) => {
      setP(data || null);
      if (data?.category_id) {
        const { data: c } = await supabase.from('categories').select('*').eq('id', data.category_id).maybeSingle();
        setCat(c);
      }
      const { data: st } = await supabase.from('settings').select('value').eq('key', 'show_price_chart').maybeSingle();
      if (data && st?.value !== false) {
        const { data: h } = await supabase.from('price_history').select('price, changed_at').eq('product_id', data.id).order('changed_at');
        setHistory(h || []);
      }
    });
  }, [id]);

  const desc = p ? pick(p, 'description', lang) : '';
  const price = p ? priceText(p, lang, t('currency')) : '';
  const catLabel = pick(cat, 'name', lang);
  const out = p?.in_stock === false;

  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Link href="/" className="text-sm text-muted hover:text-accent">{t('back')}</Link>
        {p === undefined ? (
          <p className="mt-8 text-muted">{t('loading')}</p>
        ) : p === null ? (
          <p className="mt-8 text-muted">{t('notFound')}</p>
        ) : (
          <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-12">
            <section>
              {p.model_url && (
                <div className="mb-3 flex gap-2">
                  {['photos', 'model'].map((v) => (
                    <button key={v} onClick={() => setView(v)}
                      className={`rounded-full border px-4 py-1.5 text-sm ${view === v ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface'}`}>
                      {v === 'photos' ? t('photos') : t('model3d')}
                    </button>
                  ))}
                </div>
              )}
              <div className="bg-grid aspect-square overflow-hidden rounded-lg border border-line">
                {view === 'model' && p.model_url ? (
                  <ModelViewer src={p.model_url} alt={pick(p, 'name', lang)} />
                ) : p.images?.[idx] ? (
                  <img src={p.images[idx]} alt={pick(p, 'name', lang)} className={`h-full w-full object-contain p-4 ${out ? 'opacity-60' : ''}`} />
                ) : null}
              </div>
              {view === 'model' ? (
                <p className="mt-2 text-sm text-muted">{t('model3dHint')}</p>
              ) : p.images?.length > 1 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {p.images.map((src, i) => (
                    <button key={src} onClick={() => setIdx(i)}
                      className={`h-16 w-16 overflow-hidden rounded-md border bg-surface ${i === idx ? 'border-accent' : 'border-line'}`}>
                      <img src={src} alt="" className="h-full w-full object-contain" />
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="flex flex-col">
              <h1 className="text-3xl font-bold leading-snug">{pick(p, 'name', lang)}</h1>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                {price && <p className="text-3xl font-extrabold text-accent">{price}</p>}
                <span className={`rounded-full border px-3 py-1 text-sm font-medium ${out ? 'border-line bg-bg text-muted' : 'border-accent text-accent'}`}>
                  {out ? t('outOfStock') : t('inStock')}
                </span>
              </div>

              {history && (
                <button onClick={() => setChartOpen(true)} className="btn-ghost mt-4 self-start">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 3v18h18" /><path d="m7 15 4-4 3 3 5-6" /></svg>
                  {t('priceChart')}
                </button>
              )}

              {catLabel && (
                <p className="mt-6 flex items-center gap-2 text-sm">
                  <span className="text-muted">{t('category')}</span>
                  <span className="rounded-full border border-line bg-surface px-3 py-1 font-medium">{catLabel}</span>
                </p>
              )}

              {desc && (
                <div className="mt-6 border-t border-line pt-6">
                  <h2 className="mb-2 font-semibold">{t('description')}</h2>
                  <p className="whitespace-pre-line leading-8 text-muted">{desc}</p>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
      {chartOpen && history && <ChartModal history={history} onClose={() => setChartOpen(false)} />}
      <Footer />
    </>
  );
}
