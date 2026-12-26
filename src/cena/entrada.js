// Entrada: seda preta no escuro; a luz atravessa por trás e cada projeto que fica pronto para tocar pinta o pano com a sua cor. Quando
// tudo chegou (ou no limite de tempo), a cor da casa cobre o pano e ele é puxado por cima da câmera. Atrás dele já estão o fundo vivo e o
// título; o retrato só sobe depois. Qualquer toque, tecla ou rolagem puxa o pano na hora. Na volta do visitante, só a puxada.
import { $, env } from '../env.js';
import { CASA } from '../data.js';

const root = document.documentElement, COMANDOS = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
function abre() {
  let volta = false; try { volta = !!localStorage.getItem('gn-entrada') && !/[?&]entrada\b/.test(location.search); } catch {}
  const el = $('[data-entrada]'), cv = $('canvas', el), nome = $('[data-entrada-n]', el);
  let fase = 'escuro', manda = () => {}, fecha = () => {}, site = null, revelou = false, chegou = false; const espera = [], diz = (q, v) => { if (site) site[q]?.(v); else espera.push([q, v]); };
  const mede = () => manda('mede', [innerWidth, innerHeight]), pula = (e) => { if (e.type !== 'keydown' || !/^(Shift|Control|Alt|Meta)$/.test(e.key)) manda('pula'); };
  const revela = () => { if (!revelou) { revelou = true; root.classList.add('entrada-puxa'); el.classList.add('puxa'); diz('revela'); } }, chega = () => { revela(); if (!chegou) { chegou = true; root.classList.replace('entrada-puxa', 'entrada-chega'); diz('chega'); } };
  function acaba(seco) {
    if (fase === 'fim') return; fase = 'fim'; for (const e of COMANDOS) removeEventListener(e, pula); removeEventListener('resize', mede); if (seco) el.classList.add('some'); chega();
    try { sessionStorage.setItem('gn-entrada', '1'); localStorage.setItem('gn-entrada', '1'); } catch {}
    setTimeout(() => { el.remove(); fecha(); root.classList.remove('entrada-on'); diz('fim'); setTimeout(() => root.classList.remove('entrada-chega'), 1400); }, seco ? 340 : 0);
  }
  const ouve = (q, v) => { if (fase === 'fim') return; if (q === 'pano') { fase = 'ar'; cv.classList.add('on'); } else if (q === 'onda') { nome.textContent = v; nome.parentElement.classList.add('on'); } else if (q === 'puxa') { fase = 'puxa'; revela(); } else if (q === 'chega') chega(); else if (q === 'fim') acaba(); else if (q === 'falha') { console.info('Entrada direta:', v); acaba(true); } };
  const pronta = window.__entrada;                                           // worker já ligado pelo HTML, com os avisos que chegaram até agora
  if (pronta) { const { w, q } = pronta; w.onmessage = ({ data: [a, v] }) => ouve(a, v); manda = (a, v) => w.postMessage([a, v]); fecha = () => w.terminate(); for (const [a, v] of q.splice(0)) ouve(a, v); }
  else {                                                                      // sem WebGL em worker: a mesma cena, na própria página
    const dados = window.__tecido.then((r) => { if (!r.ok) throw new Error('tecido ' + r.status); return r.arrayBuffer(); });
    import('./entrada-cena.js').then(({ cenaDaEntrada, gira }) => { const op = { cv, w: innerWidth, h: innerHeight, dpr: devicePixelRatio || 1, leve: innerWidth < 700, curta: volta, casa: { ...CASA, nome: 'Gabriel Novaes' }, dados, avisa: ouve }, c = cenaDaEntrada(op); manda = c.recebe; fecha = c.fecha; if (site) manda('site'); gira(c); }).catch((e) => ouve('falha', e.message));
  }
  for (const e of COMANDOS) addEventListener(e, pula, { passive: true }); addEventListener('resize', mede);
  return {
    get coberta() { return fase === 'ar'; }, get viva() { return fase !== 'fim'; },
    // o site avisa cada projeto pronto, quando não falta nenhum e quando ele mesmo pode ser mostrado
    cor(c) { manda('cor', { cor: c.cor, luz: c.luz, nome: c.name }); }, tudo() { manda('tudo'); },
    liga(o) { site = o; if (fase !== 'fim') el.classList.add('aberta'); manda('site'); for (const [q, v] of espera.splice(0)) o[q]?.(v); },
  };
}
export const entrada = root.classList.contains('entrada-on') ? (env.gl && !env.reduced ? abre() : (root.classList.remove('entrada-on'), null)) : null;
if (!entrada) $('[data-entrada]')?.remove();
