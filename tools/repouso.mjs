// Parar a rolagem em qualquer ponto do topo e dos clientes: sempre há um só capítulo legível, clicável e igual ao índice e à tela dominante.
// Uso: node tools/repouso.mjs <url> [passo em alturas de tela]
import { chromium } from 'playwright-core'; import { BRAVE } from './brave.mjs';
const [url, passo = .1] = process.argv.slice(2), b = await chromium.launch({ executablePath: BRAVE, headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
async function varre(w, h, dir, tema) {
  const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: tema }), p = await c.newPage(); await p.goto(url + '?lang=pt&sem-ensaio'); await p.waitForTimeout(1200); await p.mouse.move(w * .5, h * .55);
  const us = []; for (let u = 0; u <= 4.15; u += +passo) us.push(+u.toFixed(2)); if (dir < 0) us.reverse(); await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), us[0] * h); await p.waitForTimeout(700); const ruins = [];
  for (const u of us) {
    // chega rolando de verdade: roda do mouse até o ponto, depois parada
    const y = await p.evaluate(() => scrollY); await p.mouse.wheel(0, u * h - y); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => {
      const op = (e) => { let o = 1; for (let x = e; x; x = x.parentElement) o *= +getComputedStyle(x).opacity; return o; }, H = innerHeight, W = innerWidth;
      const hit = (e) => { const r = e.getBoundingClientRect(), x = document.elementFromPoint(r.left + r.width * .4, r.top + r.height / 2); return !!x && (e === x || e.contains(x)); };
      const bl = [['topo', document.querySelector('.abre__t h1'), document.querySelector('.abre__t .bt')], ...[...document.querySelectorAll('.cliente__t')].map((t) => [t.closest('[data-cliente]').dataset.cliente, t, t.querySelector('.bt')])].map(([n, t, a]) => ({ n, o: op(t), ok: hit(a) }));
      const telas = [...document.querySelectorAll('.tela--cliente')].map((t) => { const r = t.getBoundingClientRect(), a = Math.max(0, Math.min(r.right, W) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, H) - Math.max(r.top, 0)); return { n: t.dataset.abrir, a: a * op(t) / W / H }; }).sort((a, b) => b.a - a.a);
      const on = document.querySelector('.escolha .on'); return { bl, tela: telas[0].a > .12 ? telas[0].n : 'topo', indice: on ? ['hubclass', 'rosazul', 'pizzaria', 'jefinho'][+on.dataset.ir] : 'topo', y: Math.round(scrollY) };
    });
    const vis = r.bl.filter((x) => x.o > .05), bom = vis.length === 1 && vis[0].o > .9 && vis[0].ok && vis[0].n === r.tela && r.tela === r.indice; if (!bom) ruins.push(`u${u} y${r.y} texto[${vis.map((x) => x.n + ' ' + x.o.toFixed(2) + (x.ok ? '' : ' sem clique'))}] tela ${r.tela} índice ${r.indice}`);
  }
  await c.close(); return { nome: `${w}x${h} ${dir > 0 ? 'descendo' : 'subindo'} ${tema}`, n: us.length, ruins };
}
const rs = await Promise.all([[1440, 900], [1920, 1080], [1024, 768]].flatMap(([w, h], i) => [varre(w, h, 1, i % 2 ? 'dark' : 'light'), varre(w, h, -1, i % 2 ? 'light' : 'dark')]));
let t = 0, r = 0; for (const x of rs) { t += x.n; r += x.ruins.length; console.log(`${x.nome}: ${x.n - x.ruins.length}/${x.n} bons`); x.ruins.slice(0, 12).forEach((l) => console.log('   ' + l)); } console.log(`posições ruins: ${r} de ${t}`); await b.close();
