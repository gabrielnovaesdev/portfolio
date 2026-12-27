// Reel. Os óculos em 3D giram, chegam ao rosto e somem; o vídeo fica. O vídeo é o elemento nativo da página:
// o canvas pinta a sala e abre um furo transparente nas lentes, então a imagem não passa por textura e continua nítida.
import { $, asset, clamp, damp, ease, env, mix, smooth } from '../env.js';
import { onLang, t } from '../i18n/index.js';

const LEN = 1.75;                                              // alturas de tela de rolagem presa
export function createReel({ frozen }) {
  const sec = $('#reel'), pin = $('[data-reel-p]'), q = $('[data-reel-q]'), video = $('[data-reel]'), canvas = $('[data-reel-c]'), title = $('[data-reel-t]'), bar = $('[data-reel-b]');
  const playB = $('[data-reel-tocar]'), pos = $('[data-reel-pos]'), err = $('[data-reel-erro]');
  let vw = 1, vh = 1, top = 0, scene = null, loading = null, dead = !env.gl, user = null, seen = false, seeking = false, mx = 0, my = 0, tx = 0, ty = 0, last = -1, fade = 0, eixo = 0, sw = 0, sh = 0;
  const use3d = () => env.stage && !dead;
  // começa em 1 s: é o mesmo quadro do pôster (o arquivo abre em preto), então a troca de um pelo outro não aparece
  const source = () => { if (!video.src) { video.src = asset(document.documentElement.clientWidth < 700 ? 'reel-m.mp4' : 'reel.mp4') + '#t=1'; video.preload = 'auto'; video.load(); } };
  const label = () => { playB.classList.toggle('pausado', video.paused); playB.setAttribute('aria-label', t(video.paused ? 'reel.play' : 'reel.pause')); };
  onLang(label); for (const e of ['play', 'pause']) video.addEventListener(e, label);
  video.addEventListener('error', () => { if (video.src) err.hidden = false; label(); }); video.addEventListener('playing', () => { err.hidden = true; });
  const toggle = () => { user = video.paused; if (video.paused) { source(); video.play().catch(() => {}); } else video.pause(); };
  playB.addEventListener('click', toggle); q.addEventListener('click', toggle);
  $('[data-reel-cheia]').addEventListener('click', () => { source(); video.play().catch(() => {}); if (document.fullscreenElement) document.exitFullscreen(); else if (video.requestFullscreen) video.requestFullscreen().catch(() => {}); else video.webkitEnterFullscreen?.(); });
  pos.addEventListener('input', () => { source(); seeking = true; if (video.duration) video.currentTime = (pos.value / 1000) * video.duration; paint(); }); pos.addEventListener('change', () => { seeking = false; });
  const paint = () => { const s = Math.round(video.currentTime || 0); pos.parentNode.style.setProperty('--p', (pos.value / 1000).toFixed(4)); pos.setAttribute('aria-valuetext', `0:${String(s).padStart(2, '0')}`); };
  video.addEventListener('timeupdate', () => { if (!seeking && video.duration) { pos.value = Math.round((video.currentTime / video.duration) * 1000); paint(); } });

  function measure() {
    vw = document.documentElement.clientWidth; vh = innerHeight; sec.classList.toggle('reel--3d', use3d()); top = sec.getBoundingClientRect().top + scrollY; if (scene && (vw !== sw || vh !== sh)) scene.resize(sw = vw, sh = vh, devicePixelRatio); eixo = vh / 2 - (q.offsetTop + q.offsetHeight / 2); last = -1;
    if (!use3d()) { q.style.transform = title.style.transform = title.style.opacity = bar.style.opacity = bar.style.transform = ''; canvas.style.visibility = 'hidden'; bar.classList.remove('longe'); }
  }
  // Worker com OffscreenCanvas; navegador sem suporte monta a mesma cena na própria página
  async function build() {
    const opt = { model: new URL(asset('plantaris.bin'), document.baseURI).href, w: vw, h: vh, dpr: devicePixelRatio }, lost = () => { dead = true; scene = null; measure(); };
    if (!canvas.transferControlToOffscreen || !window.Worker) return (await import('./oculos.js')).createOculos({ ...opt, canvas, lost });
    const w = new Worker(new URL('./oculos.worker.js', import.meta.url), { type: 'module' }), off = canvas.transferControlToOffscreen();
    // no máximo dois quadros a caminho: se a placa não acompanha, vale a posição mais nova, em vez de uma fila que atrasa os óculos em relação à rolagem
    let voo = 0, resto = null; const manda = (v) => { voo++; w.postMessage(['cena', ...v]); };
    await new Promise((ok, no) => { w.onmessage = ({ data }) => { if (data === 'feito') { voo--; if (resto) { const v = resto; resto = null; manda(v); } } else if (data === 'pronto') ok(); else { if (data === 'perdeu') lost(); no(new Error(data)); } }; w.onerror = (e) => no(new Error(e.message)); w.postMessage(['cria', { ...opt, canvas: off }], [off]); });
    return { resize: (a, b) => w.postMessage(['tam', a, b, devicePixelRatio]), render: (...v) => { if (voo < 2) manda(v); else resto = v; } };
  }
  // cor do papel (tema atual) -> preto da sala de cinema
  let paper = [1, 1, 1]; const readPaper = () => { const c = getComputedStyle(document.documentElement).backgroundColor.match(/[\d.]+/g).map(Number); paper = c.slice(0, 3).map((v) => v / 255); };
  const NIGHT = [.043, .044, .055];

  // Montar os óculos ocupa a placa de vídeo por um instante: main.js chama isto com a página parada; perto da seção, vai de qualquer jeito
  function prepare() { if (use3d() && !loading) loading = build().then((s) => { scene = s; last = -1; }, (e) => { console.info('Óculos em 3D indisponíveis:', e.message); dead = true; measure(); }); }
  let parou = 0, antes = -1, vel = 0;
  function update(dt, now, y, near, on) {
    vel = damp(vel, antes < 0 ? 0 : Math.abs(y - antes) / dt / vh, 12, dt); if (y !== antes) { antes = y; parou = 0; } else parou += dt;
    const calma = parou > .12 || vel < 1.1;                       // criar o decodificador custa um quadro longo: numa rolagem rápida fica o pôster, que é o mesmo quadro
    if (near && !video.poster) video.poster = asset('reel.webp');
    if (near && use3d()) { prepare(); if (calma) source(); }
    else if (near && !env.saveData && !env.reduced && parou > .18) source();   // no fluxo simples o decodificador só abre com a rolagem parada; até lá, o pôster
    if (!on) { if (!video.paused && !document.fullscreenElement) video.pause(); if (seen) { seen = false; canvas.style.visibility = 'hidden'; } return; }
    if (!seen) { seen = true; readPaper(); last = -1; }
    const raw = (y - top) / (LEN * vh), k = clamp(raw / .72), auto = user ?? (!env.reduced && !env.saveData && !frozen());
    const want = auto && !frozen() && (use3d() ? k > .03 : y + vh * .55 > top); if (want && video.paused && (user || (use3d() ? video.src || calma : parou > .18))) { source(); video.play().catch(() => {}); } else if (!want && !video.paused && user !== true && !document.fullscreenElement) video.pause();
    if (!use3d()) return;
    tx = damp(tx, mx, 4, dt); ty = damp(ty, my, 4, dt);
    const done = k >= 1, night = smooth(.18, .72, k), room = paper.map((c, i) => mix(c, NIGHT[i], night));
    fade = 1 - smooth(.72, .80, k); if (scene && !done) { readT(now); scene.render(k, now / 1000, tx, ty, room, fade); } const vis = scene ? (done ? 'hidden' : 'visible') : 'hidden'; if (canvas.style.visibility !== vis) canvas.style.visibility = vis;
    if (k === last && done) return; last = k;
    const solta = ease(clamp((k - .78) / .22)); q.style.transform = `translate3d(0,${((1 - solta) * eixo).toFixed(1)}px,0) scale(${(scene ? size(k) : 1).toFixed(4)})`;
    const h = 1 - smooth(.08, .24, k); title.style.opacity = h.toFixed(3); title.style.transform = `translate3d(0,${(-(1 - h) * 60).toFixed(1)}px,0)`; title.style.color = night > .5 ? '#fff' : '';
    const b = smooth(.93, 1, k); bar.style.opacity = b.toFixed(3); bar.style.transform = `translate3d(0,${((1 - b) * 24).toFixed(1)}px,0)`; bar.classList.toggle('longe', b < .5);
  }
  // pequeno dentro das lentes, cobre a tela na passagem e assenta na moldura com os controles
  const size = (k) => { const full = Math.max(vw / q.offsetWidth, vh / q.offsetHeight) * 1.03; return k < .78 ? mix(.74, full, smooth(.22, .60, k)) : mix(full, 1, ease(clamp((k - .78) / .22))); };
  let warm = 0; const readT = (now) => { if (now - warm > 900) { warm = now; readPaper(); } };
  return { measure, update, prepare, get escuro() { return document.documentElement.dataset.tema === 'escuro' || (scrollY - top) / (LEN * vh) / .72 > .45; }, pointer(x, y) { mx = (x / vw) * 2 - 1; my = (y / vh) * 2 - 1; }, start: () => top + (use3d() ? LEN * vh * .8 : -20) };
}
