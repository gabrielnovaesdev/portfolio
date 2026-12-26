// Entrada: uma viagem pelo espaço. A galáxia, um mundo para cada cliente e, no fim, o eclipse: a estrela da cor da casa explode e a onda
// abre o site, que foi montado atrás dela. O retrato só sobe depois. "Pular", qualquer tecla de ação, rolagem ou arrasto cortam direto para
// o eclipse. Na volta do visitante, só o eclipse; na mesma visita, nada.
import { $, $$, env } from '../env.js';

const root = document.documentElement;
function abre() {
  const el = $('[data-entrada]'), cv = $('canvas', el), nomes = $$('.entrada__m', el), pular = $('.entrada__p', el), curta = el.classList.contains('curta');
  let fase = 'escuro', manda = () => {}, fecha = () => {}, site = null, revelou = false, chegou = false, andou = 0, toque = null, cheio, vigia = 0; const espera = [], cheia = new Promise((r) => { cheio = r; }), diz = (q, v) => { if (site) site[q]?.(v); else espera.push([q, v]); };
  const mede = () => manda('mede', [innerWidth, innerHeight]), pula = () => { manda('pula'); el.classList.add('pulou'); };
  // só gestos de quem quer seguir em frente: um clique solto ou um toque distraído não cortam a viagem
  const ouvidos = { keydown: (e) => { if (e.key === 'Escape' || (/^(Enter| |ArrowDown|PageDown|End)$/.test(e.key) && e.target !== pular)) pula(); }, wheel: (e) => { andou += Math.abs(e.deltaY); if (andou > 90) pula(); }, touchstart: (e) => { toque = e.touches[0].clientY; }, touchmove: (e) => { if (toque !== null && Math.abs(e.touches[0].clientY - toque) > 44) { toque = null; pula(); } }, pointermove: (e) => { if (e.pointerType === 'mouse') manda('mira', [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]); }, resize: mede };
  const revela = () => { if (!revelou) { revelou = true; root.classList.add('entrada-puxa'); el.classList.add('puxa'); diz('revela'); } }, chega = () => { revela(); if (!chegou) { chegou = true; root.classList.replace('entrada-puxa', 'entrada-chega'); diz('chega'); } };
  function acaba(seco) {
    if (fase === 'fim') return; fase = 'fim'; clearInterval(vigia); for (const e in ouvidos) removeEventListener(e, ouvidos[e]); if (seco) el.classList.add('some'); cheio(); chega();
    try { sessionStorage.setItem('gn-entrada', '1'); localStorage.setItem('gn-entrada', '1'); } catch {}
    setTimeout(() => { el.remove(); fecha(); root.classList.remove('entrada-on'); diz('fim'); setTimeout(() => root.classList.remove('entrada-chega'), 1400); }, seco ? 340 : 0);
  }
  let sinal = performance.now();
  const ouve = (q, v) => {
    if (fase === 'fim') return; sinal = performance.now();
    if (q === 'pano') { fase = 'ar'; cv.classList.add('on'); el.classList.add('viva'); } else if (q === 'frase') el.classList.add('partiu'); else if (q === 'mundo') nomes.forEach((n, i) => { n.classList.toggle('foi', i !== v && n.classList.contains('on')); n.classList.toggle('on', i === v); });
    else if (q === 'cheio') cheio(); else if (q === 'puxa') { fase = 'puxa'; revela(); } else if (q === 'chega') chega(); else if (q === 'fim') acaba(); else if (q === 'falha') { console.info('Entrada direta:', v); acaba(true); }
  };
  const pronta = window.__entrada;                                           // worker já ligado pelo HTML, com os avisos que chegaram até agora
  if (pronta) { const { w, q } = pronta; w.onmessage = ({ data: [a, v] }) => ouve(a, v); w.onerror = () => ouve('falha', 'worker'); manda = (a, v) => w.postMessage([a, v]); fecha = () => w.terminate(); for (const [a, v] of q.splice(0)) ouve(a, v); }
  else import('./entrada-cena.js').then(({ cenaDaEntrada, gira }) => {        // sem WebGL em worker: a mesma viagem, na própria página
    const c = cenaDaEntrada({ cv, w: innerWidth, h: innerHeight, dpr: devicePixelRatio || 1, leve: innerWidth < 700, curta, base: new URL('media/entrada/', $('link[rel=icon]').href).href, avisa: ouve }); manda = c.recebe; fecha = c.fecha; if (site) manda('site'); gira(c);
  }).catch((e) => ouve('falha', e.message));
  for (const e in ouvidos) addEventListener(e, ouvidos[e], { passive: true }); pular.addEventListener('click', pula);
  vigia = setInterval(() => { if (!document.hidden && performance.now() - sinal > 14000) ouve('falha', 'sem resposta'); if (document.hidden) sinal = performance.now(); }, 1000);
  return {
    cheia, get coberta() { return fase === 'ar'; }, get viva() { return fase !== 'fim'; },
    liga(o) { site = o; manda('site'); for (const [q, v] of espera.splice(0)) o[q]?.(v); },   // o site já pode ser mostrado
  };
}
export const entrada = root.classList.contains('entrada-on') ? (env.gl && !env.reduced ? abre() : (root.classList.remove('entrada-on'), null)) : null;
if (!entrada) $('[data-entrada]')?.remove();
