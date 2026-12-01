import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { access, mkdir, writeFile } from 'node:fs/promises';
const host = process.env.TEST_URL || 'http://127.0.0.1:4321';
const base = (process.env.BASE_PATH || '').replace(/\/$/, '');
let executablePath;
for (const path of [process.env.BROWSER_PATH, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].filter(Boolean)) { try { await access(path); executablePath = path; break; } catch {} }
const browser = await chromium.launch({ headless:true, ...(executablePath ? { executablePath } : {}) });
const context = await browser.newContext({ viewport:{ width:1440,height:900 }, reducedMotion:'reduce' });
const page = await context.newPage();
const result = { language:[], scrolling:[], institutional:[] };
await mkdir('reports/screenshots', { recursive:true });
async function ready(path) {
  await page.goto(host + base + path);
  if (await page.locator('[data-carousel]').count()) await page.locator('[data-controls]').waitFor({ state:'visible' });
  await page.evaluate(async () => { document.querySelectorAll('img').forEach(img=>img.loading='eager'); await Promise.all([...document.images].map(img=>img.decode().catch(()=>{}))); await document.fonts.ready; });
}
try {
  // 1. The visible language is the current one; the link still changes languages.
  for (const [path, current, htmlLang, target] of [
    ['/pt-br/', 'PT-BR', 'pt-BR', '/en/'], ['/en/', 'EN', 'en', '/pt-br/'],
    ['/pt-br/livros/o-misterio-do-raposinho/', 'PT-BR', 'pt-BR', '/en/books/the-little-foxs-mystery/'],
    ['/en/books/the-little-foxs-mystery/', 'EN', 'en', '/pt-br/livros/o-misterio-do-raposinho/'],
  ]) {
    await ready(path);
    const toggle = page.locator('[data-language-switch]');
    assert.equal((await toggle.textContent()).trim(), current);
    assert.equal(await page.locator('html').getAttribute('lang'), htmlLang);
    assert.ok((await toggle.getAttribute('href')).split('?')[0].endsWith(target));
    assert.ok((await toggle.getAttribute('aria-label')).includes(current));
    await toggle.click();
    if (await page.locator('[data-carousel]').count()) await page.locator('[data-controls]').waitFor({ state:'visible' });
    assert.equal((await page.locator('[data-language-switch]').textContent()).trim(), current === 'EN' ? 'PT-BR' : 'EN');
    result.language.push({ path, indicator:current, switched:true });
  }
  // 2. Each element keeps its document position when the page scrolls.
  for (const [prefix, slugs] of [
    ['/pt-br/livros/', ['raiz-da-carne','trono-entre-mentiras','o-misterio-do-raposinho']],
    ['/en/books/', ['root-of-flesh','throne-among-lies','the-little-foxs-mystery']],
  ]) for (const slug of slugs) {
    await ready(prefix+slug+'/');
    for (const width of [390,1440,1920]) {
      await page.setViewportSize({ width,height:900 });
      await page.evaluate(()=>window.scrollTo({ top:0,behavior:'instant' }));
      const before = await page.locator('.story-art,.expect-panel,.beyond,.genre-ribbon').evaluateAll(els=>els.map(el=>({ name:el.className, top:el.getBoundingClientRect().top+scrollY, position:getComputedStyle(el).position })));
      await page.evaluate(()=>window.scrollTo({ top:700,behavior:'instant' }));
      const after = await page.locator('.story-art,.expect-panel,.beyond,.genre-ribbon').evaluateAll(els=>els.map(el=>({ top:el.getBoundingClientRect().top+scrollY })));
      before.forEach((el,i)=>{ assert.ok(!['sticky','fixed'].includes(el.position), `${slug}: ${el.name}`); assert.ok(Math.abs(el.top-after[i].top)<1, `${slug}: deslocamento independente de ${el.name}`); });
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    }
    result.scrolling.push({ page:slug, widths:[390,1440,1920], stable:true });
  }
  // 3. Institutional pages have their own scene and matching metadata in both languages.
  for (const path of ['/pt-br/sobre/','/pt-br/contato/','/en/about/','/en/contact/']) {
    await ready(path);
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'theme-library');
    assert.equal(await page.locator('.scene-library').count(),1);
    assert.equal(await page.locator('.scene-root').count(),0);
    assert.ok((await page.locator('meta[property="og:image"]').getAttribute('content')).endsWith(`/social/library-${path.startsWith('/pt-br/') ? 'pt' : 'en'}.jpg`));
    for (const width of [320,390,1440]) {
      await page.setViewportSize({ width,height:900 });
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollHeight <= Math.max(innerHeight,document.querySelector('footer').getBoundingClientRect().bottom+scrollY)+2), 'Sem espaço vazio adicional após o rodapé institucional');
      const findings=await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
      assert.equal(findings.violations.length,0,findings.violations.map(v=>v.id).join(', '));
    }
    await page.screenshot({ path:`reports/screenshots/institucional-${path.split('/').filter(Boolean).join('-')}.png`,fullPage:true });
    result.institutional.push({ path, theme:'theme-library', accessibility:'passed' });
  }
  result.status='passed';
} catch(error) { result.status='failed';result.error=String(error);throw error; }
finally { await writeFile(`reports/correcoes${base ? '-subpath' : ''}.json`,JSON.stringify(result,null,2)); await browser.close(); }
console.log('Idioma, estabilidade durante a rolagem e tema institucional: aprovados.');
