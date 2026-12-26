// A viagem da entrada: relógio, carregamento e avisos. O que se vê está em universo.js. Não toca na página: recebe recados e avisa o que
// aconteceu. Roda em um worker (entrada-worker.js), para que montar o site atrás dela não custe nenhum quadro; onde não há WebGL em worker,
// roda na própria página.
import { criaUniverso, TEMPO, MUNDOS } from './universo.js';

const clamp = (v) => Math.min(1, Math.max(0, v)), smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const ABRE = ['mapaN', 'final', 'desce', 'sobe', 'ceu', 'estrela', 'risco'], CURTA = 10.12, PULO = 11.05;   // PULO: onde a viagem cai quando a pessoa pula
// até onde a viagem pode ir sem cada coisa: ela desacelera e espera, nunca mostra um mundo pela metade
const PORTAO = [[2.9, 0], [5.1, 1], [6.6, 2], [8.1, 3]], SITE = 11.2, FREIO = .4, PACIENCIA = 3.5;

export function cenaDaEntrada({ cv, w, h, dpr, leve, curta, base, avisa }) {
  let gl = null, u = null, fase = 'escuro', v = curta ? CURTA : 0, rel = 0, t = 0, ritmo = 1, espera = 0, luz = 0, k = 1, lento = 0, quadros = 0, site = false, salto = 0, faltou = false, mundo = -1, frase = true, avisou = 0, mx = 0, my = 0, ax = 0, ay = 0; const chegaram = [], corta = new AbortController();
  const mede = () => { const d = Math.min(dpr, leve ? 1.3 : 1.5) * k; cv.width = Math.round(w * d); cv.height = Math.round(h * d); }, falha = (m) => { if (fase === 'fim') return; fase = 'fim'; corta.abort(); avisa('falha', m); };
  // mapas na ordem em que aparecem, três por vez; cada um sobe para a placa em um quadro só dele
  async function baixa() {
    const pega = (n) => fetch(base + n, { signal: corta.signal, priority: 'high' }).then((r) => { if (!r.ok) throw new Error(n + ' ' + r.status); return r; });
    const modelos = async () => { let r = await pega('modelos.bin'), b = await r.arrayBuffer(); if (new Uint8Array(b, 0, 2)[0] === 31) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); chegaram.push(() => u.modelos(b)); };
    const mapa = async (n) => { const im = await createImageBitmap(await (await pega(n + (leve ? '-m' : '') + '.webp')).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); chegaram.push(() => u.imagem(n, im)); };
    const fila = [() => modelos().catch(() => u.semModelos()), ...MUNDOS.flatMap((m) => m.usa).map((n) => () => mapa(n))], vai = async () => { while (fila.length) await fila.shift()(); }; await Promise.all([vai(), vai(), vai()]);   // sem os modelos, a viagem segue sem rochas e sem sonda
  }
  const pula = () => { if (fase === 'escuro') { faltou = true; return; } if (fase !== 'ar' || salto || v > PULO) return; salto = 1; corta.abort(); avisa('cheio'); };
  try {
    gl = cv.getContext('webgl2', { alpha: true, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('sem WebGL2'); cv.addEventListener('webglcontextlost', () => falha('contexto perdido')); mede(); performance.mark('gl'); u = criaUniverso(gl, { leve, curta }); performance.mark('universo');
    if (curta) avisa('cheio'); else baixa().then(() => avisa('cheio'), (e) => { if (!corta.signal.aborted) { console.info('Entrada:', e.message); pula(); } });
  } catch (e) { queueMicrotask(() => falha(e.message)); }
  return {
    recebe(q, x) { if (q === 'site') site = true; else if (q === 'mede') { [w, h] = x; mede(); } else if (q === 'mira') [ax, ay] = x; else if (q === 'pula') { if (fase === 'ar') pula(); else if (fase === 'escuro') falha('pulada'); } },
    step(dt) {
      if (fase === 'fim') return false; t += dt;
      try {
        if (fase === 'escuro') { if (!u.pronto(...ABRE, ...(curta ? [] : ['mapaG', 'galaxia', 'galE']))) { if (t > 5) falha('demorou'); return true; } performance.mark('programas'); u.mapas(); fase = 'ar'; if (faltou) pula(); }
        // pular: a luz apaga por um instante e volta no eclipse, que abre o site
        if (salto === 1) { luz = Math.max(0, luz - dt / .16); if (!luz && u.pronto()) { salto = 2; v = PULO; rel += 3; ritmo = 1; } } else luz = Math.min(1, luz + dt / (salto || curta ? .3 : 1.1));
        const p = PORTAO.find(([a, i]) => v < a + .001 && !(u.tem(i) && u.pronto())), a = salto || curta || v > 8.2 ? (site && u.pronto() ? null : SITE) : p?.[0]; let alvo = salto ? 1.25 : 1 - .24 * TEMPO.mundos.reduce((s, x) => Math.max(s, smooth(.66, .3, Math.abs(v - x))), 0);   // em cada mundo a viagem desacelera, para dar tempo de ler
        if (a != null && v > a - FREIO) { alvo *= Math.max(0, (a - v) / FREIO); espera += dt; if (a !== SITE && espera > PACIENCIA) { espera = 0; pula(); } else if (a === SITE && espera > 9) { falha('site demorou'); return false; } } else espera = 0;
        ritmo += (alvo - ritmo) * Math.min(1, dt * (alvo < ritmo ? 30 : 5)); rel += dt; v += dt * ritmo; if (chegaram.length && u.pronto('junta')) chegaram.shift()(); else u.passo();
        const s = 1 - Math.exp(-dt * 3.2); mx += (ax - mx) * s; my += (ay - my) * s; u.pinta(v, { mx, my, rel, acende: luz * luz * (3 - 2 * luz) });
      } catch (e) { falha(e.message); return false; }
      if (!quadros) avisa('pano');
      if (frase && (v > TEMPO.frase || salto)) { frase = false; avisa('frase'); }
      const m = salto ? -1 : TEMPO.mundos.findIndex((x) => v > x - .64 && v < x + .60); if (m !== mundo) { mundo = m; avisa('mundo', m); }
      if (avisou < 1 && v > TEMPO.explode - .2) { avisou = 1; avisa('puxa'); } if (avisou < 2 && v > TEMPO.explode + 1.12) { avisou = 2; avisa('chega'); }
      if (v > TEMPO.fim) { fase = 'fim'; avisa('fim'); return false; }
      // aparelho que não acompanha recebe menos pontos, não menos cenas
      if (++quadros > 20 && k > .45) { lento += dt > .024 ? 1 : 0; if (quadros > 44) { if (lento > 11) { k *= .75; mede(); } lento = 0; quadros = 21; } }
      return true;
    },
    fecha() { corta.abort(); gl?.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
export const gira = (cena) => { let ant = 0; const f = (n) => { const dt = ant ? Math.min(.05, (n - ant) / 1000) : .001; ant = n; if (cena.step(dt)) requestAnimationFrame(f); }; requestAnimationFrame(f); };
