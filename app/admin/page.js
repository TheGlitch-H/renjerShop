'use client';
import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import { useApp } from '@/lib/i18n';
import { supabase, pick, compressImage, pathFromUrl } from '@/lib/supabase';

export default function AdminPage() {
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (session === undefined) return <Header />;
  return session ? <Dashboard /> : <Login />;
}

function Login() {
  const { t } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setErr(t('wrongLogin'));
    setBusy(false);
  }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-sm px-4 py-16">
        <h1 className="mb-6 text-xl font-bold">{t('loginTitle')}</h1>
        <form onSubmit={submit} className="space-y-4">
          <label className="block space-y-1"><span className="text-sm text-muted">{t('email')}</span>
            <input className="input" type="email" dir="ltr" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" /></label>
          <label className="block space-y-1"><span className="text-sm text-muted">{t('password')}</span>
            <input className="input" type="password" dir="ltr" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></label>
          {err && <p className="text-sm text-red-500" role="alert">{err}</p>}
          <button className="btn-primary w-full" disabled={busy}>{t('login')}</button>
        </form>
      </main>
    </>
  );
}

function Dashboard() {
  const { t, lang } = useApp();
  const [tab, setTab] = useState('products');
  const [cats, setCats] = useState([]);
  const [products, setProducts] = useState([]);
  const [editing, setEditing] = useState(null); // null | 'new' | product

  async function load() {
    const [c, p] = await Promise.all([
      supabase.from('categories').select('*').order('created_at'),
      supabase.from('products').select('*').order('created_at', { ascending: false })
    ]);
    setCats(c.data || []); setProducts(p.data || []);
  }
  useEffect(() => { load(); }, []);

  async function removeProduct(p) {
    if (!confirm(t('confirmDelete'))) return;
    const paths = [...(p.images || []), p.model_url].filter(Boolean).map(pathFromUrl).filter(Boolean);
    if (paths.length) await supabase.storage.from('media').remove(paths);
    await supabase.from('products').delete().eq('id', p.id);
    load();
  }

  return (
    <>
      <Header><button className="btn-ghost" onClick={() => supabase.auth.signOut()}>{t('logout')}</button></Header>
      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6 flex gap-2">
          {['products', 'categories'].map((k) => (
            <button key={k} onClick={() => { setTab(k); setEditing(null); }}
              className={`rounded-sm border px-4 py-2 text-sm ${tab === k ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface'}`}>{t(k)}</button>
          ))}
        </div>

        {tab === 'categories' ? (
          <Categories cats={cats} reload={load} />
        ) : editing ? (
          <ProductForm key={editing === 'new' ? 'new' : editing.id} product={editing === 'new' ? null : editing} cats={cats}
            onDone={() => { setEditing(null); load(); }} />
        ) : (
          <>
            <button className="btn-primary mb-4" onClick={() => setEditing('new')}>{t('addProduct')}</button>
            {products.length === 0 ? <p className="text-muted">{t('emptyAdmin')}</p> : (
              <ul className="divide-y divide-line rounded-sm border border-line bg-surface">
                {products.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 p-3">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-sm border border-line bg-bg">
                      {p.images?.[0] && <img src={p.images[0]} alt="" className="h-full w-full object-contain" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{pick(p, 'name', lang)}</p>
                      <p className="truncate text-sm text-muted">{pick(cats.find((c) => c.id === p.category_id), 'name', lang)}</p>
                    </div>
                    <button className="btn-ghost" onClick={() => setEditing(p)}>{t('edit')}</button>
                    <button className="btn-danger" onClick={() => removeProduct(p)}>{t('del')}</button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </main>
    </>
  );
}

function Categories({ cats, reload }) {
  const { t, lang } = useApp();
  const [fa, setFa] = useState('');
  const [en, setEn] = useState('');
  const [err, setErr] = useState('');

  async function add(e) {
    e.preventDefault(); setErr('');
    const { error } = await supabase.from('categories').insert({ name_fa: fa.trim(), name_en: en.trim() });
    if (error) return setErr(`${t('error')} ${error.message}`);
    setFa(''); setEn(''); reload();
  }
  async function rename(c, field, value) {
    if (value.trim() && value !== c[field]) { await supabase.from('categories').update({ [field]: value.trim() }).eq('id', c.id); reload(); }
  }
  async function remove(c) {
    if (!confirm(t('confirmDelete'))) return;
    await supabase.from('categories').delete().eq('id', c.id); reload();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={add} className="flex flex-col gap-2 sm:flex-row">
        <input className="input" required placeholder={t('catFa')} value={fa} onChange={(e) => setFa(e.target.value)} />
        <input className="input" required dir="ltr" placeholder={t('catEn')} value={en} onChange={(e) => setEn(e.target.value)} />
        <button className="btn-primary shrink-0">{t('addCategory')}</button>
      </form>
      {err && <p className="text-sm text-red-500">{err}</p>}
      <ul className="divide-y divide-line rounded-sm border border-line bg-surface">
        {cats.map((c) => (
          <li key={c.id + c.name_fa + c.name_en} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center">
            <input className="input" defaultValue={c.name_fa} aria-label={t('catFa')} onBlur={(e) => rename(c, 'name_fa', e.target.value)} />
            <input className="input" dir="ltr" defaultValue={c.name_en} aria-label={t('catEn')} onBlur={(e) => rename(c, 'name_en', e.target.value)} />
            <button className="btn-danger shrink-0" onClick={() => remove(c)}>{t('del')}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Field({ label, ltr, type = 'text', value, onChange }) {
  return (
    <label className="block space-y-1"><span className="text-sm text-muted">{label}</span>
      <input className="input" type={type} step="any" dir={ltr ? 'ltr' : undefined} value={value} onChange={onChange} /></label>
  );
}

function ProductForm({ product, cats, onDone }) {
  const { t } = useApp();
  const [f, setF] = useState({
    name_fa: product?.name_fa || '', name_en: product?.name_en || '',
    type_fa: product?.type_fa || '', type_en: product?.type_en || '',
    category_id: product?.category_id || '',
    width_mm: product?.width_mm ?? '', height_mm: product?.height_mm ?? '',
    depth_mm: product?.depth_mm ?? '', weight_g: product?.weight_g ?? ''
  });
  const [images, setImages] = useState(product?.images || []);
  const [newImages, setNewImages] = useState([]);
  const [modelUrl, setModelUrl] = useState(product?.model_url || null);
  const [modelFile, setModelFile] = useState(null);
  const [modelNote, setModelNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const num = (v) => (v === '' || v === null ? null : Number(v));

  function pickModel(e) {
    const file = e.target.files?.[0];
    setModelNote('');
    if (!file) return setModelFile(null);
    if (!file.name.toLowerCase().endsWith('.glb')) { e.target.value = ''; return setModelNote(t('modelOnlyGlb')); }
    if (file.size > 3 * 1024 * 1024) { e.target.value = ''; return setModelNote(t('modelTooBig')); }
    if (file.size > 1.5 * 1024 * 1024) setModelNote(t('modelBig'));
    setModelFile(file);
  }

  async function upload(blob, ext, type) {
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from('media').upload(path, blob, { contentType: type, cacheControl: '31536000' });
    if (error) throw error;
    return supabase.storage.from('media').getPublicUrl(path).data.publicUrl;
  }

  async function save(e) {
    e.preventDefault();
    if (!f.name_fa.trim() || !f.name_en.trim()) return setMsg(t('required'));
    setBusy(true); setMsg(t('saving'));
    try {
      const uploaded = [];
      for (const file of newImages) uploaded.push(await upload(await compressImage(file), 'webp', 'image/webp'));
      let model = modelUrl;
      if (modelFile) model = await upload(modelFile, 'glb', 'model/gltf-binary');

      const payload = {
        name_fa: f.name_fa.trim(), name_en: f.name_en.trim(),
        type_fa: f.type_fa.trim() || null, type_en: f.type_en.trim() || null,
        category_id: f.category_id || null,
        width_mm: num(f.width_mm), height_mm: num(f.height_mm), depth_mm: num(f.depth_mm), weight_g: num(f.weight_g),
        images: [...images, ...uploaded], model_url: model
      };
      const { error } = product
        ? await supabase.from('products').update(payload).eq('id', product.id)
        : await supabase.from('products').insert(payload);
      if (error) throw error;

      // پاک‌کردن فایل‌های حذف‌شده از فضای ذخیره‌سازی
      const old = [...(product?.images || []), product?.model_url].filter(Boolean);
      const kept = [...payload.images, payload.model_url];
      const gone = old.filter((u) => !kept.includes(u)).map(pathFromUrl).filter(Boolean);
      if (gone.length) await supabase.storage.from('media').remove(gone);
      onDone();
    } catch (err) {
      setMsg(`${t('error')} ${err.message}`); setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-5 rounded-sm border border-line bg-surface p-5">
      <h2 className="text-lg font-bold">{product ? t('editProduct') : t('addProduct')}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field value={f.name_fa} onChange={set('name_fa')} label={t('nameFa')} />
        <Field value={f.name_en} onChange={set('name_en')} label={t('nameEn')} ltr />
        <Field value={f.type_fa} onChange={set('type_fa')} label={t('typeFa')} />
        <Field value={f.type_en} onChange={set('type_en')} label={t('typeEn')} ltr />
        <label className="block space-y-1 sm:col-span-2"><span className="text-sm text-muted">{t('category')}</span>
          <select className="input" value={f.category_id} onChange={set('category_id')}>
            <option value="">{t('noCategory')}</option>
            {cats.map((c) => <option key={c.id} value={c.id}>{c.name_fa} / {c.name_en}</option>)}
          </select></label>
        <Field value={f.width_mm} onChange={set('width_mm')} label={`${t('width')} (mm)`} ltr type="number" />
        <Field value={f.height_mm} onChange={set('height_mm')} label={`${t('height')} (mm)`} ltr type="number" />
        <Field value={f.depth_mm} onChange={set('depth_mm')} label={`${t('depth')} (mm)`} ltr type="number" />
        <Field value={f.weight_g} onChange={set('weight_g')} label={t('weightG')} ltr type="number" />
      </div>

      <div className="space-y-2">
        <p className="text-sm text-muted">{t('images')}</p>
        <div className="flex flex-wrap gap-2">
          {images.map((u) => (
            <div key={u} className="relative h-20 w-20 overflow-hidden rounded-sm border border-line bg-bg">
              <img src={u} alt="" className="h-full w-full object-contain" />
              <button type="button" onClick={() => setImages(images.filter((x) => x !== u))}
                className="absolute inset-x-0 bottom-0 bg-black/70 py-0.5 text-xs text-white">{t('remove')}</button>
            </div>
          ))}
          {newImages.map((file, i) => (
            <div key={i} className="relative h-20 w-20 overflow-hidden rounded-sm border border-accent bg-bg">
              <img src={URL.createObjectURL(file)} alt="" className="h-full w-full object-contain" />
              <button type="button" onClick={() => setNewImages(newImages.filter((_, j) => j !== i))}
                className="absolute inset-x-0 bottom-0 bg-black/70 py-0.5 text-xs text-white">{t('remove')}</button>
            </div>
          ))}
        </div>
        <input type="file" accept="image/*" multiple onChange={(e) => { setNewImages([...newImages, ...Array.from(e.target.files || [])]); e.target.value = ''; }} />
        <p className="text-xs text-muted">{t('imagesHint')}</p>
      </div>

      <div className="space-y-2">
        <p className="text-sm text-muted">{t('model')}</p>
        {modelUrl && (
          <p className="text-sm">GLB ✓ <button type="button" className="text-red-500 underline" onClick={() => setModelUrl(null)}>{t('remove')}</button></p>
        )}
        <input type="file" accept=".glb" onChange={pickModel} />
        <p className="text-xs text-muted">{t('modelHint')}</p>
        {modelNote && <p className="text-sm text-amber-600">{modelNote}</p>}
      </div>

      {msg && <p className="text-sm" role="status">{msg}</p>}
      <div className="flex gap-2">
        <button className="btn-primary" disabled={busy}>{t('save')}</button>
        <button type="button" className="btn-ghost" disabled={busy} onClick={onDone}>{t('cancel')}</button>
      </div>
    </form>
  );
}
