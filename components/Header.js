'use client';
import Link from 'next/link';
import { useApp } from '@/lib/i18n';

const Bolt = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6z" /></svg>
);
const Sun = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
);
const Moon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
);

export default function Header({ children }) {
  const { t, lang, setLang, theme, setTheme } = useApp();
  return (
    <header className="sticky top-0 z-20 border-b border-line backdrop-blur" style={{ background: 'color-mix(in srgb, var(--surface) 85%, transparent)' }}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5 text-lg font-bold">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-accent text-accent-ink"><Bolt /></span>
          {t('siteName')}
        </Link>
        <div className="flex items-center gap-2">
          {children}
          <button className="btn-ghost" onClick={() => setLang(lang === 'fa' ? 'en' : 'fa')}>{t('langBtn')}</button>
          <button className="btn-ghost px-2.5" aria-label={theme === 'dark' ? t('toLight') : t('toDark')} title={theme === 'dark' ? t('toLight') : t('toDark')}
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? <Sun /> : <Moon />}
          </button>
        </div>
      </div>
    </header>
  );
}
