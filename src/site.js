import Lenis from 'lenis';
import { $, $$, asset, clamp, ease, env, onCalm, readStage, rgb, tom } from './env.js';
import { CASA, CLIENTS } from './data.js';
import { initLang, onLang, setLang, t } from './i18n/index.js';
import { createRetrato } from './cena/retrato.js';
import { createFundo } from './cena/fundo.js';
import { createPalco, FIM, STOPS } from './cena/palco.js';
import { createLeque } from './cena/leque.js';
import { createReel } from './cena/reel.js';
import { ensaio, semente } from './cena/ensaio.js';
import { entrada } from './cena/entrada.js';
import { createVisor } from './ui/visor.js';
import { createServicos } from './ui/servicos.js';
import { createContato } from './ui/contato.js';
import { curva, lente } from './ui/vidro.js';
import { createMotivos, createProcesso, duvidas, ferramentas, reveals } from './ui/blocos.js';


const root = document.documentElement; history.scrollRestoration = 'manual';
let frozen = false; const isFrozen = () => frozen;
readStage();

/* ---------- Rolagem ---------- */
let lenis = null; const locks = new Set();
function smoothScroll() {
  const on = env.fine && !env.reduced; if (on === !!lenis) return;
  if (on) { lenis = new Lenis({ lerp: .12, autoRaf: false }); if (locks.size) lenis.stop(); } else { lenis.destroy(); lenis = null; }
}
const lock = (key, on) => { on ? locks.add(key) : locks.delete(key); const any = locks.size > 0; root.classList.toggle('travado', any); if (lenis) any ? lenis.stop() : lenis.start(); };
function goTo(y, now) {
  y = Math.max(0, y); if (!lenis) return window.scrollTo({ top: y, behavior: now || env.reduced ? 'instant' : 'smooth' });
  const d = Math.abs(y - lenis.animatedScroll) / innerHeight; lenis.scrollTo(y, { immediate: !!now, force: true, duration: clamp(.7 + d * .12, .8, 1.8), easing: (x) => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2) });
}

/* ---------- Peças ---------- */
const fundo = createFundo({ frozen: isFrozen }), retrato = createRetrato(), palco = createPalco({ retrato, fundo, frozen: isFrozen });
const contato = createContato({ lock }), leque = createLeque({ frozen: isFrozen });
const visor = createVisor({ lock, ask: (from) => contato.open(from) });
const servicos = createServicos({ frozen: isFrozen }), reel = createReel({ frozen: isFrozen }), motivos = createMotivos({ vai: (y) => goTo(y) }), processo = createProcesso();
ferramentas(); duvidas(); reveals();

/* ---------- Medidas, lidas uma vez por mudança de tamanho ---------- */
const sec = {}; let vh = innerHeight, tops = [], tone = null;
const top = (el) => el.getBoundingClientRect().top + window.scrollY;
function measure() {
  vh = innerHeight; fundo.measure(); palco.measure(); leque.measure(); reel.measure(); servicos.measure(); motivos.measure();
  for (const el of $$('[data-sec],[data-trilho]')) sec[el.dataset.sec || 'trilho'] = { top: top(el), h: el.offsetHeight };
  tops = $$('[data-cliente]').map(top); processo.measure(); navMark(true); tone = null;
}

/* ---------- Navegação ---------- */
const menuB = $('[data-menu]'), header = $('[data-topo]'), links = $$('.menu a'), mark = $('.menu__marca');
links.forEach((a, i) => a.style.setProperty('--n', i));
const menu = $('#menu'); let fecha = 0; header.classList.toggle('lente', curva);
function setMenu(on) {
  if (root.classList.contains('menu-aberto') === on) return; clearTimeout(fecha); root.classList.toggle('menu-fecha', !on); if (!on) fecha = setTimeout(() => root.classList.remove('menu-fecha'), 440);
  // o vidro não tem cor: a letra fica clara ou escura conforme o que a lâmina cobre na maior parte
  if (on) { const y = scrollY, h = menu.offsetHeight; lente(menu.offsetWidth, h, 28); let claro = 0; for (let k = 0; k < 7; k++) { const at = y + 20 + h * k / 6; if (faixa(at, y, (s) => at > s.top && at < s.top + s.h).endsWith('claro')) claro++; } header.classList.toggle('em-cor', claro < 4); } else tone = null;
  root.classList.toggle('menu-aberto', on); lock('menu', on);
  menuB.setAttribute('aria-expanded', String(on)); menuB.setAttribute('aria-label', t(on ? 'menu.close' : 'menu.open')); $('main').inert = on;
}
onLang(() => menuB.setAttribute('aria-label', t(root.classList.contains('menu-aberto') ? 'menu.close' : 'menu.open')));
menuB.addEventListener('click', () => setMenu(!root.classList.contains('menu-aberto'))); $('.menu__cta').addEventListener('click', () => { setMenu(false); menuB.focus(); }, true);
addEventListener('pointerdown', (e) => { if (root.classList.contains('menu-aberto') && !header.contains(e.target)) setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu-aberto')) { setMenu(false); menuB.focus(); } });
const clientY = (i) => (env.stage ? sec.trilho.top + STOPS[i] * vh : top($$('[data-cliente]')[i]) - 60);
const yOf = (id) => id === 'inicio' ? 0 : id === 'projetos' || id === 'clientes' ? (env.stage ? clientY(0) : sec.clientes.top - 36) : id === 'reel' ? reel.start() : top(document.getElementById(id)) + (id === 'contato' ? 0 : -20);
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.getAttribute('href').slice(1), el = document.getElementById(id === 'projetos' ? 'clientes' : id); if (!el) return;
  e.preventDefault(); setMenu(false); goTo(yOf(id)); if (id !== 'inicio') history.replaceState(null, '', '#' + id); else history.replaceState(null, '', location.pathname + location.search);
  if (e.detail === 0) { const h = $('h1, h2', el); h.tabIndex = -1; h.focus({ preventScroll: true }); }   // teclado: o foco vai junto
});
$$('[data-ir]').forEach((b) => b.addEventListener('click', () => goTo(clientY(+b.dataset.ir))));
// Na cena presa, a rolagem acompanha o foco do teclado
addEventListener('focusin', (e) => {
  const el = e.target; if (!env.stage || !el.matches?.(':focus-visible')) return; const art = el.closest('[data-cliente]'), hero = el.closest('.abre');
  if (art) { const y = clientY($$('[data-cliente]').indexOf(art)), hot = window.scrollY < vh * .4 && el.classList.contains('tela'); if (!hot && Math.abs(window.scrollY - y) > vh * .25) goTo(y, true); }
  else if (hero && window.scrollY > vh * .2) goTo(0, true); else if (el.closest('.reel__b')) { if (Math.abs(window.scrollY - reel.start()) > vh * .3) goTo(reel.start(), true); } else if (el.closest('.escolha') && window.scrollY < vh * .8) goTo(clientY(0), true);
});
const navIds = { projetos: ['trilho', 'autorais'], servicos: ['servicos'], processo: ['processo'], duvidas: ['duvidas'] }; let navAt = null;
function navMark(force) {
  const y = window.scrollY + vh * .4; let at = null;
  if (window.scrollY > vh * .6) for (const [id, s] of Object.entries(navIds)) if (y >= sec[s[0]]?.top && y < sec[s.at(-1)].top + sec[s.at(-1)].h) at = id;
  if (at === navAt && !force) return; navAt = at; const a = at && links.find((l) => l.hash === '#' + at); links.forEach((l) => (l === a ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')));
  // o realce anda de uma seção para a outra; na primeira vez ele nasce no lugar
  // no menu do celular não há realce: medir ali só obrigaria a página a se recalcular no meio da rolagem
  if (innerWidth < 1000) return;
  if (a) { if (mark.style.getPropertyValue('--o') !== '1') mark.classList.add('nasce'); mark.style.setProperty('--x', a.offsetLeft + 'px'); mark.style.setProperty('--l', a.offsetWidth + 'px'); void mark.offsetWidth; mark.classList.remove('nasce'); } mark.style.setProperty('--o', a ? 1 : 0);
}
onLang(() => requestAnimationFrame(() => sec.trilho && measure()));

/* ---------- Tema, idioma e pausa ---------- */
const themeB = $('[data-tema-b]'), themeLabel = () => themeB.setAttribute('aria-label', t(root.dataset.tema === 'escuro' ? 'theme.light' : 'theme.dark'));
onLang(themeLabel);
function setTheme(v, save) { root.dataset.tema = v; themeLabel(); servicos.theme(); if (save) try { localStorage.setItem('gn-tema', v); } catch {} }
themeB.addEventListener('click', () => {
  const v = root.dataset.tema === 'escuro' ? 'claro' : 'escuro';
  if (env.reduced || !document.startViewTransition) return setTheme(v, true);
  root.classList.add('troca-tema'); const vt = document.startViewTransition(() => setTheme(v, true)); vt.finished.finally(() => root.classList.remove('troca-tema'));
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => { try { if (localStorage.getItem('gn-tema')) return; } catch {} setTheme(e.matches ? 'escuro' : 'claro'); });
$$('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
const stillB = $('[data-pausa]'), stillLabel = () => stillB.setAttribute('aria-label', t(frozen ? 'motion.play' : 'motion.pause'));
onLang(stillLabel); stillB.addEventListener('click', () => { frozen = !frozen; stillB.classList.toggle('pausado', frozen); root.classList.toggle('parado', frozen); stillLabel(); });

/* ---------- Cursor e sorriso ---------- */
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return; palco.pointer(e.clientX, e.clientY); reel.pointer(e.clientX, e.clientY); motivos.pointer(e.clientX, e.clientY); visor.cursor(e);
}, { passive: true });
root.addEventListener('pointerleave', () => { palco.leave(); visor.cursor(null); });
$$('[data-sorriso]').forEach((b) => { for (const [ev, on] of [['pointerenter', 1], ['focus', 1], ['pointerleave', 0], ['blur', 0]]) b.addEventListener(ev, () => retrato.smile(!!on)); });
$$('.abre .tela').forEach((b) => b.addEventListener('pointerdown', () => palco.next(b.dataset.abrir)));

/* ---------- Ciclo único: só trabalha o que está na tela ---------- */
const obra = $('[data-obra]'), final = $('[data-contato-g]'); let subida = '', scrollAt = 0, lastT = 0, lastY = 0, hidden = false, tapada = false;
let molhada = 12;                                        // os primeiros quadros desenham tudo, mesmo atrás da entrada: a placa compila antes de a página aparecer
function frame(now) {
  requestAnimationFrame(frame); const dt = clamp((now - lastT) / 1000, .001, .05); lastT = now; lenis?.raf(now); if (document.hidden) return;
  // atrás da viagem de entrada ou de um projeto aberto nada aparece: a página inteira descansa
  const coberta = entrada?.coberta && !molhada; if (molhada) molhada--; if (coberta) return;
  if (visor.cobre) { if (!tapada) { tapada = true; palco.pausa(); leque.update(dt, scrollY, false); servicos.update(dt, now, false); reel.update(dt, now, scrollY, false, false); } return; } tapada = false;
  const y = window.scrollY, near = (s, pad = 0) => y + vh * (1 + pad) > s.top && y < s.top + s.h + vh * pad;
  palco.update(dt, y - sec.trilho.top, near(sec.trilho));
  // o fundo só trabalha quando uma abertura está na tela; o final sobe um pouco mais devagar que a folha que o descobre
  const palcoOn = near(sec.trilho), fim = near(sec.contato), meio = !palcoOn && !fim && motivos.aberto(y);
  if (fim) { fundo.veste('fim'); fundo.luz(.74, .3, env.stage ? .2 : .5, .8); if (env.stage) { const s = ((1 - ease(clamp((y + vh - sec.contato.top) / Math.min(vh, sec.contato.h)))) * -vh * .16).toFixed(1); if (s !== subida) { subida = s; final.style.transform = `translate3d(0,${s}px,0)`; } } else if (subida) { subida = ''; final.style.transform = ''; } }
  else if (meio) { fundo.veste('estudio'); fundo.luz(...motivos.luz()); }
  fundo.sobe(env.reduced ? 0 : y / vh * .11); fundo.step(dt, palcoOn || fim || meio);
  if (y < sec.trilho.top + vh * .96) retrato.step(dt);
  leque.update(dt, y, near(sec.autorais, .1)); servicos.update(dt, now, near(sec.servicos)); reel.update(dt, now, y, near(sec.reel, .9), near(sec.reel)); motivos.update(dt, y, near(sec.motivos)); processo.update(dt, y, near(sec.processo));
  if (Math.abs(y - scrollAt) > 3) visor.cursor(null); scrollAt = y; visor.step(dt);
  // topo: transparente sobre cor, sólido sobre papel; some ao descer pelo conteúdo e volta ao subir
  const at = y + 38, over = (s) => at > s.top && at < s.top + s.h, novo = faixa(at, y, over);
  if (novo !== tone && !root.classList.contains('menu-aberto')) { tone = novo; const [cor, solto, claro] = novo.split('|'); header.classList.toggle('em-cor', !claro); header.classList.toggle('solto', !!solto); header.style.setProperty('--topo-f', cor || 'var(--papel)'); }
  if (Math.abs(y - lastY) > 6) { const down = y > lastY && y > vh * .7 && !(env.stage && over(sec.trilho)) && !lenis?.isLocked; if (down !== hidden) { hidden = down; header.classList.toggle('some', hidden); obra.classList.toggle('sem-topo', hidden); } lastY = y; navMark(); }
}

// cor do topo: "cor|solto|claro". Solto = sem fundo, só onde nada passa por baixo dele; no resto ele é sólido, na cor do capítulo.
function faixa(at, y, over) {
  if (over(sec.trilho)) { const u = (y - sec.trilho.top) / vh; if (env.stage) return u < FIM ? '|solto|' : (u < FIM + .42 ? tom(CLIENTS.at(-1).cor) : $('#autorais').style.getPropertyValue('--tom')) + '||'; if (env.reduced ? u < .06 : y < sec.clientes.top + 8) return '|solto|'; let c = CLIENTS[0].cor; tops.forEach((t, i) => { if (at > t) c = CLIENTS[i].cor; }); return tom(c) + '||'; }
  if (over(sec.autorais)) return `${$('#autorais').style.getPropertyValue('--tom')}||`;
  if (over(sec.reel)) return !env.stage ? '#0b0b0e||' : reel.escuro ? '|solto|' : '|solto|claro';
  if (over(sec.motivos) && at < sec.motivos.top + motivos.janela) return env.stage ? '|solto|' : '#15171f||';
  if (over(sec.processo)) return 'var(--noite)||';
  if (over(sec.contato)) return env.stage ? '|solto|' : tom(CASA.cor) + '||';
  return '||claro';
}

/* ---------- Partida ---------- */
initLang(); retrato.host($('[data-retrato-casa=topo]')); smoothScroll(); measure();
if (location.hash.length > 1) { const id = location.hash.slice(1); if (id.startsWith('projeto/')) visor.open(id.slice(8)); else if (id === 'projetos' || document.getElementById(id)) requestAnimationFrame(() => goTo(yOf(id), true)); }
const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300)), aquece = () => (env.saveData || env.reduced ? Promise.resolve() : semente().catch(() => {}));
/* Vídeos dos projetos: o começo de cada um é baixado durante a entrada; depois eles são abertos um a um, com a página parada, e ficam
   no primeiro quadro (abrir um decodificador custa um quadro longo). Clientes em alta, telas do topo na prévia leve. Em rede lenta só o
   primeiro; no celular as cenas usam imagens, então são elas que ficam decodificadas. */
const rede = navigator.connection || {}, lenta = /2g|3g/.test(rede.effectiveType || '') || rede.downlink < 2.5, ORDEM = [...CLIENTS.map((c) => c.slug), 'bmw', 'monolito', 'nebula'];
async function baixa() {
  if (env.saveData || env.reduced) return;
  const comeco = (s) => fetch(asset(`projetos/${s}${CLIENTS.some((c) => c.slug === s) ? '' : '-m'}.mp4`), { headers: { Range: 'bytes=0-524287' }, priority: 'low' }).then((r) => r.arrayBuffer()).catch(() => {});
  const fila = env.stage ? ORDEM.slice(0, lenta ? 1 : 7).map((s) => () => comeco(s)) : CLIENTS.map((c, i) => () => { const im = $('.tela img', $$('[data-cliente]')[i]); im.loading = 'eager'; return im.decode().catch(() => {}); });
  const vai = async () => { while (fila.length) { await fila.shift()(); } }; await Promise.all([vai(), vai(), vai()]);
}
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
let abrindo = null; const abreVideos = () => (abrindo ||= (async () => { if (!env.stage || lenta || env.saveData) return; for (const s of ORDEM) { while (!parada(120)) await espera(80); await Promise.race([palco.carrega(s), espera(4000)]); await espera(90); } })());
// depois do retrato, espera um instante sem rolagem para preparar os óculos do reel
let quieto = 0, mexeu = 0; for (const e of ['pointermove', 'pointerdown', 'keydown']) addEventListener(e, () => { mexeu = performance.now(); }, { passive: true }); addEventListener('scroll', () => { quieto = performance.now(); }, { passive: true }); const parada = (ms) => performance.now() - quieto > ms && !document.hidden && !locks.size;
const calma = () => { if (env.saveData || env.reduced) return; if (performance.now() - quieto > 900 && !document.hidden && !entrada?.viva) { palco.prepare(); reel.prepare(); $$('.grupo img').forEach((i) => { i.loading = 'eager'; }); [...$$('.fone img'), $('.carta__m img')].forEach((i) => { i.loading = 'eager'; i.decode().catch(() => {}); });  setTimeout(async () => { const livre = () => parada(400) && performance.now() - mexeu > 400 && !frozen, vale = !/sem-ensaio/.test(location.search);
   // no computador o leque é ensaiado antes de os vídeos abrirem: é o trecho mais caro e o primeiro depois dos clientes
   if (vale && env.stage) { await Promise.race([$('.carta__m img').decode().catch(() => {}), espera(1500)]); await ensaio(livre, '.autorais'); }
   await abreVideos(); if (vale) await (env.stage ? ensaio(livre, '.servicos,.motivos,.processo,.duvidas,.contato') : ensaio(livre)); if (!lenta) leque.prepara(() => scrollY > vh * .5 && parada(300)); }, 300);   // os vídeos dos autorais só baixam depois que a pessoa começa a descer: são 6 MB
 } else setTimeout(calma, 400); };
const vivo = () => (env.gl && !env.saveData && !env.reduced ? retrato.load().catch((e) => console.info('Retrato parado:', e.message)) : Promise.reject());
if (entrada?.viva) {
  lock('entrada', true); fundo.monta(); entrada.cheia.then(baixa);                          // primeiro os mundos da entrada, depois os vídeos
  aquece().then(() => entrada.liga({
    revela() { fundo.clarao(2.4); }, chega() { palco.entra(); lock('entrada', false); },
    fim() { quieto = performance.now(); setTimeout(abreVideos, 1250); setTimeout(() => idle(() => servicos.prepare(), { timeout: 1200 }), 500); },
  }));
  vivo().then(calma, calma);                                                                // sem o retrato vivo (navegador sem WebCodecs), o resto da preparação vale do mesmo jeito
} else {
  // as telas do topo entram depois que a placa já conhece os desenhos da página: nada compete com a entrada
  aquece().then(() => palco.entra());
  // a primeira demonstração é montada com a página ainda no topo, sem esperar o retrato: montá-la na chegada custava um quadro longo
  const start = () => setTimeout(() => idle(() => { fundo.monta(); setTimeout(() => idle(() => servicos.prepare(), { timeout: 1200 }), 700); vivo().then(calma, calma); }, { timeout: 1500 }), 500);
  document.readyState === 'complete' ? start() : addEventListener('load', start);
}
requestAnimationFrame((n) => { lastT = n; root.classList.add('pronto'); frame(n); });
let rz; const relayout = () => { clearTimeout(rz); rz = setTimeout(() => { readStage(); smoothScroll(); measure(); retrato.resize(); lenis?.resize(); if (innerWidth >= 1000) setMenu(false); }, 100); };
addEventListener('resize', relayout); onCalm(relayout); new ResizeObserver(relayout).observe($('main')); document.fonts?.ready.then(relayout);
if (import.meta.env.DEV) window.__p = { fundo, retrato, palco, leque, reel, visor, sec, goTo, get lenis() { return lenis; }, env };
