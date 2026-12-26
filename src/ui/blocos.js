// Motivos, ferramentas, processo, dúvidas e entradas de título.
import { $, $$, clamp, env, smooth, spring } from '../env.js';
import { getLang, onLang, t } from '../i18n/index.js';

export function reveals() {
  const all = $$('[data-entra]'); if (!('IntersectionObserver' in window)) return all.forEach((e) => e.classList.add('on'));
  const io = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('on'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' }); all.forEach((e) => io.observe(e));
}

/* Motivos. Ofício: um botão deste site passa por quatro etapas; na tela grande a rolagem conduz, no toque são abas.
   Celulares: quatro camadas da mesma cena, em velocidades diferentes. E o tempo de abertura medido nesta visita. */
export function createMotivos({ vai }) {
  const sec = $('.motivos'), of = $('[data-oficio]'), pin = $('.oficio__p', of), bs = $$('[data-of-b]', of), peca = $('[data-peca]', of), botao = $('button', peca), onda = $('[data-of-onda]', of), hands = $('[data-maos]'), phones = $$('.fone', hands), folha = $('.motivos__f'), num = $('[data-veloz-n]');
  let lcp = 0, box = [0, 1], ofi = [0, 1], janela = 0, base = 0, vh = 1, vw = 1, px = 0, py = 0, etapa = 1, puxa = null, puxou = false, traco = [], plano = true;
  const mx = spring(0, 5), my = spring(0, 5), bx = spring(0, 13), foco = spring(.66, 3);
  const mostra = (n) => { if (n === etapa) return; etapa = n; of.dataset.etapa = n; bs.forEach((b, i) => b.setAttribute('aria-pressed', String(i + 1 === n))); botao.tabIndex = n > 1 ? 0 : -1; if (n === 3 && !env.reduced) { traco = []; bx.s = 1500; } else if (n !== 3) bx.to = 0; };
  botao.tabIndex = -1;   // na primeira etapa ele ainda é só um rascunho
  const passo = () => (ofi[1] - vh) / 4;
  bs.forEach((b, i) => b.addEventListener('click', () => { if (env.stage) vai(ofi[0] + passo() * (i + .5)); else mostra(i + 1); }));
  // puxar e soltar: a mesma mola que move o site inteiro devolve o botão ao lugar
  botao.addEventListener('pointerdown', (e) => { if (etapa !== 3 || env.reduced || e.button) return; puxa = { x: e.clientX, id: e.pointerId, b: bx.v }; puxou = false; });
  addEventListener('pointermove', (e) => { if (!puxa || e.pointerId !== puxa.id) return; const d = e.clientX - puxa.x; if (Math.abs(d) > 5 && !puxou) { puxou = true; botao.setPointerCapture(puxa.id); } if (puxou) { const m = pin.clientWidth * .16; bx.to = m * Math.tanh((puxa.b + d) / m); } });
  const solta = () => { if (!puxa) return; puxa = null; bx.to = 0; }; addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  botao.addEventListener('click', (e) => { if (puxou && e.detail) { e.stopImmediatePropagation(); e.preventDefault(); puxou = false; } }, true); botao.addEventListener('dragstart', (e) => e.preventDefault());
  // só conta o que apareceu antes da primeira rolagem: depois disso já não é a abertura da página
  let rolou = Infinity; addEventListener('scroll', () => { rolou = Math.min(rolou, performance.now()); }, { passive: true });
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.startTime < rolou) lcp = e.startTime; speed(); }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch {}
  // arredondado em meio segundo: é uma medida desta visita, não uma promessa
  function speed() {
    if (!lcp || lcp > 20000) return; const x = Math.ceil(lcp / 500) / 2, n = x.toLocaleString({ pt: 'pt-BR', en: 'en', es: 'es' }[getLang()], { maximumFractionDigits: 1 });
    num.textContent = t(x <= 1 ? 'why.lt' : 'why.ap', { n }); $('[data-veloz]').hidden = false; const nota = $('[data-veloz-nota]'); nota.dataset.t = 'why.2n'; nota.textContent = t('why.2n');
  }
  onLang(speed); onLang(() => { $('.of__m--c b', of).textContent = getLang() === 'en' ? '18.1:1' : '18,1:1'; });
  return {
    get janela() { return janela; }, get etapa() { return etapa; },
    // a abertura para o fundo vai do início do ofício até a folha clara
    aberto: (y) => y + vh > base && y < base + janela, luz: () => (env.stage ? { x: .52 + foco.v * .22, y: .46, r: .46, calma: [.16, .5, .30, .7, .72] } : { x: .60, y: .64, r: .34, calma: [.5, .28, 1.5, .40, .9], forca: .8 }),
    pointer(x, y) { px = x / innerWidth * 2 - 1; py = y / innerHeight * 2 - 1; },
    measure() { const lista = $('.oficio__s', of); lista.style.setProperty('--alt', (innerWidth >= 1000 ? Math.max(...$$('li > p', lista).map((p) => p.offsetHeight)) + 12 : 0) + 'px'); { const c = $('.oficina', of), w = botao.offsetWidth, h = botao.offsetHeight; c.style.setProperty('--meio', w / 2 + 'px'); c.style.setProperty('--alto', h / 2 + 'px'); $('.of__m--a b', of).textContent = Math.round(h) + ' px'; $('.of__m--b b', of).textContent = Math.round(parseFloat(getComputedStyle(botao).borderRadius)) + ' px'; }   // as cotas são medidas no botão que está na tela
      vh = innerHeight; vw = document.documentElement.clientWidth; const at = (e) => [e.getBoundingClientRect().top + scrollY, e.offsetHeight]; box = at(hands); ofi = at(of); base = at(sec)[0]; janela = at(folha)[0] - base; if (env.reduced) phones.forEach((p) => { p.style.transform = ''; }); if (!env.stage) peca.style.transform = ''; },
    update(dt, y, on) {
      if (!on) return; mx.to = env.fine ? px : 0; my.to = env.fine ? py : 0; mx.step(dt); my.step(dt); foco.to = env.stage ? (y > box[0] - vh * .55 ? .72 : .70 + mx.v * .05) : .5; foco.step(dt);
      if (y + vh > ofi[0] && y < ofi[0] + ofi[1]) {
        if (env.stage) mostra(clamp(Math.floor((y - ofi[0]) / passo()), 0, 3) + 1);
        if (!bx.still || puxa) { bx.step(dt, puxa ? 26 : 13); peca.style.transform = `translate3d(${bx.v.toFixed(2)}px,0,0)`; }
        if (etapa === 3 && (!bx.still || traco.length)) { traco.push(bx.v); if (traco.length > 90) traco.shift(); const m = Math.max(40, vw * .1); onda.setAttribute('d', traco.map((v, i) => `${i ? 'L' : 'M'}${(400 - (traco.length - i) * 4.4).toFixed(1)} ${(45 - clamp(v / m, -1, 1) * 40).toFixed(1)}`).join('') || 'M0 45H400'); if (bx.still && traco.every((v) => !v)) traco = []; }
      }
      if (env.reduced || y + vh < box[0] || y > box[0] + box[1]) return;
      // quem está perto anda mais: a diferença de velocidade é o que dá a distância. No centro da tela a composição está em repouso.
      const k = clamp((y + vh / 2 - box[0] - box[1] / 2) / vh, -1.2, 1.2), f = env.stage ? 1 : .5; phones.forEach((p) => { const d = +p.dataset.prof; p.style.transform = `translate3d(${(-mx.v * 26 * d).toFixed(1)}px,${((-k * vh * .13 * (d - .4)) * f - my.v * 7 * d).toFixed(1)}px,0) scale(${(1 + Math.abs(k) * -.05 * d).toFixed(4)})`; });
    },
  };
}

/* Ferramentas: escolher uma acende os projetos em que ela aparece */
export function ferramentas() {
  const tools = $$('[data-ferramenta]'), uses = $$('[data-uso]'), out = $('[data-usos-t]'); let at = 'GSAP';
  const paint = () => {
    tools.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ferramenta === at)));
    const on = uses.filter((u) => { const v = u.dataset.uso.split('|').includes(at); u.classList.toggle('on', v); return v; }), nomes = on.map((u) => $('span', u).textContent);
    out.textContent = t(on.length ? 'tools.in' : 'tools.none', { tool: at, list: new Intl.ListFormat({ pt: 'pt-BR', en: 'en', es: 'es' }[getLang()], { type: 'conjunction' }).format(nomes) });
  };
  tools.forEach((b) => b.addEventListener('click', () => { at = b.dataset.ferramenta; paint(); })); onLang(paint);
}

/* Processo: o quadro à esquerda evolui junto com a etapa lida */
export function createProcesso() {
  const list = $('[data-passos]'), risco = $('.passos__l'), steps = $$('[data-passo]'), work = $('[data-obra]'); let mids = [], at = -1, vh = 1, top = 0, h = 1, line = '';
  return {
    measure() { vh = innerHeight; mids = steps.map((s) => { const r = s.getBoundingClientRect(); return r.top + scrollY + Math.min(r.height, 260) / 2; }); const r = list.getBoundingClientRect(); top = r.top + scrollY; h = r.height; at = -1; },
    update(dt, y, on) {
      if (!on) return; const eye = y + vh * (env.stage ? .52 : .66); let i = 0; mids.forEach((m, k) => { if (eye > m - 90) i = k; });
      const p = clamp((eye - top) / h).toFixed(4); if (p !== line) { line = p; risco.style.transform = `scaleY(${p})`; }
      if (i !== at) { at = i; work.dataset.etapa = i + 1; steps.forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('foi', k < i); }); }
    },
  };
}

/* Dúvidas: abre e fecha a partir da altura atual, então pode ser interrompido */
export function duvidas() {
  const items = $$('.duvida'), set = (n, on) => { $('button', n).setAttribute('aria-expanded', String(on)); n.classList.toggle('on', on); $('.duvida__r', n).inert = !on; };
  items.forEach((n, i) => { set(n, !i); $('button', n).addEventListener('click', () => { const on = !n.classList.contains('on'); items.forEach((m) => set(m, m === n && on)); }); });
}
