// Visor: a tela clicada cresce até virar o estudo de caso e volta para o lugar ao fechar. Setas trocam de projeto, Esc fecha.
import { PROJECTS } from '../data.js';
import { $, $$, asset, clamp, env, spring } from '../env.js';
import { getLang, onLang, t } from '../i18n/index.js';
import { icon, esc } from '../moldes.js';

const dict = { k: (p, f) => t(`projects.${p.slug}.${f}`), has: (p, f) => t(`projects.${p.slug}.${f}`) !== `projects.${p.slug}.${f}` };
const ext = (href, key, name) => `<a class="elo" href="${esc(href)}" target="_blank" rel="noopener"><span>${esc(t(key))}</span><span class="so-leitor">: ${esc(name)} ${esc(t('newtab'))}</span>${icon('fora')}</a>`;
const still = (p, k, w, h, cls = '') => `<img class="${cls}" src="${asset(`projetos/${p.slug}-${k}.webp`)}" width="${w}" height="${h}" loading="lazy" decoding="async" alt="${esc(t(cls ? 'case.phone' : 'case.shot', { name: p.name }))}">`;
const seg = (p) => PROJECTS[(PROJECTS.indexOf(p) + 1) % PROJECTS.length];
const wide = (p) => (p.slug === 'novaestore' ? [1280, 800] : [1600, 1000]);

function page(p) {
  const pts = [0, 1, 2].map((i) => `<li>${icon('certo')}<span>${esc(t(`projects.${p.slug}.points.${i}`))}</span></li>`).join(''), [w, h] = wide(p);
  return `<div class="visor__a"><div class="visor__m" data-v-midia><video muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video>
      <img src="${asset(`projetos/${p.slug}.webp`)}" width="1280" height="800" alt="${esc(t('case.shot', { name: p.name }))}">
      <div class="visor__mb"><button class="ib" type="button" data-v-tocar aria-label="${esc(t('case.pause'))}">${icon('pausa')}${icon('tocar')}</button><button class="ib" type="button" data-v-cheia aria-label="${esc(t('case.full'))}">${icon('cheia')}</button></div>
      <p class="visor__erro" role="status" hidden>${esc(t('case.fail'))}</p></div>
    <div class="visor__i"><p class="visor__tipo"><b>${esc(t(p.client ? 'work.real' : 'work.own'))}</b> ${esc(dict.k(p, 'kind'))}</p><h2 id="v-nome">${esc(p.name)}</h2><p class="visor__d">${esc(dict.k(p, 'desc'))}</p>
      <div class="acoes"><button class="bt bt--claro" type="button" data-v-pedir><span class="bt__t">${esc(t('case.ask'))}</span>${icon('seta')}</button>${p.live ? ext(p.live, 'work.visit', p.name) : ''}${p.repo ? ext(p.repo, 'work.code', p.name) : ''}</div>
      ${dict.has(p, 'note') ? `<p class="visor__nota">${esc(dict.k(p, 'note'))}</p>` : ''}</div></div>
    <section class="visor__q"><h3>${esc(t('case.goal'))}</h3><p>${esc(dict.k(p, 'goal'))}</p></section>
    <figure class="visor__l">${still(p, 2, w, h)}</figure>
    <section class="visor__p${p.cel ? '' : ' visor__p--sem'}"><div><h3>${esc(t(p.client ? 'case.what' : 'case.did'))}</h3><p>${esc(dict.k(p, 'did'))}</p><h3>${esc(t('case.points'))}</h3><ul>${pts}</ul></div>
      ${p.cel ? `<div class="visor__c2">${Array.from({ length: Math.min(p.cel, 2) }, (_, i) => still(p, 'cel' + (p.slug === 'pizzaria' && i ? 3 : i + 1), 585, 1266, 'celular')).join('')}</div>` : ''}</section>
    <figure class="visor__l visor__l--b">${still(p, 3, w, h)}</figure>
    <section class="visor__r"><div>${dict.has(p, 'result') ? `<p class="visor__rt">${esc(dict.k(p, 'result'))}</p>` : ''}</div><div><h3>${esc(t('case.tools'))}</h3><p class="visor__f2">${p.stack.map((x) => `<span>${esc(x)}</span>`).join('')}</p></div></section>
    <button class="visor__n" type="button" data-v-seguinte style="--cor2:${seg(p).cor}"><span><small>${esc(t('case.next'))}</small><b>${esc(seg(p).name)}</b></span><img src="${asset(`projetos/${seg(p).slug}-sm.webp`)}" width="960" height="600" loading="lazy" alt="">${icon('seta')}</button>`;
}

export function createVisor({ lock, ask }) {
  const el = $('[data-visor]'), scroller = $('[data-visor-s]'), body = $('[data-visor-c]'), cur = $('[data-cursor]'), voz = $('[data-v-voz]');
  let at = -1, from = null, source = null, anims = [], closing = false, moved = false, video = null, token = 0, swapping = false, voltando = false, cobre = false;
  const cx = spring(0, 16), cy = spring(0, 16); let on = false;

  // solta o vídeo que sai: sem isto ele continuava baixando e com o decodificador aberto até a limpeza de memória
  const larga = () => { if (!video) return; video.pause(); video.removeAttribute('src'); video.load(); video = null; };
  function fill(i) {
    larga(); at = i; const p = PROJECTS[i]; el.dataset.projeto = p.slug; el.style.setProperty('--cor', p.cor); body.innerHTML = page(p); video = $('video', body); const b = $('[data-v-tocar]', body), v = video, err = $('.visor__erro', body); let want = !env.reduced && !env.saveData;
    const label = () => { b.classList.toggle('pausado', v.paused); b.setAttribute('aria-label', t(v.paused ? 'case.play' : 'case.pause')); };
    const toca = () => { if (!v.src) v.src = asset(`projetos/${p.slug}.mp4`); v.play().catch(() => {}); };
    v.addEventListener('playing', () => { v.classList.add('on'); err.hidden = true; }); v.addEventListener('error', () => { v.classList.remove('on'); err.hidden = false; label(); });
    for (const e of ['play', 'pause']) v.addEventListener(e, label); label();
    b.addEventListener('click', () => (v.paused ? toca() : v.pause()));
    $('[data-v-cheia]', body).addEventListener('click', () => { const m = $('[data-v-midia]', body); if (document.fullscreenElement) document.exitFullscreen(); else if (m.requestFullscreen) { m.requestFullscreen().catch(() => {}); toca(); } else { toca(); v.webkitEnterFullscreen?.(); } });
    $('[data-v-pedir]', body).addEventListener('click', (e) => ask(e.currentTarget));
    $('[data-v-seguinte]', body).addEventListener('click', () => { go(1); $('[data-v-prox]').focus({ preventScroll: true }); });
    if (want) { const k = ++token; setTimeout(() => k === token && el.open && toca(), 380); }
  }
  const limpo = () => location.pathname + location.search, noEndereco = () => (location.hash.startsWith('#projeto/') ? location.hash.slice(9) : null);
  const setHash = (p) => history.replaceState(history.state, '', p ? '#projeto/' + p.slug : limpo());
  // Abrir um projeto entra no histórico: o botão Voltar do navegador ou do celular fecha o estudo de caso em vez de sair do site.
  const grava = (p) => (noEndereco() ? setHash(p) : history.pushState({ visor: 1 }, '', '#projeto/' + p.slug));
  const apaga = () => { if (voltando) return; if (history.state?.visor) { voltando = true; history.back(); } else setHash(null); };
  addEventListener('popstate', () => {
    if (voltando) { voltando = false; if (el.open && !closing) grava(PROJECTS[at]); return; }
    const s = noEndereco(), modal = $('[data-modal]');
    if (s) { if (!el.open || closing) open(s); else if (PROJECTS[at].slug !== s) { const i = PROJECTS.findIndex((p) => p.slug === s); if (i >= 0) go(i - at); } }
    else if (el.open && !closing) { if (modal.open) { grava(PROJECTS[at]); modal.dispatchEvent(new Event('cancel', { cancelable: true })); } else close(true); }
  });
  // Da tela de origem até o lugar final: escala uniforme e um recorte que compensa a diferença de proporção
  function flight(src) {
    const m = $('[data-v-midia]', body), b = m.getBoundingClientRect(), a = src?.getBoundingClientRect(), opt = { duration: env.reduced ? 1 : 620, easing: 'cubic-bezier(.3,.75,.15,1)', fill: 'both' };
    const ok = a && a.width > 40 && a.bottom > 0 && a.top < innerHeight && a.right > 0 && a.left < innerWidth && !env.reduced, list = [];
    if (ok) {
      const s = Math.max(a.width / b.width, a.height / b.height), ix = Math.max(0, (b.width - a.width / s) / 2), iy = Math.max(0, (b.height - a.height / s) / 2);
      list.push(m.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${s})`, clipPath: `inset(${iy}px ${ix}px round 14px)` }, { transform: 'none', clipPath: 'inset(0 0 round 14px)' }], opt));
    } else list.push(m.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], opt));
    list.push($('.visor__f', el).animate([{ opacity: 0 }, { opacity: 1 }], { ...opt, duration: opt.duration * .7 }));
    [...$('.visor__i', body).children, ...[...body.children].slice(1, 3), $('.visor__b', el)].forEach((n, i) => list.push(n.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { ...opt, duration: env.reduced ? 1 : 460, delay: env.reduced ? 0 : 160 + Math.min(i, 5) * 40 })));
    return list;
  }
  function open(slug, src, focus) {
    const i = PROJECTS.findIndex((p) => p.slug === slug); if (i < 0 || (el.open && !closing)) return;
    anims.forEach((a) => a.cancel()); closing = swapping = cobre = false; moved = false; source = src; from = focus || document.activeElement; fill(i); if (!el.open) el.showModal(); scroller.scrollTop = 0; lock('visor', true); if (!voltando) grava(PROJECTS[i]); el.removeAttribute('aria-busy'); voz.textContent = ''; cursorOff();
    anims = flight(src); if (src) { src.style.visibility = 'hidden'; anims[0].finished.then(() => { src.style.visibility = ''; }, () => { src.style.visibility = ''; }); }
    const ida = anims; Promise.allSettled(ida.map((a) => a.finished)).then(() => { if (el.open && !closing) cobre = true; });
    $('[data-v-fechar]').focus({ preventScroll: true });
  }
  function close(doHistorico) {
    if (!el.open || closing) return; closing = true; cobre = false; token++; video?.pause(); if (doHistorico !== true) apaga();
    const back = !moved && scroller.scrollTop < 40; let list;
    if (back) { list = anims; if (source) source.style.visibility = 'hidden'; list.forEach((a) => { const k = a.effect.getTiming(); a.effect.updateTiming({ delay: 0, duration: k.duration * .78 }); a.playbackRate = -1; a.play(); }); }
    else { list = [el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(26px)' }], { duration: env.reduced ? 1 : 260, easing: 'cubic-bezier(.4,0,1,1)', fill: 'both' })]; }
    const end = () => { if (!closing) return; closing = false; el.close(); [...anims, ...list].forEach((a) => a.cancel()); anims = []; larga(); body.replaceChildren(); if (source) source.style.visibility = ''; lock('visor', false); from?.focus?.({ preventScroll: true }); };
    Promise.allSettled(list.map((a) => a.finished)).then(end);
  }
  function go(d) {
    if (closing) return; moved = true; at = (at + d + PROJECTS.length) % PROJECTS.length; if (swapping) return; swapping = true; el.setAttribute('aria-busy', 'true'); const x = env.reduced ? 0 : 46;   // toques rápidos se somam
    anims.forEach((a) => a.finish()); body.getAnimations().forEach((a) => a.cancel()); video?.pause();
    body.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-d * x}px)` }], { duration: env.reduced ? 1 : 170, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }).finished.then((a) => {
      swapping = false; el.removeAttribute('aria-busy'); if (closing || !el.open) return; fill(at); if (!voltando) setHash(PROJECTS[at]); voz.textContent = PROJECTS[at].name; scroller.scrollTop = 0; anims = []; a.cancel(); body.animate([{ opacity: 0, transform: `translateX(${d * x}px)` }, { opacity: 1, transform: 'none' }], { duration: env.reduced ? 1 : 420, easing: 'cubic-bezier(.22,.8,.24,1)' });
    }, () => { swapping = false; el.removeAttribute('aria-busy'); });
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-abrir]'); if (!b) return; const tela = b.classList.contains('tela') ? b : b.closest('[data-cliente]')?.querySelector('.tela'); open(b.dataset.abrir, tela?.firstElementChild || $('img', b), b); });
  document.addEventListener('abrir', (e) => open(e.detail.slug, e.detail.media, e.target));
  $('[data-v-fechar]').addEventListener('click', close); $('[data-v-ant]').addEventListener('click', () => go(-1)); $('[data-v-prox]').addEventListener('click', () => go(1));
  el.addEventListener('cancel', (e) => { e.preventDefault(); if (!document.fullscreenElement) close(); });
  el.addEventListener('keydown', (e) => { if (e.target.closest('input')) return; if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
  onLang(() => { if (el.open && at >= 0) { fill(at); anims = []; moved = true; } });

  /* rótulo do cursor */
  const cursorOff = () => { on = false; cur.classList.remove('on'); };
  return {
    open: (slug) => open(slug), close,
    get cobre() { return cobre; },                              // aberto e parado: nada da página aparece atrás dele
    cursor(e) {
      if (!e || !env.fine || env.reduced || el.open) return cursorOff(); const hit = e.target.closest?.('.tela,.carta.on > button'); if (!hit) return cursorOff();
      cx.to = Math.min(e.clientX + 16, innerWidth - 150); cy.to = Math.min(e.clientY + 18, innerHeight - 60); if (!on) { cx.jump(cx.to); cy.jump(cy.to); on = true; cur.classList.add('on'); }
    },
    step(dt) { if (on && (!cx.still || !cy.still || !this.d)) { this.d = 1; cur.style.transform = `translate3d(${cx.step(dt).toFixed(1)}px,${cy.step(dt).toFixed(1)}px,0)`; } },
  };
}
