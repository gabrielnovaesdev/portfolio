// Cartão das redes sociais (1200x630), montado com o fundo vivo, o retrato e a letra do próprio site.
// Uso: npm run dev, depois node tools/previa.mjs   -> public/media/previa.jpg
import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: process.env.BRAVE || 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.addInitScript(() => sessionStorage.setItem('gn-entrada', '1')); await p.goto((process.env.URL_ || 'http://127.0.0.1:5180/') + '?sem-ensaio&lang=pt', { waitUntil: 'load' }); await p.waitForSelector('.fundo canvas.on', { timeout: 20000 }); await p.waitForTimeout(2500);
await p.evaluate(async () => {
  for (const e of document.body.children) if (!e.classList.contains('fundo')) e.style.visibility = 'hidden';
  document.querySelector('.fundo').style.transform = 'translate(58px,-6px) scale(1.12)';   // o sol atrás da cabeça
  const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:9;color:#fff;overflow:hidden';
  d.innerHTML = `<img src="/media/retrato.webp" style="position:absolute;right:-64px;bottom:0;height:612px;width:auto;max-width:none">
    <div style="position:absolute;left:72px;top:64px;font-size:27px;font-weight:600;letter-spacing:-.02em">Gabriel Novaes</div>
    <div style="position:absolute;left:72px;bottom:66px;width:620px"><div style="font-size:73px;line-height:1.02;letter-spacing:-.045em;font-weight:500">Eu crio sites<br>que as pessoas<br>lembram.</div>
    <div style="margin-top:26px;font-size:27px;line-height:1.35;letter-spacing:-.015em">Cada projeto é um mundo.</div></div>`;
  document.body.append(d); await d.querySelector('img').decode();
});
await p.waitForTimeout(400); await p.screenshot({ path: 'public/media/previa.jpg', type: 'jpeg', quality: 86 }); await b.close();
