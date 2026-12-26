// Palco: topo e clientes na mesma sala. As telas flutuam em volta do retrato; ao rolar, a do cliente vem para a frente.
import { CASA, CLIENTS, HERO, PROJECTS } from '../data.js';
import { $, $$, asset, clamp, damp, ease, env, mix, rgb, smooth, spring } from '../env.js';

// x, y no centro (fração da tela), l = largura (fração), f = profundidade para o cursor
const POS = {
  bmw: [.508, .182, .172, .35], monolito: [.872, .212, .2, .5], nebula: [.945, .50, .15, .8], jefinho: [.515, .60, .105, .6],
  hubclass: [.545, .865, .165, 1.5], rosazul: [.795, .875, .185, 1.9], pizzaria: [.952, .775, .135, 1.3],
};
const by = Object.fromEntries(PROJECTS.map((p) => [p.slug, p]));
// em alturas de tela: chegada do primeiro cliente, as três trocas, onde cada um para e onde a sala termina
const A = .95, T = [[1.3, 1.9], [2.25, 2.85], [3.2, 3.8]]; export const STOPS = [1.1, 2.06, 3.02, 3.98], FIM = 4.15;

export function createPalco({ retrato, fundo, frozen }) {
  const el = $('[data-palco]'), face = $('[data-retrato-casa=topo]'), intro = $$('[data-abre-t] > *'), now = $('[data-agora]'), nowName = $('[data-agora-n]');
  const h2 = $('#t-clientes'), pick = $('.escolha'), picks = $$('.escolha button'), arts = $$('[data-cliente]');
  const telas = [...$$('.tela--fundo'), ...$$('.tela--cliente')].map((b) => ({ el: b, slug: b.dataset.abrir, client: b.classList.contains('tela--cliente'), over: spring(0, 14), lead: spring(0, 5), video: null, z: Math.random() * 6 }));
  const cenas = telas.filter((t) => t.client), texts = $$('.cliente__t'), phones = $$('.cliente .celular');
  let topos = [], meios = [], alto = 1, vw = 1, vh = 1, tw = 800, tf = 320, tc = 170, hover = null, cycle = 0, last = 0, room = '', active = -1, prevStage = false;
  const mx = spring(0, 6), my = spring(0, 6), any = spring(0, 8), lx = spring(0, 4), ly = spring(0, 4), enter = spring(0, 3.2); let yAnt = 0, rolou = 0, px = 0, py = 0, seen = -9, time = 0;
  // Quatro montagens: a primeira sobe pela direita, a segunda atravessa a sala e para à esquerda, a terceira vem do fundo e chega maior,
  // a quarta entra pela esquerda e empurra a terceira para fora. Nenhuma passa por trás do índice.
  let lugar = [];
  const pose = (i, rel) => {
    const g = clamp((rel - .29) / .71), q = clamp(-rel), [x, , s] = lugar[i], p = { x, y: 0, z: 0, rx: 0, ry: 0, s, op: 1 };
    if (i === 0) { p.y = -q * vh * .26; p.z = -q * 620; p.rx = q * 9; p.op = 1 - smooth(.42, .72, q); }
    else if (i === 1) { if (rel >= 0) { p.x += g * (vw + tw * .62 - x); p.ry = -g * 30; p.z = g * 90; } else { p.x -= q * vw * .42; p.z = -q * 420; p.ry = q * 26; p.op = 1 - smooth(.42, .76, q); } }
    else if (i === 2) { if (rel < 0) { p.x += q * vw * .34; p.z = -q * 420; p.ry = -q * 26; p.op = 1 - smooth(.42, .76, q); return p; } p.z = -1900 * g; p.y = g * vh * .05; p.op = 1 - smooth(.38, .6, g); }
    else { p.x -= g * (x + tw * 1.05); p.ry = g * 30; p.z = g * 90; }
    return p;
  };
  const list = [null, 'monolito', 'rosazul', 'bmw', 'hubclass', 'nebula', 'pizzaria', 'jefinho'];
  const flowList = [null, ...HERO];

  function measure() {
    vw = document.documentElement.clientWidth; vh = innerHeight;
    tw = Math.round(Math.min(vw * .6, (vh - 210) * 1.6, 1240)); tf = Math.round(vw * .22); tc = Math.round(clamp(vh * .175, 108, 210));
    el.style.setProperty('--tw', tw + 'px'); el.style.setProperty('--tf', tf + 'px'); el.style.setProperty('--tc', tc + 'px');
    const m = clamp(vw * .05, 20, 88), dir = vw - Math.max(vw * .05, 40) - tw / 2; const esq = [m + tw / 2, Math.min(m + tw - tc * .1, vw * .75 - m - 28 - tc / 2), 1]; lugar = [[dir, Math.max(dir - tw / 2 - tc * .06, m + vw * .25 + 22 + tc / 2), 1], esq, [dir - tw * .03, dir + tw / 2 - tc * .35, 1.06], esq];
    topos = arts.map((a) => a.getBoundingClientRect().top + scrollY); meios = cenas.map((t) => { const r = t.el.getBoundingClientRect(); return [r.top + r.height / 2 + scrollY, (r.left + r.width / 2) / innerWidth, r.width]; }); alto = $('.abre__p').offsetHeight || vh;
    if (prevStage !== env.stage) { prevStage = env.stage; if (!env.stage) for (const n of [...telas.map((t) => t.el), ...phones, ...texts, ...intro, face, h2, pick, now]) { n.style.transform = n.style.opacity = n.style.visibility = ''; n.classList.remove('longe'); } pu = -1; telas.forEach((t) => { t.g = null; }); }
  }
  function setRoom(slug, d) {
    const key = slug || 'casa'; if (key === room) return; room = key; const c = slug ? by[slug] : CASA;
    fundo.veste(key, d); retrato.light(rgb(c.luz)); nowName.textContent = slug ? by[slug].name : 'Gabriel Novaes';
    document.querySelector('meta[name=theme-color]').content = c.cor;
  }
  // Vídeo dentro da tela: prévia leve no topo, versão nítida quando o cliente está em cena
  function video(t, hi) {
    t.kind = hi;
    if (!t.video) { const v = t.video = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.disablePictureInPicture = true; v.tabIndex = -1; v.addEventListener('playing', () => t.prova || v.classList.add('on')); v.addEventListener('error', () => v.classList.remove('on')); t.el.firstElementChild.append(v); }
    t.video.classList.remove('on'); t.video.src = asset(`projetos/${t.slug}${hi ? '' : '-m'}.mp4`); return t.video;
  }
  const play = (t, hi) => { const v = t.kind === hi && t.video ? t.video : video(t, hi); if (t.prova) { t.prova = false; if (!v.paused && v.readyState > 2) v.classList.add('on'); } v.play().catch(() => {}); }, pronto = (t) => t.video?.readyState > 2;
  const stop = (t) => { if (t.video && !t.video.paused) t.video.pause(); };
  // prévia só quando o cursor para na tela e a página não está rolando
  const espia = (t) => { if (hover !== t || env.saveData || env.reduced || (t.client && active >= 0)) return; if (performance.now() - rolou < 160) t.w = setTimeout(espia, 130, t); else play(t, t.kind ?? false); };
  telas.forEach((t) => {
    const on = () => { hover = t; t.over.to = 1; clearTimeout(t.w); t.w = setTimeout(espia, 130, t); };
    const off = () => { if (hover === t) hover = null; t.over.to = 0; if (!(t.client && active >= 0)) stop(t); };
    t.el.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && on()); t.el.addEventListener('pointerleave', off);
    t.el.addEventListener('focus', () => t.el.matches(':focus-visible') && on()); t.el.addEventListener('blur', off);
  });
  const put = (n, x, y, w, h, z, rx, ry, s) => { n.style.transform = `translate3d(${(x - w / 2).toFixed(2)}px,${(y - h / 2).toFixed(2)}px,0) perspective(1500px) translateZ(${z.toFixed(1)}px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) scale(${s.toFixed(4)})`; };
  let aquece = 0;                                              // alguns quadros a 98,5% (ou 0,6% no que está oculto) com a página parada: a placa compila a mistura antes da primeira rolagem
  const show = (n, o) => { o = o < .004 ? (aquece ? .006 : 0) : o > .996 ? (aquece ? .985 : 1) : o; if (n._o === o) return; n._o = o; n.style.opacity = o; n.classList.toggle('longe', o < .5); };

  // progresso da rolagem -> posição na fila de clientes (-1 = ainda no topo)
  const place = (u) => (u < A ? -1 + ease(clamp(u / A)) : T.reduce((s, [a, b]) => s + ease(clamp((u - a) / (b - a))), 0));

  // Rolando, a troca de cliente segue o dedo; parada em qualquer ponto, a cena assenta no capítulo mais próximo, com texto e botões
  // legíveis. A rolagem da pessoa não é tocada: só o desenho converge. Com pouca velocidade o alvo quase não sai do capítulo.
  const cena = spring(-1, 7); let vel = 0, alvo = -1;
  function assenta(dt, u, y) {
    const v = Math.abs(y - yAnt) / dt / vh; vel = damp(vel, v, v > vel ? 14 : 5, dt); const k = smooth(.15, 1.1, vel), p = place(u); alvo = Math.round(p);
    cena.to = alvo + (p - alvo) * mix(.16, 1, k); return cena.step(dt, mix(8, 26, k));
  }

  // Celular e tablet: o topo se desfaz preso à tela. O retrato afunda na luz, as telas passam pela câmera para os lados, e cada cliente chega inclinado e assenta.
  let pu = -1; const solto = () => { pu = -1; for (const n of [face, ...intro, now, ...telas.map((t) => t.el), ...phones, h2, texts[0]]) { n.style.transform = n.style.opacity = n.style.visibility = ''; } };
  function passa(y) {
    if (env.reduced) { if (pu >= 0) solto(); return 0; }
    const u = clamp((y - (alto - vh)) / vh, 0, 1.2);
    if (u !== pu) {
      pu = u; const k = smooth(0, .62, u), a = 1 - smooth(.18, .5, u), b = 1 - smooth(.02, .2, u), v = a <= 0 ? 'hidden' : '';
      face.style.transform = u ? `translate3d(-50%,${(k * 38).toFixed(2)}%,0) scale(${(1 + k * .1).toFixed(4)})` : ''; face.style.opacity = u ? a.toFixed(3) : ''; face.style.visibility = v;
      intro.forEach((n, i) => { n.style.transform = u ? `translate3d(0,${(-smooth(0, .4, u) * vh * (.07 - i * .012)).toFixed(1)}px,0)` : ''; n.style.opacity = u ? b.toFixed(3) : ''; }); now.style.opacity = u ? b.toFixed(3) : '';
      const c = smooth(.26, .44, u), oc = c < 1 ? c.toFixed(3) : ''; h2.style.opacity = texts[0].style.opacity = oc;   // só acende quando o retrato já não está atrás
      telas.forEach((t, i) => { if (t.client) return; const l = i % 2 ? -1 : 1; t.el.style.transform = u ? `perspective(900px) translate3d(${(l * k * vw * .42).toFixed(1)}px,${(-k * vh * (.05 + i * .035)).toFixed(1)}px,${(k * 260).toFixed(1)}px) rotateY(${(-l * k * 34).toFixed(2)}deg)` : ''; t.el.style.opacity = u ? a.toFixed(3) : ''; t.el.style.visibility = v; });
    }
    let c = 0; telas.forEach((t) => { if (!t.client) return; const i = c++, r = topos[i] - y; if (r > vh * 1.15 || r < -vh) return; const e = clamp((vh * 1.02 - r) / (vh * .62)), k = 1 - e * e * (3 - 2 * e), g = k.toFixed(4); if (t.g === g) return; t.g = g;
      t.el.style.transform = k ? `perspective(1100px) translate3d(0,${(k * 70).toFixed(1)}px,0) rotateX(${(k * 26).toFixed(2)}deg) scale(${(1 - k * .12).toFixed(4)})` : ''; phones[i].style.transform = k ? `translate3d(${(k * 46).toFixed(1)}px,${(k * 120).toFixed(1)}px,0) rotate(${(k * 7).toFixed(2)}deg)` : ''; });
    return Math.sin(Math.PI * clamp(u / .8));
  }

  function update(dt, y, near) {
    if (!near) { if (active !== -2) { telas.forEach(stop); active = -2; } return; }
    if (active === -2 && env.stage) { cena.jump(place(y / vh)); vel = 0; yAnt = y; active = -1; }
    time += frozen() ? 0 : dt; if (aquece) aquece--; if (env.reduced) enter.jump(1); enter.step(dt);
    const u = y / vh, c = env.stage ? assenta(dt, u, y) : -1, hero = env.stage ? alvo < 0 : u < .5, idle = time - seen > 2.8, seq = env.stage ? list : flowList;
    // sala: quem o cursor aponta > cliente em cena > ciclo de apresentação
    if (hero && enter.to && !frozen() && !env.reduced && !hover && time - last > 4.4 && idle) { last = time; cycle = (cycle + 1) % seq.length; }
    if (y !== yAnt) { yAnt = y; rolou = performance.now(); } const cur = Math.round(clamp(c, 0, CLIENTS.length - 1));
    const stage = env.stage && c > -.45; const emFluxo = env.stage ? -1 : topos.findLastIndex((t) => t < y + vh * .62);
    setRoom(stage ? CLIENTS[cur].slug : emFluxo >= 0 ? CLIENTS[emFluxo].slug : !env.stage && u > .1 ? CLIENTS[0].slug : hero ? (hover ? hover.slug : seq[cycle]) : null, stage || emFluxo >= 0 || !hero ? 0 : 1);
    if (!env.stage) { const f = passa(y); if (emFluxo < 0) fundo.mira({ x: .5, y: .62 - f * .10, r: .30, calma: [.5, .25, 1, .36, .92 * (1 - f)], forca: 1 + f * .5 }); else { const [my, mx, ml] = meios[emFluxo], a = clamp((my - y) / vh, -.4, 1.2); fundo.mira({ x: mx, y: a, r: Math.min(.36, ml * .62 / vh), calma: mx > .58 ? [.2, a, .26, .5, .85] : [.5, a + .42, 1.2, .24, .85], gruda: true }); } }
    if (hero || c < -.2) {
      const slug = hover?.slug || (idle ? seq[cycle] : null), look = !env.fine || idle || hover ? (slug ? (env.stage ? clamp((POS[slug][0] - .685) * 4.4, -.95, .95) : HERO.indexOf(slug) % 2 ? -.75 : .75) : 0) : clamp((px - vw * .685) / (vw * .34), -1, 1);
      if (!frozen()) retrato.look(env.reduced ? 0 : look);
    }
    if (!env.stage) return;
    mx.to = env.fine ? (px / vw) * 2 - 1 : 0; my.to = env.fine ? (py / vh) * 2 - 1 : 0; const X = mx.step(dt), Y = my.step(dt), a = clamp(c + 1), out = smooth(.0, .8, a), th = tw / 1.6;
    const cy = vh * .5 + 18, E = enter.v, lit = hero ? (hover?.slug || (idle ? seq[cycle] : null)) : null, foco = stage ? pose(cur, cur - c).x / vw : lit ? POS[lit][0] : .685 + X * .12;
    any.to = hero && hover ? 1 : 0; any.step(dt); lx.to = foco - .62; ly.to = stage ? 0 : lit ? (POS[lit][1] - .44) * .5 : Y * .06; lx.step(dt); ly.step(dt);
    // o mundo fica atrás de quem está em cena; do lado do texto a luz se recolhe
    if (stage) fundo.mira({ x: .62 + (lugar[cur][0] / vw - .62) * .86, y: .575, r: .54, calma: [cur % 2 ? .85 : .14, .46, .25, .62, .97], titulo: 1 }); else fundo.mira({ x: .685 + (lit ? (POS[lit][0] - .685) * .12 : 0), y: .45 + ly.v * .3, r: .345, calma: [.16, .5, .30, .7, .8] });
    fundo.olha(X, Y);

    for (const t of telas) {
      const [hx, hy, l, f] = POS[t.slug], o = t.over.step(dt), float = Math.sin(time * .7 + t.z) * 5 * (1 - a);
      t.lead.to = hero && lit === t.slug ? 1 : 0; const voz = (1 + o * .07 + t.lead.step(dt) * .035) * (1 - .045 * any.v * (1 - o));
      const x0 = Math.min(hx * vw - X * 16 * f, vw - l * vw * .3) + (hx - .685) * vw * .55 * (1 - E), y0 = hy * vh - Y * 11 * f + float + (1 - E) * 90 * f, ry = (hx - .685) * -52 * (1 - o * .7) + X * 2, rx = (hy - .5) * 12 * (1 - o * .7) - Y * 2;
      if (!t.client) {
        const s = (l * vw / tf) * voz, piso = 86 + tf * s / 3.2; if (a < 1) put(t.el, x0 + (hx - .685) * vw * out * 1.3, Math.max(y0, piso) + (hy - .5) * vh * out * .5, tf, tf / 1.6, -out * 500, rx, ry, s); show(t.el, (1 - smooth(.35, .85, a)) * clamp(E * 1.4)); continue;
      }
      const i = CLIENTS.findIndex((p) => p.slug === t.slug), rel = i - Math.max(c, 0), k = i ? smooth(0, .8, a) : a, P = pose(i, rel), op = mix(1, P.op, k);
      const s0 = (l * vw / tw) * voz, focus = a * (1 - Math.min(Math.abs(rel), 1));
      if (Math.abs(rel) < 1.02 || a < 1) put(t.el, mix(x0, P.x - X * 9 * focus, k), mix(y0, cy + P.y - Y * 6 * focus, k), tw, th, P.z * k, mix(rx, P.rx - Y * 2.2 * focus, k), mix(ry, P.ry + X * 3.2 * focus, k), mix(s0, P.s, k));
      show(t.el, op * clamp(E * 1.4) * (rel > 1.01 && a >= 1 ? 0 : 1));
    }
    arts.forEach((_, i) => {
      const r = i - c, d = clamp(Math.abs(r)), ph = phones[i], ch = tc * 1266 / 585, P = pose(i, r), base = cy + th * P.s / 2 - ch * .4;
      // o celular acompanha a própria tela; nunca passa por cima do texto nem dos botões
      if (d < 1) put(ph, lugar[i][1] + (P.x - lugar[i][0]) * (i % 2 ? 1.12 : 1) - X * 20, base - Y * 15 + (i === 0 ? clamp(r, -1, 1) * vh * (r > 0 ? 1.35 : .62) : i === 1 ? 0 : i === 2 ? clamp((r - .05) / .7) * vh * .85 : 0), tc, ch, i % 2 ? P.z * .5 : 0, -Y * 3, X * 6 + P.ry * .7, 1);
      show(ph, d >= 1 ? 0 : i === 0 ? 1 - smooth(.3, .52, d) * (r < 0 ? 1 : 0) : i === 1 || r < 0 ? P.op : i === 2 && r > .8 ? 0 : 1);
      const o = 1 - smooth(.11, i ? .3 : .46, d); show(texts[i], o); if (d < .6) texts[i].style.transform = `translate3d(${(i === 1 ? r * 160 : 0).toFixed(1)}px,calc(-50% + ${(i === 1 ? 0 : r * 110).toFixed(1)}px),0)`;
      picks[i].classList.toggle('on', stage && i === cur); picks[i].style.setProperty('--p', clamp(c < 0 ? 0 : i < cur ? 1 : i > cur ? 0 : smooth(i ? T[i - 1][0] : 0, STOPS[i] + .3, u)).toFixed(3));
    });
    const head = smooth(.6, .95, a); show(h2, head); show(pick, head);
    intro.forEach((n, i) => { const k = smooth(.09 + i * .03, .46 + i * .03, a); n.style.transform = `translate3d(0,${(-k * 90).toFixed(1)}px,0)`; show(n, 1 - k); });
    show(now, 1 - smooth(.09, .32, a));
    if (a < 1) face.style.transform = `translate3d(${(-X * 7 + out * vw * .05).toFixed(1)}px,${(-Y * 3 + ease(smooth(.08, 1, a)) * vh * .95).toFixed(1)}px,0)`; face.style.visibility = a < 1 ? '' : 'hidden';
    const want = stage && (pronto(cenas[cur]) ? Math.abs(c - cur) < .5 : Math.abs(c - cur) < .12 && (cur === active || performance.now() - rolou > 100)) &&   // vídeo já aberto toca na chegada; criar o decodificador custa um quadro longo, então isso espera a rolagem parar
      !frozen() && !env.saveData ? cur : -1;
    if (want !== active) { cenas.forEach((t, i) => { if (i === want) play(t, true); else if (hover !== t) stop(t); }); active = want; }
  }
  return {
    measure, update, telas, get sala() { return room; }, entra() { enter.to = 1; cycle = 0; last = time; },
    // abre o vídeo de um projeto, dá a primeira partida sem mostrar (é ela que custa um quadro longo) e o deixa parado no começo.
    // A promessa avisa quando ele já pode tocar.
    async carrega(slug) {
      const t = cenas.find((x) => x.slug === slug) || telas.find((x) => x.slug === slug); if (pronto(t)) return; const v = t.video || video(t, t.client); v.preload = 'auto';
      await new Promise((ok) => { v.addEventListener('canplay', ok, { once: true }); v.addEventListener('error', ok, { once: true }); }); if (!pronto(t) || !v.paused) return;
      t.prova = true; await v.play().catch(() => {}); await new Promise((r) => setTimeout(r, 60)); if (t.prova) { v.pause(); v.currentTime = 0; t.prova = false; }
    },
    // com a página parada: abre o decodificador e deixa o vídeo do primeiro cliente pronto
    prepare() { if (!env.stage || active >= 0) return; aquece = 6; const t = cenas[0]; if (pronto(t)) return; play(t, true); t.video.addEventListener('playing', () => { if (active !== 0 && hover !== t) t.video.pause(); }, { once: true }); },
    pointer(x, y) { px = x; py = y; seen = time; }, leave() { seen = -9; },
    next(slug) { cycle = flowList.indexOf(slug); last = time; },
  };
}
