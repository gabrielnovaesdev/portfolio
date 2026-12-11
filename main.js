/* Portfólio — Gabriel Novaes
   GSAP + ScrollTrigger + SplitText cuidam das animações, Lenis da rolagem suave. */

// Chave do Web3Forms (web3forms.com): as mensagens do formulário chegam no e-mail cadastrado nela.
// A chave é pública por natureza e não expõe o e-mail. Vazia: o formulário abre o GitHub.
const WEB3FORMS_KEY = "8cb06e2a-4368-4c33-b000-097a60227387";

// Outros canais de contato (rodapé e modal). Vazio: o link some do site.
// WhatsApp só com números, com DDI e DDD (ex.: 5521999999999). Instagram sem o @.
const WHATSAPP = "5521966588725";
const INSTAGRAM = "gb__novaes";

gsap.registerPlugin(ScrollTrigger, SplitText);

// Vidro líquido: só Chrome/Edge (Chromium) aplicam filtro SVG dentro do backdrop-filter.
// Nos outros navegadores os botões ficam com o vidro fosco, sem a refração.
// Celular e tablet (tela de toque ou até 767 px): sem vídeo nenhum e sem o filtro de refração,
// que pesam no processador e na bateria. Ficam as fotos e os pôsteres.
const LITE = window.matchMedia("(hover: none) and (pointer: coarse), (max-width: 767px)").matches;
if (LITE) document.documentElement.classList.add("is-lite");
if (!LITE && /Chrome|Chromium|Edg\//.test(navigator.userAgent) && !/Firefox|FxiOS/.test(navigator.userAgent)) {
  document.documentElement.classList.add("lg-refract");
}

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Celular: experiência direta, sem seções presas nem animações ligadas à rolagem (o conteúdo já está lá)
const FLAT = window.matchMedia("(max-width: 767px)").matches;
if (FLAT) {
  document.documentElement.classList.add("is-flat");
  // Celular: sem tela de entrada. O conteúdo aparece na primeira pintura (o CSS já deixa tudo visível)
  document.getElementById("loader")?.remove();
}
const still = reduced || FLAT;
const { t } = window.I18N;
const isDesktop = () => window.innerWidth > 1025;
const PROJECTS = window.PROJECTS || [];
const poster = (p) => `assets/projects/${p.slug}.jpg`;
const video = (p) => `assets/projects/${p.slug}.mp4`;
const linkOf = (p) => p.live || p.repo;

/* ---------- Rolagem suave ---------- */
// O ScrollTrigger guarda a posição da rolagem e devolve o navegador ao modo "auto" ao recarregar,
// e aí o F5 abria o site no meio da página. clearScrollMemory("manual") apaga essa memória e fixa o modo manual.
const toTop = () => {
  ScrollTrigger.clearScrollMemory("manual");
  window.scrollTo(0, 0);
  lenis?.scrollTo(0, { immediate: true, force: true });
};
let lenis;
toTop();
window.addEventListener("load", toTop);

lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
lenis.stop();

/* ---------- Botão: bolinha que enche o botão e letras que rolam ---------- */
function buildButton(el) {
  const label = el.dataset.btn || "";
  el.classList.add("btn");
  el.innerHTML = `
    <span class="btn__dot" aria-hidden="true"><i></i></span>
    <span class="btn__label"><span class="btn__ghost" aria-hidden="true">${label}</span><span class="btn__text"><span></span></span></span>`;
  const row = el.querySelector(".btn__text > span");
  [...label].forEach((ch, i) => {
    const s = document.createElement("span");
    s.textContent = ch;
    if (ch === " ") s.style.whiteSpace = "pre";
    s.style.transitionDelay = reduced ? "0s" : `${0.01 * i}s`;
    row.appendChild(s);
  });
  if (el._btnReady) return;
  el._btnReady = true;
  const touch = window.matchMedia("(max-width: 639px)");
  let timer;
  let filledAt = 0;
  // O preenchimento é o próprio fundo do botão: um círculo (gradiente com raio animado) que nasce no ponto
  // por onde o mouse entrou e, ao sair, encolhe até o ponto por onde saiu
  const place = (e) => {
    const r = el.getBoundingClientRect();
    const x = e && e.clientX ? e.clientX - r.left : r.width / 2;
    const y = e && e.clientY ? e.clientY - r.top : r.height / 2;
    const far = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
    el.style.setProperty("--fx", `${x.toFixed(1)}px`);
    el.style.setProperty("--fy", `${y.toFixed(1)}px`);
    el.style.setProperty("--fmax", `${Math.ceil(far + 2)}px`);
  };
  el.addEventListener("mouseenter", (e) => { if (touch.matches) return; place(e); filledAt = performance.now(); el.classList.add("is-hover"); });
  el.addEventListener("mouseleave", (e) => {
    if (touch.matches) return;
    // Só muda o centro quando o círculo já cobriu tudo (senão ele pularia de lugar no meio do caminho)
    if (performance.now() - filledAt > 600) place(e);
    el.classList.remove("is-hover");
  });
  el.addEventListener("pointerdown", (e) => {
    if (!touch.matches || e.pointerType === "mouse") return;
    clearTimeout(timer);
    place(e);
    el.classList.add("is-hover");
    timer = setTimeout(() => el.classList.remove("is-hover"), 1000);
  });
}
document.querySelectorAll("[data-btn]").forEach(buildButton);

/* ---------- Texto que sobe letra a letra (ou linha a linha) ---------- */
const directions = { bottom: { yPercent: 100, xPercent: 0, rotate: 0 } };
// mode: undefined = espera a rolagem; "now" = toca já (troca de idioma); "done" = aparece pronto
function runReveal(wrap, mode) {
  if (wrap._revealed) return;
  if (FLAT) { gsap.set(wrap, { opacity: 1 }); return; }
  wrap._revealed = true;
  const by = wrap.dataset.reveal || "chars";
  const stagger = wrap.dataset.stagger ? parseFloat(wrap.dataset.stagger) : by === "lines" ? 0.1 : 0.03;
  const targets = [];
  wrap._splits = [];
  [...wrap.children].forEach((el) => {
    // Texto inteiro para leitores de tela (o <br> vira espaço), antes de virar letras soltas
    const tmp = document.createElement("div");
    tmp.innerHTML = el.innerHTML.replace(/<br\s*\/?>/gi, " ");
    const spoken = tmp.textContent.replace(/\s+/g, " ").trim();
    // As letras animadas ficam escondidas do leitor de tela; o elemento (título, parágrafo) continua visível
    // para ele e ganha uma cópia invisível do texto. Assim os títulos não somem da ordem h1 > h2 > h3.
    const speak = () => {
      el.removeAttribute("aria-hidden");
      el.insertAdjacentHTML("beforeend", `<span class="sr-only">${spoken}</span>`);
    };
    if (by === "lines") {
      const s = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "line++", reduceWhiteSpace: false, aria: "hidden" });
      wrap._splits.push(s);
      speak();
      targets.push(...s.lines);
    } else {
      const s = SplitText.create(el, { type: "lines,chars", mask: "chars", charsClass: "char++", reduceWhiteSpace: false, aria: "hidden" });
      wrap._splits.push(s);
      speak();
      (s.masks || []).forEach((m) => {
        m.style.paddingInline = "0.04em";
        m.style.marginInline = "-0.04em";
        m.style.boxSizing = "content-box";
      });
      targets.push(...s.chars);
    }
  });
  wrap._targets = targets;
  if (reduced) {
    if (mode) { gsap.set(wrap, { opacity: 1, y: 0 }); return; }
    gsap.set(wrap, { opacity: 0, y: 24 });
    gsap.to(wrap, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: wrap, start: "top 85%", once: true } });
    return;
  }
  gsap.set(wrap, { opacity: 1 });
  if (mode === "done") { gsap.set(targets, { yPercent: 0, xPercent: 0, rotate: 0, opacity: 1 }); wrap._tween = null; return; }
  wrap._tween = gsap.fromTo(
    targets,
    { ...directions.bottom, willChange: "transform" },
    {
      yPercent: 0, xPercent: 0, rotate: 0, opacity: 1,
      duration: 0.5, stagger: mode === "now" ? Math.min(stagger, 0.012) : stagger, ease: "power3.out",
      ...(mode === "now" ? {} : { scrollTrigger: { trigger: wrap, start: "top 85%", end: "bottom 68%" } }),
    }
  );
}

/* ---------- Troca de idioma sem recarregar ----------
   O personagem, o vídeo, a rolagem e tudo que não é texto ficam onde estão. Só os textos trocam:
   - texto que entrou letra a letra (ou linha a linha) sai pelo alto e o novo sobe pela mesma máscara;
   - o resto esmaece rápido, troca e volta. Fora da tela a troca é direta, sem animação. */
const langHooks = [];
const inView = (el) => {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth && r.width > 0;
};
function swapText(el, html, { asText = false } = {}) {
  const set = () => { if (asText) el.textContent = html; else el.innerHTML = html; };
  if ((asText ? el.textContent : el.innerHTML) === html) return;
  if (reduced || !inView(el)) { set(); return; }
  gsap.killTweensOf(el, "opacity,y");
  gsap.to(el, {
    opacity: 0, y: -10, duration: 0.22, ease: "power2.in",
    onComplete: () => { set(); gsap.fromTo(el, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out", clearProps: "transform" }); },
  });
}
// Texto dentro de um bloco .reveal: desfaz o recorte, troca e recorta de novo no idioma novo
function relang(wrap, apply) {
  if (!wrap._revealed) { apply(); return; }
  const tw = wrap._tween;
  const shown = !tw || tw.progress() > 0;
  const redo = (mode) => {
    if (tw) { tw.scrollTrigger?.kill(); tw.kill(); }
    (wrap._splits || []).forEach((sp) => sp.revert());
    wrap._splits = []; wrap._revealed = false; wrap._tween = null;
    apply();
    runReveal(wrap, mode);
  };
  if (!shown) { redo(); return; }
  if (reduced || !inView(wrap)) { redo("done"); return; }
  gsap.to(wrap._targets, {
    yPercent: -110, duration: 0.28, ease: "power2.in", stagger: 0.006, overwrite: true,
    onComplete: () => redo("now"),
  });
}
function changeLang(next) {
  if (!I18N.set(next)) return;
  moveLangPill(true);
  // Âncora: a seção no topo da tela continua no mesmo lugar depois que os textos mudarem de tamanho
  const anchor = [...document.querySelectorAll("main > section, footer")].find((sec) => sec.getBoundingClientRect().bottom > 0);
  const anchorTop = anchor?.getBoundingClientRect().top ?? 0;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const html = t(el.dataset.i18n);
    const wrap = el.parentElement?.classList.contains("reveal") ? el.parentElement : null;
    if (wrap) relang(wrap, () => { el.innerHTML = html; });
    else swapText(el, html);
  });
  document.querySelectorAll("[data-i18n-btn]").forEach((el) => {
    el.dataset.btn = t(el.dataset.i18nBtn);
    if (reduced || !inView(el)) { buildButton(el); return; }
    gsap.to(el.querySelectorAll(".btn__text > span > span"), {
      yPercent: -110, opacity: 0, duration: 0.2, stagger: 0.008, ease: "power2.in",
      onComplete: () => {
        buildButton(el);
        gsap.from(el.querySelectorAll(".btn__text > span > span"), { yPercent: 110, opacity: 0, duration: 0.45, stagger: 0.012, ease: "power3.out" });
      },
    });
  });
  langHooks.forEach((fn) => fn());
  // As alturas dos textos mudaram: recalcula as animações de rolagem quando tudo assentar
  gsap.delayedCall(0.9, () => {
    ScrollTrigger.refresh();
    if (!anchor) return;
    const diff = anchor.getBoundingClientRect().top - anchorTop;
    if (Math.abs(diff) > 1) lenis.scrollTo(window.scrollY + diff, { immediate: true, force: true });
  });
}

/* ---------- Seletor de idioma: a pílula branca escorrega até a bandeira escolhida ----------
   Na troca ela se estica cobrindo as duas opções e depois se recolhe na nova, com uma mola suave
   (o mesmo gesto dos "tabs" animados do 21st.dev); a bandeira escolhida gira de leve e assenta. */
let moveLangPill = () => {};
function langSwitch() {
  const box = document.querySelector(".lang");
  if (!box) return;
  const pill = box.querySelector(".lang__pill");
  const buttons = [...box.querySelectorAll("[data-lang]")];
  const place = (b) => ({ x: b.offsetLeft, w: b.offsetWidth });
  let cur = place(buttons.find((b) => b.dataset.lang === I18N.lang) || buttons[0]);
  gsap.set(pill, { x: cur.x, width: cur.w });
  moveLangPill = (animate) => {
    const btn = buttons.find((b) => b.dataset.lang === I18N.lang);
    const to = place(btn);
    gsap.killTweensOf(pill);
    if (!animate || reduced) { gsap.set(pill, { x: to.x, width: to.w }); cur = to; return; }
    const left = Math.min(cur.x, to.x);
    const right = Math.max(cur.x + cur.w, to.x + to.w);
    gsap.timeline()
      .to(pill, { x: left, width: right - left, duration: 0.22, ease: "power2.out" })
      .to(pill, { x: to.x, width: to.w, duration: 0.7, ease: "elastic.out(1, 0.78)" });
    // A bandeira escolhida gira de leve e assenta junto com a pílula
    gsap.fromTo(btn.querySelector(".lang__flag"), { rotate: to.x > cur.x ? -35 : 35, scale: 0.7 }, { rotate: 0, scale: 1, duration: 0.8, ease: "back.out(2.4)" });
    cur = to;
  };
  // Cabeçalho e rodapé: qualquer botão de idioma troca o site inteiro
  document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => changeLang(b.dataset.lang)));
  window.addEventListener("resize", () => moveLangPill(false));
  document.fonts?.ready.then(() => moveLangPill(false));
}

/* ---------- Hero: vitrine atrás (pôsteres dos projetos em duas colunas que sobem sem parar) ---------- */
function buildWall() {
  const cols = document.querySelectorAll("[data-wall]");
  if (!cols.length || !PROJECTS.length) return;
  const desk = isDesktop();
  const a = PROJECTS.filter((_, i) => i % 2 === 0);
  const b = PROJECTS.filter((_, i) => i % 2 === 1);
  const lists = desk ? [a, b] : [PROJECTS, [...PROJECTS].reverse()];
  cols.forEach((col, ci) => {
    const list = lists[ci];
    const items = [...list, ...list];
    col.innerHTML = items
      .map((p) => `<div class="hero__tile"><img src="${poster(p)}" alt="" width="700" height="500" loading="lazy" /></div>`)
      .join("");
    // Volta exata: uma lista inteira + um espaço, dividido pela coluna toda
    const n = list.length;
    const tile = desk ? 27 : window.innerWidth > 767 ? 45 : 55;
    const gap = 2.5;
    const shift = ((n * tile + n * gap) / (2 * n * tile + (2 * n - 1) * gap)) * 100;
    col.style.setProperty("--wall-shift", `-${shift.toFixed(2)}%`);
    const base = ci === 0 ? 10 : 18;
    col.style.animationDuration = `${(base * n) / 2}s`;
  });
}
// O mosaico atrás do hero só existe no computador e no tablet
if (!FLAT) buildWall();

/* ---------- Hero: halftone no hover (inspirado no Halftone Reveal do React Bits, modo reverso duotone) ----------
   Um canvas WebGL desenha o vídeo do personagem. Por onde o mouse passa, a imagem vira uma impressão
   em pontos brancos (retícula a 45°) e vermelhos (a 15°), que se desfaz em cerca de 1 s.
   Só no computador, com o vídeo ativo; quem prefere menos movimento nem chega aqui. */
function heroHalftone(vid, box, isOnScreen) {
  if (window.matchMedia("(hover: none)").matches) return;
  const cv = document.createElement("canvas");
  cv.className = "hero__fx";
  cv.setAttribute("aria-hidden", "true");
  const gl = cv.getContext("webgl", { premultipliedAlpha: false, alpha: true, antialias: false });
  if (!gl) return;
  vid.after(cv);

  const vs = "attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;uv.y=1.-uv.y;gl_Position=vec4(p,0,1);}";
  const fs = `precision mediump float;
varying vec2 uv; uniform sampler2D vid, mask; uniform vec2 res; uniform float cell;
vec4 S(vec2 u){ return texture2D(vid, clamp(u, 0., 1.)); }
float L(vec3 c){ return dot(c, vec3(.299,.587,.114)); }
float dots(vec2 px, float ang, out float a){
  float s = sin(ang), c = cos(ang);
  vec2 r = mat2(c,-s,s,c) * px;
  vec2 id = floor(r / cell) + .5;
  vec4 col = S((mat2(c,s,-s,c) * (id * cell)) / res);
  a = col.a;
  float l = clamp((L(col.rgb) - .04) * 1.15, 0., 1.);
  return 1. - smoothstep(-.06, .06, length(r / cell - id) - sqrt(l) * .62);
}
void main(){
  vec4 photo = S(uv);
  // O rastro esmaece em 8 bits e para em ~4%; abaixo de 6% conta como zero para a impressão sumir por inteiro
  float m = (texture2D(mask, uv).r - .06) / .94;
  if (m <= 0.) { gl_FragColor = photo; return; }
  vec2 px = uv * res; float a1, a2;
  float w = dots(px, .785, a1);
  float r = dots(px + 2., .26, a2);
  vec3 ink = mix(vec3(w), vec3(.88,.08,.12), r * (1. - w * .6));
  gl_FragColor = mix(photo, vec4(ink, max(w * a1, r * a2)), smoothstep(0., .6, m));
}`;
  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
  const v = compile(gl.VERTEX_SHADER, vs), f = compile(gl.FRAGMENT_SHADER, fs);
  if (!v || !f) { cv.remove(); return; }
  const pr = gl.createProgram();
  gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const ap = gl.getAttribLocation(pr, "p");
  gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(pr, n);
  const texture = (unit) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return t;
  };
  const tVid = texture(0), tMask = texture(1);
  gl.uniform1i(U("vid"), 0); gl.uniform1i(U("mask"), 1);

  // Rastro do mouse: círculos suaves num canvas pequeno que escurece um pouco a cada quadro
  const mk = document.createElement("canvas");
  mk.width = 224; mk.height = 176;
  const mx = mk.getContext("2d");
  let pointer = null, cell = 5;
  const resize = () => {
    const r = cv.getBoundingClientRect();
    // 1x basta: o vídeo tem 1120px de largura, desenhar em 1,5x só multiplicava o trabalho da GPU sem ganhar detalhe
    const d = 1;
    cv.width = Math.max(1, Math.round(r.width / (gsap.getProperty(".hero__stage", "scale") || 1) * d));
    cv.height = Math.max(1, Math.round(cv.width * 880 / 1120));
    cell = 5 * d;
    gl.viewport(0, 0, cv.width, cv.height);
  };
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const r = cv.getBoundingClientRect();
    pointer = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  }, { passive: true });
  document.addEventListener("pointerleave", () => { pointer = null; });

  let ready = false, lastT = -1, trail = 0;
  const draw = () => {
    requestAnimationFrame(draw);
    if (!isOnScreen() || document.hidden || vid.readyState < 2 || !box.classList.contains("has-video")) return;
    if (!ready) { ready = true; resize(); box.classList.add("has-fx"); }
    // Nada mudou (vídeo parado na pausa entre voltas e sem rastro do mouse): não manda nada para a GPU
    const t = vid.currentTime;
    const over = pointer && pointer.x > -0.1 && pointer.x < 1.1 && pointer.y > -0.1 && pointer.y < 1.1;
    if (over) trail = 90; else if (trail > 0) trail -= 1;
    if (t === lastT && trail <= 0) return;
    lastT = t;
    // Rastro: escurece (linger) e pinta onde o mouse está, se estiver sobre o personagem
    mx.fillStyle = "rgba(0,0,0,0.045)";
    mx.fillRect(0, 0, mk.width, mk.height);
    const inside = pointer && pointer.x > -0.1 && pointer.x < 1.1 && pointer.y > -0.1 && pointer.y < 1.1;
    if (inside) {
      const x = pointer.x * mk.width, y = pointer.y * mk.height, rad = 26;
      const g = mx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, "rgba(255,255,255,.5)");
      g.addColorStop(0.55, "rgba(255,255,255,.2)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      mx.fillStyle = g; mx.beginPath(); mx.arc(x, y, rad, 0, Math.PI * 2); mx.fill();
    }
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tMask);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mk);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tVid);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, vid);
    gl.uniform2f(U("res"), cv.width, cv.height);
    gl.uniform1f(U("cell"), cell);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  requestAnimationFrame(draw);
}

/* ---------- Hero: loop do Gabriel virando a cabeça ---------- */
// Só onde dá para mostrar o fundo transparente: Chrome, Edge e Firefox (VP9 com alfa).
// Safari, celular, tablet e quem prefere menos movimento ficam com a foto.
function heroVideo() {
  const vid = document.querySelector(".hero__video");
  const box = document.querySelector(".hero__portrait");
  if (!vid) return;
  const ua = navigator.userAgent;
  const safari = /Safari/.test(ua) && !/Chrome|Chromium|Edg|Firefox|FxiOS|CriOS/.test(ua);
  const vp9 = vid.canPlayType('video/webm; codecs="vp9"');
  if (reduced || LITE || safari || !vp9) { vid.remove(); return; }
  vid.preload = "auto";
  vid.addEventListener("playing", () => box.classList.add("has-video"), { once: true });

  // Loop com respiro: ao terminar, fica 2 s parado no último quadro (igual ao primeiro) e recomeça.
  // Estado explícito para nada prender o vídeo:
  //   onScreen   o hero está visível (fora dele, pausa para poupar processamento)
  //   resting    está nos 2 s de pausa entre uma volta e outra
  const LOOP_DELAY = 2000;
  let onScreen = true;
  let resting = false;
  // Espera a abertura terminar antes da primeira volta (sinal "hero:release", disparado pelo intro)
  let released = false;
  document.addEventListener("hero:release", () => { released = true; play(); }, { once: true });
  let timer = null;
  const shouldPlay = () => released && onScreen && !resting && !document.hidden;
  const play = () => { if (shouldPlay() && vid.paused) vid.play().catch(() => {}); };

  const restart = () => {
    if (resting) return;
    resting = true;
    vid.pause();
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      resting = false;
      vid.currentTime = 0;
      play();
    }, LOOP_DELAY);
  };
  vid.addEventListener("ended", restart);
  // Rede de segurança: alguns navegadores não disparam "ended" depois de muitas voltas
  vid.addEventListener("timeupdate", () => {
    if (vid.duration && vid.currentTime >= vid.duration - 0.06) restart();
  });
  // Se o navegador pausar sozinho (aba em segundo plano, economia de energia), retoma assim que puder
  vid.addEventListener("pause", () => { if (!vid.ended) setTimeout(play, 300); });
  vid.addEventListener("stalled", () => setTimeout(play, 500));
  document.addEventListener("visibilitychange", play);

  // Vigia: se o vídeo deveria estar rodando mas o tempo parou por 1,5 s, destrava
  let lastT = -1, still = 0;
  setInterval(() => {
    if (!shouldPlay() || !vid.src) { still = 0; return; }
    if (vid.currentTime === lastT) {
      still += 500;
      if (still >= 1500) { still = 0; if (vid.currentTime >= vid.duration - 0.1) restart(); else { vid.pause(); vid.play().catch(() => {}); } }
    } else still = 0;
    lastT = vid.currentTime;
  }, 500);

  // Visível = qualquer parte do hero dentro da tela (antes pausava ao voltar exatamente ao topo)
  ScrollTrigger.create({
    trigger: "#hero", start: "top bottom", end: "bottom top",
    onToggle: (self) => {
      onScreen = self.isActive;
      if (onScreen) play(); else vid.pause();
    },
  });

  heroHalftone(vid, box, () => onScreen);

  // O vídeo vai inteiro para a memória antes de tocar: voltar ao início fica instantâneo
  // em qualquer servidor (o servidor local de teste não entrega o arquivo em partes).
  const grab = () => fetch(vid.dataset.src)
    .then((r) => (r.ok ? r.blob() : Promise.reject()))
    .then((blob) => { vid.src = URL.createObjectURL(blob); })
    .catch(() => { vid.src = vid.dataset.src; })
    .finally(play);
  if (document.readyState === "complete") grab(); else window.addEventListener("load", grab, { once: true });
}

/* ---------- Tela de entrada ----------
   1. Tela neutra: "Bem-vindo ao portfólio de" sobe palavra por palavra, depois o nome letra por letra
   2. Uma linha vermelha fina acompanha o carregamento (fontes e página)
   3. Saída: o nome encolhe e voa até o logo do cabeçalho, a cortina sobe em arco e o hero começa por baixo
   Aparece em todo carregamento; quem prefere menos movimento entra direto. */
/* ---------- Retrato em pontos da tela de entrada ----------
   Lê a foto do hero (já carregada) e desenha uma grade de pontos exatamente onde ela vai aparecer.
   O tamanho de cada ponto vem do brilho da foto. Os pontos nascem vermelhos de baixo para cima,
   como uma barra de carregamento, e assentam em branco. */
function loaderDots(canvas) {
  const ctx = canvas.getContext("2d");
  const photo = document.querySelector(".hero__photo");
  const state = { p: 0, q: 0 };
  let list = [];
  let dpr = 1;
  const build = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    list = [];
    if (!photo || !photo.naturalWidth) return;
    const r = photo.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const cell = window.innerWidth < 768 ? 7 : 10;
    const cols = Math.ceil(r.width / cell), rows = Math.ceil(r.height / cell);
    const off = document.createElement("canvas");
    off.width = cols; off.height = rows;
    const o = off.getContext("2d", { willReadFrequently: true });
    o.drawImage(photo, 0, 0, cols, rows);
    const data = o.getImageData(0, 0, cols, rows).data;
    for (let j = 0; j < rows; j += 1) {
      const y = r.top + j * cell + cell / 2;
      if (y < -cell || y > window.innerHeight + cell) continue;
      for (let i = 0; i < cols; i += 1) {
        const x = r.left + i * cell + cell / 2;
        if (x < -cell || x > window.innerWidth + cell) continue;
        const k = (j * cols + i) * 4;
        const a = data[k + 3] / 255;
        if (a < 0.2) continue;
        const lum = (0.2126 * data[k] + 0.7152 * data[k + 1] + 0.0722 * data[k + 2]) / 255;
        const size = (cell / 2) * Math.pow(lum, 0.9) * a;
        if (size < 0.45) continue;
        // Ordem de nascimento: de baixo para cima, com um pouco de ruído para a frente não ficar reta
        const order = 1 - (y - r.top) / r.height + (Math.random() - 0.5) * 0.12;
        list.push([x * dpr, y * dpr, size * dpr, Math.min(1, Math.max(0, order))]);
      }
    }
  };
  const band = 0.22;
  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const front = state.p * (1 + band);
    // Saída: a onda volta de cima para baixo e cada ponto encolhe até sumir, descobrindo a foto por baixo
    const back = state.q * (1 + band);
    for (let n = 0; n < list.length; n += 1) {
      const d = list[n];
      const t = (front - d[3]) / band;
      if (t <= 0) continue;
      let k = t >= 1 ? 1 : 1 - Math.pow(1 - t, 3);
      if (state.q > 0) {
        const u = (back - (1 - d[3])) / band;
        if (u >= 1) continue;
        if (u > 0) k *= 1 - u * u;
      }
      // Vermelho na frente da onda, branco depois que assenta
      const w = t >= 1 ? 1 : Math.max(0, (t - 0.35) / 0.65);
      ctx.fillStyle = w >= 1 ? "rgba(255,255,255,0.92)" : `rgb(${224 + 31 * w | 0},${20 + 235 * w | 0},${30 + 225 * w | 0})`;
      ctx.beginPath();
      ctx.arc(d[0], d[1], d[2] * k, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  const ready = photo && !photo.complete ? new Promise((r) => { photo.addEventListener("load", r, { once: true }); photo.addEventListener("error", r, { once: true }); }) : Promise.resolve();
  ready.then(() => { build(); draw(); });
  window.addEventListener("resize", () => { build(); draw(); });
  return {
    canvas,
    // Leva a onda até "p" (0 a 1); devolve a animação (para a linha do tempo) com .then
    to: (p, duration, ease) => gsap.to(state, { p, duration, ease, onUpdate: draw, overwrite: true }),
    out: (duration, ease) => gsap.to(state, { q: 1, duration, ease, onUpdate: draw }),
  };
}

function loader(pageReady, start) {
  const el = document.getElementById("loader");
  if (!el) { pageReady.then(() => start(false)); return; }

  const wrapChars = (node, byWord) => {
    node.querySelectorAll(":scope > span").length
      ? node.querySelectorAll(":scope > span").forEach((s) => wrapChars(s, byWord))
      : (node.innerHTML = (byWord ? node.textContent.split(" ") : [...node.textContent])
          .map((t) => `<span class="loader__w"><span>${t}</span></span>`).join(""));
  };
  const hello = el.querySelector("[data-loader-hello]");
  const name = el.querySelector("[data-loader-name]");
  const dots = loaderDots(el.querySelector("[data-loader-dots]"));
  // Guarda o texto puro do nome: na saída ele volta a ser texto corrido, igual ao logo do cabeçalho
  const nameParts = [...name.children].map((s) => s.textContent);
  wrapChars(hello, true);
  wrapChars(name, false);

  // Cada letra num bloco perde o kerning (o "VA" de NOVAES abre). Mede onde cada letra fica no texto corrido,
  // igual ao logo, e corrige a margem de cada bloco: o nome entra e pousa com o mesmo espaçamento
  function kern() {
    const plain = name.cloneNode(false);
    plain.innerHTML = nameParts.map((txt, i) => `<span class="${name.children[i].className}">${txt}</span>`).join("");
    plain.style.cssText = "position:absolute;visibility:hidden;left:0;top:0";
    name.parentNode.appendChild(plain);
    const lefts = [];
    let end = 0;
    plain.querySelectorAll("span").forEach((sp) => {
      const node = sp.firstChild;
      const r = document.createRange();
      for (let i = 0; i < node.length; i += 1) {
        r.setStart(node, i); r.setEnd(node, i + 1);
        const b = r.getBoundingClientRect();
        lefts.push(b.left);
        end = b.right;
      }
    });
    plain.remove();
    const boxes = [...name.querySelectorAll(".loader__w")];
    boxes.forEach((b) => { b.style.marginRight = "0px"; });
    boxes.forEach((b, i) => {
      const step = (i + 1 < lefts.length ? lefts[i + 1] : end) - lefts[i];
      b.style.marginRight = `${(step - b.getBoundingClientRect().width).toFixed(3)}px`;
    });
  }

  const t0 = performance.now();
  const ready = Promise.race([
    Promise.all([
      pageReady,
      document.readyState === "complete" ? Promise.resolve() : new Promise((r) => window.addEventListener("load", r, { once: true })),
    ]),
    new Promise((r) => setTimeout(r, 3000)),
  ]);

  // Só começa quando a fonte do título carregou (no máximo 0,6 s), para as letras não trocarem de fonte no meio
  const fontIn = document.fonts ? document.fonts.load('400 1em "Host Grotesk"').catch(() => {}) : Promise.resolve();
  const enter = gsap.timeline({ paused: true });
  Promise.race([fontIn, new Promise((r) => setTimeout(r, 600))]).then(() => {
    kern();
    gsap.set(el.querySelector(".loader__inner"), { opacity: 1 });
    enter.play();
  });
  enter.from(hello.querySelectorAll(".loader__w > span"), { yPercent: 110, duration: 0.9, ease: "power4.out", stagger: 0.06 }, 0.15)
    .from(name.querySelectorAll(".loader__w > span"), { yPercent: 110, duration: 1, ease: "power4.out", stagger: 0.035 }, 0.45)
    // Os pontos continuam subindo devagar enquanto a página carrega (nunca param); o resto completa quando ela fica pronta
    .add(dots.to(0.92, 2.8, "power1.out"), 0.2);

  ready.then(() => {
    const wait = Math.max(0, 1900 - (performance.now() - t0));
    gsap.delayedCall(wait / 1000, () => dots.to(1, 0.45, "power2.inOut").then(leave));
  });

  function leave() {
    const header = document.getElementById("header");
    const logo = header.querySelector(".logo");
    const rest = [...header.children].filter((c) => c !== logo);
    // As letras viram texto corrido de novo: mesmo kerning do logo, sem salto na troca
    [...name.children].forEach((s, i) => { s.textContent = nameParts[i]; });
    const from = name.getBoundingClientRect();
    const to = logo.getBoundingClientRect();
    const s = to.width / from.width;
    gsap.set(header, { opacity: 1, yPercent: 0 });
    gsap.set(logo, { opacity: 0 });
    gsap.set(rest, { opacity: 0 });

    const tl = gsap.timeline({ onComplete: () => { el.remove(); lenis.start(); } });
    tl.to(hello, { opacity: 0, y: -16, duration: 0.45, ease: "power2.in" }, 0)
      // O nome vira o logo: mesma fonte, só muda posição e escala. x e y com curvas diferentes desenham um arco
      .to(name, { x: to.left - from.left, duration: 1.1, ease: "power3.inOut" }, 0.1)
      .to(name, { y: to.top - from.top, scale: s, duration: 1.1, ease: "expo.inOut" }, 0.1)
      // O fundo preto some e o vermelho do hero aparece por trás dos pontos
      .to(el.querySelector(".loader__bg"), { opacity: 0, duration: 0.9, ease: "power2.inOut" }, 0.15)
      .call(() => start(true), undefined, 0.2)
      // A foto de verdade já aparece por baixo; os pontos se desfazem em onda de cima para baixo por cima dela
      .add(dots.out(1.15, "power2.inOut"), 0.5)
      .to(dots.canvas, { opacity: 0, duration: 0.35, ease: "power1.out" }, 1.4)
      // Troca no mesmo quadro em que o nome pousa: o logo de verdade assume, sem esmaecer um sobre o outro
      .set(logo, { opacity: 1 }, 1.2)
      .set(name, { opacity: 0 }, 1.2)
      // Menu e idiomas entram depois, um de cada vez
      .to(rest, { opacity: 1, duration: 0.6, ease: "power2.out", stagger: 0.12 }, 1.05);
  }
}

/* ---------- Abertura do hero ---------- */
// fromLoader: a tela de entrada já cuida do cabeçalho e da rolagem
function intro(fromLoader) {
  const portrait = document.querySelector(".hero__portrait");
  const header = document.getElementById("header");
  const state = { reveal: fromLoader ? 125 : -40 };
  const tl = gsap.timeline();
  if (fromLoader) portrait.style.setProperty("--reveal", "125%");
  tl.to(state, {
    reveal: 125,
    duration: fromLoader ? 0 : 3.5,
    ease: "power2.out",
    onUpdate: () => portrait.style.setProperty("--reveal", `${state.reveal}%`),
  }, 0)
    .fromTo(portrait, { opacity: 0 }, { opacity: 1, duration: fromLoader ? 0.6 : 1.5, ease: "power2.out" }, 0)
    // O vídeo do hero só começa depois que a abertura assentou (a foto parada recebe a transição dos pontos)
    .call(() => document.dispatchEvent(new Event("hero:release")), undefined, fromLoader ? 1.6 : 2.2)
    .call(() => document.querySelectorAll('[data-manual="title"]').forEach(runReveal), undefined, 1)
    .call(() => document.querySelectorAll('[data-manual="side"]').forEach(runReveal), undefined, 1.5)
    .fromTo("[data-hero-cta]", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, 1.6)
    .call(() => {
      if (fromLoader) return;
      gsap.fromTo(header, { yPercent: -50, opacity: 0 }, {
        yPercent: 0, opacity: 1, duration: 0.8, ease: "power3.out",
        onComplete: () => lenis.start(),
      });
    }, undefined, 1.8);
}

/* ---------- Hero: encolhe ao rolar e segue o mouse ---------- */
function heroScroll() {
  if (FLAT) return;
  // O mosaico atrás do hero só anima quando aparece (o palco começou a encolher); antes ele ficava
  // rodando escondido por baixo da foto e era o que mais pesava na primeira tela
  const hero = document.getElementById("hero");
  const wallOn = (self) => hero.classList.toggle("wall-on", self.isActive && self.progress > 0.02);
  const tl = gsap.timeline({
    scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true, onUpdate: wallOn, onToggle: wallOn },
  });
  tl.to(".hero__stage", { scale: 0.5, ease: "power2.inOut", duration: 1 }, 0);
  gsap.set(".hero__wall", { filter: "blur(24px)", opacity: 0.35 });
  tl.to(".hero__wall", { filter: "blur(0px)", opacity: 1, ease: "power2.out", duration: 0.18 }, 0.32);

  if (window.innerWidth <= 1024 || reduced) return;
  const img = document.querySelector(".hero__portrait-inner");
  const text = document.querySelector(".hero__copy");
  const m = { tix: 0, cix: 0, ttx: 0, ctx: 0, tiy: 0, ciy: 0, tty: 0, cty: 0 };
  window.addEventListener("mousemove", (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    m.tix = -(30 * nx); m.ttx = -(12 * nx);
    m.tiy = -(30 * ny); m.tty = -(12 * ny);
  });
  let heroOn = true;
  ScrollTrigger.create({ trigger: "#hero", start: "top bottom", end: "bottom top", onToggle: (self) => { heroOn = self.isActive; } });
  const setImgX = gsap.quickSetter(img, "x", "px"), setImgY = gsap.quickSetter(img, "y", "px");
  const setTextX = gsap.quickSetter(text, "x", "px"), setTextY = gsap.quickSetter(text, "y", "px");
  const loop = () => {
    requestAnimationFrame(loop);
    if (!heroOn || document.hidden) return;
    if (Math.abs(m.tix - m.cix) + Math.abs(m.tiy - m.ciy) + Math.abs(m.ttx - m.ctx) + Math.abs(m.tty - m.cty) < 0.05) return;
    m.cix += (m.tix - m.cix) * 0.08;
    m.ctx += (m.ttx - m.ctx) * 0.08;
    m.ciy += (m.tiy - m.ciy) * 0.08;
    m.cty += (m.tty - m.cty) * 0.08;
    setImgX(m.cix); setImgY(m.ciy); setTextX(m.ctx); setTextY(m.cty);
  };
  requestAnimationFrame(loop);
}

/* ---------- Cabeçalho: esconde descendo, volta subindo, desfoca depois de 40% da tela ---------- */
// Lê a cor do que está embaixo do cabeçalho (3 pontos na faixa dele) e escurece logo, menu e bandeiras
// quando o fundo é claro. Funciona em qualquer seção, sem precisar marcar quais são claras.
function headerTone(header) {
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const [r, g, b, a = 1] = m[1].split(",").map(Number); return { r, g, b, a }; };
  const lum = ({ r, g, b }) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  const bgAt = (x, y) => {
    for (const el of document.elementsFromPoint(x, y)) {
      if (header.contains(el)) continue;
      for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
        const cs = getComputedStyle(n);
        if (cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) break;
        if (n.tagName === "IMG" || n.tagName === "VIDEO" || n.tagName === "CANVAS") return 0.2;
        if (cs.backgroundImage !== "none" && !cs.backgroundImage.startsWith("url")) return 0.15;
        const c = parse(cs.backgroundColor);
        if (c && c.a > 0.5) return lum(c);
      }
    }
    return 0;
  };
  let queued = false;
  const check = () => {
    queued = false;
    const y = Math.max(8, header.offsetHeight / 2);
    const xs = [0.12, 0.5, 0.88].map((f) => window.innerWidth * f);
    const light = xs.filter((x) => bgAt(x, y) > 0.6).length >= 2;
    header.classList.toggle("is-light", light);
  };
  let lastCheck = 0, tail = null;
  const ask = () => {
    clearTimeout(tail);
    tail = setTimeout(() => requestAnimationFrame(check), 140);
    if (queued || performance.now() - lastCheck < 120) return;
    queued = true;
    requestAnimationFrame(() => { lastCheck = performance.now(); check(); });
  };
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
  ScrollTrigger.addEventListener("refresh", ask);
  ask();
}

function headerBehavior() {
  const header = document.getElementById("header");
  headerTone(header);
  let last = window.scrollY;
  let hidden = false;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("is-blur", y > 0.4 * window.innerHeight);
    if (!reduced) {
      const d = y - last;
      if (d > 0 && y > 0 && !hidden) {
        hidden = true;
        gsap.to(header, { yPercent: -100, duration: 0.5, ease: "power3.out" });
      } else if (d < 0 && hidden) {
        hidden = false;
        gsap.to(header, { yPercent: 0, duration: 0.5, ease: "power3.out" });
      }
    }
    last = y;
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Na parede do hero, nos Projetos selecionados e durante o reel (do vídeo abrindo até Serviços cobrir a tela) o cabeçalho
  // não aparece, nem rolando para cima
  const zones = new Set();
  const lock = (id, start, end) => ScrollTrigger.create({
    trigger: id, start, end,
    onToggle: (self) => {
      if (self.isActive) zones.add(id); else zones.delete(id);
      if (self.isActive) { hidden = true; gsap.to(header, { yPercent: -100, duration: 0.4, ease: "power3.out" }); }
    },
  });
  // No hero do computador, assim que a parede de projetos começa a abrir (no topo da página ele continua visível)
  if (!FLAT) lock("#hero", "top top-=40", "bottom top");
  lock("#projetos", "top top", "bottom top");
  if (document.getElementById("reel")) lock("#reel", "top top", "bottom bottom");
  const guard = onScroll;
  window.removeEventListener("scroll", onScroll);
  window.addEventListener("scroll", () => { if (zones.size) { last = window.scrollY; return; } guard(); }, { passive: true });
}

/* ---------- Projetos selecionados ----------
   Trilho horizontal no preto do site: título enorme, régua numerada, linha tracejada e as fichas em fila.
   A rolagem leva o trilho para a esquerda; cada ficha gira e assenta ao passar pelo foco, o número
   fantasma anda mais devagar atrás dela, o marcador rola no lugar e o bloco da régua acompanha.
   Celular: as mesmas fichas deslizam para o lado e a régua acompanha o deslize. */
const pad2 = (n) => String(n).padStart(2, "0");
// Dados dos projetos entram no HTML escapados: um nome com aspas ou < > não quebra o atributo nem vira tag
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const TILTS = [-1.6, 1.2, -1.1, 1.5, -1.3, 1, -1.5, 1.2];
const tiltOf = (i) => TILTS[i % TILTS.length];
const ARROW = '<svg class="btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

function work() {
  const section = document.getElementById("projetos");
  const deck = section?.querySelector("[data-work-deck]");
  if (!deck || !PROJECTS.length) return;
  const sticky = section.querySelector(".work__sticky");
  const left = section.querySelector(".work__left");
  const eyebrow = section.querySelector("[data-work-eyebrow]");
  const ruler = section.querySelector("[data-work-ruler]");
  const ghost = section.querySelector("[data-work-ghost]");
  const track = section.querySelector("[data-work-track]");
  const ball = section.querySelector(".work__ball");
  const ballSvg = ball.querySelector("svg");
  const dash = section.querySelector(".work__dash");
  const n = PROJECTS.length;
  const steps = n - 1;
  section.style.setProperty("--n", n);

  const fillEyebrow = () => { eyebrow.textContent = t("work.eyebrow", n); };
  fillEyebrow();

  // Régua: botões de verdade por baixo e, por cima, o bloco claro com a cópia dos números em carmim
  ruler.innerHTML = PROJECTS.map((_, i) => `<button class="work__cell" type="button" data-i="${i}">${i + 1}</button>`).join("")
    + `<span class="work__hi" aria-hidden="true"><span class="work__hi-row">${PROJECTS.map((_, i) => `<span class="work__cell">${i + 1}</span>`).join("")}</span></span>`;
  const cells = [...ruler.querySelectorAll("button.work__cell")];
  const hi = ruler.querySelector(".work__hi");
  const hiRow = ruler.querySelector(".work__hi-row");
  const labelRuler = () => {
    ruler.setAttribute("role", "group");
    ruler.setAttribute("aria-label", t("nav.projects"));
    cells.forEach((b, i) => b.setAttribute("aria-label", t("work.jump", { n: i + 1, name: PROJECTS[i].name })));
  };
  labelRuler();
  // x = posição do bloco em células (0 = primeiro projeto); números em %, sem medir nada
  const setRuler = (x) => {
    gsap.set(hi, { xPercent: x * 100 });
    gsap.set(hiRow, { xPercent: (-x * 100) / n });
  };

  ghost.innerHTML = PROJECTS.map((_, i) => `<span style="--i:${i}">${i + 1}</span>`).join("");
  const ghosts = [...ghost.children];

  // Fichas
  const kindParts = (p) => { const [type, sector = ""] = I18N.kind(p).split(" · "); return { type, sector }; };
  deck.innerHTML = PROJECTS.map((p, i) => {
    const { type, sector } = kindParts(p);
    const link = linkOf(p);
    // Prévia de cada projeto rodando (60 qps). Toque e celular recebem a versão leve (720 px)
    const media = LITE
      ? `<video data-src="assets/projects/${p.slug}-sm.mp4" poster="assets/projects/${p.slug}-sm.webp" muted loop playsinline preload="none"></video>`
      : `<video data-src="${video(p)}" poster="${poster(p)}" muted loop playsinline preload="none"></video>`;
    const pause = `<button class="pcard__pause" type="button" aria-pressed="${reduced}" aria-label="${t(reduced ? "work.play" : "work.pause")}">
          <svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>
          <svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg>
        </button>`;
    return `
    <article class="pcard" data-i="${i}" style="z-index:${i + 1};--i:${i};--tilt:${tiltOf(i)}deg">
      <header class="pcard__head"><span data-pc="no">${t("work.no", { n: pad2(i + 1) })}</span><span data-pc="type">${esc(type)}</span><span data-pc="sector">${esc(sector)}</span></header>
      <div class="pcard__frame">
        ${link ? `<a class="pcard__media" href="${esc(link)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">` : `<div class="pcard__media">`}<div class="pcard__zoom">${media}</div>${link ? "</a>" : "</div>"}
        ${pause}
      </div>
      <h3 class="pcard__name">${esc(p.name)}</h3>
      <p class="pcard__tag"${I18N.tag(p) ? "" : " hidden"}>${esc(I18N.tag(p))}</p>
      ${link ? `<div class="pcard__cta"><a class="btn btn--accent" href="${esc(link)}" target="_blank" rel="noopener" data-btn="${esc(t("work.visit"))}" aria-label="${esc(t("work.open", { name: p.name }))}"></a></div>` : ""}
    </article>`;
  }).join("");
  const cards = [...deck.children];
  const zooms = cards.map((c) => c.querySelector(".pcard__zoom"));
  const ctas = cards.map((c) => c.querySelector(".btn")); // null quando o projeto não tem link
  const makeCta = (b) => { buildButton(b); b.insertAdjacentHTML("beforeend", ARROW); };
  ctas.forEach((b) => b && makeCta(b));

  // Projeto da frente: só ele recebe foco e é lido pelo leitor de tela; a régua marca o número
  let cur = -1;
  const setCurrent = (i) => {
    if (i === cur) return;
    cur = i;
    cards.forEach((c, k) => { c.inert = !FLAT && k !== i; });
    cells.forEach((b, k) => { if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
  };

  /* ---- Tamanhos e posições (título, linha, marcador, ficha, número fantasma) ---- */
  const measurer = document.createElement("span");
  measurer.setAttribute("aria-hidden", "true");
  measurer.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;font-family:Anton,Impact,sans-serif;font-size:100px;line-height:1;letter-spacing:0.004em;text-transform:uppercase";
  document.body.appendChild(measurer);
  const lineWidths = () => t("work.title").split(/<br\s*\/?>/i).map((line) => {
    measurer.textContent = line.trim();
    return measurer.getBoundingClientRect().width / 100;
  });
  const offsetIn = (el) => {
    let x = 0, y = 0;
    for (let e = el; e && e !== sticky; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    return { x, y };
  };
  const px = (v) => `${Math.round(v * 10) / 10}px`;
  const geo = { ball: 30, offRight: 0, gap: 0, stacked: false };
  const layout = () => {
    const vw = window.innerWidth, vh = window.innerHeight;
    const widths = lineWidths();
    const maxW = Math.max(...widths, 0.1);
    const stacked = !FLAT && vw <= 1025 && vh > vw;
    section.classList.toggle("is-stacked", stacked);
    geo.stacked = stacked;
    const fs = FLAT ? Math.min((vw * 0.9) / maxW, vw * 0.22)
      : stacked ? Math.min((vw * 0.9) / maxW, vh * 0.12)
      : Math.min((vw * 0.55) / maxW, vh * 0.22);
    sticky.style.setProperty("--title-fs", px(fs));
    if (FLAT) return;

    const cardW = stacked ? Math.min(vw * 0.6, vh * 0.4) : Math.max(280, Math.min(vw * 0.26, vh * 0.54, 500));
    sticky.style.setProperty("--card-w", px(cardW));
    // A ficha mais alta manda: com frases de tamanhos diferentes, nenhuma passa do pé da tela
    const cardH = Math.max(...cards.map((c) => c.offsetHeight));
    geo.ball = ball.offsetWidth || 30;
    const title = section.querySelector(".work__title");
    const tPos = offsetIn(title);
    const lh = fs * 0.9;
    let laneY, ballX, cardX, cardY;
    if (stacked) {
      const r = offsetIn(ruler);
      // Ficha centrada no espaço que sobra entre a régua e o pé da tela
      const top = r.y + ruler.offsetHeight + vh * 0.04;
      cardY = Math.max(top, top + (vh - top - cardH) / 2);
      cardX = vw * 0.94 - cardW;
      laneY = cardY + cardH * 0.62;
      ballX = vw * 0.05 + geo.ball / 2;
    } else {
      // A linha passa na altura da linha mais curta do título e o marcador começa logo depois dela
      const k = widths.indexOf(Math.min(...widths));
      laneY = tPos.y + lh * (k + 0.5) + fs * 0.02;
      ballX = tPos.x + widths[k] * fs + vw * 0.022 + geo.ball / 2;
      cardX = vw * 0.93 - cardW;
      // Ficha centrada um pouco acima do meio da tela (na referência: 12% a 81% da altura)
      cardY = Math.min(Math.max(vh * 0.47 - cardH / 2, vh * 0.05), vh * 0.95 - cardH);
    }
    // Distância entre uma ficha e a próxima no trilho: com a ficha no foco, a próxima fica logo depois
    // da borda direita (a linha segue para fora da tela, como na referência) e a anterior aparece à esquerda
    geo.gap = Math.max(cardW * 1.6, vw - cardX + cardW * 0.2, vw * (stacked ? 0.78 : 0.64));
    // Distância até fora da tela pela direita: as fichas chegam de lá em qualquer largura
    geo.offRight = vw - cardX + vw * 0.06;
    const gh = Math.min(cardH * 1.08, vh * 0.72);
    const gRight = cardX + cardW * 0.16;
    const s = sticky.style;
    s.setProperty("--lane-y", px(laneY));
    s.setProperty("--ball-x", px(ballX));
    s.setProperty("--card-x", px(cardX));
    s.setProperty("--card-y", px(cardY));
    s.setProperty("--ghost-h", px(gh));
    s.setProperty("--ghost-w", px(gh * 1.1));
    s.setProperty("--ghost-x", px(gRight - gh * 1.1));
    s.setProperty("--ghost-y", px(cardY + cardH / 2 - gh / 2));
    s.setProperty("--gap", px(geo.gap));
    // A linha e o grão vão até depois da última ficha
    s.setProperty("--dash-w", px(steps * geo.gap + vw * 1.2));
    s.setProperty("--track-w", px(steps * geo.gap + vw));
  };
  layout();
  ScrollTrigger.addEventListener("refreshInit", layout);
  // O Anton chega depois do primeiro desenho: mede de novo quando ele carregar
  document.fonts?.load("100px Anton").then(() => { layout(); ScrollTrigger.refresh(); }).catch(() => {});

  /* ---- Vídeos: só toca o da frente (e o que está chegando); pausa geral pelo botão da ficha ---- */
  const videos = cards.map((c) => c.querySelector("video"));
  // Quem pede menos movimento vê o pôster; o vídeo só roda se apertar o play
  let paused = reduced;
  section.classList.toggle("is-paused", paused);
  let inView = false;
  let pos = 0; // posição contínua: 0..steps
  const load = (v) => { if (v?.dataset.src) { v.src = v.dataset.src; v.removeAttribute("data-src"); v.preload = "auto"; } };
  const sync = () => {
    if (!videos[0]) return;
    const lo = Math.floor(pos + 0.001), hiI = Math.min(steps, Math.ceil(pos - 0.001));
    const on = inView && !paused && !document.hidden;
    if (inView) [lo, hiI, Math.min(steps, hiI + 1)].forEach((i) => load(videos[i]));
    videos.forEach((v, i) => {
      if (!v) return;
      if (on && (i === lo || i === hiI)) { if (v.paused && !v.dataset.src) v.play().catch(() => {}); }
      else if (!v.paused) v.pause();
    });
  };
  section.querySelectorAll(".pcard__pause").forEach((b) => b.addEventListener("click", () => {
    paused = !paused;
    section.classList.toggle("is-paused", paused);
    section.querySelectorAll(".pcard__pause").forEach((x) => {
      x.setAttribute("aria-pressed", String(paused));
      x.setAttribute("aria-label", t(paused ? "work.play" : "work.pause"));
    });
    sync();
  }));
  document.addEventListener("visibilitychange", sync);

  langHooks.push(() => {
    fillEyebrow();
    labelRuler();
    cards.forEach((c, i) => {
      const p = PROJECTS[i];
      const { type, sector } = kindParts(p);
      swapText(c.querySelector('[data-pc="no"]'), t("work.no", { n: pad2(i + 1) }), { asText: true });
      swapText(c.querySelector('[data-pc="type"]'), type, { asText: true });
      swapText(c.querySelector('[data-pc="sector"]'), sector, { asText: true });
      const tag = c.querySelector(".pcard__tag");
      tag.hidden = !I18N.tag(p);
      swapText(tag, I18N.tag(p), { asText: true });
      const b = ctas[i];
      if (b) {
        b.dataset.btn = t("work.visit");
        b.setAttribute("aria-label", t("work.open", { name: p.name }));
        makeCta(b);
      }
      c.querySelector(".pcard__pause")?.setAttribute("aria-label", t(paused ? "work.play" : "work.pause"));
    });
    layout();
  });

  /* ---- Celular: fichas lado a lado com encaixe; a régua segue o deslize ---- */
  if (FLAT) {
    setCurrent(0);
    const stepW = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : 1);
    // O evento de rolagem já chega no ritmo dos quadros: a régua anda junto com o dedo
    deck.addEventListener("scroll", () => {
      const x = Math.min(steps, Math.max(0, deck.scrollLeft / stepW()));
      setRuler(x);
      setCurrent(Math.round(x));
      pos = x;
      sync();
    }, { passive: true });
    // Só toca a prévia com a seção na tela
    ScrollTrigger.create({
      trigger: section, start: "top bottom", end: "bottom top",
      onToggle: (self) => { inView = self.isActive; sync(); },
    });
    cells.forEach((b, i) => b.addEventListener("click", () => {
      deck.scrollTo({ left: stepW() * i, behavior: reduced ? "auto" : "smooth" });
    }));
    return;
  }

  /* ---- Computador e tablet: a seção fica presa e a rolagem troca os projetos ---- */
  const vw = () => window.innerWidth;
  const vh = () => window.innerHeight;
  const padTop = () => parseFloat(getComputedStyle(section).paddingTop) || 0;
  // 80vh de rolagem por troca: cada movimento tem espaço para ser visto quadro a quadro
  // (+60vh do trecho em que o arco sobe por cima do hero; +HOLD de pausa no fim, com o último projeto parado,
  // antes de a próxima seção começar a subir: a saída só vem se a pessoa rolar de novo)
  const HOLD = 0.7;
  if (!reduced) section.style.height = `${steps * 80 + 235 + HOLD * 100}vh`;
  // Um projeto só: não há troca, só a entrada e a saída (sem linha do tempo, que dividiria por zero)
  const single = steps === 0;

  // Uma posição contínua (0 = primeiro projeto no foco, steps = último) move o trilho direto.
  // As fichas não seguem a posição na hora: cada uma tem uma mola própria (um pouco frouxa), então
  // chegam girando como uma porta, passam um pouco do ponto e assentam com um leve balanço; ao sair,
  // giram para o outro lado e afundam. A velocidade da rolagem inclina as fichas (inércia), e tudo
  // continua se acomodando por um instante depois que a rolagem para. Nenhuma ficha fica transparente.
  const state = { p: 0 };
  const setTrack = gsap.quickSetter(track, "x", "px");
  const setBall = gsap.quickSetter(ball, "x", "px");
  const setLeft = gsap.quickSetter(left, "x", "px");
  const setRoll = gsap.quickSetter(ballSvg, "rotation", "deg");
  const cardSet = cards.map((c) => ({
    y: gsap.quickSetter(c, "y", "px"), r: gsap.quickSetter(c, "rotation", "deg"),
    ry: gsap.quickSetter(c, "rotationY", "deg"), s: gsap.quickSetter(c, "scale"),
  }));
  const zoomSet = zooms.map((z) => ({ s: gsap.quickSetter(z, "scale"), x: gsap.quickSetter(z, "xPercent") }));
  const ghostSet = ghosts.map((g) => gsap.quickSetter(g, "x", "px"));
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  gsap.set(cards, { transformOrigin: "50% 60%", transformPerspective: 1400 });
  // Mola de cada ficha: posição exibida (dd) e velocidade dela
  const springs = cards.map((_, i) => ({ dd: i, vel: 0 }));
  let lastP = 0, speed = 0;
  const K = 140, C = 10; // rigidez e amortecimento: passa um pouco do ponto e assenta
  const render = (dt = 0) => {
    const p = state.p;
    const shift = p * geo.gap;
    setTrack(-shift);
    // O marcador fica parado na tela, rolando, enquanto a linha corre por baixo dele
    setBall(shift);
    setRoll((shift / (geo.ball / 2)) * (180 / Math.PI));
    // No tablet em pé o título fica em cima e só as fichas andam
    setLeft(geo.stacked ? shift : 0);
    setRuler(p);
    const vh = window.innerHeight;
    if (dt > 0) {
      speed += ((p - lastP) / dt - speed) * Math.min(1, dt * 8);
      lastP = p;
    }
    const lean = clamp(-speed * 2.6, -7, 7);
    cards.forEach((c, i) => {
      const d = i - p;
      const sp = springs[i];
      if (reduced || dt === 0) { sp.dd = d; sp.vel = 0; }
      else {
        // Passos curtos para a mola não explodir num quadro lento
        let t = Math.min(dt, 0.05);
        while (t > 0) {
          const h = Math.min(t, 1 / 120);
          sp.vel += (K * (d - sp.dd) - C * sp.vel) * h;
          sp.dd += sp.vel * h;
          t -= h;
        }
      }
      const set = cardSet[i];
      if (reduced) { set.r(tiltOf(i)); return; }
      const q = clamp(sp.dd, -1.8, 1.8);
      const a = Math.abs(q);
      const near = Math.max(0, 1 - Math.abs(d)); // 1 no foco, 0 a um passo
      // Chegando (q > 0): vem de lado como uma porta abrindo e um pouco levantada.
      // Saindo (q < 0): gira para o outro lado e afunda, como se caísse da mesa.
      set.ry(-q * 24);
      set.r(tiltOf(i) + q * (q > 0 ? 8 : 6) + lean * (0.4 + 0.6 * near));
      set.y(q > 0 ? -q * vh * 0.035 + a * a * vh * 0.02 : a * a * vh * 0.05);
      set.s(1 - Math.min(a, 1) * 0.08);
      // A imagem dentro da ficha desliza um pouco ao contrário: parece uma janela, não um adesivo
      zoomSet[i].s(1.04 + Math.min(a, 1) * 0.16);
      zoomSet[i].x(clamp(q, -1, 1) * 6);
      // O número fantasma anda mais devagar que a ficha: dá profundidade ao trilho
      ghostSet[i](d * geo.gap * 0.22);
    });
  };

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: () => `top+=${Math.round(padTop() + vh() * 0.12)} top`,
      end: () => `bottom-=${Math.round(vh() * (0.6 + (reduced ? 0 : HOLD)))} bottom`,
      invalidateOnRefresh: true,
      // Rolagem livre: sem encaixe, a pessoa para onde quiser
      scrub: reduced ? true : 0.6,
    },
  });
  const st = tl.scrollTrigger;
  tl.to(state, { p: single ? 0 : steps, duration: single ? 1 : steps, ease: "none" }, 0);
  render();
  // As molas rodam a cada quadro só com a seção na tela
  let tickOn = false;
  const tick = (_t, deltaMs) => render(deltaMs / 1000);
  ScrollTrigger.create({
    trigger: section, start: "top bottom", end: "bottom top",
    onToggle: (self) => {
      if (self.isActive && !tickOn && !reduced) { lastP = state.p; gsap.ticker.add(tick); tickOn = true; }
      if (!self.isActive && tickOn) { gsap.ticker.remove(tick); tickOn = false; }
    },
  });
  ScrollTrigger.addEventListener("refresh", () => render());

  const onProgress = () => {
    pos = single ? 0 : state.p;
    setCurrent(Math.min(steps, Math.max(0, Math.round(pos))));
    sync();
  };
  tl.eventCallback("onUpdate", onProgress);
  onProgress();
  ScrollTrigger.create({
    trigger: section, start: "top bottom", end: "bottom top",
    onToggle: (self) => { inView = self.isActive; sync(); },
  });

  // Clicar num número da régua leva até o projeto
  cells.forEach((b, i) => b.addEventListener("click", () => {
    lenis.scrollTo(st.start + (st.end - st.start) * (single ? 0 : i / steps), { duration: reduced ? 0 : 1.4 });
  }));

  if (reduced) return;

  // Entrada: enquanto o arco carmim sobe, a primeira ficha chega girando, a linha se desenha a partir
  // do marcador, que cai e quica no lugar, e a régua e o número fantasma aparecem
  const intro = gsap.timeline({
    defaults: { ease: "power3.out" },
    scrollTrigger: { trigger: section, start: "top 72%", end: () => `top+=${Math.round(padTop())} top`, scrub: 0.7, invalidateOnRefresh: true },
  });
  intro
    .fromTo(deck, { x: () => geo.offRight * 0.75, y: () => vh() * 0.08, rotation: 4, transformOrigin: "100% 50%" }, { x: 0, y: 0, rotation: 0, duration: 1 }, 0)
    .fromTo(eyebrow, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0)
    .fromTo(ruler, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.8, ease: "power2.inOut" }, 0.15)
    .fromTo(ghost, { autoAlpha: 0, y: () => vh() * 0.1 }, { autoAlpha: 1, y: 0, duration: 0.85, ease: "power2.inOut" }, 0.1)
    .fromTo(ball, { y: () => -vh() * 0.22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.75, ease: "bounce.out" }, 0.2)
    .fromTo(dash, { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: "power2.inOut" }, 0.3);

  // Entrada: a mesma da seção "Por que trabalhar comigo". O arco na cor do painel sobe 70% da própria
  // altura enquanto a curva se abre, a faixa de baixo preenche o vão, e o hero recua, escurece e desfoca
  // (a parede de projetos e o quadro com o rosto), um pouco mais a cada trecho de rolagem.
  const workArc = { trigger: section, start: "top bottom", end: () => `top+=${Math.round(window.innerHeight * 1.08)} bottom`, scrub: true, invalidateOnRefresh: true };
  gsap.to(".work__arc", { yPercent: -70, ease: "none", scrollTrigger: workArc });
  gsap.to(".work__fill", { scaleY: 1, ease: "none", scrollTrigger: workArc });
  gsap.fromTo(".work__arc", { clipPath: "ellipse(150% 100% at 50% 100%)" }, {
    clipPath: "ellipse(60% 100% at 50% 100%)",
    ease: "power2.out",
    scrollTrigger: workArc,
  });
  const dimHero = { trigger: section, start: "top bottom", end: "top 40%", scrub: true };
  gsap.fromTo(".hero__wall-sticky", { scale: 1 }, { scale: 0.92, ease: "power1.in", scrollTrigger: dimHero });
  gsap.fromTo([".hero__wall-sticky", ".hero__stage"], { filter: "blur(0px) brightness(1)" }, { filter: "blur(16px) brightness(0.45)", ease: "power1.in", scrollTrigger: dimHero });

  // Saída: a próxima seção sobe em arco preto (o mesmo da entrada, ao contrário)
  // enquanto o painel carmim recua e escurece, como o hero faz ao encolher
  const whyArc = { trigger: "#por-que", start: "top bottom", end: () => `top+=${Math.round(window.innerHeight * 1.08)} bottom`, scrub: true, invalidateOnRefresh: true };
  gsap.to(".why__arc", { yPercent: -70, ease: "none", scrollTrigger: whyArc });
  gsap.to(".why__fill", { scaleY: 1, ease: "none", scrollTrigger: whyArc });
  gsap.fromTo(".why__arc", { clipPath: "ellipse(150% 100% at 50% 100%)" }, {
    clipPath: "ellipse(60% 100% at 50% 100%)",
    ease: "power2.out",
    scrollTrigger: whyArc,
  });
  const dimWork = { trigger: "#por-que", start: "top bottom", end: "top 40%", scrub: true };
  gsap.fromTo(".work__sticky", { scale: 1 }, { scale: 0.92, ease: "power1.in", scrollTrigger: dimWork });
  gsap.fromTo(".work__dim", { opacity: 0 }, { opacity: 0.55, ease: "power1.in", scrollTrigger: dimWork });
}

/* ---------- Por que trabalhar comigo ---------- */
function why() {
  const cards = gsap.utils.toArray(".why__card");
  const lines = cards.map((c) => c.querySelector(".why__line span"));
  gsap.set(lines, { scaleX: 0, transformOrigin: "left center" });
  if (still) gsap.set(cards, { opacity: 1, yPercent: 0 });
  else {
    gsap.fromTo(cards, { opacity: 0, yPercent: 10 }, {
      opacity: 1, yPercent: 0, stagger: 0.05, ease: "power2.out",
      scrollTrigger: { trigger: "#por-que", start: "top top" },
    });
  }
  cards.forEach((card, i) => {
    const line = lines[i];
    card.addEventListener("mouseenter", () => {
      gsap.killTweensOf(line);
      gsap.set(line, { transformOrigin: "left center" });
      gsap.to(line, { scaleX: 1, duration: 0.55, ease: "power2.out" });
    });
    card.addEventListener("mouseleave", () => {
      gsap.killTweensOf(line);
      gsap.set(line, { transformOrigin: "right center" });
      gsap.to(line, { scaleX: 0, duration: 0.55, ease: "power2.out" });
    });
  });
}

/* ---------- Reel: o cartão se abre até a tela inteira ---------- */
function reel() {
  const section = document.getElementById("reel");
  const frame = document.querySelector("[data-reel-frame]");
  if (!section || !frame) return;
  if (FLAT) { frame.querySelector("video")?.remove(); return; }
  let vid = frame.querySelector("video");
  const words = section.querySelectorAll(".reel__word");
  if (LITE) {
    const img = document.createElement("img");
    img.className = "reel__video";
    img.src = vid.dataset.poster;
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    vid.replaceWith(img);
    vid = img;
  } else {
    // O arquivo só é pedido aqui (no HTML ele não tem src): o celular, que não mostra o reel, não baixa nada
    vid.poster = vid.dataset.poster;
    // O vídeo só é pedido quando o reel está a uma tela de distância (ele fica bem abaixo na página)
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      vid.src = vid.dataset.src;
      io.disconnect();
    }, { rootMargin: "100% 0px" });
    io.observe(section);
    // Sem som em nenhuma hipótese
    vid.muted = true;
    vid.volume = 0;
    vid.addEventListener("volumechange", () => { if (!vid.muted || vid.volume) { vid.muted = true; vid.volume = 0; } });
  }

  // Tamanho do cartão inicial: o mesmo --card-w do CSS, em 16:9, centralizado
  const cardInset = () => {
    const w = parseFloat(getComputedStyle(section.querySelector(".reel__sticky")).getPropertyValue("--card-w")) / 100 * window.innerWidth;
    const h = (w * 9) / 16;
    const x = (window.innerWidth - w) / 2;
    const y = (window.innerHeight - h) / 2;
    return `inset(${y}px ${x}px ${y}px ${x}px round 12px)`;
  };

  if (reduced) {
    gsap.set(frame, { clipPath: "inset(0px 0px 0px 0px round 0px)" });
    gsap.set(words, { opacity: 0 });
    gsap.set("#servicos", { borderRadius: 0 });
  } else {
    gsap.set(frame, { clipPath: cardInset() });
    // Abertura: 1,6 tela de rolagem (o cartão vira tela cheia e fica um tempo assim).
    // A última tela da seção é da saída: Serviços sobe por cima do vídeo parado.
    const tl = gsap.timeline({
      scrollTrigger: { trigger: section, start: "top top", end: () => `+=${Math.round(window.innerHeight * 1.6)}`, scrub: true, invalidateOnRefresh: true },
    });
    tl.fromTo(frame, { clipPath: () => cardInset() }, { clipPath: "inset(0px 0px 0px 0px round 0px)", ease: "power2.inOut", duration: 0.7 }, 0)
      .fromTo(vid, { scale: 1.25 }, { scale: 1, ease: "power2.inOut", duration: 0.7 }, 0)
      .to(words[0], { xPercent: -60, opacity: 0, ease: "power2.in", duration: 0.55 }, 0)
      .to(words[1], { xPercent: 60, opacity: 0, ease: "power2.in", duration: 0.55 }, 0)
      .to({}, { duration: 0.3 });

    // Saída: o vídeo fica parado e Serviços sobe por cima como uma folha escura de cantos arredondados.
    // Enquanto isso o vídeo recua, ganha cantos e escurece (profundidade); a folha endireita os cantos ao chegar no topo.
    const cover = { trigger: "#servicos", start: "top bottom", end: "top top", scrub: true, invalidateOnRefresh: true };
    gsap.timeline({ scrollTrigger: cover })
      .fromTo(frame, { scale: 1, clipPath: "inset(0px 0px 0px 0px round 0px)" },
        { scale: 0.86, clipPath: "inset(0px 0px 0px 0px round 28px)", ease: "power1.inOut", immediateRender: false }, 0)
      .fromTo(frame.querySelector(".reel__dim"), { opacity: 0 }, { opacity: 0.7, ease: "none", immediateRender: false }, 0);
    gsap.fromTo("#servicos", { borderTopLeftRadius: 32, borderTopRightRadius: 32 }, {
      borderTopLeftRadius: 0, borderTopRightRadius: 0, ease: "power2.in",
      scrollTrigger: { trigger: "#servicos", start: "top 35%", end: "top top", scrub: true },
    });
  }

  if (LITE) return;
  // Toca só enquanto pode ser visto: liga uma tela antes de o cartão aparecer (já está rodando quando surge)
  // e desliga quando Serviços termina de cobrir o vídeo ("bottom bottom"), não uma tela depois
  let reelOn = false;
  const reelSync = () => { if (reelOn && !document.hidden) { if (vid.paused) vid.play().catch(() => {}); } else if (!vid.paused) vid.pause(); };
  ScrollTrigger.create({
    trigger: section, start: "top bottom", end: "bottom bottom",
    onToggle: (self) => { reelOn = self.isActive; reelSync(); },
  });
  document.addEventListener("visibilitychange", reelSync);

}

/* ---------- Serviços ---------- */
const arrowSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>';

function services() {
  const row = document.querySelector("[data-services]");
  if (!row) return;
  const body = (s) => `<h3>${s.title}</h3>
        <ul>${s.items.map((it) => `<li><span>${it}</span></li>`).join("")}</ul>`;
  row.innerHTML = I18N.data.services.map((s, i) => `
    <a class="service${i === 0 ? " is-active" : ""}" href="#contato" data-open-contact>
      <div class="service__fill"></div>
      <div class="service__top"><div class="service__arrow"><span>${arrowSvg}</span><span>${arrowSvg}</span></div></div>
      <div class="service__body">
        ${body(s)}
      </div>
    </a>`).join("");

  const cards = [...row.children];
  langHooks.push(() => cards.forEach((c, i) => swapText(c.querySelector(".service__body"), body(I18N.data.services[i]))));
  const fills = cards.map((c) => c.querySelector(".service__fill"));
  const vals = cards.map((_, i) => ({ value: i === 0 ? 100 : -40 }));
  fills.forEach((f, i) => f.style.setProperty("--reveal", `${vals[i].value}%`));
  let active = 0;
  cards.forEach((card, i) => {
    card.addEventListener("mouseenter", () => {
      if (i === active) return;
      const d = reduced ? 0 : 0.45;
      const prev = active;
      gsap.to(vals[prev], { value: -40, duration: d, ease: "power2.out", onUpdate: () => fills[prev].style.setProperty("--reveal", `${vals[prev].value}%`) });
      gsap.to(vals[i], { value: 100, duration: d, ease: "power2.out", onUpdate: () => fills[i].style.setProperty("--reveal", `${vals[i].value}%`) });
      cards[prev].classList.remove("is-active");
      card.classList.add("is-active");
      active = i;
    });
  });

  if (still) return;
  const w = window.innerWidth;
  const [from, to] = w > 1025 ? [70, -33] : w > 541 ? [50, -65] : [50, -77];
  gsap.fromTo(row, { xPercent: from }, {
    xPercent: to, ease: "none",
    scrollTrigger: { trigger: "#servicos", start: "top 20%", end: "bottom bottom", scrub: true },
  });
  // Saída: os cartões sobem um pouco mais devagar que a página e somem, em vez de sair em bloco
  gsap.fromTo(".services__center", { opacity: 1, yPercent: 0 }, {
    opacity: 0, yPercent: 12, ease: "power1.in",
    scrollTrigger: { trigger: "#servicos", start: "bottom bottom", end: "bottom 35%", scrub: true },
  });
}

/* ---------- Ferramentas: logos voando em profundidade ---------- */
const STACK = [
  ["threedotjs", "three.js"], ["greensock", "GSAP"], ["react", "React"], ["typescript", "TypeScript"],
  ["javascript", "JavaScript"], ["supabase", "Supabase"], ["tailwindcss", "Tailwind"], ["expo", "Expo"],
  ["blender", "Blender"], ["html5", "HTML5"], ["css3", "CSS3"], ["vercel", "Vercel"],
];
function stack() {
  const grid = document.querySelector("[data-stack]");
  if (!grid) return;
  grid.innerHTML = STACK.map(([slug, name]) => `
    <div class="stack__item"><img src="assets/stack/${slug}.svg" alt="" width="24" height="24" /><span>${name}</span></div>`).join("");
  const items = [...grid.children];
  if (still) return;
  // Saída sem corte: o título sobe, apaga e desfoca enquanto a seção seguinte entra por cima
  const stackExit = { trigger: "#ferramentas", start: "bottom 150%", end: "bottom 85%", scrub: true };
  gsap.fromTo(".stack__title-inner", { opacity: 1, yPercent: 0, filter: "blur(0px)" }, {
    opacity: 0, yPercent: -30, filter: "blur(8px)", ease: "power1.in", scrollTrigger: stackExit,
  });
  gsap.fromTo(".stack__fly", { opacity: 1 }, { opacity: 0, ease: "power1.in", scrollTrigger: stackExit });
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: "#ferramentas", start: "top 20%", end: "bottom center", scrub: true },
  });
  const desk = window.innerWidth > 1024;
  const inDur = desk ? 1.5 : 4;
  const outDur = desk ? 1.5 : 3.5;
  const groupGap = inDur + 0.4;
  const itemGap = desk ? 0.4 : 0.5;
  const groups = [];
  for (let i = 0; i < items.length;) {
    const size = Math.min(items.length - i, gsap.utils.random(2, 3, 1));
    groups.push(Array.from({ length: size }, (_, k) => i + k));
    i += size;
  }
  groups.forEach((g, gi) => {
    const t0 = gi * groupGap;
    g.forEach((idx, k) => {
      const el = items[idx];
      const at = t0 + k * itemGap;
      gsap.set(el, {
        transformOrigin: "0% 0%",
        opacity: 0,
        x: desk ? gsap.utils.random(-180, 180) : 0,
        y: gsap.utils.random(-180, 180),
        filter: LITE ? "none" : "blur(10px)",
        z: desk ? gsap.utils.random(-2200, -1600) : gsap.utils.random(-550, -400),
      });
      // No celular o desfoque animado pesa demais: os logos só aparecem e somem
      tl.to(el, { z: 0, opacity: 1, filter: LITE ? "none" : "blur(0px)", duration: inDur }, at)
        .to(el, { filter: LITE ? "none" : "blur(10px)", opacity: 0, z: desk ? gsap.utils.random(1400, 1800) : gsap.utils.random(500, 700), duration: outDur }, at + inDur);
    });
  });
}

/* ---------- Processo (carrossel) ---------- */
function processChat() {
  const host = document.querySelector("[data-chat]");
  if (!host) return;
  // Conversa de verdade: cada fala da pessoa (c1..c5) puxa a resposta do Gabriel com a etapa seguinte
  const script = [["you", "c1"], ["them", 0], ["you", "c2"], ["them", 1], ["you", "c3"], ["them", 2], ["you", "c4"], ["them", 3], ["you", "c5"], ["them", 4]];
  const steps = () => I18N.data.steps;
  const bubble = ([who, ref]) => who === "you"
    ? `<p>${t(`process.${ref}`)}</p>`
    : `<p class="msg__title">${steps()[ref].name}</p><p class="msg__text">${steps()[ref].quote}</p><span class="msg__meta">${steps()[ref].role}</span>`;
  host.innerHTML = script.map((m, i) => {
    const last = m[0] === "them" && (script[i + 1] || [])[0] !== "them";
    return `
    <li class="msg msg--${m[0]}${last ? " is-last" : ""}">
      ${m[0] === "them" ? '<img class="msg__face" src="assets/avatar.webp" alt="" width="48" height="48" loading="lazy" decoding="async" />' : ""}
      <div class="msg__bubble">
        <span class="msg__dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <div class="msg__body">${bubble(m)}</div>
      </div>
    </li>`;
  }).join("");
  const msgs = [...host.children];

  // Troca de idioma: cada bolha visível apaga o texto, muda de tamanho suavemente para caber o novo
  // (sem pular de uma vez) e o texto novo entra nítido. Em cascata, de cima para baixo.
  // Bolhas fora da tela ou ainda "digitando" só trocam o texto, sem animação.
  langHooks.push(() => {
    let order = 0;
    msgs.forEach((li, i) => {
      const box = li.querySelector(".msg__bubble");
      const body = li.querySelector(".msg__body");
      const html = bubble(script[i]);
      gsap.killTweensOf([box, body]);
      gsap.set([box, body], { clearProps: "width,height,opacity,filter,transform" });
      if (body.innerHTML.trim() === html.trim()) return;
      const visible = !reduced && inView(li) && li.classList.contains("is-in") && !li.classList.contains("is-typing");
      if (!visible) { body.innerHTML = html; return; }
      const delay = order++ * 0.05;
      gsap.to(body, {
        opacity: 0, filter: "blur(6px)", y: -4, duration: 0.2, delay, ease: "power2.in",
        onComplete: () => {
          const from = box.getBoundingClientRect();
          body.innerHTML = html;
          const to = box.getBoundingClientRect();
          // O texto já ocupa a largura final enquanto a bolha cresce ou encolhe até ela (nada se rearruma no meio)
          const pad = to.width - body.getBoundingClientRect().width;
          gsap.set(body, { width: to.width - pad });
          gsap.fromTo(box, { width: from.width, height: from.height }, {
            width: to.width, height: to.height, duration: 0.55, ease: "expo.out",
            onComplete: () => gsap.set([box, body], { clearProps: "width,height" }),
          });
          gsap.fromTo(body, { opacity: 0, filter: "blur(6px)", y: 6 }, {
            opacity: 1, filter: "blur(0px)", y: 0, duration: 0.45, delay: 0.08, ease: "power3.out",
            clearProps: "opacity,filter,transform",
          });
        },
      });
    });
  });

  if (still) return;
  // As mensagens chegam uma a uma quando entram na tela, dos dois lados como numa conversa de verdade:
  // quem vai falar aparece "digitando…" por um tempo que cresce com o tamanho da mensagem, e depois de cada
  // mensagem há uma pausa de leitura antes da resposta (mais longa quando a mensagem foi longa)
  host.closest("section").classList.add("js-chat");
  let queue = Promise.resolve();
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const len = (li) => li.querySelector(".msg__body").textContent.trim().length;
  const typing = (li) => Math.min(2400, 700 + len(li) * 9);
  const reading = (li) => Math.min(1300, 450 + len(li) * 4);
  msgs.forEach((li) => {
    li.classList.add("is-typing");
    ScrollTrigger.create({
      trigger: li, start: "top 88%", once: true,
      onEnter: () => {
        queue = queue.then(async () => {
          li.classList.add("is-in");
          await wait(typing(li));
          li.classList.remove("is-typing");
          gsap.fromTo(li.querySelector(".msg__body"), { opacity: 0 }, { opacity: 1, duration: 0.35, delay: 0.12, ease: "power2.out", clearProps: "opacity" });
          await wait(reading(li));
        });
      },
    });
  });
}

/* ---------- Botões de vidro: preenchimento a partir do mouse ----------
   Ícones do rodapé e canais do formulário: o círculo nasce de onde o mouse entrou e encolhe para onde saiu.
   Ícone do FAQ e seta dos serviços: o círculo nasce do centro (o hover é na linha/cartão inteiro).
   --fmax é o raio que cobre o botão todo a partir do ponto de origem. */
function glassFill() {
  const fromPointer = document.querySelectorAll(".footer__social .social, .modal__channels .channel");
  const fromCenter = document.querySelectorAll(".faq__q .faq__icon, .service .service__arrow");
  const radius = (el, x, y) => {
    const r = el.getBoundingClientRect();
    const px = x ?? r.width / 2, py = y ?? r.height / 2;
    el.style.setProperty("--fx", `${px.toFixed(1)}px`);
    el.style.setProperty("--fy", `${py.toFixed(1)}px`);
    el.style.setProperty("--fmax", `${Math.ceil(Math.hypot(Math.max(px, r.width - px), Math.max(py, r.height - py)) + 2)}px`);
  };
  fromCenter.forEach((el) => radius(el));
  fromPointer.forEach((el) => {
    let at = 0;
    el.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      radius(el, e.clientX - r.left, e.clientY - r.top);
      at = performance.now();
      el.classList.add("is-hover");
    });
    el.addEventListener("pointerleave", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      if (performance.now() - at > 550) radius(el, e.clientX - r.left, e.clientY - r.top);
      el.classList.remove("is-hover");
    });
  });
  window.addEventListener("resize", () => fromCenter.forEach((el) => radius(el)));
}

/* ---------- Perguntas frequentes ---------- */
function faq() {
  const host = document.querySelector("[data-faq]");
  if (!host) return;
  // Dados estruturados (FAQPage) gerados da mesma lista exibida, para nunca divergirem do texto na tela
  const ld = document.createElement("script");
  ld.type = "application/ld+json";
  const schema = () => JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: I18N.data.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  });
  ld.textContent = schema();
  document.head.appendChild(ld);
  host.innerHTML = I18N.data.faq.map(([q, a], i) => `
    <div class="faq__item">
      <div class="faq__q" role="button" tabindex="0" aria-expanded="false" aria-controls="faq-a-${i}" id="faq-q-${i}">
        <div class="faq__head">
          <span>${q}</span>
          <span class="faq__icon" aria-hidden="true"><i></i><i></i><b></b></span>
        </div>
        <div class="faq__a" id="faq-a-${i}" role="region" aria-labelledby="faq-q-${i}">
          <div class="faq__a-inner"><p>${a}</p></div>
        </div>
      </div>
    </div>`).join("");
  const items = [...host.querySelectorAll(".faq__q")];
  const heights = items.map(() => 0);
  langHooks.push(() => {
    ld.textContent = schema();
    items.forEach((q, i) => {
      const [qq, aa] = I18N.data.faq[i];
      swapText(q.querySelector(".faq__head > span"), qq, { asText: true });
      swapText(q.querySelector(".faq__a-inner p"), aa, { asText: true });
      heights[i] = 0; // a resposta mudou de tamanho: a próxima abertura mede de novo
    });
  });
  let open = -1;
  const dur = reduced ? 0 : 0.5;
  const setOpen = (i, on) => {
    const q = items[i];
    const panel = q.querySelector(".faq__a");
    gsap.killTweensOf(panel);
    q.classList.toggle("is-open", on);
    q.setAttribute("aria-expanded", on);
    if (on) {
      gsap.set(panel, { overflow: "hidden", height: "auto" });
      heights[i] = panel.scrollHeight;
      gsap.fromTo(panel, { height: 0 }, { height: heights[i], duration: dur, ease: "power3.out", onComplete: () => gsap.set(panel, { height: "auto", overflow: "visible" }) });
    } else {
      gsap.set(panel, { overflow: "hidden" });
      gsap.fromTo(panel, { height: heights[i] || panel.offsetHeight }, { height: 0, duration: dur, ease: "power3.out" });
    }
  };
  const toggle = (i) => {
    if (open === i) { setOpen(i, false); open = -1; return; }
    if (open !== -1) setOpen(open, false);
    setOpen(i, true);
    open = i;
  };
  items.forEach((q, i) => {
    q.addEventListener("click", (e) => { if (!e.target.closest("a, button, input, textarea, select")) toggle(i); });
    q.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(i); } });
  });
  // A primeira já começa aberta
  const first = items[0].querySelector(".faq__a");
  items[0].classList.add("is-open");
  items[0].setAttribute("aria-expanded", "true");
  gsap.set(first, { height: "auto", overflow: "visible" });
  heights[0] = first.scrollHeight;
  open = 0;

  const wraps = gsap.utils.toArray(".faq__item");
  if (still) gsap.set(wraps, { opacity: 1, y: 0 });
  else wraps.forEach((w) => gsap.fromTo(w, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: w, start: "top 85%" } }));
}

/* ---------- Rodapé ---------- */
function footer() {
  const card = document.querySelector("[data-footer-card]");
  if (still) { gsap.set(card, { opacity: 1, yPercent: 0 }); return; }
  if (window.innerWidth <= 1025) return;
  gsap.fromTo(card, { yPercent: 20 }, {
    yPercent: 0, ease: "power1.out",
    scrollTrigger: { trigger: "#contato", start: "top 60%", end: "bottom bottom", scrub: true },
  });
}

/* ---------- Canais de contato ---------- */
langHooks.push(() => contactLinks());
function contactLinks() {
  const links = {
    whatsapp: WHATSAPP && `https://wa.me/${WHATSAPP.replace(/\D/g, "")}?text=${encodeURIComponent(t("wa.text"))}`,
    instagram: INSTAGRAM && `https://instagram.com/${INSTAGRAM.replace(/^@/, "")}`,
  };
  document.querySelectorAll("[data-contact-link]").forEach((li) => {
    const url = links[li.dataset.contactLink];
    if (!url) { li.remove(); return; }
    const a = li.querySelector("a");
    if (a) a.href = url;
  });
}

/* ---------- Celular: botão fixo de orçamento ----------
   Aparece depois do hero e some no reel (tela cheia, sem nada por cima) e quando o rodapé já mostra o contato */
function mobileCta() {
  const cta = document.querySelector("[data-mcta]");
  if (!cta) return;
  // Lê a posição a cada mudança de zona (e no refresh), em vez de confiar só no onToggle,
  // que não dispara quando a página abre já no topo
  let hero, reel, foot;
  // A caixa "Conte sua ideia" do Processo já é o convite: com ela na tela o atalho sai
  let composerOn = false;
  const composer = document.querySelector(".chat__composer");
  if (composer && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => { composerOn = e.isIntersecting; update(); }, { rootMargin: "0px 0px -60px 0px" }).observe(composer);
  }
  const update = () => {
    if (!hero || !reel || !foot) return;
    const y = window.scrollY;
    const on = y > hero.end && !(y >= reel.start && y <= reel.end) && y < foot.start && !composerOn;
    cta.classList.toggle("is-on", on);
  };
  hero = ScrollTrigger.create({ trigger: "#hero", start: "top top", end: "bottom 60%", onToggle: update, onRefresh: update });
  reel = ScrollTrigger.create({ trigger: "#reel", start: "top top", end: "bottom bottom", onToggle: update, onRefresh: update });
  foot = ScrollTrigger.create({ trigger: "#contato", start: "top 85%", end: "bottom top", onToggle: update, onRefresh: update });
  window.addEventListener("scroll", update, { passive: true });
  update();
}

/* ---------- Modal de contato ---------- */
function contactModal() {
  const modal = document.getElementById("contact-modal");
  const panel = modal.querySelector(".modal__panel");
  const overlay = modal.querySelector(".modal__overlay");
  let lastFocus = null;
  let openedAt = 0;
  const open = (e) => {
    e.preventDefault();
    openedAt = Date.now();
    lastFocus = document.activeElement;
    modal.hidden = false;
    lenis.stop();
    gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: reduced ? 0 : 0.4, ease: "power2.out" });
    gsap.fromTo(panel, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: reduced ? 0 : 0.6, ease: "power3.out" });
    const field = e.currentTarget?.dataset?.focus;
    setTimeout(() => (field && modal.querySelector(`[name="${field}"]`) || modal.querySelector("input"))?.focus({ preventScroll: true }), 50);
  };
  const close = () => {
    gsap.to(panel, { opacity: 0, y: 40, duration: reduced ? 0 : 0.35, ease: "power2.in" });
    gsap.to(overlay, {
      opacity: 0, duration: reduced ? 0 : 0.35, ease: "power2.in",
      onComplete: () => { modal.hidden = true; lenis.start(); lastFocus?.focus?.({ preventScroll: true }); },
    });
  };
  document.querySelectorAll("[data-open-contact]").forEach((el) => el.addEventListener("click", open));
  mobileCta();
  modal.querySelectorAll("[data-close-contact]").forEach((el) => el.addEventListener("click", close));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) close(); });
  const form = modal.querySelector("[data-contact-form]");
  const submit = form.querySelector('button[type="submit"]');
  const status = form.querySelector("[data-contact-status]");
  const setButton = (label, busy) => {
    submit.dataset.btn = label;
    submit.disabled = busy;
    buildButton(submit);
  };
  const setStatus = (text, kind) => {
    status.textContent = text;
    status.dataset.kind = kind || "";
  };
  // Limite de envios neste navegador, somado ao antispam do Web3Forms:
  // no mínimo 60 s entre mensagens, no máximo 3 por hora, e nada enviado em menos de 3 s após abrir o formulário.
  const LIMIT = { gap: 60 * 1000, perHour: 3, minFill: 3000, key: "contact-sends" };
  let memSends = [];
  const readSends = () => {
    let list = memSends;
    try { list = JSON.parse(localStorage.getItem(LIMIT.key) || "[]"); } catch {}
    const hourAgo = Date.now() - 60 * 60 * 1000;
    return Array.isArray(list) ? list.filter((t) => typeof t === "number" && t > hourAgo) : [];
  };
  const saveSend = () => {
    const list = [...readSends(), Date.now()];
    memSends = list;
    try { localStorage.setItem(LIMIT.key, JSON.stringify(list)); } catch {}
  };
  const blockedReason = () => {
    const sends = readSends();
    const last = sends[sends.length - 1] || 0;
    const wait = Math.ceil((last + LIMIT.gap - Date.now()) / 1000);
    if (wait > 0) return t("form.wait", wait);
    if (sends.length >= LIMIT.perHour) {
      const mins = Math.ceil((sends[0] + 60 * 60 * 1000 - Date.now()) / 60000);
      return t("form.limit", LIMIT.perHour, mins);
    }
    return "";
  };

  form.addEventListener("input", (e) => {
    if (e.target.classList.contains("is-invalid") && e.target.value.trim() && e.target.checkValidity()) {
      e.target.classList.remove("is-invalid");
      e.target.removeAttribute("aria-invalid");
      if (!form.querySelector(".is-invalid")) setStatus("");
    }
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (submit.disabled) return;
    if (!WEB3FORMS_KEY) {
      window.open("https://github.com/gabrielnovaesdev", "_blank", "noopener");
      close();
      return;
    }
    // Validação própria, no lugar do balão padrão do navegador
    const fields = [...form.querySelectorAll("input[required], textarea[required]")];
    const bad = fields.filter((el) => !el.value.trim() || !el.checkValidity());
    fields.forEach((el) => {
      const isBad = bad.includes(el);
      el.classList.toggle("is-invalid", isBad);
      // Leitor de tela: o campo avisa que está errado e aponta para a mensagem
      if (isBad) { el.setAttribute("aria-invalid", "true"); el.setAttribute("aria-describedby", "contact-status"); }
      else { el.removeAttribute("aria-invalid"); el.removeAttribute("aria-describedby"); }
    });
    if (bad.length) {
      const onlyEmail = bad.length === 1 && bad[0].name === "email" && bad[0].value.trim();
      setStatus(onlyEmail ? t("form.emailBad") : t("form.fill"), "error");
      bad[0].focus();
      return;
    }
    const f = new FormData(form);
    // Robôs preenchem o campo invisível ou enviam na hora: finge que deu certo e não envia nada
    if (f.get("botcheck") || Date.now() - openedAt < LIMIT.minFill) {
      form.reset();
      setStatus(t("form.ok"), "ok");
      return;
    }
    const blocked = blockedReason();
    if (blocked) { setStatus(blocked, "error"); return; }
    setButton(t("form.sending"), true);
    setStatus("");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          from_name: "Portfólio Gabriel Novaes",
          subject: `Portfólio${I18N.lang === "pt" ? "" : ` [${I18N.lang.toUpperCase()}]`}: ${f.get("subject")}`,
          name: f.get("name"),
          email: f.get("email"),
          message: f.get("message"),
          botcheck: f.get("botcheck") ? true : "",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || res.status);
      saveSend();
      form.reset();
      setStatus(t("form.ok"), "ok");
      setButton(t("form.send"), false);
      setTimeout(() => { if (!modal.hidden) close(); setStatus(""); }, 3000);
    } catch {
      setStatus(t("form.err"), "error");
      setButton(t("form.send"), false);
    }
  });
}

/* ---------- Links internos (menu, logos): viagem animada até a seção, nunca um salto seco ---------- */
// Acelera no começo, desacelera na chegada; quanto mais longe o destino, mais longa a viagem (até 2,6 s)
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function anchorLinks() {
  document.querySelectorAll('a[href^="#"]:not([data-open-contact]):not(.skip)').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      const target = id === "#hero" || id === "#" ? 0 : document.querySelector(id);
      if (target === null) return;
      e.preventDefault();
      if (reduced) { lenis.scrollTo(target, { immediate: true, force: true }); return; }
      const y = target === 0 ? 0 : target.getBoundingClientRect().top + window.scrollY;
      const dist = Math.abs(y - window.scrollY);
      const duration = Math.min(2.6, Math.max(1, 0.9 + dist / (window.innerHeight * 8)));
      lenis.scrollTo(target, { duration, easing: easeInOutCubic, force: true });
    });
  });
  // "Pular para o conteúdo" leva o foco ao início do conteúdo sem depender da rolagem suave
  document.querySelector(".skip")?.addEventListener("click", (e) => {
    e.preventDefault();
    const main = document.getElementById("conteudo");
    main.focus({ preventScroll: true });
    lenis.scrollTo(main, { immediate: true });
  });
}

/* ---------- Início ---------- */
langSwitch();
anchorLinks();
work();
why();
reel();
services();
stack();
processChat();
faq();
footer();
glassFill();
contactLinks();
contactModal();
headerBehavior();
heroScroll();
heroVideo();

const fontsReady = document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve();
fontsReady.then(() => {
  // Sempre começa do topo, mesmo se o navegador tentar restaurar a rolagem
  toTop();
  document.querySelectorAll(".reveal:not([data-manual])").forEach(runReveal);
  ScrollTrigger.refresh();
  if (reduced || FLAT) {
    document.querySelectorAll("[data-manual]").forEach(runReveal);
    gsap.set(".hero__portrait", { opacity: 1, "--reveal": "125%" });
    gsap.set("#header", { opacity: 1 });
    gsap.set("[data-hero-cta]", { opacity: 1 });
    document.getElementById("loader")?.remove();
    lenis.start();
  }
});
// A tela de entrada começa na hora e espera as fontes em paralelo. Na revelação mede tudo de novo:
// se a janela mudou de tamanho durante o carregamento, o hero já aparece com a altura certa.
if (!reduced && !FLAT) loader(fontsReady, (fromLoader) => { toTop(); ScrollTrigger.refresh(); intro(fromLoader); });
