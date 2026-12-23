// Procura mídia por cima de texto ou botão em todas as posições: rolagem dos clientes (passo de 2,5% da tela) e cursor nos cantos do topo.
// Uso: node tools/sobreposicao.mjs   (com o preview aberto)
import { chromium } from 'playwright-core'; import { BRAVE } from './brave.mjs';
const BASE = process.env.URL_ || 'http://127.0.0.1:5181/', b = await chromium.launch({ executablePath: BRAVE, headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }); let ruins = 0, n = 0;
async function caso(w, h, L) {
  const c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(); await p.goto(BASE + '?lang=' + L); await p.waitForTimeout(1800);
  // topo: cursor nos extremos, diagonais e volta
  for (const [x, y] of [[.02, .05], [.98, .95], [.02, .95], [.98, .05], [.5, .5]]) {
    await p.mouse.move(w * x, h * y, { steps: 4 }); await p.waitForTimeout(650);
    const r = await p.evaluate(() => {
      const R = (e) => e.getBoundingClientRect(), bate = (a, b, f = 4) => a.left < b.right - f && a.right > b.left + f && a.top < b.bottom - f && a.bottom > b.top + f, telas = [...document.querySelectorAll('.tela')].map((e) => [e.dataset.abrir, R(e.firstElementChild), e.classList.contains('tela--cliente')]), out = [];
      const faixa = (e) => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); }, texto = [...document.querySelectorAll('.abre__t h1,.abre__t p')].map(faixa).concat([...document.querySelectorAll('.abre__t button,.abre__t a,.topo a,.topo button,.cena-agora button')].map(R));
      const f = R(document.querySelector('.abre .retrato')), rosto = { left: f.left + f.width * .36, right: f.left + f.width * .66, top: f.top + f.height * .06, bottom: f.top + f.height * .55 };
      telas.forEach(([s, r, cli], i) => { if (texto.some((t) => bate(r, t))) out.push(s + ' sobre texto'); if (cli && bate(r, rosto)) out.push(s + ' sobre o rosto'); telas.slice(i + 1).forEach(([s2, r2]) => { const ax = Math.min(r.right, r2.right) - Math.max(r.left, r2.left), ay = Math.min(r.bottom, r2.bottom) - Math.max(r.top, r2.top); if (ax > 0 && ay > 0 && ax * ay > .12 * Math.min(r.width * r.height, r2.width * r2.height)) out.push(`${s} e ${s2} se cobrem`); }); const vis = (Math.min(r.right, innerWidth) - Math.max(r.left, 0)) * (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / (r.width * r.height); if (vis < .7) out.push(`${s} só ${Math.round(vis * 100)}% visível`); }); return out;
    }); n++; if (r.length) { ruins++; console.log(`${w}x${h} ${L} cursor ${x},${y}:`, r.join('; ')); }
  }
  await p.mouse.move(w / 2, h / 2);
  const r = await p.evaluate(async () => {
    const q = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))), out = {}; let n = 0; const op = (e) => { let o = 1; for (let x = e; x && x !== document.body; x = x.parentElement) o *= +getComputedStyle(x).opacity; return o; }, bate = (a, b) => a.left < b.right - 2 && a.right > b.left + 2 && a.top < b.bottom - 2 && a.bottom > b.top + 2;
    const textos = [...document.querySelectorAll('.cliente__t')], nomes = [...document.querySelectorAll('[data-cliente]')].map((e) => e.dataset.cliente), midia = [...document.querySelectorAll('.tela--cliente,.cliente .celular')];
    for (const ida of [1, -1]) for (let k = 0; k <= 166; k++) {
      const u = ida > 0 ? k * .025 : 4.15 - k * .025; scrollTo({ top: u * innerHeight, behavior: 'instant' }); await q(); n++;
      textos.forEach((t, i) => { const o = op(t); if (o < .15) return; const alvos = [...t.querySelectorAll('h3,p,button,a')].map((e) => { const g = document.createRange(); g.selectNodeContents(e); return e.matches('button,a') ? e.getBoundingClientRect() : g.getBoundingClientRect(); });   // link e botão pela caixa: o texto só para leitor de tela não conta
        midia.forEach((m) => { if (op(m) < .15) return; const r = m.getBoundingClientRect(); if (alvos.some((a) => bate(a, r))) { const c = `${nomes[i]}: ${m.className} de ${m.closest('[data-cliente]').dataset.cliente}`; (out[c] ||= []).push(+u.toFixed(2)); } }); });
    } return { out, n };
  }); n += r.n; for (const [k, v] of Object.entries(r.out)) { ruins++; console.log(`${w}x${h} ${L} ${k} em u=${Math.min(...v)} a ${Math.max(...v)} (${v.length})`); }
  await c.close();
}
const casos = []; for (const [w, h] of [[1920, 1080], [1440, 900], [1280, 620], [1024, 768]]) for (const L of ['pt', 'en', 'es']) casos.push([w, h, L]);
await Promise.all([0, 1, 2].map(async (k) => { for (let i = k; i < casos.length; i += 3) await caso(...casos[i]); }));
console.log(`${n} posições, ${ruins} com problema`); await b.close();
