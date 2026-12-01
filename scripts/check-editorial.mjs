import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { readFile, writeFile, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const host=process.env.TEST_URL || 'http://127.0.0.1:4321';
const base=(process.env.BASE_PATH || '').replace(/\/$/,'');
const profile=JSON.parse(await readFile('src/content/autor.json','utf8'));
const data=JSON.parse(await readFile('src/content/amostras_autorizadas.json','utf8'));
const manifest=JSON.parse(await readFile('src/content/amostras-manifesto.json','utf8'));
const catalog=JSON.parse(await readFile('src/content/catalogo_bilingue.json','utf8'));
let executablePath;
for(const path of [process.env.BROWSER_PATH,'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].filter(Boolean)){try{await access(path);executablePath=path;break;}catch{}}
const browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{})});
const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
const page=await context.newPage();const result={biography:[],contact:[],excerpts:[],coloring:[]};
const errors=[];page.on('pageerror',e=>errors.push(e.message));
async function noOverflow(){assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}
async function axe(){const r=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();assert.equal(r.violations.length,0,r.violations.map(v=>v.id+': '+v.nodes.map(n=>n.target)).join(', '));}
try{
 for(const lang of ['pt','en']){
  const prefix=lang==='pt'?'pt-br':'en';
  await page.goto(`${host}${base}/${prefix}/${lang==='pt'?'sobre':'about'}/`);
  for(const p of profile[lang].paragraphs)assert.ok((await page.locator('main').textContent()).includes(p));
  for(const width of [320,390,1440]){await page.setViewportSize({width,height:1000});await noOverflow();await axe();}
  result.biography.push(lang);
  await page.goto(`${host}${base}/${prefix}/${lang==='pt'?'contato':'contact'}/`);
  assert.equal(await page.locator(`a[href="mailto:${profile.email}"]`).count(),2);
  for(const width of [320,390,1440]){await page.setViewportSize({width,height:1000});await noOverflow();await axe();}
  await page.screenshot({path:`reports/screenshots/contato-autorizado-${lang}.png`,fullPage:true});
  result.contact.push(lang);
  for(const [id,book]of Object.entries(catalog.books)){
   const path=`/${prefix}/${lang==='pt'?'livros':'books'}/${book[lang].slug}/`;
   await page.goto(host+base+path);
   const sample=data.books[id][lang];
   if(sample.excerpts){
    const cards=page.locator('.excerpt-card');assert.equal(await cards.count(),2);
    for(let i=0;i<2;i++){
     await cards.nth(i).locator('summary').click();assert.ok(await cards.nth(i).getAttribute('open')!==null);
     assert.deepEqual(await cards.nth(i).locator('.excerpt-content p').allTextContents(),sample.excerpts[i].paragraphs);
    }
    for(const width of [320,390,1440]){await page.setViewportSize({width,height:1000});await noOverflow();await axe();}
    await page.locator('.samples-section').screenshot({path:`reports/screenshots/trechos-${id}-${lang}.png`});
    await cards.first().locator('summary').focus();await page.keyboard.press('Enter');assert.equal(await cards.first().getAttribute('open'),null);
    result.excerpts.push({book:id,lang,count:2});
   }else{
    assert.equal(await page.locator('.sample-gallery figure').count(),3);
    await page.locator('.sample-gallery').scrollIntoViewIfNeeded();
    await page.evaluate(async()=>{document.querySelectorAll('.sample-gallery img').forEach(img=>img.loading='eager');await Promise.all([...document.querySelectorAll('.sample-gallery img')].map(img=>img.decode()));});
    for(const width of [320,390,1440]){await page.setViewportSize({width,height:1000});await noOverflow();await axe();}
    const download=await page.locator('a[download]').getAttribute('href');
    const response=await context.request.get(host+download);assert.equal(response.status(),200);
    const bytes=await response.body();const expected=manifest.pdfs.find(p=>download.endsWith(p.path));assert.ok(expected);
    assert.equal(createHash('sha256').update(bytes).digest('hex'),expected.sha256);
    assert.equal(response.headers()['content-type'].split(';')[0],'application/pdf');
    await page.locator('.samples-section').screenshot({path:`reports/screenshots/amostra-raposinho-${lang}.png`});
    const popupPromise=page.waitForEvent('popup');await page.locator('.sample-gallery a').first().click();const popup=await popupPromise;await popup.waitForLoadState();assert.ok(popup.url().includes('raposinho-p4-full.jpg'));await popup.close();
    result.coloring.push({lang,pages:3,downloadVerified:true});
   }
  }
 }
 const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:1000}});const staticPage=await nojs.newPage();
 await staticPage.goto(`${host}${base}/pt-br/livros/raiz-da-carne/`);await staticPage.locator('.excerpt-card summary').first().click();assert.equal(await staticPage.locator('.excerpt-card[open]').count(),1);await nojs.close();
 assert.deepEqual(errors,[]);result.status='passed';
}catch(error){result.status='failed';result.error=String(error);throw error;}
finally{await writeFile(`reports/editorial${base?'-subpath':''}.json`,JSON.stringify(result,null,2));await browser.close();}
console.log('Biografia, e-mail, oito recortes e duas amostras de três páginas: verificados.');
