// Programas da placa de vídeo usados pelo universo da entrada (universo.js). Tudo em luz linear; a exposição acontece só no fim (FINAL).
// o ruído sai de um cubo de sorteios (N3, 64³) em vez de contas: compila em uma fração do tempo e pesa menos na placa
export const RUIDO = `
uniform highp sampler3D N3;
float ac(vec3 p) { p = fract(p * vec3(.1031, .11369, .13787)); p += dot(p, p.yzx + 19.19); return fract((p.x + p.y) * p.z); }
float rd(vec3 p) { vec3 i = floor(p), f = p - i; f = f * f * f * (f * (f * 6. - 15.) + 10.); return textureLod(N3, (i + f + .5) / 64., 0.).r; }
float fb(vec3 p) { float r = .5 * rd(p); p = p * 2.03 + 7.1; r += .25 * rd(p); p = p * 2.03 + 7.1; r += .125 * rd(p); p = p * 2.03 + 7.1; r += .0625 * rd(p); p = p * 2.03 + 7.1; return r + .03125 * rd(p); }`;
export const V = `#version 300 es
precision highp float;`;
export const TELA = V + `out vec2 uv; uniform float fundo; void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); uv = p; gl_Position = vec4(p * 2. - 1., fundo, 1.); }`;

/* ---------- mapas feitos uma vez, na partida ---------- */
// galáxia vista de cima. r: estrelas antigas, g: poeira, b: berçários azuis, a: nuvens rosadas
export const MAPA_GALAXIA = V + `in vec2 uv; out vec4 o;` + RUIDO + `
void main() {
  vec2 p = (uv * 2. - 1.) * 1.12; float r = length(p), t = atan(p.y, p.x); vec3 q = vec3(p * 3.2, 1.7); float w = fb(q) - .5, w2 = fb(vec3(p * 9., 4.)) - .5;
  float esp = t * 2. - log(r + .045) * 5.4 + w * 2.6 + w2 * .9, br = .5 + .5 * cos(esp), fino = .5 + .5 * cos(esp * 2. + 1.6 + w2 * 3.);
  float disco = exp(-r * 3.3) * smoothstep(1.08, .55, r), gran = fb(vec3(p * 22., 9.)), barra = exp(-pow(length(p * mat2(.8, .6, -.6, .8) * vec2(1., 2.5)) * 5.2, 1.5));
  float velho = disco * (.42 + .9 * pow(br, 1.7) + .28 * pow(fino, 2.)) * (.55 + .9 * gran) + barra * .9;
  float faixa = pow(.5 + .5 * cos(esp + .85), 5.) * .9 + pow(.5 + .5 * cos(esp * 2. + 2.4), 6.) * .4, fil = pow(1. - abs(fb(vec3(p * 13. + w * 2., 2.)) * 2. - 1.), 5.);
  float po = (faixa * (.35 + 1.1 * fil) + fil * .22) * smoothstep(.03, .16, r) * smoothstep(1.05, .5, r);
  float azul = pow(br, 4.) * smoothstep(.10, .30, r) * smoothstep(1.02, .52, r) * (.25 + 1.5 * pow(gran, 1.8)), rosa = pow(br, 5.) * smoothstep(.12, .3, r) * smoothstep(.98, .6, r) * pow(max(0., fb(vec3(p * 30., 5.)) - .46) * 3.4, 2.);
  o = clamp(vec4(velho, po, azul, rosa), 0., 1.);
}`;
// névoa ao fundo, em volta de tudo (mapa da esfera). rgb: três camadas independentes, tingidas por ato
export const MAPA_NEVOA = V + `in vec2 uv; out vec4 o;` + RUIDO + `
void main() {
  float lo = uv.x * 6.28318, la = (uv.y - .5) * 3.14159; vec3 d = vec3(cos(la) * cos(lo), sin(la), cos(la) * sin(lo)); vec3 w = vec3(fb(d * 1.9), fb(d * 1.9 + 5.), fb(d * 1.9 + 11.)) - .5;
  vec3 a = d * 2.1 + w * 2.6; float n1 = fb(a), n2 = fb(a * 1.7 + 20.), n3 = 1. - abs(fb(a * 2.6 + 40.) * 2. - 1.), v = smoothstep(.36, .74, n1);
  o = vec4(v * (.35 + .9 * n2), smoothstep(.42, .8, n2) * (.3 + n1), pow(n3, 6.) * v, 1.);
}`;
// junta as três faixas em cinza de um arquivo de relevo em uma textura só
export const JUNTA = V + `in vec2 uv; out vec4 o; uniform sampler2D A; void main() { float y = uv.y / 3.; o = vec4(texture(A, vec2(uv.x, y)).r, texture(A, vec2(uv.x, y + 1. / 3.)).r, texture(A, vec2(uv.x, y + 2. / 3.)).r, 1.); }`;

/* ---------- céu ---------- */
export const CEU = V + `in vec2 uv; out vec4 o; uniform sampler2D A; uniform mat3 C; uniform vec2 lente; uniform vec3 t1, t2, t3; void main() {
  vec3 d = normalize(C * vec3((uv * 2. - 1.) * lente, -1.)); vec2 q = vec2(atan(d.z, d.x) / 6.28318 + .5, asin(clamp(d.y, -1., 1.)) / 3.14159 + .5); vec3 n = textureLod(A, q, 0.).rgb; o = vec4(t1 * n.r + t2 * n.g * n.g + t3 * n.b, 1.); }`;
export const ESTRELA_V = V + `layout(location=0) in vec4 a; uniform mat3 C; uniform vec2 lente; uniform float escala, tempo; out vec4 c; void main() {
  vec3 d = transpose(C) * a.xyz; float m = fract(a.w * 7.31), k = fract(a.w * 91.7); gl_Position = vec4(d.xy / lente, -d.z * .9999, -d.z); float br = pow(m, 9.) * 7. + .22 + pow(m, 40.) * 26.; br *= .82 + .18 * sin(tempo * (1.5 + k * 4.) + k * 40.);
  gl_PointSize = escala * (1.15 + pow(m, 14.) * 2.6); c = vec4(mix(vec3(1., .72, .5), vec3(.62, .76, 1.), smoothstep(.25, .75, k)) * br, 1.); }`;
export const PONTO_F = V + `in vec4 c; out vec4 o; uniform float forca; void main() { vec2 q = gl_PointCoord * 2. - 1.; float d = dot(q, q); if (d > 1.) discard; o = vec4(c.rgb * exp(-d * 3.2) * c.a * forca, 0.); }`;
// poeira em volta da câmera: vira risco quando ela acelera
export const RISCO_V = V + `layout(location=0) in vec4 a; uniform mat4 P, W; uniform vec3 olho, passo; uniform float caixa, tela; out float k; out vec2 q; void main() {
  vec3 b = mod(a.xyz * caixa - olho, caixa) - caixa * .5; vec4 p0 = P * W * vec4(olho + b, 1.), p1 = P * W * vec4(olho + b - passo, 1.); float lado = float(gl_VertexID & 1), ponta = float(gl_VertexID >> 1);
  p0.w = max(p0.w, .02); p1.w = max(p1.w, .02); vec2 s0 = p0.xy / p0.w, s1 = p1.xy / p1.w, dir = (s1 - s0) * vec2(tela, 1.); float L = length(dir); dir = L > 1e-5 ? dir / L : vec2(1., 0.); float esp = (.0011 + .0035 / p0.w) * (.5 + a.w);
  vec2 n = vec2(-dir.y, dir.x), s = mix(s0, s1, ponta) + (n * (lado * 2. - 1.) + dir * (ponta * 2. - 1.)) * esp / vec2(tela, 1.); q = vec2(lado * 2. - 1., ponta * 2. - 1.); float z = length(b);
  k = smoothstep(caixa * .5, caixa * .2, z) * smoothstep(.05, .5, p0.w) * (.35 + a.w) / (1. + L * 5.); gl_Position = vec4(s, 0., 1.); if (p0.w < .05 || p1.w < .05) gl_Position = vec4(2.); }`;
export const RISCO_F = V + `in float k; in vec2 q; out vec4 o; uniform vec4 cor; void main() { o = vec4(cor.rgb * k * exp(-q.x * q.x * 3.) * cor.a, 0.); }`;

/* ---------- galáxia ---------- */
export const GALAXIA = V + `in vec2 uv; out vec4 o; uniform sampler2D A; uniform mat3 C; uniform vec2 lente; uniform vec3 olho; uniform float forca, semente; const float R = 10.;
void main() {
  vec3 d = normalize(C * vec3((uv * 2. - 1.) * lente, -1.)); const float H = 1.15; float dy = abs(d.y) < 1e-4 ? 1e-4 : d.y, t0 = (-H - olho.y) / dy, t1 = (H - olho.y) / dy; if (t0 > t1) { float x = t0; t0 = t1; t1 = x; } t0 = max(t0, 0.); t1 = min(t1, t0 + 26.);
  float b = dot(olho.xz, d.xz), a2 = dot(d.xz, d.xz), cc = dot(olho.xz, olho.xz) - R * R * 1.1, dd = b * b - a2 * cc; if (dd < 0. || t1 <= t0) { o = vec4(0.); return; } dd = sqrt(dd); t0 = max(t0, (-b - dd) / a2); t1 = min(t1, (-b + dd) / a2); if (t1 <= t0) { o = vec4(0.); return; }
  const int N = 34; float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))) + semente), dt = (t1 - t0) / float(N), y0 = clamp((olho.y + d.y * t0) / H, -1., 1.), y1 = clamp((olho.y + d.y * t1) / H, -1., 1.), s0 = sign(y0) * sqrt(abs(y0)), ds = (sign(y1) * sqrt(abs(y1)) - s0) / float(N); bool denso = abs(y1 - y0) > .25;   // mais amostras perto do plano, onde a galáxia é fina
  vec3 s = vec3(0.), T = vec3(1.);
  for (int i = 0; i < N; i++) {
    float tt = t0 + (float(i) + g) * dt; if (denso) { float s = s0 + (float(i) + g) * ds; tt = (s * abs(s) * H - olho.y) / dy; dt = abs(2. * H * s * ds / dy); } vec3 p = olho + d * tt; float r = length(p.xz) / R; vec4 m = textureLod(A, p.xz / (R * 1.12) * .5 + .5, 1.2); float y = p.y;
    float fino = exp(-pow(abs(y) / (.07 + .05 * r), 1.4)), largo = exp(-pow(abs(y) / .42, 1.6)), bojo = exp(-dot(p * vec3(1., 1.7, 1.), p * vec3(1., 1.7, 1.)) * .62);
    vec3 e = mix(vec3(1., .52, .24), vec3(.50, .44, .86), smoothstep(.10, .62, r)) * (m.r * largo * .62) + vec3(.16, .38, 1.) * m.b * (fino * 4.6 + largo * .22) + vec3(1., .10, .26) * m.a * fino * 7. + vec3(1., .60, .28) * bojo * 1.5 + vec3(.26, .14, .60) * largo * .09 * smoothstep(1., .2, r);
    float ab = m.g * exp(-pow(abs(y) / .09, 1.5)) * 15.; s += T * e * dt * .55; T *= exp(-ab * dt * vec3(.55, .85, 1.25));
  }
  o = vec4(s * forca, 1. - dot(T, vec3(.333)));
}`;
export const GAL_ESTRELA_V = V + `layout(location=0) in vec4 a; uniform mat4 P, W; uniform float escala; out vec4 c; void main() { vec4 p = P * W * vec4(a.xyz, 1.); gl_Position = p; float m = fract(a.w * 13.7), k = fract(a.w * 57.3), r = length(a.xz) / 10.; float s = escala * (.018 + .05 * pow(m, 12.)) / p.w; gl_PointSize = clamp(s, 1.1, 26.);
  c = vec4(mix(mix(vec3(1., .74, .48), vec3(.55, .72, 1.), smoothstep(.12, .5, r + k * .25 - .12)), vec3(1., .32, .42), step(.965, k)) * (.35 + 5. * pow(m, 10.)), min(1., s / 1.1) * smoothstep(.12, .6, p.w)); }`;

/* ---------- mundos ---------- */
export const CORPO_V = V + `layout(location=0) in vec3 a; layout(location=1) in vec2 b; uniform mat4 P, W, M; out vec3 p, n; out vec2 uv; out vec3 loc; void main() { loc = a; vec4 q = M * vec4(a, 1.); p = q.xyz; n = mat3(M) * a; uv = b; gl_Position = P * W * q; }`;
export const MUNDO = V + `in vec3 p, n, loc; in vec2 uv; out vec4 o; uniform sampler2D cor, dados, mar; uniform vec3 olho, L, luz, ceu, centro, anelN; uniform vec4 tipo; uniform float raio, tempo, forca; uniform vec2 anel;` + RUIDO + `
float densAnel(float r) { float x = r * 38.; return (.35 + .65 * rd(vec3(x, 1., 3.))) * (.5 + .5 * rd(vec3(x * 5., 2., 3.))) * smoothstep(0., .03, r) * smoothstep(1., .96, r) * (1. - .93 * exp(-pow((r - .62) / .022, 2.))); }
void main() {
  vec3 N0 = normalize(n), V = normalize(olho - p), T = normalize(cross(vec3(0., 1., 0.), N0) + vec3(1e-5, 0., 0.)), B = cross(N0, T), N = N0; vec3 c = texture(cor, uv).rgb; vec4 d = vec4(.5, .5, 0., 0.); float perto = smoothstep(4., 1.2, distance(olho, p) / raio);
  float gr = fb(loc * 26.) - .47; c *= 1. + gr * .5 * perto;
  if (tipo.y > .5) { d = texture(dados, uv); vec2 q = (d.xy * 2. - 1.) * tipo.x; q += (vec2(rd(loc * 60.), rd(loc * 60. + 9.)) - .5) * .5 * perto * tipo.x; N = normalize(N0 + T * q.x + B * q.y); }
  float nl0 = dot(N0, L), nl = dot(N, L), dia = smoothstep(-.10, .22, nl0), dif = max(nl, 0.) * dia; vec3 sub = mix(vec3(1.), ceu * 1.3, smoothstep(.35, -.02, nl0)), k;
  // água: brilho do sol no mar e nuvens com sombra
  if (tipo.z > .5) { float m = texture(mar, uv).r; vec3 H = normalize(L + V); vec3 Nm = normalize(N0 + (vec3(rd(loc * 90. + tempo * .3), rd(loc * 90. + 7.), rd(loc * 90. + 13.)) - .5) * .05); float s = pow(max(dot(Nm, H), 0.), 90.) * 1.6 + pow(max(dot(Nm, H), 0.), 14.) * .16;
    vec2 giro = vec2(tempo * .0022, 0.); float nu = texture(dados, uv + giro).b, som = texture(dados, uv + giro + vec2(dot(L, T), -dot(L, B)) * .006).b; k = c * dif * sub * (1. - som * .62) + luz * s * m * dia * (1. - nu); k = mix(k, vec3(.95, .97, 1.) * (max(nl0, 0.) * .74 + .02) * dia * sub * (.8 + .3 * nu), smoothstep(.16, .95, nu) * .80); }
  else k = c * dif * sub;
  k *= luz; k += c * ceu * .012;
  // sombra dos anéis no gás
  if (anel.y > 0.) { float dn = dot(L, anelN), t = dot(centro - p, anelN) / (abs(dn) < 1e-3 ? 1e-3 : dn); if (t > 0.) { float r = (distance(p + L * t, centro) / raio - anel.x) / (anel.y - anel.x); if (r > 0. && r < 1.) k *= 1. - .82 * densAnel(r); } }
  if (tipo.w > .5 && tipo.w < 1.5) { float e = d.b, pul = .75 + .45 * rd(loc * 5. + tempo * .35), q = pow(e, 1.35) * pul; k = k * (1. - .5 * e) + (vec3(1., .13, .012) * q * 3.4 + vec3(1., .48, .10) * pow(q, 3.) * 9. + vec3(1., .85, .5) * pow(q, 7.) * 12.) ; }          // lava
  if (tipo.w > 1.5) { float noite = smoothstep(.12, -.25, nl0), f = 0.; for (int i = 0; i < 4; i++) { float h = floor(tempo * 3.2 + float(i) * .37), a = ac(vec3(h, float(i), 3.)) * 6.28, z = ac(vec3(h, float(i), 8.)) * 1.2 - .6; vec3 q = vec3(sqrt(1. - z * z) * cos(a), z, sqrt(1. - z * z) * sin(a)); f += exp(-dot(loc - q, loc - q) * 190.) * pow(1. - fract(tempo * 3.2 + float(i) * .37), 3.); } k += noite * f * smoothstep(.35, .75, fb(loc * 19.)) * (vec3(.5, .62, 1.) * 5.) * (.2 + c * 3.); }   // relâmpagos
  float fr = pow(1. - max(dot(N0, V), 0.), 3.4); k += ceu * fr * smoothstep(-.32, .5, nl0) * 1.5 * luz; o = vec4(k * forca, 1.);
}`;
export const AR = V + `in vec3 p, n, loc; in vec2 uv; out vec4 o; uniform vec3 olho, L, ceu, centro; uniform float raio, forca, grossura; void main() { vec3 d = normalize(p - olho), oc = centro - olho; float t = dot(oc, d); vec3 q = olho + d * t - centro; float b = length(q), h = (b - raio) / (raio * grossura); if (h < -.02) discard;
  vec3 u = q / b; float dia = smoothstep(-.35, .55, dot(u, L)), con = pow(max(dot(d, L), 0.), 6.); o = vec4(ceu * (exp(-max(h, 0.) * 3.2) * 1.25 + exp(-max(h, 0.) * .95) * .13) * smoothstep(3.4, 2., h) * (dia + con * .9) * forca, 0.); }`;
export const ANEL_V = V + `layout(location=0) in vec2 a; uniform mat4 P, W, M; uniform vec2 anel; out vec3 p; out float r; void main() { r = a.y; vec4 q = M * vec4(vec3(cos(a.x), 0., sin(a.x)) * mix(anel.x, anel.y, a.y), 1.); p = q.xyz; gl_Position = P * W * q; }`;
export const ANEL = V + `in vec3 p; in float r; out vec4 o; uniform vec3 olho, L, luz, centro, c1, c2; uniform float raio, forca;` + RUIDO + `
float densAnel(float r) { float x = r * 38.; return (.35 + .65 * rd(vec3(x, 1., 3.))) * (.5 + .5 * rd(vec3(x * 5., 2., 3.))) * smoothstep(0., .03, r) * smoothstep(1., .96, r) * (1. - .93 * exp(-pow((r - .62) / .022, 2.))); }
void main() { float D = densAnel(r), z = distance(olho, p); float gr = rd(p * 34.) * .6 + rd(p * 90.) * .4; D *= mix(1., .35 + 1.3 * gr, smoothstep(9., 2., z)); vec3 oc = p - centro; float b = dot(oc, L), h = length(oc - L * b); float som = b < 0. ? smoothstep(raio * .97, raio * 1.03, h) : 1.;
  vec3 v = normalize(p - olho); float fr = pow(max(dot(v, L), 0.), 5.); vec3 c = mix(c1, c2, rd(vec3(r * 22., 7., 1.))); D *= smoothstep(.15, 1.1, z); o = vec4(c * luz * (.55 + 2.4 * fr) * som * D * forca, D * .86 * forca); }`;

/* ---------- rochas e sonda ---------- */
export const MODELO_V = V + `layout(location=0) in vec3 a; layout(location=1) in vec2 b; layout(location=2) in vec3 c; layout(location=3) in vec4 ip; layout(location=4) in vec4 iq; uniform mat4 P, W, M; uniform float escala, tempo, inst; out vec3 p, n, loc; out vec2 ao; out float tom;
vec3 gq(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() { vec3 l = a * escala; loc = l; ao = b; tom = 0.; if (inst > .5) { float an = tempo * (.25 + iq.w * .9); vec3 e = normalize(iq.xyz); vec4 q = vec4(e * sin(an * .5 + iq.w * 9.), cos(an * .5 + iq.w * 9.)); p = ip.xyz + gq(q, l) * ip.w; n = gq(q, c); tom = iq.w; } else { p = (M * vec4(l, 1.)).xyz; n = mat3(M) * c; } gl_Position = P * W * vec4(p, 1.); }`;
export const ROCHA = V + `in vec3 p, n, loc; in vec2 ao; in float tom; out vec4 o; uniform vec3 olho, L, luz, ceu; uniform float forca;` + RUIDO + `
void main() { vec3 q = loc * 7. + tom * 40.; float e = .03, h = fb(q); vec3 g = vec3(fb(q + vec3(e, 0, 0)), fb(q + vec3(0, e, 0)), fb(q + vec3(0, 0, e))) - h; vec3 N0 = normalize(n), N = normalize(N0 - (g - N0 * dot(g, N0)) / e * .16), V = normalize(olho - p); float nl = max(dot(N, L), 0.) * smoothstep(-.05, .15, dot(N0, L)), A = ao.x * ao.x;
  vec3 c = mix(vec3(.115, .098, .088), vec3(.30, .25, .21), h * .9 + tom * .35 - .1); vec3 k = c * luz * nl * 1.25 + c * ceu * A * .32 + luz * pow(1. - max(dot(N0, V), 0.), 4.) * max(dot(N0, L) + .35, 0.) * .22; float z = distance(olho, p); o = vec4(k * forca, smoothstep(.12, .45, z)); }`;
export const SONDA = V + `in vec3 p, n, loc; in vec2 ao; in float tom; out vec4 o; uniform vec3 olho, L, luz, L2, luz2; uniform sampler2D ceuT; uniform float forca;` + RUIDO + `
vec3 amb(vec3 d, float rug) { vec2 q = vec2(atan(d.z, d.x) / 6.28318 + .5, asin(clamp(d.y, -1., 1.)) / 3.14159 + .5); vec3 m = textureLod(ceuT, q, 1. + rug * 6.).rgb; return vec3(.30, .20, .42) * m.r + vec3(.75, .25, .22) * m.g * .7 + vec3(.02) + luz * .10 * pow(max(dot(d, L), 0.), mix(24., 3., rug)) + luz2 * .5 * pow(max(dot(d, L2), 0.), mix(9., 2., rug)); }
float ggx(vec3 N, vec3 V, vec3 l, float a) { vec3 H = normalize(V + l); float nh = max(dot(N, H), 0.), a2 = a * a, d = nh * nh * (a2 - 1.) + 1.; return a2 / (3.1416 * d * d) * max(dot(N, l), 0.) / max(4. * mix(max(dot(N, l), 0.), 1., a) * mix(max(dot(N, V), 0.), 1., a), .06); }
void main() { int m = int(ao.y * 255. + .5); vec3 N0 = normalize(n), N = N0, V = normalize(olho - p), b = vec3(.5); float met = 1., rug = .3;
  if (m == 1) { b = vec3(1., .62, .20); rug = .20; vec3 q = loc * 15.; vec3 g = vec3(rd(q) - .5, rd(q + 5.) - .5, rd(q + 9.) - .5) + (vec3(rd(q * 2.7), rd(q * 2.7 + 5.), rd(q * 2.7 + 9.)) - .5) * .6; N = normalize(N0 + g * .55); } else if (m == 2) { b = vec3(.62, .64, .68); rug = .34; } else if (m == 3) { b = vec3(.80, .79, .76) * (.90 + .1 * rd(loc * 30.)); met = 0.; rug = .5; } else if (m == 4) { b = vec3(.05, .08, .22); rug = .16; } else if (m == 5) { b = vec3(.055, .055, .062); met = .4; rug = .46; }
  float A = ao.x, nv = max(dot(N, V), 0.); vec3 F = mix(vec3(.04), b, met); F += (1. - F) * pow(1. - nv, 5.) * (1. - rug); vec3 k = (b * (1. - met) * .3183 * max(dot(N, L), 0.) + F * ggx(N, V, L, rug * rug)) * luz * mix(.45, 1., A) + (b * (1. - met) * .3183 * max(dot(N, L2), 0.) + F * ggx(N, V, L2, rug * rug)) * luz2 * A; k += (F * amb(reflect(-V, N), rug) + b * (1. - met) * amb(N, 1.) * .5) * A; o = vec4(k * forca, 1.); }`;

/* ---------- eclipse ---------- */
// coroa: raios que respiram, anel fino de fogo e o disco escuro na frente
export const SOL = V + `in vec2 uv; out vec4 o; uniform vec2 centro, tela; uniform float R, tempo, forca, fio; uniform vec3 c1, c2;` + RUIDO + `
void main() { vec2 q = (uv - centro) * tela / R; float r = length(q), a = atan(q.y, q.x); vec3 d = vec3(cos(a), sin(a), 0.); float e = max(r - 1., 0.); vec3 k = vec3(0.);
  float lon = fb(vec3(d.xy * 2.1, tempo * .10)) , fil = fb(vec3(d.xy * 11., tempo * .16 - e * .8)), fin = fb(vec3(d.xy * 34., e * 1.4 - tempo * .3)); float raio = pow(lon, 2.2) * 3.2 + .22;
  float co = exp(-e / (.16 + raio * .42)) * (.35 + 1.1 * pow(fil, 1.6) * 1.7) * (.7 + .6 * fin); k += mix(c1, c2, exp(-e * 4.2)) * co * 1.5; k += c1 * .16 / (1. + e * e * 9.);
  float lin = fb(vec3(d.xy * 7., tempo * .22)), prot = smoothstep(.60, .82, fb(vec3(d.xy * 5.2, 3. + tempo * .05))) * exp(-e * 21.) * (.5 + fb(vec3(q * 15., tempo * .5))); k += vec3(1., .26, .10) * prot * 7.; k += mix(c2, vec3(1., .93, .84), .55) * exp(-pow(e / (.010 + .010 * lin), 1.15)) * 6.;
  float disco = smoothstep(1.004, .996, r); k *= 1. - disco; k += c1 * disco * pow(r, 14.) * .05;
  if (fio > 0.) { vec2 s = q - vec2(.68, .735); float g = dot(s, s); k += vec3(1., .86, .74) * fio * (.055 / (g + .0012) + .9 * exp(-abs(s.y) * 70.) * exp(-abs(s.x) * 1.1) + .5 * exp(-abs(s.x) * 90.) * exp(-abs(s.y) * 2.2)); }
  o = vec4(k * forca, max(disco, 0.) * forca); }`;

/* ---------- câmera: brilho que vaza e revelação ---------- */
export const DESCE = V + `in vec2 uv; out vec4 o; uniform sampler2D A; uniform vec2 px; uniform float corta; vec3 f(float x, float y) { return min(texture(A, uv + px * vec2(x, y)).rgb, vec3(60.)); } void main() {
  vec3 a = f(-1., -1.) + f(1., -1.) + f(-1., 1.) + f(1., 1.), b = f(-2., 0.) + f(2., 0.) + f(0., -2.) + f(0., 2.), c = f(-2., -2.) + f(2., -2.) + f(-2., 2.) + f(2., 2.); vec3 r = f(0., 0.) * .125 + a * .125 + b * .0625 + c * .03125; if (corta > 0.) { float m = max(r.r, max(r.g, r.b)); r *= smoothstep(.25, 1.4, m) * .9 + .1; } o = vec4(r, 1.); }`;
export const SOBE = V + `in vec2 uv; out vec4 o; uniform sampler2D A; uniform vec2 px; uniform float k; vec3 f(float x, float y) { return texture(A, uv + px * vec2(x, y)).rgb; } void main() { o = vec4((f(0., 0.) * 4. + (f(-1., 0.) + f(1., 0.) + f(0., -1.) + f(0., 1.)) * 2. + f(-1., -1.) + f(1., -1.) + f(-1., 1.) + f(1., 1.)) / 16. * k, 1.); }`;
export const FINAL = V + `in vec2 uv; out vec4 o; uniform sampler2D A, B; uniform vec2 tela, foco; uniform vec4 onda; uniform float tempo, expo, brilho, borrao, preto; uniform vec2 pe; uniform vec3 fogo1, fogo2;` + RUIDO + `
vec3 aces(vec3 x) { x *= .72; return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
vec3 cena(vec2 q) { if (borrao < .002) return texture(A, q).rgb; vec3 s = vec3(0.); float g = ac(vec3(gl_FragCoord.xy, 1.)); for (int i = 0; i < 9; i++) { float t = (float(i) + g) / 9.; s += texture(A, mix(q, foco, t * borrao)).rgb; } return s / 9.; }
void main() {
  vec2 d = uv - foco, dt = d * tela; float r = length(dt), a; vec2 q = uv; float alfa = 1., aro = 0., br = 0.;
  // onda: x raio, y força, z largura. Por dentro dela já está o site
  a = atan(dt.y, dt.x); if (onda.y > 0.) { float n = fb(vec3(cos(a) * 3., sin(a) * 3., tempo * .8)) - .47, n2 = fb(vec3(dt * 7., tempo * 1.4)) - .47, R = onda.x * (1. + n * .16) + n2 * .10 * onda.z * 4.; float x = (r - R) / onda.z; alfa = smoothstep(-.55, .10, x); aro = exp(-x * x * 5.); br = exp(-max(x, 0.) * .8) * step(0., x) + exp(-max(-x, 0.) * 5.) * step(x, 0.); q += normalize(d + 1e-5) * exp(-x * x * 1.6) * -.055 * onda.y; }
  float ca = .0016 + .004 * dot(d, d) + borrao * .010; vec3 k = borrao < .002 ? vec3(cena(q + d * ca).r, cena(q).g, cena(q - d * ca).b) : cena(q); k += texture(B, q).rgb * brilho;
  vec2 v = uv - .5; k *= 1. - dot(v, v) * .85; k *= expo * preto; k *= 1. - pe.x * smoothstep(.46, .10, uv.y) * smoothstep(.42, .05, abs(uv.x - pe.y));   // um pouco de sombra embaixo do nome
  k = aces(k); k = pow(k, vec3(1. / 2.2));
  float g = ac(vec3(gl_FragCoord.xy, fract(tempo) * 100.)) - .5; k += g * mix(.030, .012, dot(k, vec3(.333)));
  if (onda.y > 0.) { float lg = fb(vec3(cos(a) * 9., sin(a) * 9., tempo * 1.1 - r * 5.)); vec3 f = (fogo2 * pow(aro, 9.) * (.15 + 5. * lg * lg) + mix(fogo1, fogo2, aro * .35) * aro * (.2 + 1.7 * lg * lg) + fogo1 * br * (.05 + 1.25 * pow(lg, 2.4))) * onda.y; k = k * alfa + pow(aces(f * 1.6), vec3(1. / 2.2)); }
  o = vec4(max(k, 0.), alfa);
}`;
