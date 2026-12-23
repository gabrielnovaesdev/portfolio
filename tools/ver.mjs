// Capturas no Brave. Uso: node tools/ver.mjs <pasta> <larg>x<alt> <alvo> [alvo...]
// alvo: número (alturas de tela), "#id", "m:x,y" move o mouse, "c:seletor" clica, "js:expressão"; "@ms" no fim espera.
import { chromium } from 'playwright-core'; import fs from 'fs'; import { BRAVE } from './brave.mjs';
const [out, size, ...targets] = process.argv.slice(2), [w, h] = size.split('x').map(Number), E = process.env, mobile = w < 900 || !!E.TOQUE;
const url = (E.URL_ || 'http://127.0.0.1:5180/') + '?lang=' + (E.L || 'pt') + (E.Q || ''); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: BRAVE, headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: mobile, isMobile: mobile, deviceScaleFactor: +(E.DPR || (mobile ? 2 : 1)), reducedMotion: E.RM ? 'reduce' : 'no-preference', colorScheme: E.TEMA || 'light', javaScriptEnabled: !E.SEMJS });
await c.route(/web3forms/, (r) => r.fulfill({ json: { success: true } })); const p = await c.newPage(), errs = [];
p.on('console', (m) => ['error', 'warning'].includes(m.type()) && errs.push(m.text().slice(0, 300))); p.on('pageerror', (e) => errs.push('PAGE ' + e.message + (e.stack || '').split('\n')[1]));
await p.goto(url); if (!E.SEMJS && !E.RAPIDO) await p.waitForFunction(() => document.querySelector('.retrato.vivo'), null, { timeout: 8000 }).catch(() => errs.push('retrato sem vida')); await p.waitForTimeout(700); let k = 0;
for (let t of targets) {
  let wait = 700; const at = t.match(/@(\d+)$/); if (at) { wait = +at[1]; t = t.replace(/@\d+$/, ''); }
  if (t.startsWith('m:')) { const [x, y] = t.slice(2).split(',').map(Number); await p.mouse.move(x, y, { steps: 6 }); } else if (t.startsWith('c:')) await p.click(t.slice(2)).catch((e) => errs.push(e.message.slice(0, 120))); else if (t.startsWith('k:')) await p.keyboard.press(t.slice(2));
  else if (t.startsWith('js:')) await p.evaluate(t.slice(3)); else if (!E.SEMJS || !t.startsWith('#')) await p.evaluate((v) => { const y = v.startsWith('#') ? document.querySelector(v).getBoundingClientRect().top + scrollY : +v * innerHeight, l = window.__p?.lenis; l ? l.scrollTo(y, { immediate: true, force: true }) : scrollTo({ top: y, behavior: 'instant' }); }, t);
  await p.waitForTimeout(wait); await p.screenshot({ path: `${out}/${String(k++).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 84 });
}
console.log([...new Set(errs)].slice(0, 12).join('\n') || 'sem erros', '| sobra', await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), '| telas', await p.evaluate(() => (document.documentElement.scrollHeight / innerHeight).toFixed(1)), await p.evaluate(() => document.documentElement.className)); await b.close();
