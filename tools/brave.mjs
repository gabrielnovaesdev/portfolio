export const BRAVE = 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe';

// As ferramentas medem o site como na segunda página de uma visita: sem o tecido da entrada. ENTRADA=1 mede com ele.
import { chromium } from 'playwright-core';
const pula = async (c) => { if (!process.env.ENTRADA) await c.addInitScript(() => { try { sessionStorage.setItem('gn-entrada', '1'); } catch {} }); return c; };
for (const k of ['launch', 'launchPersistentContext']) { const f = chromium[k].bind(chromium); chromium[k] = async (...a) => { const b = await f(...a); if (k !== 'launch') return pula(b); const n = b.newContext.bind(b); b.newContext = async (...x) => pula(await n(...x)); return b; }; }
