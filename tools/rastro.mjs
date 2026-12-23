// Tarefas longas de cada processo durante uma passada de rolagem, com a posição da página. Uso: node tools/rastro.mjs <url> <arquivo.json> [mínimo ms] [celular]
import { chromium } from 'playwright-core'; import { BRAVE } from './brave.mjs'; import fs from 'fs';
const [url, f, min = 40, cel] = process.argv.slice(2), b = await chromium.launch({ executablePath: BRAVE, headless: false, args: ['--window-position=0,0'] }), p = await (await b.newContext(cel ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1440, height: 900 } })).newPage();
if (cel) await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: 4 }); await p.goto(url); await p.waitForTimeout(5000); await p.mouse.move(cel ? 195 : 720, 450);
await b.startTracing(p, { path: f, categories: ['devtools.timeline', 'toplevel', 'gpu', 'blink.user_timing', 'cc', 'viz', 'disabled-by-default-devtools.timeline', 'disabled-by-default-v8.cpu_profiler'] });
await p.evaluate(() => { let l = performance.now(); const t = (n) => { if (n - l > 45) performance.mark(`lento ${Math.round(n - l)}ms @${(scrollY / innerHeight).toFixed(2)}`); l = n; requestAnimationFrame(t); }; requestAnimationFrame(t); });
const t0 = Date.now(); let i = 0; while (Date.now() - t0 < (cel ? 5500 : 11000)) { await p.mouse.wheel(0, 120); if (i++ % 3 === 0 && !cel) await p.mouse.move(720 + Math.sin(i / 9) * 430, 450 + Math.cos(i / 7) * 160); await p.waitForTimeout(24); }
await b.stopTracing(); await b.close();
const { traceEvents: ev } = JSON.parse(fs.readFileSync(f, 'utf8')), nome = {}; for (const e of ev) if (e.name === 'thread_name') nome[`${e.pid}:${e.tid}`] = e.args.name;
const T0 = Math.min(...ev.filter((e) => e.ts > 0).map((e) => e.ts).slice(0, 1)), S = (t) => ((t - T0) / 1e6).toFixed(2); const X = ev.filter((e) => e.ph === 'X' && e.dur > min * 1000 && !/ThreadPool.*Wait|SleepUntil/.test(e.name));
for (const m of ev.filter((e) => /^lento/.test(e.name))) console.log(S(m.ts), m.name);
console.log('---'); for (const e of X.sort((a, b2) => a.ts - b2.ts).slice(0, 90)) console.log(S(e.ts), Math.round(e.dur / 1000) + 'ms', nome[`${e.pid}:${e.tid}`], e.name, JSON.stringify(e.args).slice(0, 170));
