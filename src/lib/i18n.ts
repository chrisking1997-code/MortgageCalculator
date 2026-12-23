/**
 * Pages that exist in both languages live in src/pages/[...lang]/ and are built twice:
 * Chinese at /<path>/ and English at /en/<path>/.
 */
export const bilingualPaths = [
  '/', '/mortgage/', '/compound/', '/dca-calculator/', '/rent-vs-buy/', '/inflation/', '/fire/',
  '/portfolio-roi/', '/exchange/', '/income-tax/', '/contact/',
  '/about/', '/privacy-policy/', '/terms/', '/blog/',
];

export const langPaths = () => [{ params: { lang: undefined } }, { params: { lang: 'en' } }];

/** hreflang map for a bilingual page. Chinese is the default version. */
export const alternatesFor = (path: string) => ({ 'zh-TW': path, en: `/en${path}`, 'x-default': path });

/** Where a link inside an English page should point: the English version when there is one. */
export function toEnglishHref(href: string): string {
  const [, path, rest] = /^([^?#]*)(.*)$/.exec(href)!;
  return bilingualPaths.includes(path) ? `/en${path}${rest}` : href;
}
