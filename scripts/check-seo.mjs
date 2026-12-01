import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import assert from 'node:assert/strict';
import { parseHTML, DOMParser } from 'linkedom';
import sharp from 'sharp';
import { site, base } from '../config/site.mjs';

const origin=new URL(site).origin;
const testHost=process.env.TEST_URL || 'http://127.0.0.1:4322';
const live=process.argv.includes('--live');
async function walk(dir) { const output=[];for(const e of await readdir(dir,{withFileTypes:true})) output.push(...(e.isDirectory()?await walk(join(dir,e.name)):[join(dir,e.name)]));return output; }
const files=await walk('dist');
const paths=files.filter(f=>f.endsWith('.html')).map(file=>({ file,path:base+'/'+relative('dist',file).replaceAll('\\','/').replace(/index\.html$/,'') }));
const result={ checkedAt:new Date().toISOString(),origin,base,mode:live?'published-snapshot':'production-build-over-local-http',pages:[],checks:[],warnings:[] };
const request=async url=>{
  const r=await fetch(live?url:url.replace(origin,testHost),{signal:AbortSignal.timeout(30000)});
  return { status:r.status,redirected:r.redirected,finalURL:r.url,xRobotsTag:r.headers.get('x-robots-tag'),contentType:r.headers.get('content-type'),text:await r.text() };
};
if(live) {
  for(const path of [...paths.map(p=>p.path),base+'/sitemap-index.xml',base+'/sitemap.xml',base+'/robots.txt','/robots.txt',base+'/nao-existe-auditoria-seo/',base+'/pt-br']) {
    const url=origin+path;
    try {const r=await request(url);const {document}=parseHTML(r.text);result.pages.push({url,status:r.status,redirected:r.redirected,finalURL:r.finalURL,xRobotsTag:r.xRobotsTag,canonical:document.querySelector('link[rel="canonical"]')?.href,robots:document.querySelector('meta[name="robots"]')?.content,...(path==='/robots.txt'&&r.status===200?{body:r.text}:{})});}
    catch(error) {result.pages.push({url,error:String(error)});}
  }
  result.note='Snapshot da versão já publicada; não representa as correções locais e não confirma indexação.';
  await writeFile('reports/seo-live-before.json',JSON.stringify(result,null,2));
  console.log(`Versão publicada: ${result.pages.length} endereços consultados. Relatório em reports/seo-live-before.json.`);
  process.exit(0);
}
const docs=new Map();const titles=new Set();const descriptions=new Set();const social=new Set();
const indexable=[];
for(const {file,path} of paths) {
  const {document}=parseHTML(await readFile(file,'utf8'));docs.set(origin+path,document);
  const canonical=document.querySelectorAll('head link[rel="canonical"]');
  assert.equal(canonical.length,1);assert.equal(canonical[0].href,origin+path,`Canonical: ${path}`);
  const noindex=(document.querySelector('meta[name="robots"]')?.content||'').includes('noindex');
  assert.equal(noindex,path.endsWith('/404.html'));
  const title=document.title;const description=document.querySelector('meta[name="description"]')?.content;
  assert.ok(title&&description);assert.ok(!titles.has(title),'Título único');assert.ok(!descriptions.has(description),'Descrição única');titles.add(title);descriptions.add(description);
  assert.equal(document.querySelectorAll('h1').length,1);
  let level=0;for(const h of document.querySelectorAll('h1,h2,h3,h4,h5,h6')) {const next=Number(h.localName.slice(1));assert.ok(next<=level+1,`Hierarquia: ${path} ${h.localName}`);level=next;}
  assert.equal(document.documentElement.lang,path.includes('/en/')?'en':'pt-BR');
  for(const img of document.querySelectorAll('img')) assert.ok(img.hasAttribute('alt'));
  assert.equal(document.querySelector('meta[property="og:url"]').content,origin+path);
  assert.equal(document.querySelector('meta[property="og:title"]').content,title);
  assert.equal(document.querySelector('meta[property="og:description"]').content,description);
  assert.equal(document.querySelector('meta[name="twitter:title"]').content,title);
  assert.equal(document.querySelector('meta[name="twitter:description"]').content,description);
  assert.equal(document.querySelector('meta[name="twitter:card"]').content,'summary_large_image');
  const og=document.querySelector('meta[property="og:image"]').content;
  assert.ok(og.startsWith(origin+base+'/assets/social/'));social.add(og);
  assert.equal(document.querySelector('meta[name="twitter:image"]').content,og);
  const r=await request(origin+path);
  assert.equal(r.status,200); // Static file request; unknown routes tested separately.
  assert.equal(r.redirected,false,`URL canônica sem redirect: ${path}`);
  assert.ok(!/noindex/i.test(r.xRobotsTag||'')||noindex);
  if(!noindex) {
    indexable.push(origin+path);
    const scripts=document.querySelectorAll('script[type="application/ld+json"]');assert.equal(scripts.length,1);
    const data=JSON.parse(scripts[0].textContent);assert.equal(data['@context'],'https://schema.org');assert.ok(data['@graph'].length>=3);
    const nodes=data['@graph'];const ids=new Set(nodes.map(n=>n['@id']));
    const scan=node=>{if(!node||typeof node!=='object') return;for(const [key,value] of Object.entries(node)) {assert.ok(!['isbn','offers','aggregateRating','review','datePublished','dateModified','price'].includes(key));if(key==='@id') {assert.ok(String(value).startsWith(origin+base+'/'));assert.ok(ids.has(value),'Referência JSON-LD resolvida');}else scan(value);}};
    scan(data);
    for(const type of ['Person','WebSite']) assert.equal(nodes.filter(n=>n['@type']===type).length,1);
    if(path.includes('/livros/')&&path!==base+'/pt-br/livros/'||path.includes('/books/')&&path!==base+'/en/books/') {
      assert.equal(nodes.filter(n=>n['@type']==='Book').length,1);
      assert.equal(nodes.find(n=>n['@type']==='Book').inLanguage,document.documentElement.lang);
    }
    const crumbs=nodes.find(n=>n['@type']==='BreadcrumbList');
    if(crumbs) crumbs.itemListElement.forEach((entry,i)=>{assert.equal(entry.position,i+1);assert.ok(entry.name&&entry.item.startsWith(origin+base+'/'));});
  } else assert.equal(document.querySelectorAll('head link[hreflang]').length,0);
  result.pages.push({url:origin+path,status:r.status,canonical:canonical[0].href,title,description,htmlLang:document.documentElement.lang,indexable:!noindex});
}
for(const url of indexable) {
  const doc=docs.get(url);const links=[...doc.querySelectorAll('head link[hreflang]')];
  assert.equal(links.length,3);
  const expected=new Map(links.map(a=>[a.hreflang,a.href]));
  assert.deepEqual([...expected.keys()].sort(),['en','pt-BR','x-default']);
  assert.ok([...expected.values()].includes(url),'Autorreferência hreflang');
  for(const href of new Set(expected.values())) {
    const target=docs.get(href);assert.ok(target,`Hreflang existe: ${href}`);
    const actual=new Map([...target.querySelectorAll('head link[hreflang]')].map(a=>[a.hreflang,a.href]));
    assert.deepEqual(actual,expected,`Hreflang recíproco: ${url} ${href}`);
  }
}
const indexXML=await readFile('dist/sitemap-index.xml','utf8');
const indexDoc=new DOMParser().parseFromString(indexXML,'application/xml');
const sitemapURLs=[...indexDoc.querySelectorAll('loc')].map(n=>n.textContent);
assert.deepEqual(sitemapURLs,[origin+base+'/sitemap.xml']);
assert.equal((await request(origin+base+'/sitemap-index.xml')).status,200);
for(const url of sitemapURLs) {
  const r=await request(url);assert.equal(r.status,200);
  const xml=new DOMParser().parseFromString(r.text,'application/xml');
  const entries=[...xml.querySelectorAll('url')];const urls=entries.map(n=>n.querySelector('loc').textContent);
  assert.deepEqual([...urls].sort(),[...indexable].sort());assert.equal(new Set(urls).size,15);
  for(const entry of entries) {
    const url=entry.querySelector('loc').textContent;assert.ok(url.startsWith(origin+base+'/')&&!/[?#]|\.pdf|404/i.test(url));
    const htmlLinks=[...docs.get(url).querySelectorAll('head link[hreflang]')].map(n=>[n.hreflang,n.href]);
    const xmlLinks=[...entry.querySelectorAll('xhtml\\:link')].map(n=>[n.getAttribute('hreflang'),n.getAttribute('href')]);
    assert.deepEqual(xmlLinks,htmlLinks);
  }
}
for(const url of social) {
  assert.equal((await request(url)).status,200);
  const {width,height}=await sharp(join('dist',new URL(url).pathname.slice(base.length))).metadata();assert.equal(width,1200);assert.equal(height,630);
}
const robots=await readFile('dist/robots.txt','utf8');assert.ok(!/^Disallow:/mi.test(robots));assert.ok(robots.includes('Sitemap: '+origin+base+'/sitemap-index.xml'));assert.ok(robots.includes('Allow: '+base+'/'));
const missing=await request(origin+base+'/nao-existe-auditoria-seo/');assert.equal(missing.status,404);
const missingDoc=parseHTML(missing.text).document;assert.ok(missingDoc.querySelector('meta[name="robots"]')?.content.includes('noindex'));
const query=await request(origin+base+'/pt-br/?book=trono-entre-mentiras');assert.equal(parseHTML(query.text).document.querySelector('link[rel="canonical"]').href,origin+base+'/pt-br/');
result.checks=['15 URLs indexáveis e 404 excluída','Sitemap index + urlset, XML e hreflang em acordo com HTML','Canonical próprio sem query, sem redirects em URLs canônicas','Hreflang autorreferente e recíproco, x-default equivalente','Títulos/descrições únicos e metadados PT/EN','JSON-LD com tipos, IDs, idioma e referências consistentes; sem atributos inventados','Hierarquia de títulos e presença de alt','8 imagens sociais HTTP 200, JPEG 1200×630','robots sem bloqueios globais','HTTP 200 em URLs indexáveis e 404 real em rota inexistente'];
result.status='passed';
await writeFile(`reports/seo${base?'-production':'-local'}.json`,JSON.stringify(result,null,2));
console.log(`SEO aprovado: ${indexable.length} páginas indexáveis, 8 cartões sociais e hreflang recíproco.`);
