// Programas da placa de vídeo do fundo (fundo.js): céu, estrelas, mundos, estrela da casa e galáxia. Os mapas e o ruído são os mesmos da
// entrada (universo-luz.js), então os planetas do site são os que a pessoa acabou de ver.
import { RUIDO, V } from './universo-luz.js';
export { MAPA_GALAXIA, MAPA_NEVOA, TELA } from './universo-luz.js';

// calma: elipse onde há texto (centro e meio tamanho, em fração da tela) e quanto a luz se recolhe ali
const COMUM = `
uniform vec2 tela; uniform vec4 calma; uniform float quieta, forca, titulo;
float livre() { vec2 u = vec2(gl_FragCoord.x, tela.y - gl_FragCoord.y) / tela, d = (u - calma.xy) / calma.zw; return (1. - quieta * exp(-pow(dot(d, d), 1.4))) * mix(.15, 1., smoothstep(.035, .18, u.y)) * mix(.22, 1., smoothstep(1., .83, u.y)) * (1. - titulo * .84 * exp(-pow(dot((u - vec2(.19, .14)) / vec2(.27, .11), (u - vec2(.19, .14)) / vec2(.27, .11)), 1.5))); }   // menu em cima e índice embaixo também pedem sombra
vec3 tom(vec3 x) { x *= .85; return pow(clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.), vec3(1. / 2.2)); }`;

export const CEU = V + `in vec2 uv; out vec4 o; uniform sampler2D A; uniform vec3 cor, luz; uniform vec2 foco, desvio; uniform float nuvem;` + COMUM + `
void main() {
  float a = tela.x / tela.y; vec2 p = (uv - .5) * vec2(a, 1.), q = p * .17 + desvio; vec3 n = texture(A, q + vec2(.31, .52)).rgb, m = texture(A, q * vec2(2.1, 2.3) + vec2(.77, .41)).rgb; vec2 h = (uv - foco) * vec2(a, 1.); float d = dot(h, h), v = livre();
  float corpo = n.r * (.45 + 1.1 * m.g + .5 * m.r), fio = n.b * n.b + m.b * m.b * .35 * n.r; vec3 c = cor * (.050 + .10 * exp(-d * .9)) + vec3(.0016, .0018, .0036);
  c += cor * corpo * (.62 + .75 * nuvem) * (.40 + .9 * exp(-d * 1.1)) + mix(cor, luz, .55) * n.g * n.g * (.16 + .7 * nuvem) * (.35 + exp(-d * 1.6)) + luz * fio * (.045 + .55 * nuvem) * (.3 + exp(-d * 1.3));
  c *= mix(.42, 1., v) * mix(.8, 1.15, forca * .5) * (1. - .55 * smoothstep(.25, 1.1, length(p * vec2(.9, 1.15)))); float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); o = vec4(tom(c * 1.35) + (g - .5) / 170., 1.);
}`;

// estrelas em profundidade: paradas são pontos; quando a câmera viaja, passam por ela e riscam
export const ESTRELA_V = V + `layout(location=0) in vec4 a; uniform float asp, viagem, rapidez, px, tempo; uniform vec2 olho; out vec2 q; out vec4 c; const float D = 9.;
void main() {
  float z = mod(a.z * D - viagem, D) + .35, z1 = z + rapidez; vec2 b = (fract(a.xy + olho * .02) - .5) * vec2(asp, 1.) * 9., s0 = (b - olho * .9) / z, s1 = (b - olho * .9) / z1, d = s0 - s1; float L = length(d); d = L > 1e-5 ? d / L : vec2(1., 0.); vec2 n = vec2(-d.y, d.x), l = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2. - 1.;
  float m = fract(a.w * 13.7), k = fract(a.w * 57.3), e = px * (.75 + 1.9 * pow(m, 7.)) * (1. + .5 / z); vec2 p = mix(s1, s0, l.y * .5 + .5) + (n * l.x + d * l.y) * e; q = l; float br = (.16 + pow(m, 5.) * 1.1) * (.8 + .2 * sin(tempo * (1. + k * 3.) + k * 40.)) * smoothstep(D, D * .62, z) * smoothstep(.35, 1.1, z) / (1. + L * 9.);
  c = vec4(mix(vec3(1., .78, .60), vec3(.70, .82, 1.), k), br); gl_Position = vec4(p * 2. / vec2(asp, 1.), 0., 1.); }`;
export const ESTRELA = V + `in vec2 q; in vec4 c; out vec4 o; uniform vec3 luz;` + COMUM + ` void main() { float d = exp(-dot(q, q) * 2.6) - .07; o = vec4(mix(c.rgb, luz, .22) * max(d, 0.) * c.a * 1.5 * mix(.55, 1., livre()), 0.); }`;

// quadro em volta de um corpo: q em raios, y para cima
export const CORPO_V = V + `uniform vec2 centro, meia; uniform float raio; uniform vec2 tela; out vec2 q; void main() { vec2 l = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2. - 1.; q = l * meia; vec2 p = centro + vec2(q.x, -q.y) * raio; gl_Position = vec4(p.x / tela.x * 2. - 1., 1. - p.y / tela.y * 2., 0., 1.); }`;
export const MUNDO = V + `in vec2 q; out vec4 o; uniform sampler2D cor, dados, mar; uniform mat3 G; uniform vec3 L, luz, ceu, t0, t1, t2, a0, a1, an; uniform vec4 tipo; uniform vec2 anel; uniform float tinge, tempo, px, alfa, larg;` + RUIDO + COMUM + `
float dens(float r) { float x = r * 38.; return (.35 + .65 * rd(vec3(x, 1., 3.))) * (.5 + .5 * rd(vec3(x * 5., 2., 3.))) * smoothstep(0., .03, r) * smoothstep(1., .96, r) * (1. - .93 * exp(-pow((r - .62) / .022, 2.))); }
void main() {
  float r = length(q), cob = smoothstep(1. + px, 1. - px, r); vec3 k = vec3(0.); float A = 0.;
  if (r < 1. + px) {
    float z = sqrt(max(0., 1. - r * r)); vec3 N0 = normalize(vec3(q, z + 1e-3)), l = N0 * G; float lo = atan(-l.z, l.x), u = lo / 6.28318, v = .5 - asin(clamp(l.y, -1., 1.)) / 3.14159, lod = max(0., log2(larg * px * .16) - .5 * log2(max(z, .2))); vec3 c = textureLod(cor, vec2(u, v), lod).rgb;
    if (tinge > .5) { float g = pow(dot(c, vec3(.34, .46, .20)) * tinge, .5); g = clamp(g, 0., 1.); c = g < .5 ? mix(t0, t1, g * 2.) : mix(t1, t2, g * 2. - 1.); }
    float gr = fb(l * 26.) - .47; c *= 1. + gr * .45; vec3 N = N0; float em = 0.;
    if (tipo.y > .5) { float w = clamp(v, .004, .996) / 3., ld = max(0., lod - 1.); vec2 e = vec2(textureLod(dados, vec2(u, w), ld).r, textureLod(dados, vec2(u, w + 1. / 3.), ld).r) * 2. - 1.; em = textureLod(dados, vec2(u, w + 2. / 3.), ld).r; vec3 T = normalize(vec3(-sin(lo), 0., -cos(lo))), B = cross(l, T); e = e * tipo.x + (vec2(rd(l * 60.), rd(l * 60. + 9.)) - .5) * .35 * tipo.x; N = normalize(N0 + G * (T * e.x + B * e.y)); }
    float n0 = dot(N0, L), dia = smoothstep(-.10, .22, n0), dif = max(dot(N, L), 0.) * dia; vec3 cr = mix(vec3(1.), ceu * 1.3, smoothstep(.35, -.02, n0));
    if (tipo.z > .5) { float m = textureLod(mar, vec2(u, v), lod).r; vec3 H = normalize(L + vec3(0., 0., 1.)); float s = pow(max(dot(N0, H), 0.), 70.) * 1.1 + pow(max(dot(N0, H), 0.), 12.) * .12, nu = smoothstep(.16, .95, em); k = c * dif * cr + s * m * dia * (1. - nu); k = mix(k, vec3(.95, .97, 1.) * max(n0, 0.) * .74 * dia * cr, nu * .8); } else k = c * dif * cr;
    k = k * luz * 1.5 + c * ceu * .014;
    if (anel.y > 0.) { float dn = dot(L, an), t = -dot(N0, an) / (abs(dn) < 1e-3 ? 1e-3 : dn); if (t > 0.) { float x = (length(N0 + L * t) - anel.x) / (anel.y - anel.x); if (x > 0. && x < 1.) k *= 1. - .82 * dens(x); } }
    if (tipo.w > .5) { float e = pow(em, 1.35) * (.75 + .45 * rd(l * 5. + tempo * .35)); k = k * (1. - .5 * em) + vec3(1., .13, .012) * e * 3.4 + vec3(1., .48, .10) * pow(e, 3.) * 9. + vec3(1., .85, .5) * pow(e, 7.) * 12.; }
    k += ceu * pow(1. - z, 3.2) * smoothstep(-.32, .5, n0) * 1.5 * luz; A = cob; k *= cob;
  }
  // ar: brilho que vaza da borda iluminada
  float h = max(r - 1., 0.); vec3 u3 = vec3(q / max(r, 1e-3), 0.); float dia2 = smoothstep(-.45, .75, dot(u3, L)); k += (1. - cob) * ceu * (exp(-h * 46.) * .95 + exp(-h * 11.) * .22 + exp(-h * 3.6) * .055) * dia2 * smoothstep(.62, .30, h);
  vec3 c = tom(k * 1.12 * forca);
  if (anel.y > 0.) { float zr = -(an.x * q.x + an.y * q.y) / an.z, ro = length(vec3(q, zr)), x = (ro - anel.x) / (anel.y - anel.x); float zs = r < 1. ? sqrt(1. - r * r) : -9.; if (x > 0. && x < 1. && (r > 1. || zr > zs)) { float D = dens(x); vec3 P = vec3(q, zr); float b = dot(P, L), som = b < 0. ? smoothstep(.96, 1.04, length(P - L * b)) : 1.; vec3 a = tom(mix(a0, a1, rd(vec3(x * 22., 7., 1.))) * luz * 1.05 * som * forca); float al = D * .86; c = mix(c, a, al); A = max(A, al); } }
  float v = livre(); o = vec4(c * alfa * mix(.15, 1., v), A * alfa);
}`;

// a estrela da casa. aceso: 1 é o sol inteiro, 0 é o eclipse
export const SOL = V + `in vec2 q; out vec4 o; uniform float aceso, tempo, px, alfa; uniform vec3 c1, c2;` + RUIDO + COMUM + `
void main() {
  float r = length(q), a = atan(q.y, q.x), e = max(r - 1., 0.), disco = smoothstep(1. + px, 1. - px, r); vec3 d = vec3(cos(a), sin(a), 0.), k = vec3(0.);
  if (r > 1. - px) { float lon = fb(vec3(d.xy * 2.1, tempo * .10)), fil = fb(vec3(d.xy * 11., tempo * .16 - e * .8)), fin = rd(vec3(d.xy * 40., e * 1.4 - tempo * .3)), raio = pow(lon, 2.2) * 3.2 + .22; float co = exp(-e / (.16 + raio * .42)) * (.35 + 1.1 * pow(fil, 1.6) * 1.7) * (.7 + .55 * fin);
    k = mix(c1, c2, exp(-e * 4.2)) * co * mix(1.35, .62, aceso) + c1 * mix(.16, .11, aceso) / (1. + e * e * 9.); float prot = smoothstep(.60, .82, fb(vec3(d.xy * 5.2, 3. + tempo * .05))) * exp(-e * 21.) * (.5 + rd(vec3(q * 15., tempo * .5))); k += vec3(1., .26, .10) * prot * 6.; k += mix(c2, vec3(1., .93, .84), .55) * exp(-pow(e / .016, 1.15)) * mix(5., 2.2, aceso); k *= smoothstep(2.35, 1.3, r); }
  vec3 s = vec3(0.); if (aceso > 0. && r < 1. + px) { float z = sqrt(max(0., 1. - r * r)), w = tempo * .03; vec3 n = vec3(q, z), l = vec3(n.x * cos(w) + n.z * sin(w), n.y, n.z * cos(w) - n.x * sin(w)); float g = fb(l * 2.4 + 3.), f = fb(l * 8. + g * 3.4 + tempo * .05), v = rd(l * 46. + tempo * .3), t = .06 + g * .42 + f * .66 + (v - .5) * .10;
    s = mix(vec3(.10, .005, .003), vec3(.62, .040, .016), smoothstep(.24, .58, t)); s = mix(s, vec3(1.25, .30, .085), smoothstep(.60, .92, t)); s *= .22 + .86 * pow(z, .7); s += vec3(1.1, .16, .06) * pow(1. - z, 4.) * .75; s *= aceso; }
  k = mix(k, s + c1 * (1. - aceso) * pow(r, 14.) * .05, disco); o = vec4(tom(k * forca) * alfa * mix(.34, 1., livre()), disco * alfa); }`;

export const GALAXIA = V + `in vec2 q; out vec4 o; uniform sampler2D A; uniform mat3 G; uniform float tempo, alfa;` + COMUM + `
void main() {
  vec3 s = vec3(0.); vec3 n = G[1]; vec3 T = vec3(1.); float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); for (int i = 0; i < 6; i++) { float h = (3. - float(i) - g) * .0085; float z = (h - n.x * q.x - n.y * q.y) / n.z; vec3 l = vec3(q, z) * G; float r = length(l.xz); if (r > 1.1) continue; vec4 m = textureLod(A, l.xz / 1.12 * .5 + .5, .7);
    vec3 e = mix(vec3(1., .52, .24), vec3(.50, .44, .86), smoothstep(.10, .62, r)) * m.r * .62 + vec3(.16, .38, 1.) * m.b * .95 + vec3(1., .10, .26) * m.a * 1.5 + vec3(1., .60, .28) * exp(-r * r * 90.) * .9; s += T * e * .20; T *= exp(-m.g * 1. * vec3(.55, .85, 1.25)); }
  s += vec3(1., .62, .34) * exp(-dot(q, q) * 40.) * .26 + vec3(.20, .16, .5) * exp(-dot(q, q) * 3.4) * .06; s *= smoothstep(1.12, .8, length(q)); o = vec4(tom(s * forca) * alfa * mix(.34, 1., livre()), 0.); }`;
