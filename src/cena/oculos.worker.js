// Óculos fora da thread principal: a página só manda a posição da rolagem.
import { createOculos } from './oculos.js';
let cena = null, tam = null;
onmessage = async ({ data: [tipo, ...v] }) => {
  if (tipo === 'cria') { try { cena = await createOculos({ ...v[0], lost: () => postMessage('perdeu') }); if (tam) cena.resize(...tam); postMessage('pronto'); } catch (e) { postMessage('falhou: ' + e.message); } }
  else if (tipo === 'tam') { tam = v; cena?.resize(...v); }
  else { cena?.render(...v); postMessage('feito'); }
};
