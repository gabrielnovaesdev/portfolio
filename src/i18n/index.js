// Idiomas: ?lang= > última escolha > navegador > português. A troca acontece sem recarregar nem recriar a página.
// data-t="chave" troca o texto; data-t-attr="aria-label:chave" troca atributos; data-n preenche {name}.
import pt from './pt.json';
import en from './en.json';
import es from './es.json';

const ALL = { pt, en, es }, HTML = { pt: 'pt-BR', en: 'en', es: 'es' }, OG = { pt: 'pt_BR', en: 'en_US', es: 'es_ES' }, KEY = 'gn-lang';
const pick = () => {
  const url = new URLSearchParams(location.search).get('lang'); if (ALL[url]) return url;
  try { const saved = localStorage.getItem(KEY); if (ALL[saved]) return saved; } catch {}
  return (navigator.languages || [navigator.language || '']).map((l) => l.slice(0, 2).toLowerCase()).find((l) => ALL[l]) || 'pt';
};
let lang = pick(); const listeners = new Set();
export const getLang = () => lang;
const find = (d, key) => d.t[key] ?? key.split('.').reduce((o, k) => o?.[k], d);
export const t = (key, vars = {}) => String(find(ALL[lang], key) ?? find(pt, key) ?? key).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
export const onLang = (fn) => { listeners.add(fn); fn(); };

function apply() {
  document.documentElement.lang = HTML[lang];
  for (const sel of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) document.querySelector(sel)?.setAttribute('content', t('meta.desc'));
  if (document.querySelector('[data-fundo]')) { document.title = t('meta.title'); for (const sel of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) document.querySelector(sel)?.setAttribute('content', t('meta.title')); }
  document.querySelector('meta[property="og:locale"]')?.setAttribute('content', OG[lang]);
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t, { name: el.dataset.n }); });
  document.querySelectorAll('[data-t-attr]').forEach((el) => el.dataset.tAttr.split(';').forEach((pair) => {
    const [attr, key] = pair.split(':'); el.setAttribute(attr, t(key, { name: el.dataset.n, n: el.dataset.n }));
  }));
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  listeners.forEach((fn) => fn());
}
export function setLang(next) {
  if (!ALL[next] || next === lang) return; lang = next;
  try { localStorage.setItem(KEY, next); } catch {}
  const url = new URL(location.href); if (url.searchParams.has('lang')) { url.searchParams.set('lang', next); history.replaceState(history.state, '', url); }
  apply();
}
export const initLang = () => { if (lang !== 'pt') apply(); else { document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === 'pt'))); } };
