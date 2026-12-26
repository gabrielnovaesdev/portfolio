// Mede a passagem entre os mundos do fundo, quadro a quadro, no site compilado: anota o que vai para a placa de vídeo e acusa salto de lugar,
// sumiço repentino e um mundo visto através do outro. Uso: node tools/mundos.mjs <cenario> [largura] [altura]; FILME=pasta grava as imagens.
import fs from 'node:fs';
import { chromium } from 'playwright-core';
import { BRAVE } from './brave.mjs';

export const NOMES = { '#4a78ff': 'hubclass', '#5cbcff': 'rosazul', '#ff5a1e': 'pizzaria', '#ffb050': 'jefinho', '#4fe0a6': 'bmw', '#ffbe85': 'monolito', '#9a7bff': 'novaestore', '#a9d0ff': 'orbita' };
const grampo = (nomes) => {
  const lin = (h) => ((parseInt(h.slice(1, 3), 16) / 255) ** 2.2).toFixed(3) + ((parseInt(h.slice(3, 5), 16) / 255) ** 2.2).toFixed(3) + ((parseInt(h.slice(5, 7), 16) / 255) ** 2.2).toFixed(3), quem = Object.fromEntries(Object.entries(nomes).map(([h, n]) => [lin(h), n]));
  const P = WebGL2RenderingContext.prototype, nome = new WeakMap(), g = P.getUniformLocation, f1 = P.uniform1f, f2 = P.uniform2fv, f3 = P.uniform3fv, dr = P.drawArrays; let u = {}, q = []; window.__mundos = [];
  P.getUniformLocation = function (p, n) { const l = g.call(this, p, n); if (l) nome.set(l, n); return l; };
  P.uniform1f = function (l, v) { u[nome.get(l)] = v; return f1.call(this, l, v); }; P.uniform2fv = function (l, v) { u[nome.get(l)] = [...v]; return f2.call(this, l, v); }; P.uniform3fv = function (l, v) { u[nome.get(l)] = [...v]; return f3.call(this, l, v); };
  P.drawArrays = function (m, a, n) { if (u.centro && this.canvas.closest?.('[data-fundo]')) { const [w, h] = u.tela; q.push([u.meia[0] === Math.fround(1.3) || u.meia[0] === 1.3 ? 'lua' : u.ceu ? quem[u.ceu.map((v) => v.toFixed(3)).join('')] || '?' : u.aceso !== undefined ? (u.aceso ? 'casa' : 'fim') : 'galaxia', u.centro[0] / w, u.centro[1] / h, u.raio / h, u.alfa, w / h]); } u = {}; return dr.call(this, m, a, n); };
  const f = (t) => { requestAnimationFrame(f); window.__mundos.push([t, q, scrollY]); q = []; }; requestAnimationFrame(f);
};
export function analisa(tr) {
  const falhas = [], salto = {}; let atraves = 0, troca = 0, maxAtivos = 0, pares = {}, duplos = 0; const visto = (b) => b[4] > .06 && b[1] * b[5] + b[3] > 0 && b[1] * b[5] - b[3] < b[5] && b[2] + b[3] > 0 && b[2] - b[3] < 1;
  let ant = null; const vel = {};
  for (const [t, q, y] of tr) {
    if (!q.length) { continue; } const v = q.filter((b) => visto(b) && b[0] !== 'lua'); for (const k in pares) if (!k.split('+').every((n) => v.some((b) => b[0] === n))) delete pares[k]; maxAtivos = Math.max(maxAtivos, v.length);
    if (ant && t - ant.t < 120) {
      const dt = (t - ant.t) / 1000, rol = (y - ant.y);
      for (const b of q) { const a = ant.q.find((x) => x[0] === b[0]); if (!a) { if (visto(b) && b[4] > .3) falhas.push([Math.round(t), 'surge', b[0], +b[4].toFixed(2)]); continue; } const d = Math.hypot((b[1] - a[1]) * b[5], b[2] - a[2]), V = d / dt; if ((visto(a) || visto(b)) && d > .09 && V > 2.2 * (vel[b[0]] || .8) + 1.2) { falhas.push([Math.round(t), 'salta', b[0], `${(a[1]).toFixed(2)}→${(b[1]).toFixed(2)}`]); salto[b[0]] = Math.max(salto[b[0]] || 0, d); } vel[b[0]] = V; }
      for (const a of ant.q) if (visto(a) && a[4] > .3 && !q.some((x) => x[0] === a[0])) falhas.push([Math.round(t), 'some', a[0], +a[4].toFixed(2)]);
    }
    let dentro = false; for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) { const a = v[i], b = v[j], dist = Math.hypot((a[1] - b[1]) * a[5], a[2] - b[2]); if (dist > a[3] + b[3]) { delete pares[[a[0], b[0]].sort().join('+')]; continue; } if (b[4] < .97 && a[4] > .12) dentro = true; const k = [a[0], b[0]].sort().join('+'); if (pares[k] && pares[k] !== b[0]) { troca++; falhas.push([Math.round(t), 'troca de ordem', k]); } pares[k] = b[0]; }
    if (dentro) atraves++; if (v.length > 1) duplos++; ant = { t, q, y };
  }
  return { quadros: tr.length, saltos: falhas.filter((x) => x[1] === 'salta').length, maiorSalto: +Math.max(0, ...Object.values(salto)).toFixed(2), sumicos: falhas.filter((x) => x[1] === 'some' || x[1] === 'surge').length, trocasDeOrdem: troca, umAtravesDoOutro: atraves, doisNaTela: duplos, maxAtivos, falhas };
}
export async function abre(w = 1440, h = 900, extra = '') {
  const b = await chromium.launch({ executablePath: BRAVE, headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), m = w < 700, c = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, deviceScaleFactor: m ? 2 : 1 }), p = await c.newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message));
  await p.addInitScript(() => { try { sessionStorage.setItem('gn-entrada', '1'); } catch {} }); await p.addInitScript(grampo, NOMES); await p.goto((process.env.URL_SITE || process.env.URL_ || 'http://127.0.0.1:5181/') + '?lang=pt' + extra); await p.waitForSelector('.fundo canvas.on', { timeout: 20000 }); await p.waitForTimeout(4500); return { b, p };
}
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
export const CENAS = {
  // roda do mouse pelos clientes, devagar, depois rápido e de volta
  async clientes(p, h) { await p.mouse.move(400, 300); for (const [passo, n, gap] of [[h * .12, 42, 90], [-h * .30, 17, 60], [h * .55, 9, 60], [-h * .55, 9, 60]]) { for (let i = 0; i < n; i++) { await p.mouse.wheel(0, passo); await espera(gap); } await espera(1200); } },
  // índice dos clientes: cliques seguidos, no meio da viagem
  async indice(p) { for (const [i, t] of [[0, 1900], [1, 350], [2, 350], [3, 250], [1, 500], [0, 300], [3, 700], [2, 900], [1, 1600]]) { await p.evaluate((i) => document.querySelectorAll('[data-ir]')[i].click(), i); await espera(t); } },
  // autorais: o cursor varre as folhas em várias velocidades e volta no meio do caminho
  async leque(p, h, tempos = [40, 90, 160, 260, 420]) {
    await p.evaluate(() => { const r = document.querySelector('#autorais').getBoundingClientRect(); scrollTo(0, scrollY + r.top + r.height - innerHeight); }); await espera(2600); const alvo = (i) => p.evaluate((i) => { const r = document.querySelectorAll('[data-carta]')[i].getBoundingClientRect(); return [r.left + (i ? 40 : 60), r.top + r.height * .5]; }, i);
    const ir = async (i, t) => { const [x, y] = await alvo(i); await p.mouse.move(x, y, { steps: 2 }); await espera(t); }; await ir(0, 1500);
    for (const t of tempos) { for (const i of [1, 2, 3, 4]) await ir(i, t); for (const i of [3, 2, 1, 0]) await ir(i, t); await espera(700); } for (const i of [2, 1, 3, 0, 4, 2, 3, 1, 4, 0]) await ir(i, 180); await ir(3, 1900);
  },
  // uma passagem de cada vez pelos clientes, para olhar: vai e volta
  async passo(p, h) { for (const u of [1.1, 2.06, 3.02, 3.98, 3.02, 2.06]) { const y = await p.evaluate(() => scrollY), d = u * h - y; for (let i = 0; i < 10; i++) { await p.mouse.wheel(0, d / 10); await espera(45); } await espera(1500); } },
  // celular: dedo pela página, do topo aos autorais, e as setas do leque em sequência
  async dedo(p, h) { for (const k of [1, -1]) for (let i = 0; i < 60; i++) { await p.evaluate((d) => scrollBy(0, d), k * h * .09); await espera(40); } await p.evaluate(() => { const r = document.querySelector('#autorais').getBoundingClientRect(); scrollTo(0, scrollY + r.top - 40); }); await espera(1800); for (const [s, t] of [['prox', 120], ['prox', 300], ['prox', 500], ['ant', 200], ['prox', 200], ['prox', 900], ['ant', 400], ['ant', 400], ['ant', 1500]]) { await p.evaluate((s) => document.querySelector(`[data-leque-${s}]`).click(), s); await espera(t); } },
  // a página inteira, do topo ao contato e de volta, em cerca de 20 segundos
  async pagina(p) { const t = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight), n = 90; for (const k of [1, -1]) { for (let i = 0; i < n; i++) { if (await p.evaluate(() => innerWidth) < 700) await p.evaluate((d) => scrollBy(0, d), k * t / n); else await p.mouse.wheel(0, k * t / n); await espera(50); } await espera(1300); } },
  // a versão curta usada nos testes: clientes em cliques seguidos e o leque varrido nos dois sentidos
  async teste(p) { await CENAS.indice(p); await CENAS.leque(p, 0, [60, 200]); },
  // topo: o cursor passa de tela em tela
  async topo(p) { const el = await p.$$('.abre [data-abrir], .tela--cliente'); const c = []; for (const e of el) { const r = await e.boundingBox(); if (r && r.width > 40) c.push([r.x + r.width / 2, r.y + r.height / 2]); } for (const t of [120, 300, 700]) for (const [x, y] of c) { await p.mouse.move(x, y, { steps: 3 }); await espera(t); } await espera(1800); },
};
if (process.argv[1]?.endsWith('mundos.mjs')) {
  const [, , cena = 'leque', w = 1440, h = 900] = process.argv, { b, p } = await abre(+w, +h), dir = process.env.FILME; let s, n = 0; const T = [];
  if (dir) { fs.mkdirSync(dir, { recursive: true }); s = await p.context().newCDPSession(p); s.on('Page.screencastFrame', async (e) => { fs.writeFileSync(`${dir}/${String(n++).padStart(4, '0')}.jpg`, Buffer.from(e.data, 'base64')); T.push(e.metadata.timestamp); await s.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {}); }); await s.send('Page.startScreencast', { format: 'jpeg', quality: 72, maxWidth: 720, everyNthFrame: 1 }); }
  await p.evaluate(() => { window.__mundos.length = 0; }); await CENAS[cena](p, +h); if (s) await s.send('Page.stopScreencast');
  const tr = await p.evaluate(() => window.__mundos), r = analisa(tr), f = r.falhas; delete r.falhas; console.log(cena, `${w}x${h}`, JSON.stringify(r)); console.log(f.slice(0, 24).map((x) => x.join(' ')).join('\n')); if (process.env.TRACO) fs.writeFileSync(process.env.TRACO, JSON.stringify(tr)); if (dir) fs.writeFileSync(dir + '/t.json', JSON.stringify(T)); await b.close();
}
