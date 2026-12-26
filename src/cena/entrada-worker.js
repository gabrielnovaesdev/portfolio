import { cenaDaEntrada, gira } from './entrada-cena.js';
let cena = null, dados; const chegou = new Promise((r) => { dados = r; });
onmessage = ({ data: [q, v] }) => { if (q === 'abre') { cena = cenaDaEntrada({ ...v, dados: chegou, avisa: (a, b) => postMessage([a, b]) }); gira(cena); } else if (q === 'dados') dados(v); else cena?.recebe(q, v); };
