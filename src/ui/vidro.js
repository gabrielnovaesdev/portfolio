// Vidro líquido do menu. A óptica (dobra da borda, separação de cores e desfoque) segue o código gerado em amirmushich.com/lab/liquid-glass,
// com refração 90, dispersão 60 e desfoque 9. Lá a lente curva uma imagem num canvas; aqui a mesma conta vira um mapa de deslocamento, e o
// navegador curva a página de verdade que está atrás. Só o Chromium aceita esse filtro no fundo: nos outros fica o vidro com desfoque (CSS).
const BEND = .9, SPLIT = .6, BLUR = 9, NS = 'http://www.w3.org/2000/svg';
export const curva = !!navigator.userAgentData?.brands?.some((b) => /Chromium/.test(b.brand));

function mapa(w, h, r) {
  const k = 2, W = Math.ceil(w / k), H = Math.ceil(h / k), hx = w / 2, hy = h / 2, s = Math.min(hx / 141.5, hy / 194.5), max = 77.75 * s * BEND;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
  const eixo = (p, half) => { const t = Math.max((half - Math.abs(p)) / s, 0); return [Math.max(1 - t / 107, 0) ** 4.44, Math.exp(-t / 34) * Math.min(1, Math.max(0, (95 - t) / 44)) ** 1.6]; };
  for (let j = 0, o = 0; j < H; j++) for (let i = 0; i < W; i++, o += 4) {
    const x = (i + .5) * k - hx, y = (j + .5) * k - hy, [ux, wx] = eixo(x, hx), [uy, wy] = eixo(y, hy), l = (ux ** 2.55 + uy ** 2.55) ** (1 / 2.55) * max / Math.sqrt(wx * wx + wy * wy + 1e-9);
    d[o] = 127.5 - Math.sign(x) * wx * l / max * 127.5; d[o + 1] = 127.5 - Math.sign(y) * wy * l / max * 127.5; d[o + 2] = 0; d[o + 3] = 255;
  }
  g.putImageData(im, 0, 0); return { url: c.toDataURL(), max };
}
const no = (t, a, dentro) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); dentro.append(e); return e; };
let feito = '';
export function lente(w, h, r) {
  if (!curva || !w || feito === `${w}x${h}`) return; feito = `${w}x${h}`; const { url, max } = mapa(w, h, r);
  document.getElementById('lente')?.closest('svg').remove(); const svg = no('svg', { width: 0, height: 0, 'aria-hidden': 'true', class: 'sprite' }, document.body);
  const f = no('filter', { id: 'lente', x: 0, y: 0, width: w, height: h, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' }, svg);
  no('feImage', { href: url, x: 0, y: 0, width: w, height: h, preserveAspectRatio: 'none', result: 'm' }, f); no('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: BLUR, edgeMode: 'duplicate', result: 'b' }, f);
  // vermelho dobra um pouco mais e azul um pouco menos: a borda abre em cor, como no gerador (0,032 da dobra por canal)
  [['r', 1, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0'], ['g', 0, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0'], ['a', -1, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0']].forEach(([n, lado, values]) => {
    no('feDisplacementMap', { in: 'b', in2: 'm', scale: 2 * max * (1 + lado * SPLIT * .032 * 3), xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' + n }, f); no('feColorMatrix', { in: 'd' + n, values, result: n }, f);
  });
  no('feBlend', { in: 'r', in2: 'g', mode: 'screen', result: 'rg' }, f); no('feBlend', { in: 'rg', in2: 'a', mode: 'screen' }, f);
}
