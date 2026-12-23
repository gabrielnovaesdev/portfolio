// Serviços: abas com teclado e uma demonstração que funciona em cada uma. A demonstração só é montada quando aparece.
import { $, $$, env, spring } from '../env.js';
import { onLang } from '../i18n/index.js';
import { DEMOS } from './demos.js';
export function createServicos({ frozen }) {
  const tabs = $$('[data-aba]'), panels = $$('[data-painel]'), mark = $('.abas__marca'), list = $('[data-abas]'), box = $('[data-paineis]'), live = {}; let at = 0, near = false, anims = [];
  const my = spring(0, 13), mh = spring(1, 13);
  const demo = (i) => { const f = $('[data-demo]', panels[i]), id = f.dataset.demo; return (live[id] ||= DEMOS[id](f, { frozen })); };
  function place(jump) { const b = tabs[at]; my.to = b.offsetTop; mh.to = b.offsetHeight; if (jump) { my.jump(my.to); mh.jump(mh.to); paint(); } }
  const paint = () => { mark.style.transform = `translate3d(0,${my.v.toFixed(2)}px,0)`; mark.style.height = mh.v.toFixed(1) + 'px'; };
  function pick(i, focus) {
    if (i === at) return; const old = panels[at], next = panels[i], dir = i > at ? 1 : -1; live[$('[data-demo]', old).dataset.demo]?.off?.(); at = i;
    tabs.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; }); if (focus) tabs[i].focus();
    // o painel troca na hora: nunca há dois ativos nem texto sobre texto. Só o conteúdo do novo se move, sobre o mesmo fundo.
    anims.forEach((a) => a.cancel()); anims = []; old.setAttribute('data-fora', ''); next.removeAttribute('data-fora'); if (near) demo(i).on?.(); place(); if (env.reduced) return;
    const sobe = (el, delay, y, x = 0) => anims.push(el.animate([{ opacity: 0, transform: `translate(${x}px,${y}px)` }, { opacity: 1, transform: 'none' }], { duration: 460, delay, easing: 'cubic-bezier(.22,.8,.24,1)', fill: 'backwards' }));
    [...$('[data-demo]', next).children].forEach((el, k) => sobe(el, k * 50, dir * 22)); [...$('.servico__t', next).children].forEach((el, k) => sobe(el, 60 + k * 45, 12));
  }
  tabs.forEach((b, i) => b.addEventListener('click', () => pick(i)));
  list.addEventListener('keydown', (e) => { const n = tabs.length, to = { ArrowDown: at + 1, ArrowRight: at + 1, ArrowUp: at - 1, ArrowLeft: at - 1, Home: 0, End: n - 1 }[e.key]; if (to == null) return; e.preventDefault(); pick((to + n) % n, true); });
  onLang(() => requestAnimationFrame(() => { place(true); Object.values(live).forEach((d) => d.lang?.()); }));
  return {
    measure() {
      // altura do maior painel reservada: trocar de aba não empurra o resto da página
      box.style.minHeight = ''; if (innerWidth >= 1000) { panels.forEach((p) => p.removeAttribute('data-fora')); const h = Math.max(...panels.map((p) => p.offsetHeight)); panels.forEach((p, i) => i !== at && p.setAttribute('data-fora', '')); box.style.minHeight = h + 'px'; }
      place(true); Object.values(live).forEach((d) => d.resize?.()); }, prepare() { const d = demo(at); d.resize?.(); d.step?.(.001, 0); }, theme() { Object.values(live).forEach((d) => d.theme?.()); }, pick,
    update(dt, now, on) { if (on !== near) { near = on; if (on) demo(at).on?.(); else demo(at).off?.(); } if (!on) return; if (!my.still || !mh.still) { my.step(dt); mh.step(dt); paint(); } demo(at).step?.(dt, now); },
  };
}
