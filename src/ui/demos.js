// As seis demonstrações de serviço. Todas funcionam com mouse, toque e teclado, e guardam o estado ao trocar de aba.
// Loja, painel e atendimento são o mesmo negócio fictício, o Café da Serra: um pedido feito na loja aparece no painel, e o
// atendimento responde com o andamento que está no painel. Nada sai do navegador.
import { $, $$, asset, clamp, env, mix, spring } from '../env.js';
import { t, getLang } from '../i18n/index.js';
import { icon } from '../moldes.js';
import { tres } from './radio.js';
// em espanhol, o formato do real continua o daqui: "45 BRL" não diz nada a quem lê
const money = (v) => new Intl.NumberFormat(getLang() === 'en' ? 'en' : 'pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(v);
const hint = (k) => `<figcaption data-t="${k}">${t(k)}</figcaption>`, tt = (k, tag = 'span', c = '') => `<${tag}${c && ` class="${c}"`} data-t="${k}">${t(k)}</${tag}>`;
const sobe = (el, y = 14, ms = 420, delay = 0) => { if (!env.reduced) el.animate([{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }], { duration: ms, delay, easing: 'cubic-bezier(.22,.8,.24,1)', fill: 'backwards' }); };

/* ---------- O dia do Café da Serra, compartilhado entre as três demonstrações ---------- */
// status: 0 novo, 1 em preparo, 2 entregue
export const cafe = {
  pedidos: [[1042, 'Ana', 64, 9, 'r', 2], [1043, 'Bruno', 41, 10, 'e', 2], [1044, 'Carla', 73, 11, 'e', 1], [1045, 'Diego', 45, 11, 'r', 1], [1046, 'Elisa', 96, 13, 'e', 0], [1047, 'Fábio', 38, 14, 'r', 0]].map(([id, nome, valor, hora, via, status]) => ({ id, nome, valor, hora, via, status })),
  ouve: new Set(), avisa() { this.ouve.forEach((f) => f()); },
  novo(valor, via) { const p = { id: Math.max(...this.pedidos.map((x) => x.id)) + 1, nome: null, valor, hora: 15, via, status: 0 }; this.pedidos.unshift(p); if (this.pedidos.length > 9) this.pedidos.splice(this.pedidos.findLastIndex((x) => x.nome === null), 1); this.avisa(); return p; },
};

/* ---------- 1. Sites: a mesma página real em qualquer largura ---------- */
function site(f) {
  f.innerHTML = `<div class="d-site" data-area><div class="d-site__j"><div class="d-site__b"><i></i><i></i><i></i><span>siterosazul.vercel.app</span><output aria-hidden="true"></output></div><div class="d-site__v"><img class="on" src="${asset('projetos/rosazul-sm.webp')}" srcset="${asset('projetos/rosazul-sm.webp')} 960w, ${asset('projetos/rosazul.webp')} 1920w" sizes="(min-width:1000px) 48vw, 88vw" width="1920" height="1200" alt=""><img src="${asset('projetos/rosazul-tab.webp')}" srcset="${asset('projetos/rosazul-tab-p.webp')} 640w, ${asset('projetos/rosazul-tab.webp')} 1100w" sizes="(min-width:1000px) 32vw, 60vw" width="1100" height="1476" alt=""><img src="${asset('projetos/rosazul-cel1.webp')}" width="585" height="1266" alt=""></div>
    <button class="d-site__p" type="button" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><i></i></button></div></div>
    <div class="d-site__s"><p data-muda></p><div class="seg">${[['desk', 1], ['tab', .42], ['cel', 0]].map(([k, v]) => `<button type="button" data-v="${v}">${tt('d.site.' + k)}</button>`).join('')}</div></div>${hint('d.site.hint')}`;
  const area = $('[data-area]', f), win = $('.d-site__j', f), grip = $('.d-site__p', f), imgs = $$('img', f), quick = $$('[data-v]', f), px = $('output', f), muda = $('[data-muda]', f), v = spring(1, 9); let W = 1, H = 1, drag = null, dirty = true, dito = '';
  const K = ['desk', 'tab', 'cel'], name = (k) => (k > .7 ? 'desk' : k > .2 ? 'tab' : 'cel'), tam = () => [Math.min(W, (H - 38) * 1.6), Math.min(W * .46, H * .47)];
  function paint() {
    const [full, slim] = tam(), agora = name(v.v), at = name(v.to); win.style.width = mix(slim, full, v.v).toFixed(1) + 'px'; win.style.height = mix(H, full / 1.6 + 38, v.v).toFixed(1) + 'px'; win.dataset.tela = agora;
    // a largura que a página enxerga, na mesma escala dos três tamanhos gravados
    px.textContent = Math.round((v.v > .42 ? mix(820, 1440, (v.v - .42) / .58) : mix(390, 820, v.v / .42)) / 10) * 10 + ' px';
    imgs.forEach((im, i) => im.classList.toggle('on', K[i] === agora)); quick.forEach((b, i) => b.setAttribute('aria-pressed', String(K[i] === at))); grip.setAttribute('aria-valuenow', Math.round(v.to * 100)); grip.setAttribute('aria-valuetext', t('d.site.' + at));
    const d = t('d.site.m.' + agora); if (d !== dito) { dito = d; muda.textContent = d; sobe(muda, 8, 320); }
  }
  const set = (x, now) => { v.to = clamp(x); if (now) { v.v = v.to; v.s = 0; } dirty = true; };
  grip.addEventListener('pointerdown', (e) => { grip.setPointerCapture(e.pointerId); drag = { x: e.clientX, v: v.v }; win.classList.add('puxa'); });
  grip.addEventListener('pointermove', (e) => { if (!drag) return; const [full, slim] = tam(); set(drag.v + ((e.clientX - drag.x) * 2) / Math.max(80, full - slim), true); });
  for (const n of ['pointerup', 'pointercancel']) grip.addEventListener(n, () => { drag = null; win.classList.remove('puxa'); });
  grip.addEventListener('keydown', (e) => { const d = { ArrowLeft: -.12, ArrowDown: -.12, ArrowRight: .12, ArrowUp: .12, Home: -1, End: 1 }[e.key]; if (d) { e.preventDefault(); set(v.to + d); } });
  quick.forEach((b) => b.addEventListener('click', () => set(+b.dataset.v)));
  const resize = () => { W = area.clientWidth; H = area.clientHeight; dirty = true; }, lang = () => { grip.setAttribute('aria-label', t('d.site.label')); dirty = true; }; resize(); lang();
  return { resize, lang, on: resize, step(dt) { if (!dirty && v.still) return; dirty = false; if (env.reduced) v.jump(v.to); v.step(dt); paint(); } };
}

/* ---------- 2. Movimento: a mesma cena de interface, sem e com direção ---------- */
function move(f) {
  const cena = (k) => `<div class="cena-m" data-cena="${k}"><div class="cena-m__f"><img src="${asset('cafe/cafe-casa.webp')}" width="800" height="800" alt=""></div><b data-t="c.p1">${t('c.p1')}</b><span data-preco="32"></span><i class="cena-m__b">${icon('mais')}</i></div>`;
  f.innerHTML = `<div class="d-move"><div class="d-move__c"><p>${tt('d.move.flat')}</p>${cena('a')}</div><div class="d-move__c d-move__c--b"><p>${tt('d.move.yours')}</p>${cena('b')}</div>
    <div class="d-move__e" data-editor hidden><svg viewBox="-12 -42 224 284" aria-hidden="true"><path class="eixo" d="M0 0V200H200"/><path class="alca" data-l1/><path class="alca" data-l2/><path class="reta" d="M0 200 200 0"/><path class="curva" data-c/><circle class="bola" data-o r="5"/></svg><button type="button" role="slider" data-h="0"></button><button type="button" role="slider" data-h="1"></button></div></div>
    <div class="d-move__s"><div class="seg">${[1, 2, 3].map((i) => `<button type="button" data-c-pronta="${i - 1}">${tt('d.move.s' + i)}</button>`).join('')}</div><button class="d-move__a" type="button" data-curva aria-expanded="false">${tt('d.move.curve')}</button><button class="bt bt--mini" type="button" data-r><span class="bt__t" data-r-t></span>${icon('repetir')}</button></div>${hint('d.move.hint')}`;
  const P = [[.72, .02], [.2, 1]], CURVAS = [[[.33, 1], [.68, 1]], [[.72, .02], [.2, 1]], [[.3, 1.18], [.5, 1.06]]], TEMPO = [1.15, .95, .8];
  const c = $('[data-c]', f), o = $('[data-o]', f), l = [$('[data-l1]', f), $('[data-l2]', f)], h = $$('[data-h]', f), pad = $('[data-editor]', f), prontas = $$('[data-c-pronta]', f), roda = $('[data-r]', f), abre = $('[data-curva]', f), as = $$('[data-cena]', f).map((n) => ({ n, foto: $('.cena-m__f', n), img: $('img', n), partes: [$('b', n), $('span', n), $('.cena-m__b', n)] }));
  let p = env.reduced ? 1 : 0, dir = 0, dur = TEMPO[1], de = null, espera = .5, ligou = false, dirty = true;
  const bez = (a, b, s) => 3 * (1 - s) ** 2 * s * a + 3 * (1 - s) * s * s * b + s ** 3, solve = (x) => { let lo = 0, hi = 1; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; bez(P[0][0], P[1][0], m) < x ? (lo = m) : (hi = m); } return (lo + hi) / 2; }, curva = (x) => bez(P[0][1], P[1][1], solve(clamp(x)));
  // com direção: a imagem abre, o nome chega, o preço segue e o botão fecha a frase. Sem direção: tudo junto e na mesma velocidade.
  function paint() {
    dirty = false; as.forEach((s, k) => { const e = (a, b) => (k ? curva((p - a) / (b - a)) : p), g = e(0, .62); s.foto.style.clipPath = `inset(${((1 - clamp(g)) * 100).toFixed(2)}% 0 0 0)`; s.img.style.transform = `translate3d(0,${((1 - g) * 22).toFixed(2)}%,0) scale(${(1.14 - .14 * g).toFixed(4)})`; s.partes.forEach((n, i) => { const v = e(.24 + i * .13, .74 + i * .13); n.style.opacity = clamp(v * (k ? 1.6 : 1)).toFixed(3); n.style.transform = `translate3d(0,${((1 - v) * 26).toFixed(2)}px,0)${i === 2 ? ` scale(${(.6 + .4 * v).toFixed(3)})` : ''}`; }); });
    const y = curva(p); o.setAttribute('cx', p * 200); o.setAttribute('cy', 200 - y * 200);
  }
  const rotulo = () => { const k = dir < 0 || (!dir && p < .5) ? 'd.move.open' : 'd.move.close'; $('[data-r-t]', f).textContent = t(k); };
  function draw() { const q = P.map(([x, y]) => [x * 200, 200 - y * 200]); c.setAttribute('d', `M0 200C${q[0]} ${q[1]} 200 0`); l[0].setAttribute('d', `M0 200L${q[0]}`); l[1].setAttribute('d', `M200 0L${q[1]}`); h.forEach((n, i) => { n.style.left = ((q[i][0] + 12) / 224) * 100 + '%'; n.style.top = ((q[i][1] + 42) / 284) * 100 + '%'; n.setAttribute('aria-valuenow', P[i][1].toFixed(2)); n.setAttribute('aria-valuetext', P[i].map((v) => v.toFixed(2)).join(', ')); }); prontas.forEach((n, i) => n.setAttribute('aria-pressed', String(CURVAS[i].every((u, k) => u.every((v, j) => Math.abs(v - P[k][j]) < .012))))); dirty = true; }
  const toca = (d) => { espera = 0; if (env.reduced) { p = d > 0 ? 1 : 0; dir = 0; dirty = true; } else dir = d; rotulo(); };
  // inverter no meio só muda o sentido: a cena volta de onde está
  roda.addEventListener('click', () => toca(dir ? -dir : p < .5 ? 1 : -1));
  // trocar de estilo interpola a curva e mostra a cena de novo, do começo se ela já estava aberta
  prontas.forEach((n, i) => n.addEventListener('click', () => { dur = TEMPO[i]; de = env.reduced ? null : { a: P.map((q) => [...q]), b: CURVAS[i], k: 0 }; if (!de) { P[0] = [...CURVAS[i][0]]; P[1] = [...CURVAS[i][1]]; draw(); } if (!env.reduced && !dir && p === 1) p = 0; toca(1); }));
  abre.addEventListener('click', () => { const on = pad.hidden; pad.hidden = !on; abre.setAttribute('aria-expanded', String(on)); f.classList.toggle('com-curva', on); if (on) sobe(pad, 12, 360); });
  h.forEach((n, i) => {
    n.addEventListener('pointerdown', (e) => { n.setPointerCapture(e.pointerId); n.on = true; de = null; }); for (const ev of ['pointerup', 'pointercancel']) n.addEventListener(ev, () => { if (n.on) { n.on = false; p = 0; toca(1); } });
    n.addEventListener('pointermove', (e) => { if (!n.on) return; const r = pad.firstElementChild.getBoundingClientRect(); P[i] = [clamp((((e.clientX - r.left) / r.width) * 224 - 12) / 200), clamp(1 - (((e.clientY - r.top) / r.height) * 284 - 42) / 200, -.18, 1.18)]; draw(); });
    n.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-.05, 0], ArrowRight: [.05, 0], ArrowUp: [0, .05], ArrowDown: [0, -.05] }[e.key]; if (!d) return; e.preventDefault(); de = null; P[i] = [clamp(P[i][0] + d[0]), clamp(P[i][1] + d[1], -.18, 1.18)]; draw(); });
  });
  const lang = () => { $$('[data-preco]', f).forEach((n) => { n.textContent = money(+n.dataset.preco); }); h.forEach((n, i) => { n.setAttribute('aria-label', t('d.move.p', { n: i + 1 })); n.setAttribute('aria-valuemin', 0); n.setAttribute('aria-valuemax', 1); }); rotulo(); }; draw(); lang(); paint();
  return { lang, on() { if (!ligou) { ligou = true; espera = .45; } }, step(dt) {
    if (de) { de.k = Math.min(1, de.k + dt / .42); const e = 1 - (1 - de.k) ** 3; for (const i of [0, 1]) P[i] = [mix(de.a[i][0], de.b[i][0], e), mix(de.a[i][1], de.b[i][1], e)]; if (de.k === 1) { P[0] = [...de.b[0]]; P[1] = [...de.b[1]]; de = null; } draw(); }
    if (ligou && espera > 0 && (espera -= dt) <= 0 && !dir && p === 0) toca(1); if (dir) { p = clamp(p + dir * dt / dur); dirty = true; if (p === 0 || p === 1) { dir = 0; rotulo(); } } if (dirty) paint();
  } };
}

/* ---------- 4. Loja: vitrine, produto, carrinho e pagamento de teste ---------- */
const PROD = [
  { id: 'casa', cat: 'cafe', nome: 'c.p1', txt: 'c.p1t', op: [['c.250', 32], ['c.500', 58]], img: ['cafe-casa', 'cafe-casa'] },
  { id: 'noite', cat: 'cafe', nome: 'c.p2', txt: 'c.p2t', op: [['c.250', 35], ['c.500', 62]], img: ['cafe-noite', 'cafe-noite'] },
  { id: 'caneca', cat: 'casa', nome: 'c.p3', txt: 'c.p3t', op: [['c.azul', 45], ['c.creme', 45]], img: ['caneca-azul', 'caneca-creme'] },
  { id: 'coador', cat: 'casa', nome: 'c.p4', txt: 'c.p4t', op: [['c.x1', 79], ['c.x4', 96]], img: ['coador', 'coador'] },
];
function shop(f) {
  const foto = (n, g = 0) => `<img src="${asset(`cafe/${n}${g ? '' : '-p'}.webp`)}" width="${g ? 800 : 320}" height="${g ? 800 : 320}" alt="" decoding="async">`, qtd = (k, n, rot) => `<div class="passo-q" role="group" aria-label="${rot}"><button type="button" data-menos="${k}" aria-label="${t('c.less')}">${icon('menos')}</button><output>${n}</output><button type="button" data-mais="${k}" aria-label="${t('c.more')}">${icon('mais')}</button></div>`;
  f.innerHTML = `<div class="d-loja"><div class="d-loja__v" aria-hidden="true"><div data-grande></div></div><div class="d-loja__a"><header><button class="ib" type="button" data-volta hidden>${icon('seta')}</button><p data-titulo tabindex="-1"></p><button class="d-loja__c" type="button" data-carrinho>${tt('c.cart')} <b data-n></b></button></header><div class="d-loja__p" data-pagina></div></div><p class="so-leitor" role="status" data-voz></p></div>${hint('d.shop.hint')}`;
  const pag = $('[data-pagina]', f), tit = $('[data-titulo]', f), volta = $('[data-volta]', f), car = $('[data-carrinho]', f), nE = $('[data-n]', f), voz = $('[data-voz]', f), grande = $('[data-grande]', f);
  let tela = 'loja', cat = 'tudo', cur = PROD[0], op = 0, q = 1, via = 'r', pago = 'pix', timer = 0, espera = false, feito = null, antes = 'loja'; const itens = [];   // { p, op, q }
  const soma = () => itens.reduce((a, i) => a + i.q * i.p.op[i.op][1], 0), conta = () => itens.reduce((a, i) => a + i.q, 0), frete = () => (via === 'e' ? 9 : 0), nome = (i) => `${t(i.p.nome)}, ${t(i.p.op[i.op][0])}`;
  const mostra = (n) => { if (grande.dataset.i === n) return; grande.dataset.i = n; const x = document.createElement('div'); x.innerHTML = foto(n, 1); const im = x.firstChild; grande.append(im); if (!env.reduced) im.animate([{ opacity: 0, transform: 'scale(1.05)' }, { opacity: 1, transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.22,.8,.24,1)' }); while (grande.children.length > 2) grande.firstChild.remove(); };
  const T = {
    loja: () => `<div class="fichas-c" role="group" aria-label="${t('c.cats')}">${['tudo', 'cafe', 'casa'].map((k) => `<button type="button" data-cat="${k}" aria-pressed="${k === cat}">${t('c.' + k)}</button>`).join('')}</div><ul class="vitrine">${PROD.filter((p) => cat === 'tudo' || p.cat === cat).map((p) => `<li><button type="button" data-ver="${p.id}">${foto(p.img[0])}<b>${t(p.nome)}</b><span>${money(p.op[0][1])}</span></button></li>`).join('')}</ul>`,
    produto: () => `<div class="produto"><div class="produto__f">${foto(cur.img[op], 1)}</div><p>${t(cur.txt)}</p><div class="opcoes" role="radiogroup" aria-label="${t('c.opt')}">${cur.op.map(([k], i) => `<button type="button" role="radio" data-op="${i}" aria-checked="${i === op}" tabindex="${i === op ? 0 : -1}">${t(k)}</button>`).join('')}</div><div class="produto__b">${qtd('q', q, t('c.qty'))}<button class="bt" type="button" data-add><span class="bt__t">${t('c.add')} ${money(q * cur.op[op][1])}</span>${icon('mais')}</button></div></div>`,
    carrinho: () => (itens.length ? `<ul class="linhas">${itens.map((i, k) => `<li>${foto(i.p.img[i.op])}<div><b>${t(i.p.nome)}</b><span>${t(i.p.op[i.op][0])}</span><button type="button" data-tira="${k}" aria-label="${t('c.removeName', { name: nome(i) })}">${t('c.remove')}</button></div><div><strong>${money(i.q * i.p.op[i.op][1])}</strong>${qtd(k, i.q, t('c.qty') + ': ' + nome(i))}</div></li>`).join('')}</ul><div class="total"><p><span>${t('c.sub')}</span><b>${money(soma())}</b></p><button class="bt" type="button" data-ir="pagar"><span class="bt__t">${t('c.go')}</span>${icon('seta')}</button></div>` : `<div class="vazio"><p>${t('c.empty')}</p><button class="bt" type="button" data-ir="loja"><span class="bt__t">${t('c.see')}</span>${icon('seta')}</button></div>`),
    pagar: () => `<div class="pagar"><fieldset><legend>${t('c.how')}</legend>${[['r', 'c.pick', 0], ['e', 'c.ship', 9]].map(([k, r, v]) => `<label><input type="radio" name="via" value="${k}"${via === k ? ' checked' : ''}><span>${t(r)}</span><b>${v ? money(v) : t('c.free')}</b></label>`).join('')}</fieldset><fieldset><legend>${t('c.pay')}</legend>${[['pix', 'c.pix'], ['card', 'c.card']].map(([k, r]) => `<label><input type="radio" name="pago" value="${k}"${pago === k ? ' checked' : ''}><span>${t(r)}</span></label>`).join('')}</fieldset><div class="total"><p><span>${t('c.total')}</span><b>${money(soma() + frete())}</b></p><button class="bt${espera ? ' ocupado' : ''}" type="button" data-paga><span class="bt__t">${t(espera ? 'c.wait' : 'c.confirm')}</span>${icon(espera ? 'repetir' : 'certo')}</button><p class="fino">${t('c.none')}</p></div></div>`,
    feito: () => `<div class="feito"><i>${icon('certo')}</i><h4>${t('c.done', { n: feito.id })}</h4><p>${t('c.doneT')}</p><button class="bt" type="button" data-ir="loja"><span class="bt__t">${t('c.back')}</span>${icon('seta')}</button></div>`,
  };
  function paint(anima, foco) {
    pag.innerHTML = T[tela](); pag.dataset.tela = tela; tit.textContent = tela === 'loja' ? 'Café da Serra' : tela === 'produto' ? t(cur.nome) : t({ carrinho: 'c.cart', pagar: 'c.pagar', feito: 'c.ok' }[tela]); volta.hidden = tela === 'loja' || tela === 'feito'; volta.disabled = espera; volta.setAttribute('aria-label', t('c.voltar')); const n = conta(); nE.textContent = n; car.hidden = tela === 'carrinho' || tela === 'pagar' || tela === 'feito'; car.classList.toggle('tem', n > 0); car.setAttribute('aria-label', `${t('c.cart')} ${n}: ${t(n === 1 ? 'c.item' : 'c.items', { n })}`);
    mostra(tela === 'produto' ? cur.img[op] : itens.length && tela !== 'loja' ? itens.at(-1).p.img[itens.at(-1).op] : cur.img[op]);
    if (anima && !env.reduced) pag.firstElementChild.animate([{ opacity: 0, transform: anima }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.22,.8,.24,1)' });
    if (foco) (foco === true ? tit : $(foco, f) || tit).focus({ preventScroll: true });
  }
  const vai = (x) => { const fundo = ['loja', 'produto', 'carrinho', 'pagar', 'feito'], d = fundo.indexOf(x) >= fundo.indexOf(tela) ? 1 : -1; if (x === 'carrinho' && tela !== 'pagar') antes = tela; tela = x; paint(x === 'carrinho' && d > 0 ? 'translateY(38px)' : `translateX(${d * 30}px)`, true); };
  f.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || espera) return; const d = b.dataset;
    if (d.cat) { cat = d.cat; paint('none', `[data-cat=${cat}]`); } else if (d.ver) { cur = PROD.find((p) => p.id === d.ver); op = 0; q = 1; vai('produto'); }
    else if (d.op) { op = +d.op; paint(null, `[data-op="${op}"]`); } else if ('add' in d) { const j = itens.find((i) => i.p === cur && i.op === op); if (j) j.q = Math.min(9, j.q + q); else itens.push({ p: cur, op, q }); voz.textContent = t('c.added', { name: `${q} ${t(cur.nome)}` }); vai('carrinho'); }
    else if (d.mais || d.menos) { const k = d.mais ?? d.menos, s = d.mais ? 1 : -1; if (k === 'q') { q = clamp(q + s, 1, 9); paint(null, `[data-${s > 0 ? 'mais' : 'menos'}=q]`); } else { const i = itens[k]; i.q = Math.min(9, i.q + s); if (!i.q) itens.splice(k, 1); paint(null, i.q ? `[data-${s > 0 ? 'mais' : 'menos'}="${k}"]` : true); voz.textContent = `${t('c.sub')}: ${money(soma())}`; } }
    else if (d.tira) { itens.splice(+d.tira, 1); paint(null, true); voz.textContent = `${t('c.sub')}: ${money(soma())}`; } else if (d.ir) { if (d.ir === 'loja') cat = 'tudo'; vai(d.ir); }
    else if ('carrinho' in d) vai('carrinho'); else if ('volta' in d) vai(tela === 'pagar' ? 'carrinho' : tela === 'carrinho' ? antes : 'loja');
    else if ('paga' in d) { espera = true; paint(null, '[data-paga]'); timer = setTimeout(() => { espera = false; feito = cafe.novo(soma() + frete(), via); itens.length = 0; antes = 'loja'; const dentro = f.contains(document.activeElement); tela = 'feito'; paint('translateY(20px)', dentro); voz.textContent = t('c.done', { n: feito.id }); }, 1300); }
  });
  f.addEventListener('change', (e) => { const i = e.target; if (i.name === 'via') { via = i.value; paint(null, `[name=via][value=${via}]`); } else if (i.name === 'pago') pago = i.value; });
  f.addEventListener('keydown', (e) => { if (e.target.dataset.op == null) return; const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); op = (op + d + cur.op.length) % cur.op.length; paint(null, `[data-op="${op}"]`); });
  paint(); return { lang: () => paint() };
}

/* ---------- 5. Painel: o dia de pedidos do Café da Serra ---------- */
function app(f) {
  let filtro = 'todos', hora = null; const H = [9, 10, 11, 12, 13, 14, 15], ST = ['novo', 'preparo', 'entregue'], tot = spring(105, 7); let shown = '';
  f.innerHTML = `<div class="d-app"><header>${tt('d.app.title', 'p', 'd-h')}${tt('d.app.sample', 'span', 'selo')}</header>
    <dl class="kpi"><div><dt data-t="d.app.in">${t('d.app.in')}</dt><dd data-rec></dd></div><div><dt data-t="d.app.open">${t('d.app.open')}</dt><dd data-abe></dd></div><div><dt data-t="d.app.avg">${t('d.app.avg')}</dt><dd data-med></dd></div></dl>
    <section class="graf"><p><span data-graf-t></span><span class="leg"><i></i>${tt('d.app.in')}<i></i>${tt('d.app.open')}</span></p><div class="barras" data-barras>${H.map((h) => `<button type="button" data-hora="${h}"><span><i></i><i></i></span><small>${h}h</small></button>`).join('')}</div></section>
    <section class="fila"><div class="seg" role="group" data-filtros>${['todos', ...ST].map((k) => `<button type="button" data-filtro="${k}"><span data-t="d.app.f.${k}">${t('d.app.f.' + k)}</span> <b></b></button>`).join('')}</div><ul data-lista></ul><p class="fino" data-nada hidden>${t('d.app.none')}</p></section><p class="so-leitor" role="status" data-voz></p></div>${hint('d.app.hint')}`;
  const L = $('[data-lista]', f), voz = $('[data-voz]', f);
  function paint(novoId) {
    const P = cafe.pedidos, rec = P.filter((p) => p.status === 2).reduce((a, p) => a + p.valor, 0), all = P.reduce((a, p) => a + p.valor, 0); tot.to = rec; if (env.reduced) tot.jump(rec); shown = '';
    $('[data-abe]', f).textContent = money(all - rec); $('[data-med]', f).textContent = money(all / P.length);
    const por = H.map((h) => P.filter((p) => p.hora === h)), max = Math.max(...por.map((l) => l.reduce((a, p) => a + p.valor, 0)), 1);
    $$('[data-hora]', f).forEach((b, i) => { const s = por[i].reduce((a, p) => a + p.valor, 0), ok = por[i].filter((p) => p.status === 2).reduce((a, p) => a + p.valor, 0); const [a, c] = $$('i', b); a.style.transform = `scaleY(${ok / max})`; c.style.transform = `translateY(${-ok / max * 100}%) scaleY(${(s - ok) / max})`; b.setAttribute('aria-pressed', String(hora === H[i])); b.setAttribute('aria-label', `${H[i]}h: ${money(s)}, ${t(por[i].length === 1 ? 'd.app.one' : 'd.app.many', { n: por[i].length })}`); });
    const l = hora == null ? null : por[H.indexOf(hora)]; $('[data-graf-t]', f).textContent = l ? `${hora}h: ${money(l.reduce((a, p) => a + p.valor, 0))}, ${t(l.length === 1 ? 'd.app.one' : 'd.app.many', { n: l.length })}` : t('d.app.chart');
    $$('[data-filtro]', f).forEach((b) => { const k = b.dataset.filtro; $('b', b).textContent = k === 'todos' ? P.length : P.filter((p) => ST[p.status] === k).length; b.setAttribute('aria-pressed', String(k === filtro)); });
    const vis = P.filter((p) => (filtro === 'todos' || ST[p.status] === filtro) && (hora == null || p.hora === hora)); $('[data-nada]', f).hidden = vis.length > 0; $('[data-nada]', f).textContent = t('d.app.none');
    L.innerHTML = vis.map((p) => `<li data-id="${p.id}" data-st="${p.status}"><span><b>#${p.id}</b> ${p.nome || t('d.app.you')}</span><small>${t(p.via === 'e' ? 'd.app.ship' : 'd.app.pick')}</small><strong>${money(p.valor)}</strong><button type="button" data-anda="${p.id}" aria-label="${t('d.app.b' + p.status)}, #${p.id}. ${t('d.app.a' + p.status)}"><i></i>${t('d.app.b' + p.status)}</button></li>`).join(''); if (novoId) { const n = $(`[data-id="${novoId}"]`, L); if (n) sobe(n, -18, 520); }
  }
  let visto = cafe.pedidos[0].id; cafe.ouve.add(() => { const id = cafe.pedidos[0].id; paint(id !== visto && id); visto = id; });
  f.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.filtro) { filtro = d.filtro; hora = null; paint(); } else if (d.hora) { hora = hora === +d.hora ? null : +d.hora; paint(); }
    // novo, em preparo, entregue; o último toque desfaz, para dar para experimentar à vontade
    else if (d.anda) { const p = cafe.pedidos.find((x) => x.id === +d.anda), foco = b === document.activeElement; p.status = (p.status + 1) % 3; cafe.avisa(); voz.textContent = `#${p.id}: ${t('d.app.f.' + ST[p.status])}`; if (foco) ($(`[data-anda="${p.id}"]`, L) || $(`[data-filtro="${filtro}"]`, f)).focus({ preventScroll: true }); }
  });
  paint(); tot.jump(tot.to); return { lang: () => paint(), step(dt) { const v = money(Math.round(tot.step(dt))); if (v !== shown) $('[data-rec]', f).textContent = shown = v; } };
}

/* ---------- 6. IA: atendimento de exemplo. Cada pergunta vale uma vez por conversa. ---------- */
function ai(f) {
  const Q = ['horas', 'entrega', 'suave', 'pedido', 'mesa', 'pessoa'];   // 'mesa' abre uma continuação: 'mesa2'
  f.innerHTML = `<div class="d-ai"><header><p class="d-h">Café da Serra</p>${tt('d.ai.sample', 'span', 'selo')}<button type="button" data-zera hidden>${icon('repetir')}${tt('d.ai.again')}</button></header><div class="d-ai__l" role="log" aria-live="polite" tabindex="0" data-l></div><div class="d-ai__q" role="group" data-qs></div></div>${hint('d.ai.hint')}`;
  const L = $('[data-l]', f), G = $('[data-qs]', f), zera = $('[data-zera]', f), usadas = new Set(), fila = []; let falas = [], timer = 0, ocupado = false;
  const texto = (k) => { if (k === 'a.pedido') { const p = cafe.pedidos.find((x) => x.id === 1044); return t('d.ai.a.pedido' + p.status); } return t('d.ai.' + k); };
  const desce = () => L.scrollTo({ top: L.scrollHeight, behavior: env.reduced ? 'instant' : 'smooth' });   // só a conversa rola; a página fica onde está
  // o texto da resposta é guardado como foi dito: se o painel mudar depois, a conversa não se reescreve
  const say = (k, who) => { const p = document.createElement('p'); p.className = who; p.textContent = texto(k); L.append(p); falas.push({ k, who, p }); sobe(p, 16, 380); desce(); return p; };
  const opcoes = () => [...Q.slice(0, 5), ...(usadas.has('mesa') ? ['mesa2'] : []), 'pessoa'];
  function botoes() {
    opcoes().forEach((k, i) => { let b = $(`[data-q=${k}]`, G); if (!b) { b = document.createElement('button'); b.type = 'button'; b.dataset.q = k; b.innerHTML = `<span></span>${icon('certo')}`; G.insertBefore(b, G.children[i] || null); if (usadas.size) sobe(b, 10, 360); } $('span', b).textContent = t('d.ai.q.' + k); const u = usadas.has(k); b.classList.toggle('usada', u); u ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled'); u ? b.setAttribute('aria-label', `${t('d.ai.q.' + k)} (${t('d.ai.used')})`) : b.removeAttribute('aria-label'); });
    zera.hidden = !usadas.size;
  }
  function responde() {
    if (ocupado || !fila.length) return; ocupado = true; const k = fila.shift(); say('q.' + k, 'eu'); const w = document.createElement('p'); w.className = 'ela pensa'; w.setAttribute('aria-hidden', 'true'); w.innerHTML = '<i></i><i></i><i></i>'; L.append(w); sobe(w, 10, 300); desce();
    timer = setTimeout(() => { w.remove(); say('a.' + k, 'ela'); ocupado = false; timer = setTimeout(responde, 260); }, 900);
  }
  // marcada antes de qualquer espera: cliques rápidos ou Enter repetido na mesma pergunta não contam duas vezes; perguntas diferentes entram em fila
  G.addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (!b || usadas.has(b.dataset.q)) return; usadas.add(b.dataset.q); fila.push(b.dataset.q); botoes(); responde(); });
  function comeca(foco) { clearTimeout(timer); ocupado = false; fila.length = 0; usadas.clear(); falas = []; L.replaceChildren(); G.replaceChildren(); say('hello', 'ela'); botoes(); if (foco) $('[data-q]', G).focus({ preventScroll: true }); }
  zera.addEventListener('click', () => comeca(true)); comeca(false);
  return { lang() { falas.forEach((x) => { x.p.textContent = texto(x.k); }); botoes(); G.setAttribute('aria-label', t('d.ai.hint')); L.setAttribute('aria-label', t('d.ai.sample')); }, resize: () => { L.scrollTop = L.scrollHeight; } };
}
export const DEMOS = { site, move, '3d': tres, shop, app, ai };
