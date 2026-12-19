'use client';
import Link from 'next/link';
import { useApp } from '@/lib/i18n';

export default function Header({ children }) {
  const { t, lang, setLang, theme, setTheme } = useApp();
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="text-lg font-bold">{t('siteName')}</Link>
        <div className="flex items-center gap-2">
          {children}
          <button className="btn-ghost" onClick={() => setLang(lang === 'fa' ? 'en' : 'fa')}>{t('langBtn')}</button>
          <button className="btn-ghost" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? t('toLight') : t('toDark')}
          </button>
        </div>
      </div>
    </header>
  );
}
