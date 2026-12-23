// Mede só a travessia dos óculos (seção "Agora veja do meu jeito"), no Brave visível, com a roda do mouse.
// primeira = perfil novo, sem nada em cache; volta = rolar de volta pela mesma seção; quente = passar por ela de novo.
// Uso: node tools/entrada.mjs <url> [largura altura] [cpu] [direto]   (direto = chega por salto, sem a pausa que prepara a cena)
import { chromium } from 'playwright-core'; import os from 'os'; import fs from 'fs'; import path from 'path'; import { BRAVE } from './brave.mjs';
const OCULTO = !!process.env.OCULTO;   // OCULTO=1 mede sem abrir janela: repete as condições de uma auditoria automática
const [url, w = 1440, h = 900, cpu = 1, direto] = process.argv.slice(2), mob = +w < 900, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ent-'));
const c = await chromium.launchPersistentContext(dir, { executablePath: BRAVE, headless: OCULTO, args: OCULTO ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--window-position=0,0'], viewport: { width: +w, height: +h }, isMobile: mob, hasTouch: mob, deviceScaleFactor: mob ? 2 : 1 }), p = await c.newPage();
if (cpu > 1) await (await c.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: +cpu });
const erros = []; p.on('pageerror', (e) => erros.push(e.message)); await p.goto(url); await p.waitForTimeout(direto ? 1500 : 5000); await p.mouse.move(w / 2, h / 2);
await p.evaluate(() => { window.__l = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => __l.push(Math.round(e.duration)))).observe({ type: 'longtask' }); const s = document.querySelector('#reel'); window.__t = s.getBoundingClientRect().top + scrollY; window.__a = s.offsetHeight; scrollTo({ top: __t - innerHeight * 1.6, behavior: 'instant' }); });
await p.waitForTimeout(700);
const r1 = (x) => +x.toFixed(1), passa = async (nome, dy) => {
  await p.evaluate(() => { __l.length = 0; window.__f = []; window.__on = true; let l = performance.now(); const t = (n) => { __f.push([n - l, scrollY]); l = n; if (__on) requestAnimationFrame(t); }; requestAnimationFrame(t); });
  const fim = await p.evaluate((d) => d > 0 ? __t + __a : __t - innerHeight * 1.6, dy), t0 = Date.now();
  for (let i = 0; Date.now() - t0 < 12000; i++) { await p.mouse.wheel(0, dy); await p.waitForTimeout(24); if (i % 6 === 0 && await p.evaluate(([f, d]) => d > 0 ? scrollY >= f : scrollY <= f, [fim, dy])) break; }
  const { f, l } = await p.evaluate(() => { __on = false; return { f: __f.slice(3), l: [...__l] }; }), d = f.map((x) => x[0]).sort((a, b) => a - b), q = (x) => d[Math.min(d.length - 1, Math.floor(d.length * x))], s = d.slice(Math.floor(d.length * .99)), m = f.reduce((a, b) => b[0] > a[0] ? b : a);
  return { passada: nome, quadros: d.length, p50: r1(q(.5)), p95: r1(q(.95)), p99: r1(q(.99)), fps1pct: r1(1000 / (s.reduce((a, b) => a + b, 0) / s.length)), acima33: d.filter((x) => x > 33.4).length, pior: `${m[0].toFixed(0)}ms@y${Math.round(m[1])}`, longas: l };
};
const saida = [await passa('primeira', 120)]; await p.waitForTimeout(500); saida.push(await passa('volta', -120)); await p.waitForTimeout(500); saida.push(await passa('quente', 120));
for (const s of saida) console.log(JSON.stringify({ tela: `${w}x${h}`, cpu: +cpu, chegada: direto ? 'direta' : 'preparada', ...s })); if (erros.length) console.log('ERROS', erros); await c.close(); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
