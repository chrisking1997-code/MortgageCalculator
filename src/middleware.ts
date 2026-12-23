import { defineMiddleware } from 'astro:middleware';
import { parse, type DefaultTreeAdapterTypes as Tree } from 'parse5';
import globalDict from './i18n/global';
import { toEnglishHref } from './lib/i18n';

/**
 * Runs at build time for every page. Fills [data-i18n] elements with the text of the page's language,
 * so the English pages are English in the HTML itself (not only after JavaScript runs), and points
 * internal links on English pages at the English versions.
 * Edits are spliced into the original string, so everything else stays byte-for-byte the same.
 */
export const onRequest = defineMiddleware(async (context, next) => {
  const res = await next();
  if (!res.headers.get('content-type')?.includes('text/html')) return res;
  const html = await res.text();
  const en = /<html[^>]*\slang="en"/.test(html);
  const dict: Record<string, string> = { ...globalDict[en ? 'en' : 'zh-tw'], ...context.locals.i18n };
  const edits: [start: number, end: number, text: string][] = [];

  const visit = (node: Tree.Node) => {
    if ('attrs' in node) {
      const attr = (name: string) => node.attrs.find((a) => a.name === name)?.value;
      const loc = node.sourceCodeLocation;
      const href = attr('href');
      if (en && node.tagName === 'a' && href?.startsWith('/') && attr('hreflang') === undefined) {
        const at = loc?.attrs?.href;
        const target = toEnglishHref(href);
        if (at && target !== href) edits.push([at.startOffset, at.endOffset, `href="${target}"`]);
      }
      const text = dict[attr('data-i18n') ?? ''];
      if (text !== undefined && loc?.startTag && loc.endTag) {
        edits.push([loc.startTag.endOffset, loc.endTag.startOffset, text.replace(/&(?!#?\w+;)/g, '&amp;')]);
        return; // children are replaced as a whole
      }
    }
    if ('childNodes' in node) node.childNodes.forEach(visit);
  };
  visit(parse(html, { sourceCodeLocationInfo: true }));

  let out = html;
  for (const [start, end, text] of edits.sort((a, b) => b[0] - a[0])) out = out.slice(0, start) + text + out.slice(end);
  return new Response(out, { status: res.status, headers: res.headers });
});
