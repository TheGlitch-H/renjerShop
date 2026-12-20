'use client';
import { useApp } from '@/lib/i18n';
import { fmt } from '@/lib/supabase';

// نمودار پله‌ای قیمت (قیمت تا تغییر بعدی ثابت می‌ماند)
export default function PriceChart({ points }) {
  const { t, lang } = useApp();
  if (points.length < 2) return <p className="text-sm text-muted">{t('noPriceChanges')}</p>;

  const W = 440, H = 240, L = 80, R = 14, T = 14, B = 34;
  const times = points.map((p) => new Date(p.changed_at).getTime());
  const start = times[0];
  const end = Math.max(Date.now(), times[times.length - 1]);
  const prices = points.map((p) => Number(p.price));
  let min = Math.min(...prices), max = Math.max(...prices);
  if (min === max) { min *= 0.95; max *= 1.05; }
  const pad = (max - min) * 0.12; min -= pad; max += pad;

  const x = (tm) => L + ((tm - start) / (end - start || 1)) * (W - L - R);
  const y = (v) => T + (1 - (v - min) / (max - min)) * (H - T - B);
  const date = (tm) => new Date(tm).toLocaleDateString(lang === 'fa' ? 'fa-IR' : 'en-US', { month: 'short', day: 'numeric' });

  let line = `M ${x(times[0])} ${y(prices[0])}`;
  for (let i = 1; i < points.length; i++) line += ` H ${x(times[i])} V ${y(prices[i])}`;
  line += ` H ${x(end)}`;
  const area = `${line} V ${H - B} H ${x(start)} Z`;
  const ticks = [0, 0.5, 1].map((k) => min + (max - min) * k);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" dir="ltr" role="img" aria-label={t('priceChart')}>
      {ticks.map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--line)" />
          <text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="12" fill="var(--muted)">{fmt(Math.round(v), lang)}</text>
        </g>
      ))}
      <path d={area} fill="var(--accent)" fillOpacity="0.12" />
      <path d={line} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" />
      {points.map((p, i) => (
        <circle key={i} cx={x(times[i])} cy={y(prices[i])} r="4" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2">
          <title>{`${fmt(prices[i], lang)} ${t('currency')} · ${date(times[i])}`}</title>
        </circle>
      ))}
      <text x={L} y={H - 10} fontSize="12" fill="var(--muted)">{date(start)}</text>
      <text x={W - R} y={H - 10} textAnchor="end" fontSize="12" fill="var(--muted)">{date(end)}</text>
    </svg>
  );
}
