// Óculos do reel: Oakley Plantaris x Cactus Jack (arquivos-editaveis/plantaris.py). WebGL2 direto, sem biblioteca: uma malha de 130 KB
// e dois programas curtos. O estúdio (caixas de luz) é calculado na conta da cor, então não há mapa de ambiente nem material genérico
// para a placa compilar no meio da rolagem. Recebe um canvas da página ou um OffscreenCanvas; em geral roda no worker.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 am; uniform mat4 V; uniform mat4 M; out vec3 P, N; out float A; flat out int m;
void main(){ vec4 q = M * vec4(p * 20., 1.); P = q.xyz; N = mat3(M) * n; A = am.x / 255.; m = int(am.y + .5); gl_Position = V * q; }`;
// caixa(): luz retangular vista na direção R, com a borda aberta pela aspereza do material
const LUZ = `#version 300 es
precision highp float; in vec3 P, N; in float A; flat in int m; uniform vec3 sala; uniform float fim, forca; out vec4 o;
float caixa(vec3 R, vec3 c, vec2 t, float s){ float d = dot(R, c); if (d <= .02) return 0.; vec3 r = normalize(cross(vec3(0., 1., .001), c)), u = cross(c, r), q = R / d; vec2 e = abs(vec2(dot(q, r), dot(q, u))), k = smoothstep(t + s, t - min(vec2(s), t), e); return k.x * k.y * (t.x * t.y) / ((t.x + s * .5) * (t.y + s * .5)); }
vec3 estudio(vec3 R, float s){ vec3 c = max(sala, vec3(.045, .043, .048)) * mix(.42, .95, smoothstep(-.7, .8, R.y)) + vec3(.010, .011, .014);
  c += vec3(1., .985, .95) * 3.4 * caixa(R, normalize(vec3(-.15, .86, .42)), vec2(1.15, .30), s); c += vec3(.86, .93, 1.) * 1.9 * caixa(R, normalize(vec3(-.93, .18, .32)), vec2(.16, 1.1), s);
  c += vec3(1., .90, .82) * 1.5 * caixa(R, normalize(vec3(.95, .05, .18)), vec2(.10, 1.0), s); c += vec3(1.) * .5 * caixa(R, normalize(vec3(.1, -.75, .6)), vec2(1.2, .10), s); return c; }
vec3 filme(vec3 c){ c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }`;
const FS = LUZ + `
void main(){ vec3 n = normalize(N), v = normalize(-P); if (dot(n, v) < 0.) n = -n; vec3 R = reflect(-v, n); float nv = max(dot(n, v), 0.);
  vec3 cor = m == 0 ? vec3(.0405, .0232, .0180) : m == 1 ? vec3(.0118, .0122, .0132) : m == 5 ? vec3(.30, .010, .012) : vec3(0.); float asp = m == 0 ? .40 : m == 1 ? .50 : .16; vec3 f0 = m == 2 ? vec3(.62, .45, .22) : m == 4 ? vec3(.50, .51, .52) : vec3(.042);
  vec3 dif = max(sala, vec3(.13, .125, .13)) * mix(.24, .6, n.y * .5 + .5) + vec3(.95, .93, .90) * max(dot(n, normalize(vec3(-.2, .85, .5))), 0.) + vec3(.55, .62, .72) * max(dot(n, normalize(vec3(-.9, .2, .35))), 0.) + vec3(.42, .36, .32) * max(dot(n, normalize(vec3(.95, .05, .2))), 0.) + .03;
  vec3 F = f0 + (max(vec3(1. - asp), f0) - f0) * pow(1. - nv, 5.); float occ = mix(1., A, .92); vec3 c = cor * dif * occ + F * estudio(R, asp) * mix(1., occ, .8); o = vec4(filme(c * 1.12), 1.) * fim; }`;
// Lente Prizm: por fora um espelho rosado, com o estúdio refletido em faixas e a borda mais funda; por dentro vermelha.
// O alfa é o furo por onde o vídeo aparece: quase fechado por fora, aberto por dentro.
const FL = LUZ + `
void main(){ vec3 n = normalize(N), v = normalize(-P); bool fora = dot(n, v) > 0.; if (!fora) n = -n; vec3 R = reflect(-v, n); float f = pow(1. - max(dot(n, v), 0.), 4.); vec3 e = estudio(R, .035);
  vec3 c; float a; if (fora) { float ceu = smoothstep(-.42, .62, R.y + R.x * .10), faixa = smoothstep(.10, .16, abs(R.x + .30 + R.y * .05)) * .5 + .5;   // chão escuro, céu claro e uma coluna de sombra
    vec3 espelho = mix(vec3(.43, .285, .275), vec3(1.10, .93, .905), ceu) * mix(.74, 1., faixa) * (.42 + .58 * smoothstep(.02, .6, max(sala.r, .16))) + (e - sala * .8) * vec3(.34, .26, .25);
    a = .93; c = clamp(filme(espelho * .62), 0., 1.) * a + f * .22 * filme(e); a = clamp(a + f * .3, 0., .985); }
  else { a = .60; c = vec3(.30, .058, .040) * a + filme(e * .06) * .55; a = clamp(a + f * .3, 0., .95); }
  o = vec4(c * forca, a * forca) * fim; }`;

export async function createOculos({ canvas, model, w: w0, h: h0, dpr: dpr0, lost }) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, stencil: true, powerPreference: 'high-performance' }); if (!gl) throw new Error('sem WebGL2');
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost(); });
  const par = gl.getExtension('KHR_parallel_shader_compile'), prog = (fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); } gl.linkProgram(p); return p; };
  const progs = [prog(FS), prog(FL)];
  const b = await new Response((await fetch(model)).body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(), [n, ni, nl] = new Uint32Array(b, 0, 3); let at = 12;
  const pos = new Int16Array(n * 3), dp = new Int16Array(b, at, n * 3); at += n * 6; for (let k = 0; k < 3; k++) for (let i = 0, v = 0; i < n; i++) pos[i * 3 + k] = v += dp[k * n + i];
  const idx = new Uint16Array(ni + nl), dx = new Int16Array(b, at, ni + nl); at += (ni + nl) * 2; for (let i = 0, v = 0; i < idx.length; i++) idx[i] = v += dx[i];
  const nor = new Int8Array(n * 4), dn = new Int8Array(b, at, n * 3); at += n * 3; for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) nor[i * 4 + k] = dn[k * n + i];
  const am = new Uint8Array(n * 4), da = new Uint8Array(b, at, n * 2); for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) am[i * 4 + k] = da[k * n + i];
  gl.bindVertexArray(gl.createVertexArray()); const buf = (d, l, s, t, nz) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, t, nz, s === 3 && t === gl.SHORT ? 6 : 4, 0); };
  buf(pos, 0, 3, gl.SHORT, true); buf(nor, 1, 3, gl.BYTE, true); buf(am, 2, 2, gl.UNSIGNED_BYTE, false); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  if (par) while (!progs.every((p) => gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR))) await new Promise((r) => setTimeout(r, 12));   // a compilação corre em paralelo; não esperar por ela travando
  for (const p of progs) if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || gl.getShaderInfoLog(gl.getAttachedShaders(p)[1]));
  const U = progs.map((p) => Object.fromEntries(['V', 'M', 'sala', 'fim', 'forca'].map((k) => [k, gl.getUniformLocation(p, k)]))), V = new Float32Array(16), M = new Float32Array(16); gl.enable(gl.DEPTH_TEST); let asp = 1.6;
  const lin = (c) => c.map((x) => Math.pow(x, 2.2)), EYE = 3.86, EYEY = -.03, LZ = .95, PIV = 5.2;   // centro da lente e eixo do giro
  const api = {
    resize(w, h, dpr) { const d = Math.min(dpr || 1, 1.75); canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); gl.viewport(0, 0, canvas.width, canvas.height); asp = w / h; const f = 1 / Math.tan(16 * Math.PI / 180), a = .04, z = 120; V.set([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (z + a) / (a - z), -1, 0, 0, 2 * z * a / (a - z), 0]); },
    // k: 0 mostra o modelo em três quartos; 0,42 já está de costas; perto de 0,66 a lente cobre a tela
    render(k, time, X, Y, room, alpha) {
      const turn = smooth(.10, .56, k), come = smooth(.36, 1, k), free = 1 - smooth(.40, .62, k), arc = Math.sin(turn * Math.PI);
      const rx = mix(.17, 0, turn) + Y * .10 * free + arc * .16, ry = mix(Math.PI + .56, 0, turn) + X * .22 * free + Math.sin(time * .5) * .035 * free, rz = mix(.035, 0, turn) - arc * .10;
      const far = 29 / clamp(asp / 1.6, .5, 1.12), dist = far * Math.pow(.22 / far, come), x = mix(0, -EYE, smooth(.40, .68, k)), y = Math.sin(time * .8) * .12 * free - .35 * (1 - come) - EYEY * come, z = PIV - LZ - dist - (PIV - LZ) * (1 - turn);
      const [a, b2] = [Math.cos(rx), Math.sin(rx)], [c, d] = [Math.cos(ry), Math.sin(ry)], [e, f] = [Math.cos(rz), Math.sin(rz)];
      M.set([c * e, a * f + b2 * e * d, b2 * f - a * e * d, 0, -c * f, a * e - b2 * f * d, b2 * e + a * f * d, 0, d, -b2 * c, a * c, 0, 0, 0, 0, 1]);
      for (let i = 0; i < 3; i++) M[12 + i] = [x, y, z][i] - M[8 + i] * PIV;                          // gira em torno do meio dos óculos
      gl.clearColor(room[0] * alpha, room[1] * alpha, room[2] * alpha, alpha); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); if (alpha <= 0) return;
      const s = lin(room), forca = 1 - smooth(.58, .74, k), usa = (q) => { gl.useProgram(progs[q]); gl.uniformMatrix4fv(U[q].V, false, V); gl.uniformMatrix4fv(U[q].M, false, M); gl.uniform3f(U[q].sala, ...s); gl.uniform1f(U[q].fim, alpha); gl.uniform1f(U[q].forca, forca); };
      gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.ALWAYS, 1, 1); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.disable(gl.BLEND); gl.depthMask(true); usa(0); gl.drawElements(gl.TRIANGLES, ni, gl.UNSIGNED_SHORT, 0);
      // sobre a sala a lente abre o furo; sobre a haste ela só tinge, como no óculos de verdade
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); gl.depthMask(false); usa(1); gl.stencilFunc(gl.EQUAL, 0, 1); gl.drawElements(gl.TRIANGLES, nl, gl.UNSIGNED_SHORT, ni * 2);
      gl.stencilFunc(gl.EQUAL, 1, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawElements(gl.TRIANGLES, nl, gl.UNSIGNED_SHORT, ni * 2);
    },
  };
  api.resize(w0, h0, dpr0); for (const k of [.05, .5, .7]) api.render(k, 0, 0, 0, [.5, .5, .5], 1); return api;
}
