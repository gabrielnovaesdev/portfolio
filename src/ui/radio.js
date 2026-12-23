// Demonstração de 3D: rádio OB-4, da Teenage Engineering, modelado do zero (arquivos-editaveis/ob4.py) a partir de fotos públicas.
// Estudo sem vínculo com a marca: nada do logotipo entra na peça. O three.js só é baixado quando esta aba aparece, e o desenho para quando nada muda.
import { $, $$, asset, clamp, env, spring } from '../env.js';
import { t } from '../i18n/index.js';
const CORES = ['#c41a06', '#e8e6e1', '#e2470a', '#14233f', '#17181b'], POSE = { y: -.52, x: .24 };

// lê a malha (formato de exporta.py) e devolve posição, normal, sombra de contato e material por vértice
async function malha(url) {
  const r = await fetch(url); if (!r.ok) throw new Error('modelo ' + r.status);
  const b = await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(), [n, a, z] = new Uint32Array(b, 0, 3); let o = 12;
  const soma = (k) => { const s = new Int16Array(b.slice(o, o + n * 2)); o += n * 2; let v = 0; const d = new Float32Array(n); for (let i = 0; i < n; i++) { v = (v + s[i]) << 16 >> 16; d[i] = v / 32767 * k; } return d; };
  const X = soma(32), Y = soma(32), Z = soma(32), dx = new Int16Array(b.slice(o, o + (a + z) * 2)); o += (a + z) * 2; const ix = new Uint16Array(a + z); for (let i = 0, v = 0; i < ix.length; i++) { v = (v + dx[i]) & 65535; ix[i] = v; }
  const nor = new Int8Array(b, o, n * 3); o += n * 3; const am = new Uint8Array(b, o, n * 2), pos = new Float32Array(n * 3), nn = new Float32Array(n * 3), ao = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos.set([X[i], Y[i], Z[i]], i * 3); for (let k = 0; k < 3; k++) { nn[i * 3 + k] = nor[i + k * n] / 127; ao[i * 3 + k] = (am[i] / 255) ** 1.4; } }
  return { n, a, ix, pos, nn, ao, mat: am.subarray(n) };
}

export function tres(f) {
  f.innerHTML = `<div class="d-3d"><img class="d-3d__p" src="${asset('ob4.webp')}" width="1104" height="960" alt="" decoding="async"><canvas tabindex="0" role="img"></canvas><p class="d-3d__e" hidden data-t="d.3d.fail">${t('d.3d.fail')}</p><div class="d-3d__c" role="group">${CORES.map((c, i) => `<button type="button" style="--c:${c}" aria-pressed="${!i}"></button>`).join('')}</div><button class="d-3d__a" type="button" data-alca aria-pressed="false" data-t="d.3d.handle">${t('d.3d.handle')}</button></div><figcaption><span data-t="d.3d.hint">${t('d.3d.hint')}</span> <span data-t="d.3d.note">${t('d.3d.note')}</span></figcaption>`;
  const cv = $('canvas', f), fail = $('.d-3d__e', f), sw = $$('.d-3d__c button', f), alca = $('[data-alca]', f); let S = null, busy = false, dead = !env.gl, want = 0, drag = null, touched = false;
  const ry = spring(POSE.y, 7), rx = spring(POSE.x, 7), al = spring(0, 6), falha = () => { dead = true; fail.hidden = false; f.classList.remove('pronta'); f.classList.add('sem-3d'); }; if (dead) falha();
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, a: ry.to, b: rx.to }; touched = true; cv.classList.add('puxa'); });
  cv.addEventListener('pointermove', (e) => { if (!drag) return; ry.to = drag.a + (e.clientX - drag.x) * .009; rx.to = clamp(drag.b + (e.clientY - drag.y) * .006, .02, 1.05); });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { drag = null; cv.classList.remove('puxa'); });
  cv.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-.35, 0], ArrowRight: [.35, 0], ArrowUp: [0, .15], ArrowDown: [0, -.15] }[e.key]; if (!d) return; e.preventDefault(); touched = true; ry.to += d[0]; rx.to = clamp(rx.to + d[1], .02, 1.05); });
  sw.forEach((b, i) => b.addEventListener('click', () => { want = i; sw.forEach((x, k) => x.setAttribute('aria-pressed', String(k === i))); }));
  alca.addEventListener('click', () => { const on = !al.to; al.to = on ? 1 : 0; alca.setAttribute('aria-pressed', String(on)); });
  async function build() {
    busy = true; try {
      const [T, M] = await Promise.all([import('three'), malha(asset('ob4.bin'))]);
      const r = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.02;
      // estúdio: caixas de luz que aparecem refletidas no laqueado e no metal
      const st = new T.Scene(), luz = (w, h, x, y, z, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); st.add(m); };
      st.background = new T.Color(.26, .26, .28); luz(11, 4.4, -1, 9, 2.6, 6.5); luz(2.2, 10, -8.5, 2.6, 4.4, 7.5); luz(1.1, 9, 9, 1.8, 2.4, 6); luz(7, 1.4, 2.5, 5.2, 9, 1.8); luz(10, 6, 0, 4, -10, 2.2);
      const pm = new T.PMREMGenerator(r), sc = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 1, 400), g = new T.Group(), h = new T.Group(); sc.environment = pm.fromScene(st, .025).texture; pm.dispose(); sc.add(g);
      const m = (color, roughness, metalness = 0, extra = {}) => new T.MeshPhysicalMaterial({ color, roughness, metalness, vertexColors: true, ...extra });
      const mats = [m(CORES[0], .30, 0, { clearcoat: .55, clearcoatRoughness: .10 }), m('#1a1b1e', .44, .55), m('#17181a', .5, 0, { sheen: .35, sheenRoughness: .6, sheenColor: new T.Color('#5a5d66') }), m('#0b0b0c', .58), m('#26272b', .30, .75), new T.MeshBasicMaterial({ color: '#dff3ff' })], EIXO = 24.1 - 3.15;
      const peca = (de, ate, dy, pai) => { const por = mats.map(() => []); for (let i = de; i < ate; i += 3) por[M.mat[M.ix[i]]].push(M.ix[i], M.ix[i + 1], M.ix[i + 2]); por.forEach((l, k) => { if (!l.length) return; const G = new T.BufferGeometry(), novo = new Map(), P = [], N = [], A = [], I = l.map((v) => { let j = novo.get(v); if (j == null) { novo.set(v, j = novo.size); P.push(M.pos[v * 3], M.pos[v * 3 + 1] - dy, M.pos[v * 3 + 2]); N.push(...M.nn.subarray(v * 3, v * 3 + 3)); A.push(...M.ao.subarray(v * 3, v * 3 + 3)); } return j; }); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('color', new T.Float32BufferAttribute(A, 3)); G.setIndex(I); pai.add(new T.Mesh(G, mats[k])); }); };
      peca(0, M.a, 0, g); peca(M.a, M.ix.length, EIXO, h); h.position.y = EIXO; g.add(h);
      // agudos perfurados e nomes dos comandos: desenhados em textura, um fio à frente da peça
      const tela = (w, hh, faz) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: hh }); faz(c.getContext('2d')); const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 8; return x; }, folha = (w, hh, x, y, z, tex, op = 1) => { const p = new T.Mesh(new T.PlaneGeometry(w, hh), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, opacity: op })); p.position.set(x, y, z); g.add(p); return p; };
      const furos = tela(256, 256, (x) => { x.fillStyle = '#050506'; for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) if (i * i + j * j < 54) { x.beginPath(); x.arc(128 + i * 16.4, 128 + j * 16.4, 5.5, 0, 7); x.fill(); } }); for (const s of [-1, 1]) folha(2.95, 2.95, s * 9.27, 21.1, 2.912, furos);
      folha(23.3, .9, 0, 23.65, 2.935, tela(2048, 79, (x) => { x.fillStyle = '#c9ccd2'; x.font = '500 33px "Google Sans Variable", Arial'; x.textAlign = 'center'; for (const [w, p] of [['input', -9.2], ['play', -6.45], ['volume', 6.45], ['tape', 9.2]]) x.fillText(w, 1024 + p * 87.9, 50); }), .85);
      // sombra de contato: a da própria base da caixa, funda junto do pé e aberta em volta. Gira com a peça, então nunca se solta dela.
      const erf = (v) => Math.tanh(v * 1.2), som = (LX, LZ, lista) => { const W = 256, HH = 160, c = Object.assign(document.createElement('canvas'), { width: W, height: HH }), x = c.getContext('2d'), d = x.createImageData(W, HH); for (let j = 0; j < HH; j++) for (let i = 0; i < W; i++) { const X = (i / (W - 1) - .5) * LX, Z = (j / (HH - 1) - .5) * LZ; let s = 0; for (const [a, b, q, k] of lista) s = 1 - (1 - s) * (1 - k * .25 * (erf((X + a) / q) - erf((X - a) / q)) * (erf((Z + b) / q) - erf((Z - b) / q))); d.data[(j * W + i) * 4 + 3] = s * 255; } x.putImageData(d, 0, 0); return new T.CanvasTexture(c); };
      const chao = folha(56, 40, 0, .02, 0, som(56, 40, [[11.2, 2.5, .55, .62], [11.4, 2.8, 2.2, .42], [11, 3, 6.5, .34]])); chao.rotation.x = -Math.PI / 2; chao.renderOrder = -1;
      const cores = CORES.map((k) => new T.Color(k)); let D = 92;
      S = { resize() { const w = cv.clientWidth, H = cv.clientHeight; if (!w) return; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(w, H, false); cam.aspect = w / H; D = 92 * Math.max(1, 1.02 / cam.aspect); cam.updateProjectionMatrix(); },
        draw(dt) { mats[0].color.lerp(cores[want], 1 - Math.exp(-8 * dt)); g.rotation.y = ry.v; h.rotation.x = -al.v * 1.9; const e = rx.v, c = Math.cos(e); cam.position.set(0, 14.4 + Math.sin(e) * D, c * D); cam.lookAt(0, 14.4 - .8 * al.v, 0); r.render(sc, cam); } };
      S.resize(); cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); S = null; falha(); }); await r.compileAsync(sc, cam); S.draw(1); f._foto = (w, H) => { r.setPixelRatio(1); r.setSize(w, H, false); cam.aspect = w / H; cam.updateProjectionMatrix(); D = 92 * Math.max(1, 1.02 / cam.aspect); S.draw(1); return cv.toDataURL('image/png'); }; requestAnimationFrame(() => { cv.classList.add('on'); f.classList.add('pronta'); });
    } catch (e) { console.info('Demonstração 3D indisponível:', e.message); falha(); }
  }
  const lang = () => { cv.setAttribute('aria-label', t('d.3d.label')); $('.d-3d__c', f).setAttribute('aria-label', t('d.3d.color')); sw.forEach((b, i) => b.setAttribute('aria-label', t('d.3d.c' + (i + 1)))); }; lang(); let left = 1.4, sway = 0, visto = -1;
  return { lang, resize: () => { S?.resize(); left = .3; }, on() { if (!S && !busy && !dead) build(); left = 1.4; }, step(dt) { if (!S) return; if (!touched && !env.reduced) { sway += dt; ry.to = POSE.y + Math.sin(sway * .5) * .30; } if (env.reduced) { ry.jump(ry.to); rx.jump(rx.to); al.jump(al.to); } ry.step(dt); rx.step(dt); al.step(dt); if (!ry.still || !rx.still || !al.still || drag) left = .6; if (visto !== want) { visto = want; left = 1; } if ((left -= dt) > 0) S.draw(dt); } };
}
