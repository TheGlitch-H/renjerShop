import './globals.css';
import { Vazirmatn } from 'next/font/google';
import { Providers } from '@/lib/i18n';

const font = Vazirmatn({ subsets: ['arabic', 'latin'], display: 'swap' });

export const metadata = {
  title: 'لوازم جانبی گوشی | Phone Accessories',
  description: 'Phone accessories catalog'
};

const init = `(function(){try{var l=localStorage.getItem('lang')||'fa';var t=localStorage.getItem('theme');if(!t){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}var d=document.documentElement;d.lang=l;d.dir=l==='fa'?'rtl':'ltr';if(t==='dark')d.classList.add('dark')}catch(e){}})()`;

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: init }} /></head>
      <body className={font.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
