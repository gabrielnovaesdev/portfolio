// Leque dos projetos autorais: seis folhas sobrepostas. Só posição muda (transform), então abre e inverte sem recalcular a página.
import { $, $$, asset, clamp, ease, env, spring, tom } from '../env.js';
export function createLeque({ frozen }) {
  const box = $('[data-leque]'), sala = $('#autorais'), ant = $('[data-leque-ant]'), prox = $('[data-leque-prox]'), conta = $('[data-leque-n]'), trilha = $('[data-leque-t]'), cards = $$('[data-carta]').map((el, i) => ({ el, i, slug: el.dataset.carta, b: $('button', el), m: $('.carta__m', el), side: $('.carta__lado', el), text: $('.carta__t', el), ic: $('.carta__i', el), x: spring(0, 9), o: spring(i ? 0 : 1, 9), video: null }));
  let open = 0, C = 1, full = 1, slim = 1, first = true, top = 0, vh = 1, dirty = true, near = false, wait = 0, dedo = false;
  const N = cards.length;
  function measure() {
    C = box.clientWidth; vh = innerHeight; top = box.getBoundingClientRect().top + scrollY; dirty = true;
    if (!env.stage) { cards.forEach((c) => { c.el.style.transform = c.m.style.transform = c.text.style.opacity = c.side.style.opacity = c.ic.style.opacity = ''; }); box.style.removeProperty('--full'); return; }
    slim = Math.round(C * .084); full = C - slim * (N - 1); box.style.setProperty('--full', full + 'px'); box.style.setProperty('--slim', slim + 'px'); target(); if (first) { first = false; cards.forEach((c) => c.x.jump(c.x.to)); }
    // já espalhadas antes de aparecer: empilhadas, só a de cima era desenhada, e as outras cinco custavam juntas um quadro de até 200 ms na chegada
    if (!near) poe(chegada(scrollY), 0);
  }
  // posição de cada folha para uma chegada k (0 = ainda atrás da última, 1 = leque aberto)
  const chegada = (y) => (env.reduced ? 1 : ease(clamp((y + vh - top) / (vh * .72))));
  function poe(k, dt) {
    cards.forEach((c) => { const x = c.x.step(dt), o = c.o.step(dt); c.el.style.transform = `translate3d(${(x + (1 - k) * (C - x - slim) * (c.i / (N - 1)) * .9).toFixed(2)}px,${((1 - k) * 60 * c.i).toFixed(1)}px,0)`; c.m.style.transform = `translate3d(${(-(1 - o) * (full - slim) * .5).toFixed(2)}px,0,0)`; c.text.style.opacity = c.ic.style.opacity = clamp(o * 2.4 - 1.4).toFixed(3); c.side.style.opacity = clamp(1 - o * 2.5).toFixed(3); });
  }
  function target() { cards.forEach((c) => { c.x.to = c.i <= open ? c.i * slim : full + (c.i - 1) * slim; c.o.to = c.i === open ? 1 : 0; c.el.classList.toggle('on', c.i === open); }); dirty = true; }
  const pinta = () => { sala.style.setProperty('--tom', tom(cards[open].el.style.getPropertyValue('--cor'))); conta.textContent = `${open + 1} / ${N}`; trilha.style.transform = `translateX(${open * 100}%)`; ant.disabled = !open; prox.disabled = open === N - 1; };
  function pick(i) { if (i === open) return; open = i; target(); pinta(); wait = .28; }
  // celular: a folha mais próxima da margem é a aberta; as setas andam uma por vez
  const passo = () => cards[1].el.offsetLeft - cards[0].el.offsetLeft, vai = (d) => { const i = clamp(open + d, 0, N - 1); box.scrollTo({ left: i * passo(), behavior: env.reduced ? 'instant' : 'smooth' }); };
  box.addEventListener('scroll', () => { if (env.stage) return; const fim = box.scrollLeft > box.scrollWidth - box.clientWidth - 4, i = fim ? N - 1 : clamp(Math.round(box.scrollLeft / passo()), 0, N - 1); if (i !== open) { open = i; pinta(); } }, { passive: true });
  ant.addEventListener('click', () => vai(-1)); prox.addEventListener('click', () => vai(1)); pinta();
  const abre = (c) => { if (!c.video) { const v = c.video = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.tabIndex = -1; v.disablePictureInPicture = true; v.src = asset(`projetos/${c.slug}.mp4`); v.addEventListener('playing', () => v.classList.add('on')); v.addEventListener('error', () => v.remove()); c.m.prepend(v); } return c.video; }, video = (c) => { abre(c).play().catch(() => {}); };
  cards.forEach((c) => {
    c.b.addEventListener('pointermove', (e) => { if (env.stage && e.pointerType !== 'touch' && c.i !== open) pick(c.i); });
    c.b.addEventListener('focus', () => env.stage && c.b.matches(':focus-visible') && pick(c.i));
    // clique do mouse abre sempre o projeto em que se clicou, mesmo que a folha ainda esteja andando ou tenha parado ali pela rolagem;
    // no toque, que não tem como apontar antes, o primeiro abre a folha e o segundo abre o projeto
    c.b.addEventListener('pointerdown', (e) => { dedo = e.pointerType === 'touch'; });
    c.b.addEventListener('click', (e) => { if (env.stage && c.i !== open) { pick(c.i); if (dedo && e.detail) return; } c.b.dispatchEvent(new CustomEvent('abrir', { bubbles: true, detail: { slug: c.slug, media: env.stage ? c.el : c.m } })); });
  });
  return {
    measure, get open() { return open; },
    // com a página parada, abre o vídeo da folha aberta e o da seguinte; as outras abrem conforme a pessoa avança
    async prepara(livre) { for (const c of cards.slice(open, open + 2)) { if (!env.stage || c.video) continue; while (!livre()) await new Promise((r) => setTimeout(r, 400)); abre(c).preload = 'auto'; await new Promise((r) => setTimeout(r, 500)); } },
    update(dt, y, on) {
      if (!env.stage) return; if (on !== near) { near = on; wait = .2; dirty = true; if (!on) cards.forEach((c) => c.video?.pause()); } if (!on) return;
      // chegada: as folhas saem de trás da última e se espalham junto com a rolagem
      const k = chegada(y);
      if (dirty || k !== this.k || cards.some((c) => !c.x.still || !c.o.still)) {
        this.k = k; dirty = false;
        poe(k, dt);
      }
      if (y !== this.y) { this.y = y; if (!cards[open].video) wait = Math.max(wait, .18); }
      if (wait > 0 && (wait -= dt) <= 0) { cards.forEach((c) => (c.i === open && k > .8 && !frozen() && !env.saveData && !env.reduced ? video(c) : c.video?.pause())); const s = cards[open + 1]; if (cards[open].video && s && !s.video) setTimeout(() => { if (near) abre(s).preload = 'auto'; }, 700); } else if (wait <= 0 && k > .8 && cards[open].video === null && !frozen() && !env.saveData && !env.reduced) wait = .05;
      if (frozen()) cards.forEach((c) => c.video?.pause());
    },
  };
}
