'use client';
import { createContext, useContext, useEffect, useState } from 'react';

const dict = {
  fa: {
    siteName: 'لوازم جانبی گوشی',
    tagline: 'پاوربانک، شارژر، کیس و هر چیزی که گوشی‌تان لازم دارد',
    search: 'جستجوی محصول',
    all: 'همه',
    countLabel: 'محصول',
    rights: 'همه حقوق محفوظ است.',
    noProducts: 'محصولی پیدا نشد. عبارت دیگری را جستجو کنید یا فیلتر را بردارید.',
    loading: 'در حال بارگذاری...',
    back: 'بازگشت به فروشگاه',
    photos: 'عکس‌ها',
    model3d: 'سه‌بعدی',
    model3dHint: 'برای چرخاندن بکشید، برای بزرگ‌نمایی دو انگشت یا چرخ ماوس',
    specs: 'مشخصات',
    size: 'اندازه (میلی‌متر)',
    weight: 'وزن',
    gram: 'گرم',
    type: 'نوع',
    category: 'دسته‌بندی',
    notFound: 'این محصول پیدا نشد.',
    langBtn: 'English',
    toLight: 'تم روشن',
    toDark: 'تم تیره',
    loginTitle: 'ورود مدیران',
    email: 'ایمیل',
    password: 'رمز عبور',
    login: 'ورود',
    logout: 'خروج',
    wrongLogin: 'ایمیل یا رمز عبور درست نیست.',
    products: 'محصولات',
    categories: 'دسته‌بندی‌ها',
    addProduct: 'افزودن محصول',
    editProduct: 'ویرایش محصول',
    edit: 'ویرایش',
    del: 'حذف',
    save: 'ذخیره',
    cancel: 'انصراف',
    saving: 'در حال ذخیره...',
    confirmDelete: 'این مورد حذف شود؟ این کار قابل بازگشت نیست.',
    nameFa: 'نام (فارسی)',
    nameEn: 'نام (انگلیسی)',
    typeFa: 'نوع (فارسی)',
    typeEn: 'نوع (انگلیسی)',
    width: 'عرض',
    height: 'طول',
    depth: 'ضخامت',
    weightG: 'وزن (گرم)',
    images: 'عکس‌ها',
    imagesHint: 'عکس‌ها خودکار فشرده و به WebP تبدیل می‌شوند.',
    model: 'فایل سه‌بعدی (GLB)',
    modelHint: 'حداکثر ۳ مگابایت. بهتر است زیر ۱.۵ مگابایت باشد. برای کوچک‌کردن از gltf.report استفاده کنید.',
    modelTooBig: 'حجم فایل بیشتر از ۳ مگابایت است.',
    modelBig: 'این فایل بزرگ است و فضای ذخیره‌سازی را زود پر می‌کند.',
    modelOnlyGlb: 'فقط فایل .glb قبول می‌شود.',
    remove: 'حذف',
    none: 'ندارد',
    noCategory: 'بدون دسته‌بندی',
    addCategory: 'افزودن دسته‌بندی',
    catFa: 'نام فارسی',
    catEn: 'نام انگلیسی',
    required: 'نام فارسی و انگلیسی محصول را وارد کنید.',
    saved: 'ذخیره شد.',
    error: 'خطا:',
    emptyAdmin: 'هنوز محصولی اضافه نشده است. با دکمه «افزودن محصول» شروع کنید.'
  },
  en: {
    siteName: 'Phone Accessories',
    tagline: 'Power banks, chargers, cases and everything your phone needs',
    search: 'Search products',
    all: 'All',
    countLabel: 'products',
    rights: 'All rights reserved.',
    noProducts: 'No products found. Try another search or clear the filter.',
    loading: 'Loading...',
    back: 'Back to shop',
    photos: 'Photos',
    model3d: '3D',
    model3dHint: 'Drag to rotate, pinch or scroll to zoom',
    specs: 'Specifications',
    size: 'Size (mm)',
    weight: 'Weight',
    gram: 'g',
    type: 'Type',
    category: 'Category',
    notFound: 'This product was not found.',
    langBtn: 'فارسی',
    toLight: 'Light theme',
    toDark: 'Dark theme',
    loginTitle: 'Admin sign in',
    email: 'Email',
    password: 'Password',
    login: 'Sign in',
    logout: 'Sign out',
    wrongLogin: 'Incorrect email or password.',
    products: 'Products',
    categories: 'Categories',
    addProduct: 'Add product',
    editProduct: 'Edit product',
    edit: 'Edit',
    del: 'Delete',
    save: 'Save',
    cancel: 'Cancel',
    saving: 'Saving...',
    confirmDelete: 'Delete this item? This cannot be undone.',
    nameFa: 'Name (Persian)',
    nameEn: 'Name (English)',
    typeFa: 'Type (Persian)',
    typeEn: 'Type (English)',
    width: 'Width',
    height: 'Length',
    depth: 'Thickness',
    weightG: 'Weight (g)',
    images: 'Photos',
    imagesHint: 'Photos are compressed and converted to WebP automatically.',
    model: '3D file (GLB)',
    modelHint: 'Max 3 MB, ideally under 1.5 MB. Use gltf.report to shrink it.',
    modelTooBig: 'The file is larger than 3 MB.',
    modelBig: 'This file is large and will use up storage quickly.',
    modelOnlyGlb: 'Only .glb files are accepted.',
    remove: 'Remove',
    none: 'None',
    noCategory: 'No category',
    addCategory: 'Add category',
    catFa: 'Persian name',
    catEn: 'English name',
    required: 'Enter both the Persian and English product names.',
    saved: 'Saved.',
    error: 'Error:',
    emptyAdmin: 'No products yet. Start with the “Add product” button.'
  }
};

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function Providers({ children }) {
  const [lang, setLangState] = useState('fa');
  const [theme, setThemeState] = useState('light');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const l = localStorage.getItem('lang') || 'fa';
    const th =
      localStorage.getItem('theme') ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    setLangState(l);
    setThemeState(th);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const d = document.documentElement;
    d.lang = lang;
    d.dir = lang === 'fa' ? 'rtl' : 'ltr';
    d.classList.toggle('dark', theme === 'dark');
  }, [lang, theme, ready]);

  const setLang = (l) => { setLangState(l); localStorage.setItem('lang', l); };
  const setTheme = (th) => { setThemeState(th); localStorage.setItem('theme', th); };
  const t = (k) => dict[lang][k] ?? k;

  return (
    <Ctx.Provider value={{ lang, setLang, theme, setTheme, t }}>
      <div style={{ visibility: ready ? 'visible' : 'hidden' }}>{children}</div>
    </Ctx.Provider>
  );
}
