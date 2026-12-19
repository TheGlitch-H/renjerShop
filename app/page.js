'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useApp } from '@/lib/i18n';
import { supabase, pick, sizeText, fmt } from '@/lib/supabase';

export default function Home() {
  const { t, lang } = useApp();
  const [products, setProducts] = useState(null);
  const [cats, setCats] = useState([]);
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');

  useEffect(() => {
    supabase.from('categories').select('*').order('created_at').then(({ data }) => setCats(data || []));
    supabase.from('products').select('*').order('created_at', { ascending: false })
      .then(({ data }) => setProducts(data || []));
  }, []);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (products || []).filter((p) => {
      if (cat !== 'all' && p.category_id !== cat) return false;
      if (!s) return true;
      return [p.name_fa, p.name_en, p.type_fa, p.type_en].some((v) => (v || '').toLowerCase().includes(s));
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
          <div className="relative sm:max-w-md">
            <svg className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input className="input ps-10" type="search" placeholder={t('search')} value={q} onChange={(e) => setQ(e.target.value)} />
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
        ) : (
          <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {shown.map((p) => {
              const size = sizeText(p, lang);
              return (
                <li key={p.id}>
                  <Link href={`/product?id=${p.id}`} className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface transition hover:-translate-y-0.5 hover:border-accent hover:shadow-lg">
                    <div className="bg-grid relative aspect-square overflow-hidden border-b border-line">
                      {p.images?.[0] && <img src={p.images[0]} alt={pick(p, 'name', lang)} loading="lazy" className="h-full w-full object-contain p-4 transition-transform duration-300 group-hover:scale-105" />}
                      {catName(p.category_id) && (
                        <span className="absolute start-2 top-2 rounded-full bg-surface px-2.5 py-0.5 text-xs text-muted shadow-sm">{catName(p.category_id)}</span>
                      )}
                      {p.model_url && (
                        <span className="absolute end-2 top-2 rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-accent-ink">3D</span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-3">
                      <h2 className="font-semibold leading-snug">{pick(p, 'name', lang)}</h2>
                      <p className="mt-0.5 text-sm text-muted">{pick(p, 'type', lang)}</p>
                      {(size || p.weight_g) && (
                        <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-2 text-xs text-muted" style={{ marginTop: 'auto' }}>
                          <span dir="ltr">{size && `${size} mm`}</span>
                          <span>{p.weight_g ? `${fmt(p.weight_g, lang)} ${t('gram')}` : ''}</span>
                        </div>
                      )}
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
