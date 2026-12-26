// Tecido da entrada: seda simulada no Blender (arquivos-editaveis/tecido.py) e desenhada aqui em tempo real. O arquivo guarda poucas
// formas do pano e quanto de cada uma existe em cada quadro; somá-las dá a posição de qualquer instante, inclusive a passagem do ar
// para a puxada a partir de onde o pano estiver. A superfície é lisa em qualquer tamanho de tela (curva cúbica na placa de vídeo).
const VS = `#version 300 es
precision highp float; precision highp sampler2D;
layout(location=0) in vec2 a; uniform sampler2D P; uniform vec4 cam; uniform vec2 giro;   // cam: distância, 1/tan em x e y, passo atrás
out vec3 p, n, tu; out vec2 uv;
void pesos(float t, out vec4 w, out vec4 d) { float s = 1. - t, t2 = t * t, t3 = t2 * t; w = vec4(s * s * s, 3. * t3 - 6. * t2 + 4., -3. * t3 + 3. * t2 + 3. * t + 1., t3) / 6.; d = vec4(-s * s, 3. * t2 - 4. * t, -3. * t2 + 2. * t + 1., t2) * .5; }
vec3 gira(vec3 v) { return vec3(giro.x * v.x - giro.y * v.z, giro.y * v.x + giro.x * v.z, -v.y); }
void main() {
  ivec2 R = textureSize(P, 0), m = R - 1; vec2 g = a * vec2(m); ivec2 i = min(ivec2(g), m - 1); vec2 f = g - vec2(i); vec4 wx, dx, wy, dy; pesos(f.x, wx, dx); pesos(f.y, wy, dy);
  vec3 o = vec3(0.), u = vec3(0.), v = vec3(0.);
  for (int y = 0; y < 4; y++) { vec3 l = vec3(0.), k = vec3(0.); for (int x = 0; x < 4; x++) { vec3 q = texelFetch(P, clamp(i + ivec2(x - 1, y - 1), ivec2(0), m), 0).xyz; l += wx[x] * q; k += dx[x] * q; } o += wy[y] * l; u += wy[y] * k; v += dy[y] * l; }
  p = gira(o); p.z -= cam.x; tu = gira(u); n = cross(tu, gira(v)); uv = a; gl_Position = vec4(p.x * cam.y, p.y * cam.z, (-p.z * 1.002 - .06), -p.z);
}`;
const FS = `#version 300 es
precision highp float; in vec3 p, n, tu; in vec2 uv; out vec4 o;
uniform vec3 cor, luz, lampada, sol; uniform vec4 onda[5]; uniform vec3 ondaCor[5], ondaLuz[5]; uniform float acende, dist, atras; uniform vec2 pe;   // pé: sombra atrás do texto (altura em pontos, força)
float acaso(vec2 v) { v = fract(v * vec2(.1031, .1030)); v += dot(v, v.yx + 33.33); return fract((v.x + v.y) * v.x * 7.13); }
float ruido(vec2 v) { vec2 i = floor(v), f = v - i; f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(acaso(i), acaso(i + vec2(1., 0.)), f.x), mix(acaso(i + vec2(0., 1.)), acaso(i + 1.), f.x), f.y); }
// rugas finas, esticadas no sentido das dobras, que a simulação não alcança
float ruga(vec2 v) { v.x += .02 * sin(v.y * 7. + 5. * ruido(v * vec2(4., 2.))); return ruido(v * vec2(24., 2.6)) * .72 + ruido(v * vec2(61., 6.) + 7.) * .13; }
void main() {
  vec3 V = normalize(-p), N = normalize(n), T = normalize(tu); if (dot(N, V) < 0.) N = -N;
  const float E = .0016; float h0 = ruga(uv); vec2 dh = vec2(ruga(uv + vec2(E, 0.)) - h0, (ruga(uv + vec2(0., E * 3.)) - h0) / 3.) / E; N = normalize(N - (T * dh.x + cross(N, T) * dh.y) * .0030); float nv = clamp(dot(N, V), 0., 1.);
  vec3 c = cor, l = luz, brasa = vec3(0.); vec2 q = uv * vec2(1.75, 1.); float rel = clamp(p.z + dist, -.7, .7);   // a cor corre na frente pelas cristas e chega depois no fundo das dobras
  // cada onda pinta o pano por onde passa: a cor nova fica, a frente vai acesa
  for (int i = 0; i < 5; i++) { if (onda[i].z < 0.) continue; float d = distance(q, onda[i].xy) - onda[i].z - rel * .30, m = smoothstep(.07, -.13, d); c = mix(c, ondaCor[i], m); l = mix(l, ondaLuz[i], m); brasa += ondaLuz[i] * onda[i].w * (exp(-d * d * 60.) * .85 + .22 * smoothstep(.10, -.10, d) * exp(-max(-d, 0.) * 4.)); }
  vec3 D = lampada - p, L = normalize(D), H = normalize(L + V), S = normalize(sol); float nl = dot(N, L), dif = clamp((nl + .10) / 1.10, 0., 1.), perto = 1. / (1. + dot(D, D) * .085); dif *= dif;
  float th = dot(T, H), fio = pow(max(0., sqrt(max(0., 1. - th * th))), 120.) * smoothstep(-.02, .6, nl), lustre = pow(clamp(dot(N, H), 0., 1.), 26.);
  float fund = smoothstep(-.60, .40, p.z + dist), rasante = pow(1. - nv, 3.4), borda = pow(clamp(dot(N, S), 0., 1.), 6.);
  // luz por trás: atravessa onde o pano está de frente e morre onde ele dobra
  vec2 t = p.xy - sol.xy * .9; float passa = atras * exp(-dot(t, t) * .42) * nv * nv;
  vec3 k = c * mix(.10, 1., fund * fund) * (.035 + 2.1 * dif * perto) + c * passa * (.25 + .75 * fund) + c * l * passa * passa * .5;
  k += l * (fio * .16 + lustre * .42) * perto * mix(.12, 1., fund) + c * (rasante * .55 + borda * .30) * fund * (.35 + perto);
  // o fio: só aparece onde a luz bate, e some antes de a malha ficar menor que um ponto da tela
  vec2 malha = uv * vec2(1500., 900.), fina = 1. - smoothstep(.28, .5, fwidth(malha)), linha = sin(malha * 6.2832) * fina; k *= 1. + (linha.x * .085 + linha.y * .05) * (.35 + dif);
  k += brasa * mix(vec3(1.), c * 2.4, .35) * (.05 + .62 * dif + .8 * lustre + .25 * rasante) * mix(.25, 1., fund);
  float barra = abs(1. - uv.y - .018); k *= 1. - .45 * smoothstep(.0022, .0008, barra);
  k *= acende * (1. - pe.y * smoothstep(pe.x, pe.x * .15, gl_FragCoord.y)); k = mix(k, k / (1. + max(vec3(0.), k - .6)), step(.6, k));
  float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); o = vec4(pow(max(k, 0.), vec3(1. / 2.2)) + (g - .5) / 200., 1.);
}`;
const suave = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

export function abreTecido(buf) {
  const h = new Int32Array(buf, 0, 8), [M, GX, GZ, T, PX] = h, n = GX * GZ * 3; let o = 32;
  const med = new Float32Array(buf, o, n); o += n * 4; const esc = new Float32Array(buf, o, M); o += M * 4; const pes = new Int16Array(buf, o, M * T); o += M * T * 2; const forma = new Int8Array(buf, o, M * n), w = new Float32Array(M), out = new Float32Array(GX * GZ * 4);
  const le = (f, m) => { f = Math.min(T - 1, Math.max(0, f)); const i = Math.min(T - 2, Math.floor(f)), t = f - i, g = (k) => pes[Math.min(T - 1, Math.max(0, k)) * M + m], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); };
  return { GX, GZ, ar: (PX - 1) / 30, puxada: (T - PX) / 30,
    // s: segundos no ar; p: segundos de puxada (negativo: ainda no ar)
    pose(s, p) { const f = Math.min(PX, s * 30); for (let m = 0; m < M; m++) w[m] = esc[m] * (p < 0 ? le(f, m) : le(PX + p * 30, m) + (le(f, m) - le(PX, m)) * (1 - suave(p / .45)));
      for (let i = 0, j = 0; i < n; i += 3, j += 4) { let x = med[i], y = med[i + 1], z = med[i + 2]; for (let m = 0, k = i; m < M; m++, k += n) { const v = w[m]; x += v * forma[k]; y += v * forma[k + 1]; z += v * forma[k + 2]; } out[j] = x; out[j + 1] = y; out[j + 2] = z; } return out; } };
}

export function pintaTecido(gl, { MX = 240, MZ = 150 } = {}) {
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = gl.createProgram(), par = gl.getExtension('KHR_parallel_shader_compile'); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
  const pts = new Float32Array(MX * MZ * 2), idx = new Uint16Array((MX - 1) * (MZ - 1) * 6); for (let j = 0, k = 0; j < MZ; j++) for (let i = 0; i < MX; i++) { pts[k++] = i / (MX - 1); pts[k++] = j / (MZ - 1); } for (let j = 0, k = 0; j < MZ - 1; j++) for (let i = 0; i < MX - 1; i++) { const a = j * MX + i, b = a + MX; idx[k++] = a; idx[k++] = b; idx[k++] = a + 1; idx[k++] = a + 1; idx[k++] = b; idx[k++] = b + 1; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  let U = null, tec = null; const fo = new Float32Array(20), fc = new Float32Array(15), fl = new Float32Array(15);
  return {
    pronto: () => !par || gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR),
    veste(x) { tec = x; gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, tec.GX, tec.GZ); },
    // c: { s, p, cor, luz, ondas: [{ x, y, r, f, cor, luz }], lampada, sol, atras, acende, dist, meia, giro }
    desenha(c) {
      if (!U) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'tecido'); gl.useProgram(p); U = {}; for (const k of ['P', 'cam', 'giro', 'cor', 'luz', 'lampada', 'sol', 'onda', 'ondaCor', 'ondaLuz', 'acende', 'dist', 'atras', 'pe']) U[k] = gl.getUniformLocation(p, k); gl.enable(gl.DEPTH_TEST); }
      const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, f = c.dist / c.meia; gl.viewport(0, 0, W, H); if (c.fechado) gl.clearColor(.03, .027, .04, 1); else gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, tec.GX, tec.GZ, gl.RGBA, gl.FLOAT, tec.pose(c.s, c.p));
      gl.uniform4f(U.cam, c.dist, f * H / W, f, 0); gl.uniform2f(U.giro, Math.cos(c.giro), Math.sin(c.giro)); gl.uniform3fv(U.cor, c.cor); gl.uniform3fv(U.luz, c.luz); gl.uniform3fv(U.lampada, c.lampada); gl.uniform3fv(U.sol, c.sol); gl.uniform1f(U.acende, c.acende); gl.uniform1f(U.dist, c.dist); gl.uniform1f(U.atras, c.atras); gl.uniform2f(U.pe, H * c.pe[0], c.pe[1]);
      for (let i = 0; i < 5; i++) { const k = c.ondas[i]; fo.set(k ? [k.x, k.y, k.r, k.f] : [0, 0, -1, 0], i * 4); if (k) { fc.set(k.cor, i * 3); fl.set(k.luz, i * 3); } } gl.uniform4fv(U.onda, fo); gl.uniform3fv(U.ondaCor, fc); gl.uniform3fv(U.ondaLuz, fl);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    },
  };
}
