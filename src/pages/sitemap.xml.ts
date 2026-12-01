import { books, home, route, bookRoute, base } from '../content/library';
import type { APIRoute } from 'astro';
export const GET: APIRoute = ({ site }) => {
  const absolute = (p: string) => new URL(p, site).href;
  const pairs = [[home('pt'), home('en')], ...(['books', 'about', 'contact'] as const).map(k => [route('pt', k), route('en', k)]), ...books.map(b => [bookRoute('pt', b), bookRoute('en', b)])];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml"><url><loc>${absolute(base + '/')}</loc></url>${pairs.flatMap(([pt, en]) => [pt, en].map(path => `<url><loc>${absolute(path)}</loc><xhtml:link rel="alternate" hreflang="pt-BR" href="${absolute(pt)}"/><xhtml:link rel="alternate" hreflang="en" href="${absolute(en)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${absolute(base + '/')}"/></url>`)).join('')}</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
};
