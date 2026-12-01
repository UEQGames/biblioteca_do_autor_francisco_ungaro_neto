import { publicPaths, alternates } from '../content/seo';
import type { APIRoute } from 'astro';
export const GET: APIRoute = ({ site }) => {
  const absolute = (p: string) => new URL(p, site).href.replaceAll('&','&amp;');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${publicPaths.map(path => `<url><loc>${absolute(path)}</loc>${alternates(path).map(alt => `<xhtml:link rel="alternate" hreflang="${alt.lang}" href="${absolute(alt.path)}"/>`).join('')}</url>`).join('')}</urlset>`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
