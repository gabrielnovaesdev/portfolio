// Fundo: uma só superfície viva atrás da página inteira, presa à janela. O topo, os motivos e o final são aberturas para ela;
// as outras seções passam por cima como folhas opacas. Cor, luz, direção e tamanho das dobras são molas: trocar de projeto
// no meio de outra troca continua de onde estava, sem corte. Uma passada de desenho, sem textura e sem desfoque.
import { $, clamp, env, rgb, spring } from '../env.js';
import { CASA, PROJECTS } from '../data.js';

// ang: direção das dobras, freq: quantas, vira: quanto elas se torcem, corre: velocidade do fluxo
const FORMA = {
  casa: [.62, 2.5, .9, 1], hubclass: [1.15, 3.6, 1.35, 1.25], rosazul: [.42, 2.9, .95, .7], pizzaria: [1.42, 2.9, 1.5, 1.7], jefinho: [.95, 5.2, .55, .8], bmw: [1.25, 3.1, .5, 1.5],
  monolito: [1.5, 4.2, .3, .5], novaestore: [.8, 3, 1.1, 1.2], orbita: [.72, 2.7, .7, .6], nebula: [.1, 2.8, 1.9, .9], estudio: [1.2, 3, .9, .6], fim: [1.3, 2.7, .8, .55],
};
const COR = { casa: CASA, fim: { cor: '#a8231a', luz: '#ff8f74' }, estudio: { cor: '#2a3355', luz: '#ff9d86' }, ...Object.fromEntries(PROJECTS.map((p) => [p.slug, p])) };

const VS = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
const FS = `#version 300 es
precision highp float; out vec4 o;
uniform vec2 R, foco; uniform vec3 cor, luz; uniform vec4 forma; uniform float fase, sobe, texto, forca;
float alt(vec2 q) {
  q.x += forma.z * (.34 * sin(q.y * 1.55 + fase * .62) + .15 * sin(q.y * 3.3 - fase * .41 + 1.7));
  q.y += forma.z * .26 * sin(q.x * 1.25 - fase * .47 + .6);
  return sin(q.x * forma.y + 1.1 * sin(q.y * .85 + fase * .3)) * .66 + sin(q.x * forma.y * 2.17 + q.y * .7 - fase * .24) * .20;
}
void main() {
  vec2 uv = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y) / R; float a = min(R.x / R.y, 1.9); vec2 m = (uv - foco) * vec2(a, 1.); float cs = cos(forma.x), sn = sin(forma.x);
  vec2 q = mat2(cs, sn, -sn, cs) * (m + vec2(0., sobe)); const float e = .012; float h = alt(q), dx = (alt(q + vec2(e, 0.)) - h) / e, dy = (alt(q + vec2(0., e)) - h) / e;
  vec3 n = normalize(vec3(-dx * .62, -dy * .62, 1.)), L = normalize(vec3(.62, -.45, .62)), V = vec3(0., 0., 1.);
  float dif = clamp(dot(n, L), 0., 1.), brilho = pow(clamp(dot(n, normalize(L + V)), 0., 1.), 22.), contra = pow(1. - n.z, 2.2) * smoothstep(.1, -.7, n.x);
  float d2 = dot(m, m), halo = exp(-d2 * 1.5), livre = 1. - .92 * exp(-pow((uv.x - texto) / .30, 2.));   // onde há texto, a luz se recolhe
  vec3 c = cor * mix(.13, 1.18, smoothstep(.12, .96, dif) * (.70 + .30 * h));                             // o pano: sombra funda nas dobras, cor cheia na crista
  c += cor * halo * livre * .30;
  c += luz * livre * forca * (halo * .05 + brilho * (.07 + .46 * halo) + contra * (.05 + .22 * halo));
  c *= mix(.36, 1., smoothstep(1.35, .15, length((uv - vec2(mix(.5, foco.x, .5), .46)) * vec2(1.02, 1.12)))); c = mix(min(c, cor * .72), c, livre);
  float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); o = vec4(pow(c, vec3(1. / 2.2)) + (g - .5) / 200., 1.);
}`;

export function createFundo({ frozen }) {
  const el = $('[data-fundo]'), cv = $('canvas', el), S = { on: false }, lin = (h) => rgb(h).map((v) => v ** 2.2);
  const m = { r: 0, g: 1, b: 2 }, C = [0, 1, 2].map((i) => spring(lin(CASA.cor)[i], 4.2)), L = [0, 1, 2].map((i) => spring(lin(CASA.luz)[i], 4.2)), F = FORMA.casa.map((v) => spring(v, 2.6)), fx = spring(.68, 3.2), fy = spring(.44, 3.2), tx = spring(.2, 3.2), fo = spring(1, 4), so = spring(0, 6);
  let gl = null, U = {}, key = 'casa', fase = 0, escala = 1, lento = 0, quadros = 0, dirty = true, pulo = 0, oculto = false;
  function monta() {
    if (!env.gl || gl) return; gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = gl.createProgram(), par = gl.getExtension('KHR_parallel_shader_compile'); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    // espera a placa compilar sem travar a página; até lá, a cor lisa com a luz em CSS
    const pronto = () => { if (par && !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) return setTimeout(pronto, 30); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.info('Fundo parado:', gl.getProgramInfoLog(p)); gl = null; return; } gl.useProgram(p); for (const n of ['R', 'foco', 'cor', 'luz', 'forma', 'fase', 'sobe', 'texto', 'forca']) U[n] = gl.getUniformLocation(p, n); S.on = true; measure(); };
    // a placa pode reiniciar (no celular, ao voltar de outra aba): fica a cor lisa e o desenho é montado de novo
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); S.on = false; cv.classList.remove('on'); }, { once: true }); cv.addEventListener('webglcontextrestored', () => { gl = null; monta(); }, { once: true }); pronto();
  }
  function measure() {
    if (!S.on) return; const w = el.clientWidth, h = el.clientHeight, k = Math.min(devicePixelRatio || 1, 1) * (env.stage ? .75 : .5) * escala, W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } dirty = true;
  }
  const todas = [...C, ...L, ...F, fx, fy, tx, fo, so];
  return {
    monta, measure, get key() { return key; },
    // veste o cenário de um projeto. texto: onde o texto está (0 a 1); foco: de onde vem a luz
    veste(k) { if (k === key || !COR[k]) return; key = k; const c = lin(COR[k].cor), l = lin(COR[k].luz); C.forEach((s, i) => { s.to = c[i]; }); L.forEach((s, i) => { s.to = l[i]; }); F.forEach((s, i) => { s.to = FORMA[k][i]; }); el.style.setProperty('--sala', COR[k].cor); if (env.reduced || oculto) todas.forEach((s) => s.jump(s.to)); dirty = true; },
    luz(x, y, texto = tx.to, forca = 1) { fx.to = x; fy.to = y; tx.to = texto; fo.to = forca; }, sobe(v) { so.to = v; },
    clarao(v) { fo.v = v; dirty = true; },                       // um lampejo que volta sozinho à força normal
    step(dt, on) {
      if (on === oculto) { oculto = !on; el.classList.toggle('fora', oculto); if (on) { todas.forEach((s) => s.jump(s.to)); dirty = true; } } if (!S.on) return; if (!on) { lento = quadros = 0; return; }
      const anda = !frozen() && !env.reduced, mexe = todas.some((s) => Math.abs(s.to - s.v) > .0012 || Math.abs(s.s) > .002); if (!mexe) todas.forEach((s) => s.jump(s.to)); if (!anda && !mexe && !dirty) return; if (env.reduced) todas.forEach((s) => s.jump(s.to));
      // celular: 30 quadros por segundo bastam para um fundo, a menos que a cor esteja trocando
      if (!env.stage && !mexe && !dirty && (pulo += dt) < .03) return; const d = Math.max(dt, pulo); pulo = 0; dirty = false;
      todas.forEach((s) => s.step(anda ? d : d * 4)); if (anda)   /* pausado: a luz assenta logo e para */ fase += d * .42 * F[3].v;
      gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.R, cv.width, cv.height); gl.uniform2f(U.foco, fx.v, fy.v); gl.uniform3f(U.cor, C[0].v, C[1].v, C[2].v); gl.uniform3f(U.luz, L[0].v, L[1].v, L[2].v); gl.uniform4f(U.forma, F[0].v, F[1].v, F[2].v, F[3].v); gl.uniform1f(U.fase, fase); gl.uniform1f(U.sobe, so.v); gl.uniform1f(U.texto, tx.v); gl.uniform1f(U.forca, clamp(fo.v, 0, 2)); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!cv.classList.contains('on')) cv.classList.add('on');
      // aparelho que não acompanha recebe menos pontos, não menos desenho
      if (++quadros > 20) { lento += dt > .024 ? 1 : 0; if (quadros > 80) { if (lento > 34 && escala > .45) { escala *= .66; measure(); } lento = 0; quadros = 21; } }
    },
  };
}
