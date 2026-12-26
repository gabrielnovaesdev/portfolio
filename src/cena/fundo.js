// Fundo: o espaço da entrada continua atrás da página inteira, preso à janela. O topo, os projetos, os motivos e o final são aberturas
// para ele; as outras seções passam por cima como folhas opacas. Cada projeto tem o seu mundo: trocar de projeto é viajar até ele.
// Os mundos ficam parados em um trilho, um por parada, e só a câmera anda. Por isso a ordem entre eles nunca muda, no máximo dois aparecem
// juntos e um passa na frente do outro, nunca por dentro. Trocar no meio de uma viagem só muda o destino: quem já está à vista fica onde
// está. Um só canvas, sem biblioteca; os mapas dos planetas são os arquivos da entrada, que o navegador já tem.
import { $, asset, clamp, env, mix, rgb, smooth, spring } from '../env.js';
import { CASA, PROJECTS } from '../data.js';
import * as G from './fundo-luz.js';

const lin = (h) => rgb(h).map((v) => v ** 2.2), nor = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
// colunas: os eixos do mundo vistos pela câmera
const gira = (ry, rz, rx = 0) => { const a = Math.cos(ry), b = Math.sin(ry), c = Math.cos(rz), d = Math.sin(rz), e = Math.cos(rx), f = Math.sin(rx), Y = [[a, 0, b], [0, 1, 0], [-b, 0, a]], Z = [[c, -d, 0], [d, c, 0], [0, 0, 1]], X = [[1, 0, 0], [0, e, -f], [0, f, e]], x = (p, q) => p.map((l) => [0, 1, 2].map((j) => l[0] * q[0][j] + l[1] * q[1][j] + l[2] * q[2][j])), m = x(X, x(Z, Y)); return [m[0][0], m[1][0], m[2][0], m[0][1], m[1][1], m[2][1], m[0][2], m[1][2], m[2][2]]; };

// cor e luz vêm do projeto. mapa: superfície; dados e mar: relevo, nuvens, água; tinta: as três cores que substituem as do mapa; brilho:
// quanto clarear o mapa antes de tingir; L: de onde vem a luz; giro: rosto inicial e inclinação; tam: tamanho em relação aos outros; sala: cor do
// céu, se não for a do projeto; lua: distância e raio (em raios do mundo), velocidade e as duas inclinações da volta;
// anelCor: cores dos anéis, se não forem as do mundo
const MUNDOS = {
  casa: { ...CASA, sol: 1 }, fim: { cor: '#a8231a', luz: '#ff8f74', sol: 0 }, estudio: { cor: '#26356e', luz: '#ff9d86', galaxia: 1, tam: 1.5 },
  hubclass: { mapa: 'hubclass', ceu: '#4a78ff', L: [-.55, .66, .42], giro: [3.3, .30], vira: .016, sol2: [1.15, 1.15, 1.25] },
  rosazul: { mapa: 'rosazul', dados: 'rosazul-d', mar: 'rosazul-mar', ceu: '#5cbcff', L: [.52, .66, .46], giro: [4.1, -.28], vira: .012, sol2: [1.2, 1.14, 1.08], tipo: [1, 1, 1, 0] },
  pizzaria: { mapa: 'pizzaria', dados: 'pizzaria-d', ceu: '#ff5a1e', L: [-.60, .66, .20], giro: [1.2, .2], vira: .012, sol2: [1.35, 1.1, .95], tipo: [1.1, 1, 0, 1] },
  jefinho: { mapa: 'jefinho', ceu: '#ffb050', L: [.58, .64, .40], giro: [2.2, .16], vira: .016, sol2: [1.2, 1.08, .92], anel: [1.38, 2.35], eixo: [.40, .30], tam: .84, tinta: ['#b98a4c', '#f3dcae', '#ffffff'] },
  bmw: { mapa: 'hubclass', ceu: '#4fe0a6', L: [-.62, .60, .36], giro: [.9, -.34], vira: .026, tinta: ['#01100b', '#157a58', '#d3ffe9'], brilho: 1.7 },
  monolito: { mapa: 'pizzaria', dados: 'pizzaria-d', ceu: '#ffbe85', L: [.70, .52, .26], giro: [2.6, .12], vira: .008, tipo: [1.3, 1, 0, 0], tinta: ['#3a1c0c', '#c47f47', '#ffe2ba'], brilho: 13 },
  novaestore: { mapa: 'jefinho', ceu: '#9a7bff', L: [-.58, .62, .40], giro: [5.1, .42], vira: .020, tinta: ['#0c0436', '#5a34e6', '#efe4ff'], brilho: 1.5 },
  // a Órbita faz jus ao nome: um gigante de gelo prateado, anéis largos quase em pé e uma lua dando a volta
  orbita: { mapa: 'jefinho', ceu: '#a9d0ff', L: [-.50, .70, .50], giro: [.8, -.62], vira: .020, sol2: [1.18, 1.22, 1.34], tinta: ['#1d2c44', '#7f9cc4', '#ffffff'], brilho: 1.7, anel: [1.30, 2.02], eixo: [-.86, .34], anelCor: ['#8299bd', '#e2edff'], tam: 1, sala: '#374f78', lua: [1.24, .105, .30, 1.22, .46] },
  nebula: { nuvem: 1 },
};
for (const p of PROJECTS) Object.assign(MUNDOS[p.slug], { cor: MUNDOS[p.slug].sala || p.cor, luz: p.luz });
const ORDEM = ['casa', 'hubclass', 'rosazul', 'pizzaria', 'jefinho', 'bmw', 'monolito', 'novaestore', 'orbita', 'nebula', 'estudio', 'fim'];
for (const k of ORDEM) { const m = MUNDOS[k]; m.k = k; m.C = lin(m.cor); m.U = lin(m.luz); if (m.mapa) { m.usa = [m.mapa, m.dados, m.mar].filter(Boolean); m.A = lin(m.ceu); m.N = nor(m.L); m.T = (m.tinta || ['#000000', '#000000', '#000000']).map(lin); m.S = m.sol2 || [1.2, 1.15, 1.1]; if (m.anel) { const g = gira(0, m.eixo[0], m.eixo[1]); m.E = g.slice(3, 6); m.AC = m.anelCor ? m.anelCor.map(lin) : m.T; } if (m.lua) { const g = gira(0, m.lua[3], m.lua[4]); m.O = [g.slice(0, 3), g.slice(6, 9)]; } } }
const FUGA = [.5, .47], VE = .06, FORA = .8;                    // de onde os mundos chegam; a partir de que distância aparecem; em que ponto da passagem já saíram da tela

export function createFundo({ frozen }) {
  const el = $('[data-fundo]'), cv = $('canvas', el), S = { on: false };
  const C = [0, 1, 2].map((i) => spring(MUNDOS.casa.C[i], 3.6)), L = [0, 1, 2].map((i) => spring(MUNDOS.casa.U[i], 3.6)), fx = spring(.68, 3.2), fy = spring(.44, 3.2), cx = spring(.16, 11), cy = spring(.5, 11), cw = spring(.30, 11), ch = spring(.8, 11), ck = spring(.8, 11), fo = spring(1, 4), so = spring(0, 6), nu = spring(0, 3), ti = spring(0, 4), cam = spring(0, 2.8), ox = spring(0, 4), oy = spring(0, 4);
  const todas = [...C, ...L, fx, fy, cx, cy, cw, ch, ck, fo, so, nu, ti, cam, ox, oy];
  let gl = null, P = {}, key = 'casa', fase = 0, escala = 1, lento = 0, quadros = 0, dirty = true, pulo = 0, oculto = false, rolou = 0, rolagem = 0, W = 2, H = 2, vaos = null, nevoa = null, galaxia = null, par = null, celular = false;
  // no: parada do mundo no trilho; x, y, r: o lugar dele na tela quando a câmera chega; lado: por onde ele sai (-1 esquerda, 1 direita); preso: acompanha a rolagem
  const parada = (m, no) => ({ m, no, x: spring(.68, 3.2), y: spring(.44, 3.2), r: spring(.36, 3.2), a: spring(1, 5), lado: 1, novo: true, preso: false }), perto = (w) => cam.v - w.no + 1;   // perto: 0 longe, 1 em cena, 2 já passou
  // quem passa pela câmera sai pelo lado oposto ao do texto da próxima cena; se o texto ocupa a largura toda, pela margem mais próxima
  const saida = (x, c) => c && Math.abs(c[0] - .5) > .15 ? (c[0] < .5 ? 1 : -1) : x < .5 ? -1 : 1;
  let alvo = parada(MUNDOS.casa, 0), trilho = [alvo]; const tex = {}, pedidos = {}, fila = [];

  function monta() {
    if (!env.gl || gl) return; gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return; celular = document.documentElement.clientWidth < 700;
    par = gl.getExtension('KHR_parallel_shader_compile'); const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    for (const [n, v, f] of [['mapaN', G.TELA, G.MAPA_NEVOA], ['ceu', G.TELA, G.CEU], ['estrela', G.ESTRELA_V, G.ESTRELA], ['sol', G.CORPO_V, G.SOL], ['mundo', G.CORPO_V, G.MUNDO], ['mapaG', G.TELA, G.MAPA_GALAXIA], ['galaxia', G.CORPO_V, G.GALAXIA]]) { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); P[n] = { p, u: null }; }
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); S.on = false; gl = null; cv.classList.remove('on'); });
    // espera a placa compilar sem travar a página; até lá, o céu em CSS
    const pronto = () => {
      if (!gl) return; if (!['mapaN', 'ceu', 'estrela', 'sol'].every(feito)) return setTimeout(pronto, 30);
      try {
        // cubo de sorteios do ruído, sempre na unidade 7
        { let s = 99; const d = new Uint8Array(262144); for (let i = 0; i < d.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = s >>> 24; } gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_3D, gl.createTexture()); gl.texStorage3D(gl.TEXTURE_3D, 1, gl.R8, 64, 64, 64); gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, 0, 64, 64, 64, gl.RED, gl.UNSIGNED_BYTE, d); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT], [gl.TEXTURE_WRAP_R, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_3D, a, b); gl.activeTexture(gl.TEXTURE0); }
        const n = celular ? 230 : 520, d = new Float32Array(n * 4); let s = 5; for (let i = 0; i < d.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = s / 4294967296; }
        vaos = { vazio: gl.createVertexArray(), estrelas: gl.createVertexArray(), n }; gl.bindVertexArray(vaos.estrelas); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(0, 1);
        nevoa = assa('mapaN', 1024, 512, true); S.on = true; measure(); pede(MUNDOS[key]);
      } catch (e) { console.info('Fundo parado:', e.message); gl = null; }
    }; pronto();
  }
  const feito = (n) => !par || gl.getProgramParameter(P[n].p, par.COMPLETION_STATUS_KHR);
  const usa = (n, us) => { const g = P[n]; if (!g.u) { if (!gl.getProgramParameter(g.p, gl.LINK_STATUS)) throw new Error(n + ' ' + (gl.getProgramInfoLog(g.p) || gl.getShaderInfoLog(gl.getAttachedShaders(g.p)[1]))); g.u = {}; for (let i = gl.getProgramParameter(g.p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const a = gl.getActiveUniform(g.p, i); g.u[a.name] = [gl.getUniformLocation(g.p, a.name), a.type]; } gl.useProgram(g.p); if (g.u.N3) gl.uniform1i(g.u.N3[0], 7); } gl.useProgram(g.p); let t = 0;
    for (const k in us) { const l = g.u[k]; if (!l) continue; const v = us[k]; switch (l[1]) { case gl.FLOAT: gl.uniform1f(l[0], v); break; case gl.FLOAT_VEC2: gl.uniform2fv(l[0], v); break; case gl.FLOAT_VEC3: gl.uniform3fv(l[0], v); break; case gl.FLOAT_VEC4: gl.uniform4fv(l[0], v); break; case gl.FLOAT_MAT3: gl.uniformMatrix3fv(l[0], false, v); break; default: gl.activeTexture(gl.TEXTURE0 + t); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(l[0], t++); } } };
  const nova = (w, h, f, roda) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, f, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, roda ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  // desenhos que não mudam (névoa e galáxia vista de cima) são feitos uma vez e viram textura
  function assa(n, w, h, roda) { const t = nova(w, h, gl.RGBA8, roda), b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.bindVertexArray(vaos.vazio); usa(n, {}); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(b); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); dirty = true; return t; }
  // mapa de um planeta: decodificado fora da página e enviado para a placa em faixas, uma por quadro
  function pede(m) {
    if (!S.on || env.saveData) return Promise.resolve(); if (m.galaxia) { if (!galaxia && !pedidos.g) { pedidos.g = 1; const f = () => { if (!gl) return; if (!feito('mapaG')) return setTimeout(f, 60); fila.push(() => { galaxia = assa('mapaG', celular ? 768 : 1280, celular ? 768 : 1280); }); }; f(); } return Promise.resolve(); }
    return Promise.all((m.usa || []).map((n) => (pedidos[n] ||= (async () => {
      const im = await createImageBitmap(await (await fetch(asset(`entrada/${n}${celular ? '-m' : ''}.webp`))).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), cinza = /-(d|mar)$/.test(n), w = im.width, h = im.height; let t = null;
      await new Promise((ok) => { for (let y = 0; y < h; y += 128) fila.push(() => { t ||= nova(w, h, cinza ? gl.R8 : gl.SRGB8_ALPHA8, true); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); const f = cinza ? gl.RED : gl.RGBA; gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, Math.min(128, h - y), f, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); }); fila.push(() => { gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); tex[n] = { t, w }; im.close(); dirty = true; ok(); }); });
    })().catch((e) => { delete pedidos[n]; console.info('Mundo sem mapa:', n, e.message); }))));
  }
  function measure() { if (!S.on) return; const w = el.clientWidth, h = el.clientHeight, k = Math.min(devicePixelRatio || 1, env.stage ? 1 : 1.25) * escala; W = Math.max(2, Math.round(w * k)); H = Math.max(2, Math.round(h * k)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } dirty = true; }

  function corpo(w, base) {
    const { m } = w, v = perto(w); if (m.nuvem || v <= VE || v >= 2) return; if (m.mapa ? !(m.usa.every((n) => tex[n]) && feito('mundo')) : m.galaxia ? !(galaxia && feito('galaxia')) : 0) { w.a.v = 0; return; }
    const meia = m.sol !== undefined ? 2.4 : m.galaxia ? 1.12 : m.anel ? Math.max(1.64, m.anel[1] + .02) : 1.64, q = Math.max(0, v - 1), s = v < 1 ? 1 / (1 + (1 - v) * 7) : 1 / (1 - q * .55), R = w.r.v * H * s * (m.tam || 1);
    // quem chega cresce a partir do fundo; quem sai passa ao lado da câmera, inteiro, até deixar a tela
    const sai = clamp(q / FORA) ** 1.7 * ((w.lado > 0 ? 1 - w.x.v : w.x.v) + meia * R / W), k = Math.min(1, s), x = FUGA[0] + (w.x.v - FUGA[0]) * k + w.lado * sai, y = FUGA[1] + (w.y.v - FUGA[1]) * k + q * q * .10;
    const al = Math.min(1, w.a.v) * smooth(VE, .34, v) * (m.galaxia ? 1 - smooth(.2, .75, q) : 1); if (al < .004 || R < 2 || Math.abs(x - .5) * W > W / 2 + meia * R || Math.abs(y - .5) * H > H / 2 + meia * R) return;
    // quem vai embora entra na sombra: não disputa atenção com quem chega nem com o texto por onde passa
    const px = 1.1 / R, us = { ...base, forca: base.forca * (1 - .62 * smooth(0, .42, q)), centro: [x * W, y * H], raio: R, meia: [meia, m.anel ? Math.max(1.64, meia * .8) : meia], px, alfa: al, tempo: fase };
    if (m.sol !== undefined) usa('sol', { ...us, aceso: m.sol, c1: m.sol ? lin('#c22a1c') : C1, c2: C2 });
    else if (m.galaxia) usa('galaxia', { ...us, A: galaxia, G: gira(fase * .012, .30, .98) });
    else {
      const c = tex[m.mapa], corpos = [{ ...us, cor: c.t, larg: c.w, dados: (tex[m.dados] || c).t, mar: (tex[m.mar] || c).t, G: gira(m.giro[0] + fase * m.vira, m.giro[1], .10), L: m.N, luz: m.S, ceu: m.A, t0: m.T[0], t1: m.T[1], t2: m.T[2], a0: (m.AC || m.T)[0], a1: (m.AC || m.T)[1], an: m.E || [0, 1, .01], tipo: m.tipo || [0, 0, 0, 0], anel: m.anel || [0, 0], tinge: m.brilho || 0 }];
      // na metade de trás da volta a lua é desenhada antes do mundo; na da frente, depois
      if (m.lua) { const [d, l, vel] = m.lua, g = fase * vel + 2.2, e = [0, 1, 2].map((i) => (m.O[0][i] * Math.cos(g) + m.O[1][i] * Math.sin(g)) * d), Rl = R * l; if (Rl > 1.5) corpos[e[2] < 0 ? 'unshift' : 'push']({ ...corpos[0], centro: [(x * W + e[0] * R), (y * H - e[1] * R)], raio: Rl, meia: [1.3, 1.3], px: 1.1 / Rl, G: gira(g, .2), an: [0, 1, .01], anel: [0, 0], tinge: 1.5, t0: LUA[0], t1: LUA[1], t2: LUA[2] }); }
      for (const u of corpos) { usa('mundo', u); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } return;
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  const LUA = ['#33363d', '#8b8f99', '#e6e8ee'].map(lin), C1 = lin('#c22a1c'), C2 = lin('#ff8a55');
  return {
    monta, measure, get key() { return key; },
    // viaja até o mundo de um projeto. sentido: 1 vai em frente, -1 volta; sem ele, vale a ordem da página
    veste(k, sentido) {
      if (k === key || !MUNDOS[k]) return; const d = sentido || (ORDEM.indexOf(k) > ORDEM.indexOf(key) ? 1 : -1), m = MUNDOS[k], a = trilho.find((w) => w.m === m), v = a ? perto(a) : 0; key = k;
      // à vista: a câmera volta até ele. Fora de vista: ocupa a parada livre mais próxima naquele sentido, sem tocar em quem está à vista
      if (a && v > VE && v < 2 - VE) alvo = a; else { const no = d > 0 ? Math.ceil(cam.v + 1 - VE) : Math.floor(cam.v - 1 + VE); trilho = trilho.filter((w) => w !== a && w.no !== no); trilho.push(alvo = parada(m, no)); } cam.to = alvo.no;
      C.forEach((s, i) => { s.to = m.C[i]; }); L.forEach((s, i) => { s.to = m.U[i]; }); nu.to = m.nuvem || 0; el.style.setProperty('--sala', m.cor); if (S.on) pede(m); if (env.reduced || oculto) assenta(); dirty = true;
    },
    // x, y: centro do mundo; r: raio em alturas de tela; calma: [x, y, meia largura, meia altura, quanto] da área de texto; titulo: sombra no alto, à esquerda;
    // gruda: o mundo acompanha a rolagem na hora, preso ao que está na frente dele
    mira({ x, y, r, calma, forca = 1, titulo = 0, gruda = false }) {
      const w = alvo; w.preso = gruda; w.x.to = x; if (gruda && w.y.to !== y) dirty = true; w.y.to = y; if (r) w.r.to = r; if (w.novo) { w.novo = false; w.posto = true; [w.x, w.y, w.r].forEach((s) => s.jump(s.to)); if (perto(w) > 1) w.lado = saida(x, calma); }
      for (const o of trilho) if (perto(o) < 1.02) o.lado = saida(o.x.v, calma);          // decidido antes de o mundo sair do lugar; depois disso não muda
      ti.to = titulo; fx.to = x; fy.to = y; if (calma) [cx, cy, cw, ch, ck].forEach((s, i) => { s.to = calma[i]; }); fo.to = forca;
    },
    olha(x, y) { ox.to = x; oy.to = y; }, sobe(v, y = 0) { so.to = v; rolou += (y - rolagem) / innerHeight; rolagem = y; },
    clarao(v) { fo.v = v; dirty = true; },                       // um lampejo que volta sozinho à força normal
    // chegada da entrada: a estrela nasce no meio da tela, onde o eclipse explodiu, e vai para o seu lugar
    nasce() { const w = alvo; w.novo = false; [[fx, .5], [fy, .5], [w.x, .5], [w.y, .5], [w.r, .27]].forEach(([s, v]) => { s.v = v; s.s = 0; }); fo.v = 2.2; dirty = true; },
    // com a página parada (ou durante a entrada): deixa todos os mundos na placa, um por vez
    async prepara(livre = () => true) { for (const k of ORDEM) { while (!livre()) await new Promise((r) => setTimeout(r, 300)); while (gl && !S.on) await new Promise((r) => setTimeout(r, 100)); await pede(MUNDOS[k]); } },
    step(dt, on) {
      if (on === oculto) { oculto = !on; el.classList.toggle('fora', oculto); if (on) { assenta(); dirty = true; } } if (!S.on || !on) rolou = 0; if (!S.on) return; if (fila.length) fila.shift()(); if (!on) { lento = quadros = 0; return; }
      const anda = !frozen() && !env.reduced, mexe = todas.some((s) => Math.abs(s.to - s.v) > .0012 || Math.abs(s.s) > .002) || trilho.some((w) => [w.x, w.y, w.r].some((s) => Math.abs(s.to - s.v) > .0012 || Math.abs(s.s) > .002) || w.a.v > 0 && w.a.v < .998); if (!mexe) todas.forEach((s) => s.jump(s.to)); if (!anda && !mexe && !dirty) return; if (env.reduced) assenta();
      // celular: 30 quadros por segundo bastam para um fundo, a menos que a câmera esteja viajando
      if (!env.stage && !mexe && !dirty && (pulo += dt) < .03) return; const d = Math.max(dt, pulo), r = anda ? d : d * 4; pulo = 0; dirty = false; const antes = cam.v;
      todas.forEach((s) => s.step(r)); for (const w of trilho) { if (w.preso && !w.posto) { w.y.v -= rolou; if (w !== alvo) w.y.to -= rolou; } w.posto = false; w.x.step(r); w.y.step(r); w.r.step(r); w.a.to = 1; w.a.step(r); } rolou = 0;
      if (trilho.length > 1) trilho = trilho.filter((w) => w === alvo || perto(w) > VE && perto(w) < 2 - VE); if (anda) fase += d;
      desenha((cam.v - antes) / Math.max(r, .001));
      if (!cv.classList.contains('on')) cv.classList.add('on');
      // aparelho que não acompanha recebe menos pontos, não menos desenho
      if (++quadros > 20) { lento += dt > .024 ? 1 : 0; if (quadros > 80) { if (lento > 34 && escala > .5) { escala *= .72; measure(); } lento = 0; quadros = 21; } }
    },
  };
  function assenta() { todas.forEach((s) => s.jump(s.to)); trilho = [alvo]; [alvo.x, alvo.y, alvo.r].forEach((s) => s.jump(s.to)); alvo.a.jump(1); rolou = 0; }
  function desenha(rapidez) {
    const c = C.map((s) => s.v), l = L.map((s) => s.v), base = { tela: [W, H], calma: [cx.v, cy.v, cw.v, ch.v], quieta: ck.v, titulo: ti.v, forca: clamp(fo.v, 0, 2.4) }; gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.bindVertexArray(vaos.vazio);
    usa('ceu', { ...base, A: nevoa, cor: c, luz: l, foco: [fx.v, 1 - fy.v], desvio: [cam.v * .071 + ox.v * .006 + fase * .0006, so.v * .18 - oy.v * .006], nuvem: nu.v }); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(vaos.estrelas); usa('estrela', { ...base, asp: W / H, viagem: cam.v * 6.4 + fase * .02, rapidez: clamp(Math.abs(rapidez) * .19, 0, .9), px: 1.05 / H * (celular ? 1.5 : 1.25), tempo: fase, olho: [ox.v * .10, -oy.v * .07 - so.v * .9], luz: l }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, vaos.n);
    gl.bindVertexArray(vaos.vazio); for (const w of [...trilho].sort((a, b) => b.no - a.no)) corpo(w, base);
  }
}
