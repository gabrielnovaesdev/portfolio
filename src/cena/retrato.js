// Retrato vivo. 73 poses reais do vídeo + fluxo óptico entre elas: a cabeça para em qualquer ponto, sem degraus nem fantasma.
// Um único canvas, que muda de casa: começa no topo e termina no contato.
import M from './poses.json';
import { asset, clamp, damp, env, spring } from '../env.js';

const VS = `#version 300 es
out vec2 v; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); v = vec2(p.x, 1. - p.y); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 v; out vec4 o; uniform sampler2DArray P, F; uniform vec3 pose, luz; uniform float par, lado; uniform vec2 tam;
float y8(float x){ return clamp((x * 255. - 16.) / 219., 0., 1.); }
// cada quadro guarda: luma nos 2/3 de cima; embaixo, alfa | luz de recorte em meia resolução
vec3 le(vec2 q, float n){ vec2 e = .5 / tam; q = clamp(q, e * 2., 1. - e * 2.);
  return vec3(y8(texture(P, vec3(q.x, q.y * .66667, n)).r), y8(texture(P, vec3(q.x * .5, .66667 + q.y * .33333, n)).r), y8(texture(P, vec3(.5 + q.x * .5, .66667 + q.y * .33333, n)).r)); }
void main(){
  vec2 f = (texture(F, vec3(v, par)).rg * 255. - 128.) / 127. * ${M.amp.toFixed(1)} / vec2(1120., 880.);
  vec3 a = le(v - pose.z * f, pose.x), b = le(v + (1. - pose.z) * f, pose.y), c = mix(a, b, pose.z);
  float al = smoothstep(.10, .92, c.y); if (al < .003) { o = vec4(0.); return; }
  float g = c.x / max(c.y, .35); g = clamp(g * 1.07, 0., 1.); g = mix(g, smoothstep(0., 1., g), .45);
  float frente = smoothstep(-.1, 1., lado > 0. ? v.x : 1. - v.x) * abs(lado);
  vec3 cor = vec3(g) * mix(vec3(1.), .66 + luz * .5, .10 + .20 * frente);   // a sala tinge de leve o preto e branco
  cor += luz * g * frente * .16 + luz * smoothstep(.06, .8, c.z) * (.75 + .5 * g);
  o = vec4(clamp(cor, 0., 1.) * al, al); }`;

export function createRetrato() {
  const small = document.documentElement.clientWidth < 700, W = small ? 840 : 1120, H = small ? 660 : 880, TH = H * 1.5;
  const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true');
  let gl = null, u = {}, live = false, home = null, dirty = true, loading = null, w = 0, h = 0;
  const gaze = spring(0, 7.5), smile = spring(0, 5), side = spring(0, 5), light = [1, 1, 1], want = [1, 1, 1];
  let to = 0, grin = false;

  function setup() {
    gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); if (!gl) return false;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p)); return false; }
    gl.useProgram(p); for (const n of ['P', 'F', 'pose', 'luz', 'par', 'lado', 'tam']) u[n] = gl.getUniformLocation(p, n);
    gl.uniform1i(u.P, 0); gl.uniform1i(u.F, 1); gl.uniform2f(u.tam, W, H); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.bindVertexArray(gl.createVertexArray());
    [[0, gl.R8, W, TH, M.n], [1, gl.RG8, M.fw, M.fh, M.n - 1]].forEach(([k, f, a, b, n]) => {
      gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture()); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, f, a, b, n);
      for (const [q, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, q, x);
    });
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); live = false; home?.classList.remove('vivo'); }, { once: true });
    canvas.addEventListener('webglcontextrestored', () => { loading = null; w = h = 0; api.load().catch(() => {}); }, { once: true });   // comum no celular, ao voltar de outra aba
    return true;
  }
  const frame = () => new Promise((r) => requestAnimationFrame(r));
  async function flow() {
    const bmp = await createImageBitmap(await (await fetch(asset('fluxo.webp'))).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    const c = Object.assign(document.createElement('canvas'), { width: bmp.width, height: bmp.height }), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bmp, 0, 0); bmp.close();
    for (let i = 0; i < M.n - 1; i++) {
      const d = x.getImageData((i % M.cols) * M.fw, Math.floor(i / M.cols) * M.fh, M.fw, M.fh).data, o = new Uint8Array(M.fw * M.fh * 2);
      for (let k = 0, q = 0; q < d.length; q += 4) { o[k++] = d[q]; o[k++] = d[q + 1]; }
      gl.activeTexture(gl.TEXTURE1); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, M.fw, M.fh, 1, gl.RG, gl.UNSIGNED_BYTE, o); if (i % 12 === 11) await frame();
    }
  }
  // IVF (VP9): cabeçalho de 32 bytes e, por quadro, 12 bytes + dados. Um quadro por vez vai para a GPU, sem travar a página.
  const cfg = { codec: 'vp09.00.40.08', codedWidth: W, codedHeight: TH, hardwareAcceleration: 'prefer-software', optimizeForLatency: true };
  const sabe = async () => { if (!('VideoDecoder' in window) || !(await VideoDecoder.isConfigSupported(cfg)).supported) throw new Error('sem WebCodecs'); };
  async function poses() {
    const buf = await (await fetch(asset(small ? 'poses-m.ivf' : 'poses.ivf'))).arrayBuffer(), view = new DataView(buf), q = []; let fail = null, tmp = null;
    const dec = new VideoDecoder({ output: (f) => q.push(f), error: (e) => { fail = e; } }); dec.configure(cfg);
    let at = view.getUint16(6, true), sent = 0, got = 0, vazio = 0, fechou = false;
    const put = async (f) => {
      const i = Math.round(f.timestamp / 1000), size = f.allocationSize(); if (tmp?.length !== size) tmp = new Uint8Array(size);
      const [pl] = await f.copyTo(tmp), yuv = /^(I4|NV)/.test(f.format || ''); f.close(); gl.activeTexture(gl.TEXTURE0);
      if (yuv) { gl.pixelStorei(gl.UNPACK_ROW_LENGTH, pl.stride); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, W, TH, 1, gl.RED, gl.UNSIGNED_BYTE, tmp, pl.offset); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); }
      else { const y = new Uint8Array(W * TH); for (let r = 0, k = 0; r < TH; r++) for (let c = 0, s = pl.offset + r * pl.stride + 1; c < W; c++, s += 4) y[k++] = 16 + tmp[s] * .8588; gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, W, TH, 1, gl.RED, gl.UNSIGNED_BYTE, y); }
    };
    while (got < M.n && !fail) {
      while (sent < M.n && sent - got < 6) { const size = view.getUint32(at, true); dec.decode(new EncodedVideoChunk({ type: sent ? 'delta' : 'key', timestamp: sent * 1000, data: new Uint8Array(buf, at + 12, size) })); at += 12 + size; sent++; }
      if (sent === M.n && !fechou && dec.state === 'configured') { fechou = true; dec.flush().catch((e) => { fail = e; }); }
      const f = q.shift(); if (f) { vazio = 0; await put(f); got++; if (got % 2) continue; } else if (++vazio > 900) fail = new Error('o decodificador parou'); await frame();
    }
    q.forEach((f) => f.close()); if (dec.state !== 'closed') dec.close(); if (fail) throw fail;
  }
  // posição contínua (-1 direita, 0 frente, 1 esquerda) -> par de poses e fração
  function locate(x) { const a = M.arc; let i = 0; while (i < M.gaze - 2 && a[i + 1] < x) i++; return [i, i + 1, clamp((x - a[i]) / (a[i + 1] - a[i])), i]; }
  function resize() {
    if (!home) return; const r = home.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2), W2 = Math.min(Math.round(home.offsetWidth * k), W * 1.5), H2 = Math.round(W2 * H / W); if (!r.width) return;
    if (W2 !== w || H2 !== h) { canvas.width = w = W2; canvas.height = h = H2; gl?.viewport(0, 0, w, h); dirty = true; }
  }
  const api = {
    get live() { return live; }, gaze,
    load() { return loading ||= (async () => { await sabe(); if (!setup()) throw new Error('sem WebGL2'); await flow(); await poses(); live = true; dirty = true; if (home) { const x = home; home = null; this.host(x); } })(); },
    host(el) { if (home === el) return; home?.classList.remove('vivo'); home = el; if (!live) return; el.append(canvas); resize(); this.step(0, true); el.classList.add('vivo'); },
    look(x) { to = clamp(x, -1, 1) * -.92; }, smile(on) { grin = on; }, light(c) { want.splice(0, 3, ...c); }, resize,
    step(dt, force) {
      if (!live) return;
      smile.to = grin && Math.abs(gaze.v) < .03 ? 1 : 0; gaze.to = grin || smile.v > .25 ? 0 : to; side.to = grin ? 0 : -to;   // primeiro volta para a frente, depois sorri
      gaze.step(dt); smile.step(dt); side.step(dt);
      let moved = dirty || force || !gaze.still || !smile.still || !side.still;
      for (let i = 0; i < 3; i++) { if (Math.abs(light[i] - want[i]) > .002) { light[i] = damp(light[i], want[i], 4, dt); moved = true; } }
      if (!moved) return; dirty = false;
      let P; const s = smile.v * (M.n - M.gaze);
      if (s > .001) { const k = Math.min(M.n - M.gaze - 1, Math.floor(s)); P = [k ? M.gaze + k - 1 : M.hinge, M.gaze + k, clamp(s - k), M.gaze - 1 + k]; } else P = locate(gaze.v);
      gl.uniform3f(u.pose, P[0], P[1], P[2]); gl.uniform1f(u.par, P[3]); gl.uniform3fv(u.luz, light); gl.uniform1f(u.lado, side.v); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  }; return api;
}
