// Capacidades do aparelho e matemática de movimento.
const root = document.documentElement, params = new URLSearchParams(location.search);
const calm = matchMedia('(prefers-reduced-motion: reduce)'), fine = matchMedia('(hover: hover) and (pointer: fine)');
export const env = {
  get reduced() { return calm.matches; }, get fine() { return fine.matches; },
  saveData: !!navigator.connection?.saveData,
  gl: (() => { if (params.has('sem-gl')) return false; try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })(),
  stage: false,                                      // cena presa na rolagem: tela larga e alta, com movimento liberado
};
export const readStage = () => {
  const w = root.clientWidth, h = innerHeight;
  env.stage = w >= 1000 && h >= 560 && w / h > 1.2 && !calm.matches;
  root.classList.toggle('cena', env.stage); root.classList.toggle('calmo', calm.matches);
  return env.stage;
};
export const onCalm = (fn) => calm.addEventListener('change', fn);
export const asset = (p) => `${import.meta.env.BASE_URL}media/${p}`;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
export const ease = (k) => (k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
export const damp = (a, b, rate, dt) => mix(a, b, 1 - Math.exp(-rate * dt));
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
// Mola com amortecimento crítico: parte da velocidade atual, então pode ser interrompida e invertida sem tranco.
export const spring = (v = 0, w = 12) => ({
  v, to: v, s: 0,
  step(dt, f = w) { const x = this.v - this.to, e = Math.exp(-f * dt), k = this.s + f * x; this.v = this.to + (x + k * dt) * e; this.s = (this.s - f * k * dt) * e;   // f: rigidez deste passo, se for diferente
    if (Math.abs(this.v - this.to) < 1e-4 && Math.abs(this.s) < 1e-3) { this.v = this.to; this.s = 0; } return this.v; },
  jump(x) { this.v = this.to = x; this.s = 0; },
  get still() { return this.v === this.to && !this.s; },
});
// sala escura com a cor do projeto
export const tom = (c) => { const h = c.trim(), b = [12, 13, 17]; return '#' + [1, 3, 5].map((i, k) => Math.round(parseInt(h.slice(i, i + 2), 16) * .4 + b[k] * .6).toString(16).padStart(2, '0')).join(''); };   // em hexadecimal: color-mix no degradê fazia a placa compilar outro programa na rolagem
export const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
