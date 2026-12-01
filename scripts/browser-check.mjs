import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { mkdir, writeFile, access } from 'node:fs/promises';
const host = process.env.TEST_URL || 'http://127.0.0.1:4321';
const base = (process.env.BASE_PATH || '').replace(/\/$/, '');
const candidates = [process.env.BROWSER_PATH, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].filter(Boolean);
let executablePath;
for (const p of candidates) { try { await access(p); executablePath = p; break; } catch {} }
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
await mkdir('reports/screenshots', { recursive: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1050 }, reducedMotion: 'reduce' });
const page = await context.newPage(); const errors = []; const broken = [];
page.on('pageerror', e => errors.push(e.message));
page.on('response', res => { if (res.status() >= 400 && res.url().startsWith(host) && !(res.status() === 404 && new URL(res.url()).pathname.endsWith('/404.html'))) broken.push(`${res.status()} ${res.url()}`); });
const result = { themes: [], widths: [], accessibility: [], checks: [] };
async function ready() { if (await page.locator('[data-carousel]').count()) await page.locator('[data-controls]').waitFor({ state: 'visible' }); }
async function navigate(url) { await page.goto(url); await ready(); }
async function screenshot(path) {
  await page.evaluate(async () => {
    document.activeElement?.blur();
    // Decode lazy artwork before capturing a full-page evidence image.
    document.querySelectorAll('img[loading="lazy"]').forEach(img => img.loading = 'eager');
    await Promise.all([...document.images].map(img => img.decode().catch(() => {})));
    await document.fonts.ready;
    window.scrollTo(0, 0);
  });
  await page.screenshot({ path, fullPage: true });
}
async function noOverflow() { assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `Sem overflow em ${page.url()}`); }
async function axe(label) {
  const findings = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  result.accessibility.push({ page: label, violations: findings.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => n.target) })) });
  assert.equal(findings.violations.length, 0, `${label}: ${findings.violations.map(v => v.id).join(', ')}`);
}
try {
  await navigate(`${host}${base}/pt-br/`);
  for (const [i, theme] of ['root', 'throne', 'fox'].entries()) {
    await page.locator(`[data-dot="${i}"]`).click();
    assert.equal(await page.locator('html').getAttribute('data-theme'), `theme-${theme}`);
    assert.equal(await page.locator('[data-slide]:visible').count(), 1);
    await screenshot(`reports/screenshots/home-${theme}-desktop.png`);
    await axe(`home-${theme}`); await noOverflow(); result.themes.push(theme);
  }
  // Retain the active book across language and home reloads.
  await page.locator('[data-language-switch]').click();
  await ready();
  assert.ok(page.url().includes('/en/?book=o-misterio-do-raposinho'));
  assert.equal(await page.locator('[data-slide]:visible h2').textContent(), "The Little Fox's Mystery");
  await page.reload(); await ready(); assert.equal(await page.locator('html').getAttribute('data-theme'), 'theme-fox');
  await page.locator('[data-next]').focus(); await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'theme-root');
  await page.keyboard.press('Enter'); assert.equal(await page.locator('html').getAttribute('data-theme'), 'theme-throne');
  result.checks.push('Carrossel manual, teclado, idioma e estado após recarregamento');
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 950 });
    await navigate(`${host}${base}/pt-br/`);
    for (const i of [0, 1, 2]) { await page.locator(`[data-dot="${i}"]`).click(); await noOverflow(); }
    result.widths.push(width);
    if (width === 390) for (const [i, theme] of ['root', 'throne', 'fox'].entries()) { await page.locator(`[data-dot="${i}"]`).click(); await screenshot(`reports/screenshots/home-${theme}-mobile.png`); await axe(`home-${theme}-mobile`); }
  }
  // Synthetic touch events exercise the same swipe handlers as a finger gesture.
  await page.locator('[data-carousel]').evaluate(el => {
    const touch = (x, y) => new Touch({ identifier: 0, target: el, clientX: x, clientY: y });
    el.dispatchEvent(new TouchEvent('touchstart', { changedTouches: [touch(280, 200)] }));
    el.dispatchEvent(new TouchEvent('touchend', { changedTouches: [touch(100, 205)] }));
  });
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'theme-root');
  result.checks.push('Gesto de toque horizontal');
  for (const [lang, slugs] of [['pt-br', ['raiz-da-carne', 'trono-entre-mentiras', 'o-misterio-do-raposinho']], ['en', ['root-of-flesh', 'throne-among-lies', 'the-little-foxs-mystery']]]) {
    for (const slug of slugs) {
      await navigate(`${host}${base}/${lang}/${lang === 'en' ? 'books' : 'livros'}/${slug}/`);
      assert.equal(await page.locator('h1').count(), 1); await axe(slug);
      for (const width of [320, 390, 1440]) { await page.setViewportSize({ width, height: 1000 }); await noOverflow(); }
      if (lang === 'pt-br') await screenshot(`reports/screenshots/${slug}-desktop.png`);
      const expected = await page.locator('[data-language-switch]').getAttribute('href');
      await page.locator('[data-language-switch]').click(); assert.ok(page.url().endsWith(expected));
    }
    for (const section of lang === 'en' ? ['books', 'about', 'contact'] : ['livros', 'sobre', 'contato']) { await navigate(`${host}${base}/${lang}/${section}/`); await noOverflow(); await axe(`${lang}-${section}`); }
  }
  await navigate(`${host}${base}/`); await axe('entrada'); await navigate(`${host}${base}/404.html`); await axe('404');
  // No automatic advancement after interaction; reduced motion removes transitions.
  await navigate(`${host}${base}/pt-br/?book=trono-entre-mentiras`);
  assert.equal(await page.locator('.scene').first().evaluate(el => getComputedStyle(el).transitionDuration), '0s');
  await page.waitForTimeout(1200); assert.equal(await page.locator('html').getAttribute('data-theme'), 'theme-throne');
  const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 950 } });
  const staticPage = await nojs.newPage(); await staticPage.goto(`${host}${base}/pt-br/`);
  assert.equal(await staticPage.locator('.slide:visible').count(), 3); assert.equal(await staticPage.locator('.slide h2').count(), 3);
  assert.equal(await staticPage.locator('.carousel-controls:visible').count(), 0);
  await staticPage.screenshot({ path: 'reports/screenshots/sem-javascript-mobile.png', fullPage: true }); await nojs.close();
  assert.deepEqual(errors, []); assert.deepEqual(broken, []);
  result.checks.push('Seis páginas individuais e alternância equivalente', 'Entrada, catálogo, autor, contato e 404', 'Sem cortes horizontais em desktop e mobile', 'Movimento reduzido', 'Conteúdo e navegação sem JavaScript', 'Nenhum erro JavaScript ou recurso local ausente');
  result.status = 'passed';
} catch (error) { result.status = 'failed'; result.error = String(error); throw error; }
finally { result.errors = errors; result.broken = broken; result.base = base || '/'; await writeFile(`reports/browser${base ? '-subpath' : ''}.json`, JSON.stringify(result, null, 2)); await browser.close(); }
console.log('Verificações de navegador concluídas. Evidências em reports/.');
