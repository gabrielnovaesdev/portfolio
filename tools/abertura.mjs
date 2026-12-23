// Estabilidade da abertura: soma dos saltos de layout (CLS) e quem saltou, em várias aberturas de cada condição.
// "script atrasado" segura o JavaScript por 1,2 s: mostra de propósito o que aparece antes dele e torna o defeito repetível.
// Uso: node tools/abertura.mjs <url> [repetições] [pasta de imagens]
import { chromium } from 'playwright-core'; import fs from 'fs'; import { BRAVE } from './brave.mjs';
const [url, n = 5, pasta] = process.argv.slice(2), b = await chromium.launch({ executablePath: BRAVE, headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const TELAS = [[1440, 900], [1920, 1080], [1024, 768], [768, 1024], [390, 844], [360, 740], [320, 640], [844, 390]], COND = { normal: {}, 'script atrasado': { js: 1200 }, 'CPU 6x': { cpu: 6 }, 'rede lenta': { rede: 1 }, recarga: { recarga: 1 }, 'menos movimento': { js: 600, calmo: 1 } };
if (pasta) fs.mkdirSync(pasta, { recursive: true }); let pior = 0;
async function uma(w, h, o, foto) {
  const mob = w < 900 || h < 500, c = await b.newContext({ viewport: { width: w, height: h }, isMobile: mob, hasTouch: mob, reducedMotion: o.calmo ? 'reduce' : 'no-preference' }), p = await c.newPage(), cdp = await c.newCDPSession(p);
  if (o.cpu) await cdp.send('Emulation.setCPUThrottlingRate', { rate: o.cpu }); if (o.rede) { await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200e3, uploadThroughput: 90e3 }); }
  if (o.js) await p.route(/assets\/main.*\.js/, async (r) => { await new Promise((q) => setTimeout(q, o.js)); r.continue(); });
  await p.addInitScript(() => { window.__c = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) __c.push([+e.value.toFixed(4), Math.round(e.startTime), e.sources.slice(0, 3).map((s) => { const r = (x) => [x.x, x.y, x.width, x.height].map(Math.round).join(','); return `${s.node?.className || s.node?.nodeName} ${r(s.previousRect)} > ${r(s.currentRect)}`; })]); })).observe({ type: 'layout-shift', buffered: true }); });
  if (foto) { p.goto(url).catch(() => {}); await p.waitForTimeout(900); await p.screenshot({ path: `${foto}-1antes.jpg`, type: 'jpeg', quality: 70 }); await p.waitForTimeout(500); await p.screenshot({ path: `${foto}-2durante.jpg`, type: 'jpeg', quality: 70 }); await p.waitForTimeout(3600); await p.screenshot({ path: `${foto}-3depois.jpg`, type: 'jpeg', quality: 70 }); }
  else { await p.goto(url, { waitUntil: 'commit' }); if (o.recarga) { await p.waitForTimeout(1800); await p.reload({ waitUntil: 'commit' }); } await p.waitForTimeout(o.rede ? 7000 : o.cpu ? 4500 : 3000 + (o.js || 0)); }
  const s = await p.evaluate(() => __c); await c.close(); return s;
}
for (const [cond, o] of Object.entries(COND)) (await Promise.all(TELAS.map(async ([w, h]) => {
  const rs = []; for (let i = 0; i < +n; i++) rs.push(await uma(w, h, o)); const cls = rs.map((s) => +s.reduce((a, x) => a + x[0], 0).toFixed(4)), m = Math.max(...cls), qual = rs[cls.indexOf(m)].sort((a, b) => b[0] - a[0])[0]; pior = Math.max(pior, m);
  return `${cond.padEnd(16)} ${`${w}x${h}`.padEnd(10)} CLS máx ${m}  [${cls.join(' ')}]${m > .001 ? '  ' + qual[2].join(' | ') : ''}`;
}))).forEach((l) => console.log(l));
if (pasta) await Promise.all(TELAS.map(([w, h]) => uma(w, h, { js: 1100 }, `${pasta}/${w}`)));
console.log(`pior de todas: ${pior}`); await b.close();
