'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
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

  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="max-w-2xl text-2xl font-bold leading-relaxed sm:text-3xl">{t('tagline')}</h1>

        <div className="mt-6 flex flex-col gap-4">
          <input className="input sm:max-w-sm" type="search" placeholder={t('search')} value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="flex flex-wrap gap-2">
            {[{ id: 'all', label: t('all') }, ...cats.map((c) => ({ id: c.id, label: pick(c, 'name', lang) }))].map((c) => (
              <button key={c.id} onClick={() => setCat(c.id)}
                className={`rounded-sm border px-3 py-1.5 text-sm transition-colors ${cat === c.id ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface hover:border-accent'}`}>
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {products === null ? (
          <p className="mt-10 text-muted">{t('loading')}</p>
        ) : shown.length === 0 ? (
          <p className="mt-10 text-muted">{t('noProducts')}</p>
        ) : (
          <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {shown.map((p) => (
              <li key={p.id}>
                <Link href={`/product?id=${p.id}`} className="group block rounded-sm border border-line bg-surface transition-colors hover:border-accent">
                  <div className="aspect-square overflow-hidden border-b border-line bg-bg">
                    {p.images?.[0] && <img src={p.images[0]} alt={pick(p, 'name', lang)} loading="lazy" className="h-full w-full object-contain p-3" />}
                  </div>
                  <div className="space-y-1 p-3">
                    <p className="text-xs text-muted">{catName(p.category_id)}</p>
                    <h2 className="font-medium leading-snug">{pick(p, 'name', lang)}</h2>
                    <p className="text-sm text-muted">{pick(p, 'type', lang)}</p>
                    {(sizeText(p, lang) || p.weight_g) && (
                      <p className="pt-1 text-xs text-muted" dir="ltr" style={{ textAlign: lang === 'fa' ? 'right' : 'left' }}>
                        {sizeText(p, lang)}{sizeText(p, lang) && p.weight_g ? ' mm, ' : sizeText(p, lang) ? ' mm' : ''}{p.weight_g ? `${fmt(p.weight_g, lang)} ${t('gram')}` : ''}
                      </p>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
