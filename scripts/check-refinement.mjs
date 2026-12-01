import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { access, readdir, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

const host = process.env.TEST_URL || 'http://127.0.0.1:4321';
const base = (process.env.BASE_PATH || '').replace(/\/$/, '');
let executablePath;
for (const candidate of [process.env.BROWSER_PATH, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].filter(Boolean)) {
  try { await access(candidate); executablePath = candidate; break; } catch {}
}
async function pages(dir = 'dist') {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes:true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) result.push(...await pages(path));
    else if (entry.name.endsWith('.html')) result.push(relative('dist', path).replaceAll('\\', '/').replace(/index\.html$/, ''));
  }
  return result;
}
const browser = await chromium.launch({ headless:true, ...(executablePath ? { executablePath } : {}) });
const result = { routes:[], themes:[], checks:[] };
try {
  const page = await browser.newPage({ reducedMotion:'reduce' });
  for (const width of [390,1440]) {
    await page.setViewportSize({ width,height:900 });
    for (const route of await pages()) {
      await page.goto(`${host}${base}/${route}`);
      if (await page.locator('[data-carousel]').count()) await page.locator('[data-controls]').waitFor({ state:'visible' });
      await page.evaluate(async () => {
        document.querySelectorAll('img').forEach(img => img.loading = 'eager');
        await Promise.all([...document.images].map(img => img.decode().catch(() => {})));
        await document.fonts.ready;
        scrollTo({ top:0,behavior:'instant' });
      });
      const before = await page.locator('.scenery').boundingBox();
      assert.equal(await page.locator('.scenery').evaluate(el => getComputedStyle(el).position), 'fixed');
      await page.evaluate(() => scrollTo({ top:document.documentElement.scrollHeight,behavior:'instant' }));
      const after = await page.locator('.scenery').boundingBox();
      assert.ok(Math.abs(before.y-after.y)<1 && after.y===0, `Cenário imóvel: ${route} ${width}`);
      assert.ok(after.height>=900 && after.width>=width, 'Cenário cobre a janela');
      const layout = await page.evaluate(() => {
        const footer = document.querySelector('footer');
        const rect = footer.getBoundingClientRect();
        const scene = [...document.querySelectorAll('.scene')].find(el => getComputedStyle(el).opacity==='1');
        return { tail:document.documentElement.scrollHeight-(rect.bottom+scrollY), bottom:rect.bottom, overflow:document.documentElement.scrollWidth-innerWidth, footerPosition:getComputedStyle(footer).position, background:scene && getComputedStyle(scene).backgroundImage };
      });
      assert.ok(Math.abs(layout.tail)<=2, `Sem vazio após rodapé: ${route} ${width} (${layout.tail})`);
      assert.ok(layout.bottom>=898, 'Páginas curtas preenchem a janela');
      assert.ok(layout.overflow<=1, 'Sem corte horizontal');
      assert.ok(!['absolute','fixed'].includes(layout.footerPosition), 'Rodapé no fluxo normal');
      assert.ok(layout.background && layout.background!=='none', 'Arte presente até o fim da página');
      result.routes.push({ route:'/'+route,width,passed:true });
    }
  }
  await page.goto(`${host}${base}/pt-br/`);
  await page.locator('[data-controls]').waitFor({ state:'visible' });
  await page.emulateMedia({ reducedMotion:'no-preference' });
  for (const [i,theme] of ['root','throne','fox'].entries()) {
    await page.locator(`[data-dot="${i}"]`).click();
    await page.waitForTimeout(750);
    const active = page.locator(`.scene-${theme}`);
    assert.equal(await active.evaluate(el => getComputedStyle(el).opacity),'1');
    assert.equal(await active.evaluate(el => getComputedStyle(el).backgroundSize),'cover');
    assert.notEqual(await active.evaluate(el => getComputedStyle(el).transitionDuration),'0s');
    await page.evaluate(() => scrollTo({ top:document.documentElement.scrollHeight,behavior:'instant' }));
    await page.screenshot({ path:`reports/screenshots/refino-fim-${theme}.png` });
    result.themes.push(theme);
  }
  const nojs = await browser.newPage({ javaScriptEnabled:false,viewport:{ width:390,height:844 } });
  await nojs.goto(`${host}${base}/en/`);
  assert.equal(await nojs.locator('.slide:visible').count(),3);
  assert.equal(await nojs.locator('.scenery').evaluate(el=>getComputedStyle(el).position),'fixed');
  const noObserver = await browser.newPage();
  await noObserver.addInitScript(() => { delete window.IntersectionObserver; });
  await noObserver.goto(`${host}${base}/pt-br/`);
  assert.ok(await noObserver.locator('.catalog-section').isVisible());
  result.checks.push('Cenário fixo e sem vazio após o rodapé em todas as rotas', 'Troca manual e transição dos três temas', 'Fallback sem JavaScript e sem IntersectionObserver');
  result.status='passed';
} catch (error) { result.status='failed';result.error=String(error);throw error; }
finally { await writeFile(`reports/refinement${base ? '-subpath' : ''}.json`,JSON.stringify(result,null,2));await browser.close(); }
console.log(`Refinamento aprovado: ${result.routes.length} combinações de rota e largura; três temas.`);
