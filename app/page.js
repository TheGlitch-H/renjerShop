'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useApp } from '@/lib/i18n';
import { supabase, pick, fmt, priceText } from '@/lib/supabase';

const GridIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="8" rx="1.5" /><rect x="3" y="13" width="8" height="8" rx="1.5" /><rect x="13" y="13" width="8" height="8" rx="1.5" /></svg>
);
const ListIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
);

export default function Home() {
  const { t, lang } = useApp();
  const [products, setProducts] = useState(null);
  const [cats, setCats] = useState([]);
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const [view, setViewState] = useState('grid');

  useEffect(() => {
    // اگر مشتری خودش انتخاب نکرده باشد: کامپیوتر = مربعی، گوشی = لیستی
    let v = null;
    try { v = localStorage.getItem('view'); } catch (e) {}
    if (v !== 'list' && v !== 'grid') v = window.matchMedia('(max-width: 767px)').matches ? 'list' : 'grid';
    setViewState(v);
    supabase.from('categories').select('*').order('created_at').then(({ data }) => setCats(data || []));
    supabase.from('products').select('*').order('created_at', { ascending: false })
      .then(({ data }) => setProducts(data || []));
  }, []);

  const setView = (v) => { setViewState(v); try { localStorage.setItem('view', v); } catch (e) {} };

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (products || []).filter((p) => {
      if (cat !== 'all' && p.category_id !== cat) return false;
      if (!s) return true;
      return [p.name_fa, p.name_en].some((v) => (v || '').toLowerCase().includes(s));
    });
  }, [products, cat, q]);

  const catName = (id) => pick(cats.find((c) => c.id === id), 'name', lang);
  const count = (id) => (products || []).filter((p) => id === 'all' || p.category_id === id).length;

  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl px-4 pb-8 pt-10">
        <h1 className="max-w-3xl text-3xl font-extrabold leading-[1.5] sm:text-4xl sm:leading-[1.5]">{t('tagline')}</h1>

        <div className="mt-8 space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:max-w-md">
              <svg className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <input className="input ps-10" type="search" placeholder={t('search')} value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="flex overflow-hidden rounded-md border border-line bg-surface">
              {[['grid', GridIcon, t('gridView')], ['list', ListIcon, t('listView')]].map(([v, Icon, label]) => (
                <button key={v} onClick={() => setView(v)} aria-label={label} title={label} aria-pressed={view === v}
                  className={`px-3 py-2.5 transition-colors ${view === v ? 'bg-accent text-accent-ink' : 'text-muted hover:text-ink'}`}>
                  <Icon />
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {[{ id: 'all', label: t('all') }, ...cats.map((c) => ({ id: c.id, label: pick(c, 'name', lang) }))].map((c) => (
              <button key={c.id} onClick={() => setCat(c.id)}
                className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${cat === c.id ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface hover:border-accent'}`}>
                {c.label} <span className="opacity-60">{fmt(count(c.id), lang)}</span>
              </button>
            ))}
          </div>
        </div>

        {products === null ? (
          <p className="mt-12 text-muted">{t('loading')}</p>
        ) : shown.length === 0 ? (
          <p className="mt-12 text-muted">{t('noProducts')}</p>
        ) : view === 'grid' ? (
          <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {shown.map((p) => {
              const out = p.in_stock === false;
              return (
                <li key={p.id}>
                  <Link href={`/product?id=${p.id}`} className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface transition hover:-translate-y-0.5 hover:border-accent hover:shadow-lg">
                    <div className="bg-grid relative aspect-square overflow-hidden border-b border-line">
                      {p.images?.[0] && <img src={p.images[0]} alt={pick(p, 'name', lang)} loading="lazy" className={`h-full w-full object-contain p-4 transition-transform duration-300 group-hover:scale-105 ${out ? 'opacity-50' : ''}`} />}
                      {out && <span className="absolute start-2 top-2 rounded-full bg-ink px-2.5 py-0.5 text-xs font-medium text-bg">{t('outOfStock')}</span>}
                    </div>
                    <div className="flex flex-1 flex-col gap-1 p-3">
                      <p className="text-xs text-muted">{catName(p.category_id)}</p>
                      <h2 className="font-semibold leading-snug">{pick(p, 'name', lang)}</h2>
                      <p className="mt-auto pt-2 font-bold text-accent">{priceText(p, lang, t('currency'))}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <ul className="mt-8 space-y-3">
            {shown.map((p) => {
              const out = p.in_stock === false;
              return (
                <li key={p.id}>
                  <Link href={`/product?id=${p.id}`} className="flex items-center gap-4 rounded-lg border border-line bg-surface p-3 transition hover:border-accent hover:shadow-md">
                    <div className="bg-grid h-20 w-20 shrink-0 overflow-hidden rounded-md border border-line">
                      {p.images?.[0] && <img src={p.images[0]} alt="" loading="lazy" className={`h-full w-full object-contain p-1.5 ${out ? 'opacity-50' : ''}`} />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="font-semibold leading-snug">{pick(p, 'name', lang)}</h2>
                      <p className="text-sm text-muted">{catName(p.category_id)}</p>
                    </div>
                    <div className="shrink-0 text-end">
                      <p className="font-bold text-accent">{priceText(p, lang, t('currency'))}</p>
                      {out && <p className="mt-1 text-xs text-muted">{t('outOfStock')}</p>}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </main>
      <Footer />
    </>
  );
}
