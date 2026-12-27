// Janela de contato. Mesma integração do site publicado (Web3Forms), validação própria e proteção contra spam.
import { CONTACT, SERVICES } from '../data.js';
import { $, $$, env } from '../env.js';
import { getLang, onLang, t } from '../i18n/index.js';
const LIMIT = { gap: 60e3, perHour: 3, minFill: 3000, key: 'contact-sends' };

export function createContato({ lock }) {
  const modal = $('[data-modal]'), sheet = $('[data-modal-f]'), form = $('[data-form]'), status = $('[data-status]'), send = $('[data-enviar]'), chips = $('[data-fichas]'), label = $('.bt__t', send), ic = $('use', send);
  let openedAt = 0, back = null, mem = [], said = null, closing = 0, done = 0;
  const say = (key, kind = '', vars) => { said = key && { key, vars }; status.textContent = key ? t(key, vars) : ''; status.dataset.kind = kind; };
  const buttons = SERVICES.map((_, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => choose(i)); chips.append(b); return b; });
  const chosen = () => buttons.findIndex((b) => b.getAttribute('aria-pressed') === 'true');
  const errors = new Map();
  onLang(() => {
    const wa = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(t('wa.text'))}`; $$('[data-wa]').forEach((a) => { a.href = wa; });
    const i = chosen(); buttons.forEach((b, k) => { b.textContent = t(`services.${k}.title`); }); if (i >= 0) form.subject.value = t(`services.${i}.title`);
    if (said) status.textContent = t(said.key, said.vars); errors.forEach((key, el) => { note(el).textContent = t(key); });
  });
  function choose(i) { buttons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); form.subject.value = t(`services.${i}.title`); mark(form.subject); }
  form.subject.addEventListener('input', (e) => { if (e.isTrusted) buttons.forEach((b) => b.setAttribute('aria-pressed', 'false')); });

  function open(from, service) {
    clearTimeout(closing); closing = 0; if (!modal.open) { back = from || document.activeElement; modal.showModal(); lock('modal', true); openedAt = Date.now(); sheet.scrollTop = 0; } if (said?.key === 'form.ok') { say(null); reset(); }
    if (service != null) choose(service); modal.style.removeProperty('--puxa'); void sheet.offsetWidth; modal.classList.add('aberto');   // a posição inicial é calculada antes: a primeira abertura também anima
    const first = service != null ? form.elements.namedItem('name') : buttons[0]; if (env.fine) first.focus({ preventScroll: true }); else $('[data-modal-fechar]').focus({ preventScroll: true });
  }
  // só fecha de fato quando a folha terminou de sair; reabrir no meio inverte o movimento de onde ele está
  const fim = () => { clearTimeout(closing); closing = 0; if (modal.classList.contains('aberto')) return; modal.close(); lock('modal', false); back?.focus?.({ preventScroll: true }); };
  function close() { if (closing || !modal.open) return; modal.classList.remove('aberto', 'puxando'); closing = setTimeout(fim, env.reduced ? 0 : 1400); }
  sheet.addEventListener('transitionend', (e) => { if (e.target === sheet && e.propertyName === 'transform' && closing) fim(); });
  // celular: arrastar o topo da folha para baixo fecha; solto no meio, volta
  let puxa = null; const alca = [$('[data-puxa]'), $('header', sheet)];
  alca.forEach((a) => { a.addEventListener('pointerdown', (e) => { if (e.target.closest('button') || innerWidth >= 700) return; puxa = { y: e.clientY, t: e.timeStamp, d: 0, v: 0 }; a.setPointerCapture(e.pointerId); });
    a.addEventListener('pointermove', (e) => { if (!puxa) return; const d = e.clientY - puxa.y, n = d > 0 ? d : d * .12; puxa.v = (n - puxa.d) / Math.max(1, e.timeStamp - puxa.t); puxa.d = n; puxa.t = e.timeStamp; modal.classList.add('puxando'); modal.style.setProperty('--puxa', n.toFixed(1) + 'px'); });
    for (const ev of ['pointerup', 'pointercancel']) a.addEventListener(ev, () => { if (!puxa) return; const { d, v } = puxa; puxa = null; modal.classList.remove('puxando'); void sheet.offsetWidth; if (d > 130 || v > .6) close(); else modal.style.setProperty('--puxa', '0px'); }); });
  modal.addEventListener('cancel', (e) => { e.preventDefault(); close(); }); modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  $('[data-modal-fechar]').addEventListener('click', close);
  $$('[data-contato]').forEach((b) => b.addEventListener('click', () => open(b, b.dataset.contato === '' ? null : +b.dataset.contato)));

  const sends = () => { let l = mem; try { l = JSON.parse(localStorage.getItem(LIMIT.key) || '[]'); } catch {} return Array.isArray(l) ? l.filter((x) => typeof x === 'number' && x > Date.now() - 36e5) : []; };
  const record = () => { mem = [...sends(), Date.now()]; try { localStorage.setItem(LIMIT.key, JSON.stringify(mem)); } catch {} };
  const fields = $$('[required]', form), note = (el) => $('.campo__e', el.closest('.campo'));
  const problem = (el) => (!el.value.trim() ? 'form.need' : el.checkValidity() && (el.type !== 'email' || /@[^@\s]+\.[^@\s]{2,}$/.test(el.value.trim())) ? null : 'form.emailBad');
  function mark(el, key = null) { el.closest('.campo').classList.toggle('erro', !!key); note(el).textContent = key ? t(key) : ''; if (key) { el.setAttribute('aria-invalid', 'true'); errors.set(el, key); } else { el.removeAttribute('aria-invalid'); errors.delete(el); if (!errors.size && said?.key === 'form.fill') say(null); } }
  form.addEventListener('input', (e) => { if (errors.has(e.target) && !problem(e.target)) mark(e.target); });
  form.addEventListener('focusout', (e) => { if (e.target.name === 'email' && e.target.value.trim()) mark(e.target, problem(e.target)); });
  const reset = () => { clearTimeout(done); send.classList.remove('feito'); send.disabled = false; label.textContent = t('form.send'); ic.setAttribute('href', '#i-seta'); };
  const busy = (on) => { send.disabled = on; send.classList.toggle('ocupado', on); form.setAttribute('aria-busy', String(on)); label.textContent = t(on ? 'form.sending' : 'form.send'); ic.setAttribute('href', on ? '#i-repetir' : '#i-seta'); };
  onLang(() => { if (!send.disabled) label.textContent = t('form.send'); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault(); if (send.disabled) return; const bad = fields.map((el) => [el, problem(el)]); bad.forEach(([el, k]) => mark(el, k)); const first = bad.find(([, k]) => k);
    if (first) { say('form.fill', 'erro'); if (bad.every(([, k]) => k !== 'form.need')) say(null); first[0].focus(); return; }
    const f = new FormData(form), ok = () => { form.reset(); buttons.forEach((b) => b.setAttribute('aria-pressed', 'false')); say('form.ok', 'ok'); send.classList.add('feito'); label.textContent = t('form.sent'); ic.setAttribute('href', '#i-certo'); send.disabled = true; done = setTimeout(reset, 4200); };
    // Robô: marcou a isca ou enviou em menos de 3 s. Finge sucesso e não envia nada.
    if (f.get('botcheck') || Date.now() - openedAt < LIMIT.minFill) return ok();
    const list = sends(), wait = Math.ceil(((list.at(-1) || 0) + LIMIT.gap - Date.now()) / 1000);
    if (wait > 0) return say('form.wait', 'erro', { n: wait });
    if (list.length >= LIMIT.perHour) return say('form.limit', 'erro', { n: LIMIT.perHour, m: Math.ceil((list[0] + 36e5 - Date.now()) / 6e4) });
    busy(true); say(null); let sent = false;
    try {
      const lang = getLang(), res = await fetch(CONTACT.endpoint, { method: 'POST', signal: AbortSignal.timeout?.(30e3), headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: CONTACT.key, from_name: 'Portfólio Gabriel Novaes', subject: `Portfólio${lang === 'pt' ? '' : ` [${lang.toUpperCase()}]`}: ${f.get('subject')}`, name: f.get('name'), email: f.get('email'), message: f.get('message'), botcheck: '' }) });
      const out = await res.json().catch(() => ({})); if (!res.ok || !out.success) throw new Error(out.message || res.status); record(); sent = true;
    } catch { say('form.err', 'erro'); }
    busy(false); if (sent) ok();
  });
  return { open, close };
}
