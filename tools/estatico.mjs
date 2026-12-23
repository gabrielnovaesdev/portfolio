// Monta o index.html com os moldes e os textos em português. Vale para o servidor local e para o build,
// então a página tem todo o conteúdo mesmo sem JavaScript; os outros idiomas trocam os textos no navegador.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
const at = (p) => new URL('../src/' + p, import.meta.url);
export function estatico() {
  return {
    name: 'conteudo-estatico',
    transformIndexHtml: { order: 'pre', async handler(html, ctx) {
      const pt = JSON.parse(fs.readFileSync(at('i18n/pt.json'), 'utf8'));
      const { moldes, icon, esc } = await import(at('moldes.js').href + '?v=' + fs.statSync(at('moldes.js')).mtimeMs);
      const m = moldes(pt);
      return html
        .replace(/<!--(\w+)-->/g, (a, k) => { if (!(k in m)) throw new Error('molde ausente: ' + k); return m[k]; })
        .replace(/<i-(\w+)\/>/g, (_, k) => icon(k)).replace(/%whatsapp%/g, esc(m.whatsapp))
        .replace(/(<(\w+)[^>]*\sdata-t="([^"]+)"[^>]*>)(<\/\2>)/g, (_, a, tag, k, z) => a + m.T(k) + z)
        .replace(/(<\w+[^>]*?)\sdata-t-attr="([^"]+)"([^>]*>)/g, (all, a, list, z) => { let add = ''; for (const p of list.split(';')) { const [n, k] = p.split(':'); if (!new RegExp(`\\s${n}="`).test(a + z)) add += ` ${n}="${m.T(k)}"`; } return `${a} data-t-attr="${list}"${add}${z}`; });
    } },
    handleHotUpdate({ file, server }) { if (/moldes\.js|i18n.*json/.test(file)) server.ws.send({ type: 'full-reload' }); },
  };
}

// canonical, og:url e og:image precisam de endereço absoluto. Endereço local nunca vai para os metadados.
export function endereco(url) {
  const u = new URL(url); if (!/^https?:$/.test(u.protocol) || /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(u.hostname) || /\.(local|localhost|test)$/.test(u.hostname)) throw new Error('SITE_URL precisa ser um endereço público: ' + url);
  if (!u.pathname.endsWith('/')) u.pathname += '/'; u.search = u.hash = '';
  return { name: 'endereco', transformIndexHtml: { order: 'pre', handler: (html) => html.replace(/%site%/g, u.href) } };
}

// Só no build: o estilo da página inicial vai dentro do HTML (uma ida a menos ao servidor antes da primeira pintura)
// e o código principal entra com prioridade baixa, atrás de fonte e retrato.
export function primeiraPintura(pasta = 'dist') {
  return { name: 'primeira-pintura', apply: 'build', closeBundle() {
    const f = pasta + '/index.html'; let h = fs.readFileSync(f, 'utf8');
    h = h.replace(/<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+\.css)"[^>]*>/g, (_, css) => `<style>${fs.readFileSync(`${pasta}/${css}`, 'utf8').replace(/\.\.\//g, './')}</style>`)
      .replace('<script type="module" crossorigin', '<script type="module" crossorigin fetchpriority="low"');
    fs.writeFileSync(f, h);
  } };
}
