'use client';
import { useApp } from '@/lib/i18n';

export default function Footer() {
  const { t } = useApp();
  return (
    <footer className="mt-16 border-t border-line py-6 text-center text-sm text-muted">
      © {new Date().getFullYear()} {t('siteName')} · {t('rights')}
    </footer>
  );
}
