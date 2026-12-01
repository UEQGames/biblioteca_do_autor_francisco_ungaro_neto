import { readFile, readdir, stat, mkdir, writeFile } from 'node:fs/promises';
import { join, resolve, extname } from 'node:path';
import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';
import { createHash } from 'node:crypto';
import { base, site } from '../config/site.mjs';
const root = resolve('dist');
const origin = new URL(site).origin;
const catalog = JSON.parse(await readFile('src/content/catalogo_bilingue.json', 'utf8'));
const samples = JSON.parse(await readFile('src/content/amostras_autorizadas.json', 'utf8'));
const sampleManifest = JSON.parse(await readFile('src/content/amostras-manifesto.json', 'utf8'));
const profile = JSON.parse(await readFile('src/content/autor.json', 'utf8'));
async function walk(dir) { return (await Promise.all((await readdir(dir)).map(async name => { const p = join(dir, name); return (await stat(p)).isDirectory() ? walk(p) : [p]; }))).flat(); }
const files = await walk(root); const html = files.filter(f => f.endsWith('.html') && !/^google[a-zA-Z0-9_-]+\.html$/.test(f.split(/[\\/]/).pop()));
assert.equal(html.length, 16, '16 páginas HTML esperadas');
assert.ok(!files.some(f => /FONTES_PRIVADAS|MANIFESTO_SHA256|source\.png/i.test(f)), 'Build sem materiais privados ou fontes de imagem');
const allowedPdfs = new Map(sampleManifest.pdfs.map(pdf => [join(root,pdf.path),pdf]));
const pdfs = files.filter(file=>/\.pdf$/i.test(file));
assert.equal(pdfs.length,2,'Somente as duas amostras autorizadas de três páginas');
for (const file of pdfs) {
  const record=allowedPdfs.get(file); assert.ok(record,`PDF não autorizado: ${file}`);
  assert.equal(record.pages,3);
  assert.deepEqual(record.sourcePages,[4,9,13]);
  assert.equal(createHash('sha256').update(await readFile(file)).digest('hex'),record.sha256,`Integridade da amostra: ${file}`);
}
const docs = new Map(); let localLinks = 0;
const clean = s => s.replace(/\s+/g, ' ').trim();
for (const file of html) {
  const text = await readFile(file, 'utf8'); const { document } = parseHTML(text); docs.set(file, document);
  assert.equal(document.querySelectorAll('h1').length, 1, `${file}: um h1`);
  assert.ok(document.querySelector('title')?.textContent.length > 15);
  assert.ok(document.querySelector('meta[name="description"]')?.getAttribute('content'));
  assert.ok(document.querySelector('link[rel="canonical"]')?.href.startsWith(origin + base + '/'));
  assert.ok(document.querySelector('meta[property="og:image"]')?.getAttribute('content').startsWith(origin + base + '/assets/'));
  assert.ok(document.querySelector('meta[name="twitter:card"]'));
  for (const script of document.querySelectorAll('script[type="application/ld+json"]')) { const data = JSON.parse(script.textContent); assert.ok(!data.offers && !data.aggregateRating && !data.isbn); }
  for (const el of document.querySelectorAll('img')) assert.ok(el.hasAttribute('alt'));
  for (const el of document.querySelectorAll('a[target="_blank"]')) assert.ok(el.rel.includes('noopener') && el.rel.includes('noreferrer'));
  for (const el of document.querySelectorAll('[href],[src],[srcset]')) {
    const values = [el.getAttribute('href'), el.getAttribute('src'), ...(el.getAttribute('srcset') || '').split(',').map(v => v.trim().split(' ')[0])].filter(Boolean);
    for (let url of values) {
      if (/^(?:https?:|data:|mailto:)/.test(url) || url.startsWith('#')) continue;
      assert.ok(url.startsWith(base + '/'), `${file}: caminho respeita base ${url}`);
      url = decodeURIComponent(url.split(/[?#]/)[0].slice(base.length));
      const target = join(root, url); const candidate = extname(target) ? target : join(target, 'index.html');
      assert.ok(files.includes(candidate), `${file}: recurso/link ausente ${url}`); localLinks++;
    }
  }
  if (!file.endsWith('404.html')) {
    for (const lang of ['pt-BR', 'en', 'x-default']) assert.ok(document.querySelector(`link[hreflang="${lang}"]`));
  }
}
for (const [bookId,book] of Object.entries(catalog.books)) {
  for (const lang of ['pt', 'en']) {
    const edition = book[lang];
    const file = join(root, lang === 'pt' ? 'pt-br' : 'en', lang === 'pt' ? 'livros' : 'books', edition.slug, 'index.html');
    const doc = docs.get(file); assert.ok(doc, `Página ${edition.title}`);
    assert.equal(doc.querySelector('h1').textContent, edition.title);
    assert.equal(clean(doc.querySelector('.synopsis-copy').textContent), clean(edition.blurb.split('\n\n').join('')));
    assert.equal(doc.querySelectorAll(`a[href="${edition.buy}"]`).length, 2, `Dois CTAs: ${edition.title}`);
    const alt = doc.querySelector(`link[hreflang="${lang === 'pt' ? 'en' : 'pt-BR'}"]`).href;
    const other = book[lang === 'pt' ? 'en' : 'pt']; assert.ok(alt.endsWith(`/${other.slug}/`));
    const selected = samples.books[bookId][lang];
    if (selected.excerpts) {
      assert.equal(doc.querySelectorAll('.excerpt-card').length,2);
      assert.deepEqual([...doc.querySelectorAll('.excerpt-content p')].map(p=>p.textContent),selected.excerpts.flatMap(e=>e.paragraphs));
    } else {
      assert.equal(doc.querySelectorAll('.sample-gallery figure').length,3);
      assert.ok(doc.querySelector('a[download]')?.href.endsWith(selected.download));
    }
  }
}
for (const lang of ['pt','en']) {
  const prefix=lang==='pt'?'pt-br':'en';
  const about=docs.get(join(root,prefix,lang==='pt'?'sobre':'about','index.html'));
  for (const paragraph of profile[lang].paragraphs) assert.ok(about.body.textContent.includes(paragraph));
  const contact=docs.get(join(root,prefix,lang==='pt'?'contato':'contact','index.html'));
  assert.equal(contact.querySelectorAll(`a[href="mailto:${profile.email}"]`).length,2);
}
const sitemap = await readFile(join(root, 'sitemap.xml'), 'utf8');
assert.equal((sitemap.match(/<loc>/g) || []).length, 15);
assert.ok(sitemap.includes(origin + base + '/pt-br/'));
assert.ok((await readFile(join(root, 'robots.txt'), 'utf8')).includes(origin + base + '/sitemap-index.xml'));
assert.ok((await readFile(join(root, 'sitemap-index.xml'), 'utf8')).includes(origin + base + '/sitemap.xml'));
await mkdir('reports', { recursive: true });
const result = { timestamp: new Date().toISOString(), origin, base: base || '/', pages: html.length, localLinks, files: files.length, privateFilesInBuild: 0, authorizedSamplePdfs:pdfs.length, checks: ['Links e recursos internos', 'Rotas das seis edições', 'Sinopses fiéis ao JSON', 'CTAs de compra por edição', 'Canonical e hreflang', 'Open Graph e Twitter', 'JSON-LD sem metadados inventados', 'Sitemap e robots', 'Exclusão dos PDFs privados', 'Somente dois PDFs derivados com três páginas, verificados por SHA-256', 'Trechos autorizados nas quatro edições dos romances', 'Biografia e e-mail público autorizados'] };
await writeFile(`reports/build${base ? '-subpath' : ''}.json`, JSON.stringify(result, null, 2));
console.log(`Verificado: ${html.length} páginas, ${localLinks} referências locais, 6 edições, sem PDFs privados. Base: ${base || '/'}`);
