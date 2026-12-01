import { base } from '../content/library';
import type { APIRoute } from 'astro';
// Crawlers consult the HOST ROOT robots.txt. Do not impose global restrictions here.
export const GET: APIRoute = ({ site }) => new Response(`# Project sitemap; effective robots.txt lives at the host root.\nUser-agent: *\nAllow: ${base}/\nSitemap: ${new URL(base + '/sitemap-index.xml', site).href}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
