// Ensaio: com a página parada, desenha cada capítulo uma vez, a 0,6% de opacidade, para o navegador compilar os programas da placa
// de vídeo antes da rolagem, e não durante. Uma cópia por vez, montada em documento inerte (clonar ali não baixa imagem nenhuma);
// Cada trecho fica um tempo fixo, e não um número de quadros: a 120 Hz, três quadros acabavam antes de o navegador desenhar o conteúdo.
// sai no instante em que a pessoa mexe e continua dali na próxima pausa; o que já passou da tela não precisa mais dele.
import { $, $$, asset } from '../env.js';
const quadro = () => new Promise((r) => requestAnimationFrame(r)), espera = (ms) => new Promise((r) => setTimeout(r, ms));
export async function ensaio(livre, partes = '.cliente,.autorais,.servicos,.motivos,.processo,.duvidas,.contato') {
  const pronta = $$('.tela img').find((i) => i.complete && i.naturalWidth); if (!pronta) return;
  const casa = document.createElement('main'), inerte = document.implementation.createHTMLDocument('');
  casa.inert = true; casa.setAttribute('aria-hidden', 'true'); casa.style.cssText = 'position:fixed;inset:0;z-index:40;overflow:hidden;contain:strict;opacity:.006;pointer-events:none;will-change:opacity';
  try {
    for (const el of $$(partes)) {
      if (el.closest('.cena .palco')) continue; while (!livre()) await espera(250); if (el.getBoundingClientRect().bottom < 0) continue;
      const c = inerte.importNode(el, true); c.removeAttribute('id'); c.style.margin = 0;
      for (const n of $$('video,canvas,source,[data-fora]', c)) n.remove();
      // celulares e folhas do leque entram com as imagens deles, que já chegaram: transparência e redução de tamanho são outros programas
      const proprias = '.fone img,.carta__m img', reais = $$(proprias, el).map((i) => (i.complete && i.naturalWidth ? i.currentSrc : '')), uma = reais.find(Boolean); $$(proprias, c).forEach((n, i) => { if (uma) n.dataset.real = reais[i] || uma; });
      for (const n of $$('[id],[data-entra],img', c)) {
        n.removeAttribute('id'); if (n.matches('[data-entra]')) n.classList.add('on');
        if (n.matches('img')) { n.removeAttribute('srcset'); n.loading = 'eager'; if (/svg$/.test(n.getAttribute('src') || '')) n.removeAttribute('src'); else n.src = n.dataset.real || pronta.currentSrc; }
      }
      casa.replaceChildren(c); if (!casa.isConnected) document.body.append(casa);
      const h = c.offsetHeight, passo = innerHeight * .9; c.style.willChange = 'transform';
      for (let y = 0; y < h; y += passo) { if (!livre()) { casa.remove(); while (!livre()) await espera(250); document.body.append(casa); } c.style.transform = `translateY(${-y}px)`; await quadro(); await espera(y ? 70 : 140); await quadro(); }
    }
  } finally { casa.remove(); }
}

// Semente: cada tipo de desenho que a placa de vídeo faz pela primeira vez (uma sombra com recorte, um vídeo, um canto arredondado sobre
// traço) custa um quadro de 25 a 100 ms, e isso caía no meio da rolagem. Aqui uma amostra de cada um aparece por alguns quadros, a 0,6% de
// opacidade, com a página parada e antes de as telas do topo entrarem. A lista vem de medição: node tools/programas.mjs <url>.
// só depois que a primeira imagem da página chegou de fato à tela: antes disso, a amostra entraria na fila na frente dela
const pintou = () => new Promise((ok) => { try { new PerformanceObserver((l, o) => { if (l.getEntriesByName('first-contentful-paint').length) { o.disconnect(); ok(); } }).observe({ type: 'paint', buffered: true }); } catch { setTimeout(ok, 600); } });
export async function semente() {
  const casa = document.createElement('div'); await Promise.race([pintou(), espera(3000)]);
  const canto = 'position:absolute;overflow:hidden;width:40px;height:40px;border-radius:', cam = 'position:absolute;width:30px;height:30px;background:#fff;will-change:transform,opacity;opacity:.5;', cel = asset('projetos/hubclass-cel1.webp'), ret = $$('.abre .tela img').find((i) => i.complete && i.naturalWidth)?.currentSrc || cel;
  const traco = '<svg viewBox="0 0 24 24" width="60" height="60" style="position:absolute;left:-9px;top:-9px" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/><circle cx="12" cy="12" r="9"/><path d="M2 3 21 6 12 22z" fill="#c42a1e" stroke="none"/><path d="M4 20C9 2 15 2 20 20 16 12 8 12 4 20zM10 4a3 3 0 1 0 6 0 3 3 0 1 0-6 0" fill="#fff" stroke="none"/></svg>';
  casa.setAttribute('aria-hidden', 'true'); casa.inert = true; casa.className = 'semente'; casa.innerHTML = `
    <img class="celular" alt="" src="${cel}" style="position:absolute;left:8px;top:4px;width:62px;height:120px">
    <i class="obra__nota" style="position:absolute;left:84px;top:10px;opacity:1;transform:none;width:90px;height:44px"></i>
    <span class="tela__m" style="position:absolute;left:180px;top:10px;width:76px;transform:translate(.3px,.4px) scale(.93)"><img alt="" src="${cel}"></span><img alt="" src="${cel}" style="position:absolute;left:184px;top:70px;width:40px;height:50px;transform:translate(.3px,.4px) scale(.93)">
    <i style="${canto}9px;left:84px;top:80px;background:#24407a">${traco}</i><i style="${canto}18px 18px 18px 6px;left:132px;top:80px;background:#33363f">${traco}<i style="position:absolute;inset:-4px 12px 12px -4px;background:rgb(255 255 255 / .5)"></i></i>
    <i style="${cam}left:8px;top:130px"></i><i style="${cam}left:48px;top:130px;transform:translate(.4px,.4px) scale(.93)"></i>
    <i style="${cam}left:88px;top:130px;transform:translate(.4px,.4px) scale(.93)"><i style="${cam}left:5px;top:5px"></i><i style="${cam}left:15px;top:9px"></i></i>
    <i style="${canto}9px;left:224px;top:10px"><i style="${cam}left:-6px;top:-6px;transform:translate(.4px,.4px) scale(.93)"></i><i style="${cam}left:16px;top:16px;opacity:1;transform:translate(.4px,.4px) scale(.93)"></i><i style="${cam}left:20px;top:-10px"></i><i style="${cam}left:-10px;top:20px;opacity:1"></i></i>
    <i style="${canto}9px;left:228px;top:70px"><img alt="" src="${cel}" style="width:100%"></i><img alt="" src="${cel}" style="position:absolute;left:190px;top:124px;width:34px;height:40px;will-change:transform,opacity;opacity:.5;transform:translate(.4px,.4px) scale(.93)">
    <i style="${canto}0;left:232px;top:116.4px"><i style="position:absolute;inset:0;clip-path:inset(0 0 40% 0);opacity:.5;will-change:opacity,clip-path"><img alt="" src="${cel}" style="width:100%"></i></i>
    <video muted loop playsinline tabindex="-1" src="${asset('semente.mp4')}" style="position:absolute;left:130px;top:130px;width:48px;height:27px;will-change:transform;transform:scale(.93)"></video>
    ${['will-change:transform', 'will-change:transform,opacity;opacity:.5', 'will-change:transform,opacity;opacity:.5;transform:perspective(300px) rotateY(14deg) rotate(3deg)'].map((c, i) => [64, 43].map((l, k) => `<i style="position:absolute;left:${8 + i * 82}px;top:${170 + k * 76}px;width:${l}px;height:${l}px;${c}"><img alt="" src="${cel}" style="width:100%;height:100%;display:block"></i>`).join('')).join('')}
    <i style="position:absolute;left:8px;top:296px;width:64px;height:64px;will-change:transform"><i style="${canto}14px;width:64px;height:64px"><img alt="" src="${ret}" style="width:100%"></i></i><i style="position:absolute;left:90px;top:296px;width:64px;height:64px;will-change:transform"><i style="${canto}14px;width:64px;height:64px;opacity:.6"><img alt="" src="${ret}" style="position:absolute;left:0;top:-6px;width:100%;height:90px"></i></i>
    <i style="${canto}16px;left:172px;top:296px;width:56px"><video muted loop playsinline tabindex="-1" src="${asset('semente.mp4')}" style="position:absolute;left:-8px;top:-4px;width:76px;height:48px;object-fit:cover"></video></i>
    ${[0, .4].map((f, i) => `<i style="position:absolute;left:${8 + i * 130}px;top:${370 + f}px;width:50px;height:48px;will-change:transform;box-shadow:-18px 0 44px -8px rgb(0 0 0 / .42)"><i style="position:absolute;inset:${38 + f}% 0 0;will-change:transform;background:linear-gradient(transparent,rgb(0 0 0 / .8) 50%,rgb(0 0 0 / .94))"></i><i style="position:absolute;inset:0 0 0 ${60 + f}px;width:50px;will-change:transform;background:linear-gradient(rgb(0 0 0 / .1),transparent 30%,#8a4f28 78%)"></i></i>`).join('')}`;
  const [v, v2] = $$('video', casa); v.muted = v2.muted = true;
  try {
    document.body.append(casa); await Promise.race([Promise.all([new Promise((ok) => { v.addEventListener('playing', ok, { once: true }); v.addEventListener('error', ok, { once: true }); v.play().catch(ok); v2.play().catch(() => {}); }), $('img', casa).decode().catch(() => {})]), espera(900)]);
    for (let i = 0; i < 6; i++) await quadro(); await espera(200);
  } finally { for (const x of [v, v2]) { x.pause(); x.removeAttribute('src'); x.load(); } casa.remove(); }
}
