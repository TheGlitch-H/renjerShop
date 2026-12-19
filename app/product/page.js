'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ModelViewer from '@/components/ModelViewer';
import { useApp } from '@/lib/i18n';
import { supabase, pick, fmt } from '@/lib/supabase';

export default function Page() {
  return (
    <Suspense fallback={<Header />}>
      <ProductPage />
    </Suspense>
  );
}

function ProductPage() {
  const id = useSearchParams().get('id');
  const { t, lang } = useApp();
  const [p, setP] = useState(undefined);
  const [cat, setCat] = useState(null);
  const [view, setView] = useState('photos');
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!id) { setP(null); return; }
    supabase.from('products').select('*').eq('id', id).maybeSingle().then(async ({ data }) => {
      setP(data || null);
      if (data?.category_id) {
        const { data: c } = await supabase.from('categories').select('*').eq('id', data.category_id).maybeSingle();
        setCat(c);
      }
    });
  }, [id]);

  const dims = p ? [[t('width'), p.width_mm], [t('height'), p.height_mm], [t('depth'), p.depth_mm]].filter(([, v]) => v !== null && v !== undefined) : [];
  const rows = p ? [
    [t('category'), pick(cat, 'name', lang)],
    [t('type'), pick(p, 'type', lang)],
    ...dims.map(([k, v]) => [`${k} (mm)`, fmt(v, lang)]),
    [t('weight'), p.weight_g ? `${fmt(p.weight_g, lang)} ${t('gram')}` : '']
  ].filter(([, v]) => v) : [];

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
          <div className="mt-6 grid gap-8 md:grid-cols-2">
            <section>
              {p.model_url && (
                <div className="mb-3 flex gap-2">
                  {['photos', 'model'].map((v) => (
                    <button key={v} onClick={() => setView(v)}
                      className={`rounded-sm border px-3 py-1.5 text-sm ${view === v ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface'}`}>
                      {v === 'photos' ? t('photos') : t('model3d')}
                    </button>
                  ))}
                </div>
              )}
              <div className="bg-grid aspect-square overflow-hidden rounded-lg border border-line">
                {view === 'model' && p.model_url ? (
                  <ModelViewer src={p.model_url} alt={pick(p, 'name', lang)} />
                ) : p.images?.[idx] ? (
                  <img src={p.images[idx]} alt={pick(p, 'name', lang)} className="h-full w-full object-contain p-4" />
                ) : null}
              </div>
              {view === 'model' ? (
                <p className="mt-2 text-sm text-muted">{t('model3dHint')}</p>
              ) : p.images?.length > 1 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {p.images.map((src, i) => (
                    <button key={src} onClick={() => setIdx(i)}
                      className={`h-16 w-16 overflow-hidden rounded-sm border bg-surface ${i === idx ? 'border-accent' : 'border-line'}`}>
                      <img src={src} alt="" className="h-full w-full object-contain" />
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h1 className="text-3xl font-bold leading-snug">{pick(p, 'name', lang)}</h1>
              <h2 className="mb-3 mt-8 font-semibold">{t('specs')}</h2>
              <dl className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
                {rows.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 px-4 py-3">
                    <dt className="text-muted">{k}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
