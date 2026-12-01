import { chromium } from '@playwright/test';
import { access,writeFile } from 'node:fs/promises';
const host=process.env.TEST_URL || 'http://127.0.0.1:4322';
const base=(process.env.BASE_PATH || '/biblioteca_do_autor_francisco_ungaro_neto').replace(/\/$/,'');
let executablePath;
for(const path of [process.env.BROWSER_PATH,'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].filter(Boolean)) {try{await access(path);executablePath=path;break;}catch{}}
const browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{})});
const result={checkedAt:new Date().toISOString(),environment:'Edge headless local, cold cache, mobile 4× CPU / 1.6 Mbps / 150ms latency; desktop unthrottled',limitations:'Amostras de laboratório, uma execução por rota e largura. Não são dados CrUX nem certificam Core Web Vitals reais ou INP.',samples:[]};
try{
for(const width of [390,1440]) for(const route of ['/pt-br/','/pt-br/livros/raiz-da-carne/','/pt-br/livros/trono-entre-mentiras/','/pt-br/livros/o-misterio-do-raposinho/']) {
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
  await context.addInitScript(()=>{
    window.__metrics={lcp:0,shifts:[],events:[]};
    new PerformanceObserver(list=>{for(const e of list.getEntries()) window.__metrics.lcp=e.startTime;}).observe({type:'largest-contentful-paint',buffered:true});
    new PerformanceObserver(list=>{for(const e of list.getEntries()) if(!e.hadRecentInput) window.__metrics.shifts.push({time:e.startTime,value:e.value});}).observe({type:'layout-shift',buffered:true});
    new PerformanceObserver(list=>{for(const e of list.getEntries()) if(e.interactionId) window.__metrics.events.push(e.duration);}).observe({type:'event',buffered:true,durationThreshold:16});
  });
  const page=await context.newPage();const cdp=await context.newCDPSession(page);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  if(width===390){await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1600000/8,uploadThroughput:750000/8});}
  await page.goto(host+base+route,{waitUntil:'networkidle'});await page.waitForTimeout(1200);
  const before=await page.evaluate(()=>{
    const m=window.__metrics;let max=0,score=0,start=0,last=0;
    for(const s of m.shifts){if(s.time-last>1000||s.time-start>5000){score=0;start=s.time;}score+=s.value;max=Math.max(max,score);last=s.time;}
    const resources=performance.getEntriesByType('resource');
    return {lcpMs:Math.round(m.lcp),cls:Number(max.toFixed(4)),sceneDownloads:resources.filter(r=>/\/(root|throne|fox)-v2-(1600|800)\.webp$/.test(r.name)).map(r=>({url:r.name,bytes:r.encodedBodySize})),transferredBytes:resources.reduce((sum,r)=>sum+r.transferSize,0)};
  });
  const start=performance.now();
  if(await page.locator('[data-next]').count()) await page.locator('[data-next]').click();else await page.locator('.excerpt-card summary,.sample-gallery a').first().focus();
  const interactionRoundTripMs=Math.round(performance.now()-start);
  await page.waitForTimeout(100);
  result.samples.push({route,width,...before,interactionRoundTripMs,eventDurationsMs:await page.evaluate(()=>window.__metrics.events)});
  await context.close();
}
}finally{await browser.close();await writeFile('reports/performance-seo-lab.json',JSON.stringify(result,null,2));}
console.log('8 amostras de desempenho coletadas; resultados em reports/performance-seo-lab.json.');
