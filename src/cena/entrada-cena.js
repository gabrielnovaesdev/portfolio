// A entrada em si: luz, ondas de cor, tempos e puxada. Não toca na página: recebe recados e avisa o que aconteceu. Roda em um worker
// (entrada-worker.js), para que montar o site atrás do pano não custe nenhum quadro; onde não há WebGL em worker, roda na própria página.
import { abreTecido, pintaTecido } from './tecido.js';

const lin = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2), clamp = (v) => Math.min(1, Math.max(0, v)), smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const ESPERA = 2.4, APAGADA = 1.8, ONDA = 1;   // segundos: espera pelo arquivo do pano, espera máxima com a luz baixa e duração das ondas
// de onde nasce cada onda, em coordenadas do pano: sempre de uma borda, alternando o lado
const NASCE = [[.55, .30], [1.32, .62], [.62, .74], [1.22, .22], [.95, .86], [.5, .5], [1.3, .44]];

export function cenaDaEntrada({ cv, w, h, dpr, leve, curta, casa: CASA, dados, avisa }) {
  const [NO_AR, LIMITE, PASSO, FOLGA] = leve ? [1.15, 1.8, .19, .34] : [1.4, 2.2, .24, .4];   // mínimo e máximo no ar, intervalo das ondas, da última à puxada
  let gl = null, tec = null, pinta = null, fase = 'escuro', t = 0, ar = 0, s = 0, p = -1, ritmo = 1.25, k = 1, lento = 0, quadros = 0, emitiu = -9, emitidas = 0, casa = false, tudo = false, site = false, veio = false, base = [lin('#17161c'), lin('#c9cbe0')];
  const fila = [], ondas = [], mede = () => { const d = Math.min(dpr, leve ? 1.25 : 1.5) * k; cv.width = Math.round(w * d); cv.height = Math.round(h * d); };
  const onda = (c) => { const [x, y] = c === CASA ? [.35, 1.02] : NASCE[emitidas++ % NASCE.length]; ondas.push({ x, y, r: 0, f: 0, t: 0, cor: lin(c.cor), luz: lin(c.luz) }); emitiu = s; avisa('onda', c.nome); };
  const veste = () => { if (!casa) { casa = true; onda(CASA); } };
  const puxa = (rapido) => { if (fase !== 'ar') return; veste(); fase = 'puxa'; p = 0; if (rapido) ritmo = 1.6; avisa('puxa'); }, falha = (m) => { if (fase === 'fim') return; fase = 'fim'; avisa('falha', m); };
  (async () => {
    try {
      gl = cv.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' }); if (!gl) throw new Error('sem WebGL2'); cv.addEventListener('webglcontextlost', () => falha('contexto perdido')); mede();
      pinta = pintaTecido(gl, leve ? { MX: 130, MZ: 90 } : {}); const buf = await dados; if (fase === 'fim') return; tec = abreTecido(buf); pinta.veste(tec);
    } catch (e) { falha(e.message); }
  })();
  return {
    recebe(q, v) { if (q === 'cor') { if (!casa) fila.push(v); } else if (q === 'tudo') tudo = true; else if (q === 'site') site = true; else if (q === 'mede') { [w, h] = v; mede(); } else if (q === 'pula') { if (fase === 'ar') puxa(true); else if (fase === 'escuro') falha('pulada'); } },
    step(dt) {
      if (fase === 'fim') return false; t += dt;
      if (fase === 'escuro') { if (tec && pinta.pronto()) { fase = 'ar'; if (curta) { base = [lin(CASA.cor), lin(CASA.luz)]; casa = true; } } else { if (t > ESPERA) falha('demorou'); return true; } }
      // ar: tempo do pano no vento. s: tempo da luz, que só acende quando o site atrás do pano terminou o trabalho pesado
      ar += dt; if (site || ar > APAGADA || curta || fase !== 'ar') s += dt;
      if (fase === 'ar') {
        if (curta) { if (s > .42 && site) puxa(); } else {
          if (!casa && fila.length && s > .1 && s - emitiu > PASSO && ondas.length < 4) onda(fila.shift());
          if (!casa && site && ((s > NO_AR - .5 && tudo && !fila.length && s - emitiu > PASSO) || s > LIMITE - .4) && ondas.length < 5) veste();
          if (casa && s - emitiu > FOLGA) puxa();
        }
      } else p += dt * ritmo;
      for (const o of ondas) { o.t += dt; const u = Math.min(1, o.t / ONDA); o.r = 2.35 * u * (.45 + .55 * u); o.f = Math.min(1, u * 6) * (1 - u) * 1.5; }
      while (ondas.length && ondas[0].t >= ONDA) { const o = ondas.shift(); base = [o.cor, o.luz]; }
      if (!veio && p > 1.08) { veio = true; avisa('chega'); }
      if (p > 1.26) { fase = 'fim'; avisa('fim'); return false; }
      const a = w / h, v = curta ? 1 : smooth(-.2, 1.5, s), brasa = .16 * smooth(0, .5, ar);
      pinta.desenha({ s: ar * .8, p, fechado: p < 0, cor: base[0], luz: base[1], ondas, giro: .62, pe: [Math.min(.34, 240 / h), .66 * (p < 0 ? 1 : 1 - smooth(0, .3, p))], dist: 4.2, meia: a < 1 ? 1.5 : Math.min(1.22, 2.6 / a), acende: curta ? smooth(0, .3, s) : brasa + (1 - brasa) * smooth(0, .65, s), atras: curta ? .5 : .5 + 1.1 * (1 - smooth(.5, 1.5, s)),
        lampada: [-3.4 + 6 * v, .4 + 1.8 * v, -1.9 + .5 * v], sol: [(-2.4 + 3.8 * v) * Math.min(1, a), -.7 + 1.5 * v, -2] });
      if (quadros === 0) avisa('pano');
      // aparelho que não acompanha recebe menos pontos, não menos cenas
      if (++quadros > 6 && k > .5) { lento += dt > .026 ? 1 : 0; if (quadros > 24) { if (lento > 9) { k *= .66; mede(); } lento = 0; quadros = 7; } }
      return true;
    },
    fecha() { gl?.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
export const gira = (cena) => { let ant = 0; const f = (n) => { const dt = ant ? Math.min(.05, (n - ant) / 1000) : .001; ant = n; if (cena.step(dt)) requestAnimationFrame(f); }; requestAnimationFrame(f); };
