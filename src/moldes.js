// Moldes de HTML. Rodam só no build e no servidor local (tools/estatico.mjs): a página já chega com todo o conteúdo.
import { CLIENTS, HERO, OWN, PROJECTS, SERVICES, TOOLS, CONTACT } from './data.js';
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const icon = (n, c = '') => `<svg class="i ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;

export function moldes(pt) {
  const find = (k) => pt.t[k] ?? k.split('.').reduce((o, x) => o?.[x], pt);
  const T = (k, n) => { const v = find(k); if (v == null) throw new Error('texto ausente: ' + k); return esc(String(v).replace('{name}', n ?? '').replace('{n}', n ?? '')); };
  const tx = (tag, k, cls = '', n) => `<${tag}${cls && ` class="${cls}"`} data-t="${k}"${n ? ` data-n="${esc(n)}"` : ''}>${T(k, n)}</${tag}>`;
  const at = (k, n, a = 'aria-label') => `${a}="${T(k, n)}" data-t-attr="${a}:${k}"${n ? ` data-n="${esc(n)}"` : ''}`;
  const ext = (href, k, cls, name, ic = 'fora') => `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener">${tx('span', k, cls.startsWith('bt') ? 'bt__t' : '')}<span class="so-leitor">: ${esc(name)} ${tx('span', 'newtab')}</span>${ic ? icon(ic) : ''}</a>`;
  const by = (s) => PROJECTS.find((p) => p.slug === s);
  const img = (p, s, w, h, extra = '') => `<img src="/media/projetos/${p.slug}${s}.webp" width="${w}" height="${h}" alt="" decoding="async" ${extra}>`;
  const shot = (p, extra) => `<img src="/media/projetos/${p.slug}-sm.webp" srcset="/media/projetos/${p.slug}-xs.webp 520w, /media/projetos/${p.slug}-sm.webp 960w, /media/projetos/${p.slug}.webp ${p.slug === 'novaestore' ? 1280 : 1920}w" width="1280" height="800" alt="" decoding="async" ${extra}>`;
  const tela = (p, cls, extra) => `<button class="tela ${cls}" type="button" data-abrir="${p.slug}" style="--cor:${p.cor}" ${at('work.openName', p.name)}><span class="tela__m">${shot(p, extra)}</span></button>`;

  return {
    telas: HERO.map((s) => tela(by(s), 'tela--fundo', 'sizes="(min-width:1000px) 24vw, 40vw" loading="lazy" fetchpriority="low"')).join(''),
    clientes: CLIENTS.map((p, i) => `<article class="cliente" data-cliente="${p.slug}" style="--cor:${p.cor}">
      ${tela(p, 'tela--cliente', `sizes="(min-width:1000px) 58vw, 92vw" loading="lazy" fetchpriority="low"`)}
      <img class="celular" src="/media/projetos/${p.slug}-cel1.webp" width="585" height="1266" loading="lazy" fetchpriority="low" decoding="async" ${at('case.phone', p.name, 'alt')}>
      <div class="cliente__t"><h3>${esc(p.name)}</h3>${tx('p', `projects.${p.slug}.kind`, 'fino')}${tx('p', `projects.${p.slug}.desc`, 'cliente__d')}
        <div class="acoes"><button class="bt bt--claro" type="button" data-abrir="${p.slug}">${tx('span', 'work.open', 'bt__t')}<span class="so-leitor">: ${esc(p.name)}</span>${icon('seta')}</button>${ext(p.live, 'work.visit', 'elo', p.name)}</div></div>
    </article>`).join(''),
    escolha: CLIENTS.map((p, i) => `<button type="button" data-ir="${i}"><i></i><span>${esc(p.name)}</span></button>`).join(''),
    autorais: OWN.map((p) => `<li class="carta" data-carta="${p.slug}" style="--cor:${p.cor}"><button type="button" data-carta-b>
      <span class="carta__m">${shot(p, 'sizes="(min-width:1000px) 62vw, 82vw" loading="lazy" fetchpriority="low"')}</span>
      <span class="carta__lado" aria-hidden="true">${esc(p.name)}</span>
      <span class="carta__t"><b>${esc(p.name)}</b>${tx('span', `projects.${p.slug}.desc`)}<small>${tx('span', 'work.own')}</small></span><span class="carta__i">${icon('mais')}</span></button></li>`).join(''),
    abas: SERVICES.map((s, i) => `<button type="button" role="tab" id="aba-${s.id}" aria-controls="painel-${s.id}" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-aba="${i}">${tx('span', `services.${i}.title`)}${icon('seta')}</button>`).join(''),
    paineis: SERVICES.map((s, i) => `<div class="servico" role="tabpanel" id="painel-${s.id}" aria-labelledby="aba-${s.id}" data-painel="${i}"${i ? ' data-fora' : ''}>
      <figure class="demo demo--${s.id}" data-demo="${s.id}"></figure>
      <div class="servico__t"><h3 class="servico__n" data-t="services.${i}.title">${T(`services.${i}.title`)}</h3>${tx('p', `services.${i}.text`, 'servico__p')}
        <div class="servico__l">${tx('h4', 'services.get')}<ul>${pt.services[i].items.map((_, k) => `<li>${icon('certo')}${tx('span', `services.${i}.items.${k}`)}</li>`).join('')}</ul></div>
        <div class="acoes"><button class="bt" type="button" data-contato="${i}">${tx('span', 'services.ask', 'bt__t')}<span class="so-leitor">: ${tx('span', `services.${i}.title`)}</span>${icon('seta')}</button>${s.seen ? `<button class="elo" type="button" data-abrir="${s.seen}">${tx('span', 'services.seen', '', by(s.seen).name)}</button>` : ''}</div></div>
    </div>`).join(''),
    oficio: [1, 2, 3, 4].map((n) => `<li><button type="button" data-of-b="${n}" aria-pressed="${n === 1}">${tx('b', `why.s${n}`)}<i aria-hidden="true"></i></button>${tx('p', `why.s${n}p`)}</li>`).join(''),
    ferramentas: TOOLS.map((g, i) => `<div class="grupo">${tx('h3', `tools.g${i + 1}`)}<div>${g.map(([f, n]) => `<button type="button" data-ferramenta="${esc(n)}" aria-pressed="false"><img src="/media/stack/${f}.svg" width="24" height="24" alt="" loading="lazy" fetchpriority="low">${esc(n)}</button>`).join('')}</div></div>`).join(''),
    usos: PROJECTS.map((p) => `<button type="button" data-abrir="${p.slug}" data-uso="${esc(p.stack.join('|'))}" style="--cor:${p.cor}">${img(p, '-sm', 960, 600, `srcset="/media/projetos/${p.slug}-xs.webp 520w, /media/projetos/${p.slug}-sm.webp 960w" sizes="(min-width:1000px) 14vw, 46vw" loading="lazy" fetchpriority="low"`)}<span>${esc(p.name)}</span></button>`).join(''),
    passos: pt.steps.map((s, i) => `<li class="passo" data-passo="${i}"><span class="passo__n" aria-hidden="true"></span><h3 data-t="steps.${i}.name">${T(`steps.${i}.name`)}</h3>
      <p class="passo__voce"><b class="so-leitor">${tx('span', 'process.you')}: </b>${tx('span', `process.c${i + 1}`)}</p>
      <p class="passo__eu"><b class="so-leitor">${tx('span', 'process.me')}: </b>${tx('span', `steps.${i}.quote`)}</p>
      <p class="passo__sai">${tx('b', 'process.get')} ${tx('span', `steps.${i}.get`)}</p></li>`).join(''),
    faq: pt.faq.map((_, i) => `<div class="duvida"><h3><button type="button" aria-expanded="${!i}" aria-controls="r-${i}" id="q-${i}">${tx('span', `faq.${i}.0`)}<i aria-hidden="true"></i></button></h3><div class="duvida__r" id="r-${i}" role="region" aria-labelledby="q-${i}"><div>${tx('p', `faq.${i}.1`)}</div></div></div>`).join(''),
    whatsapp: `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(pt.t['wa.text'])}`,
    T,
  };
}
