import { cenaDaEntrada, gira } from './entrada-cena.js';
let cena = null; onmessage = ({ data: [q, v] }) => { if (q === 'abre') { cena = cenaDaEntrada({ ...v, avisa: (a, b) => postMessage([a, b]) }); gira(cena); } else cena?.recebe(q, v); };
