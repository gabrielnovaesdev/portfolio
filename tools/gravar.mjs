// Grava um site real rolando de cima a baixo, quadro a quadro, com o relógio da página controlado: o vídeo sai liso mesmo num computador ocupado.
// Uso: node tools/gravar.mjs <url> <saida.mp4> [segundos de rolagem] [largura altura]   (recusa cookies, espera a abertura do site terminar)
// SO_FOTOS=<pasta>: em vez do vídeo, salva telas em SO_Y=<y,y,y> com DPR.   ESCONDE=<seletor css> some com o que é flutuante (chat, aviso).
import { chromium } from 'playwright-core'; import { spawn } from 'child_process'; import ffmpeg from 'ffmpeg-static'; import { BRAVE } from './brave.mjs';
const [url, out, dur = 20, w = 1440, h = 900] = process.argv.slice(2), E = process.env, FPS = 30, cel = +w < 700;
const b = await chromium.launch({ executablePath: BRAVE, headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(E.DPR || 1), isMobile: cel, hasTouch: cel, locale: 'pt-BR' }), p = await c.newPage();
await p.addInitScript(() => {
  const R = { now: performance.now.bind(performance), raf: requestAnimationFrame.bind(window), caf: cancelAnimationFrame.bind(window), st: setTimeout.bind(window), ct: clearTimeout.bind(window), si: setInterval.bind(window), ci: clearInterval.bind(window), D: Date.now.bind(Date) };
  let on = false, T = 0, base = 0, id = 1e7, Q = new Map(), M = new Map();
  performance.now = () => (on ? T : R.now()); Date.now = () => (on ? Math.round(base + T) : R.D());
  window.requestAnimationFrame = (f) => { const k = ++id; if (on) Q.set(k, f); else { const r = R.raf((t) => { if (on) Q.set(k, f); else f(t); }); Q._ = r; } return k; }; window.cancelAnimationFrame = (k) => { Q.delete(k); };
  window.setTimeout = (f, d = 0, ...a) => { if (!on) return R.st(f, d, ...a); const k = ++id; M.set(k, { f, a, at: T + d }); return k; }; window.clearTimeout = (k) => { M.delete(k) || R.ct(k); };
  window.setInterval = (f, d = 0, ...a) => { if (!on) return R.si(f, d, ...a); const k = ++id; M.set(k, { f, a, at: T + d, d }); return k; }; window.clearInterval = (k) => { M.delete(k) || R.ci(k); };
  window.__vt = {
    liga() { T = R.now(); base = R.D() - T; on = true; },
    async passo(dt, y) {
      T += dt; window.scrollTo({ top: y, behavior: 'instant' });
      for (const [k, m] of [...M]) if (m.at <= T) { if (m.d != null) m.at = T + Math.max(m.d, 4); else M.delete(k); try { typeof m.f === 'function' && m.f(...m.a); } catch {} }
      const q = [...Q]; Q.clear(); for (const [, f] of q) try { f(T); } catch {}
      for (const a of document.getAnimations()) { try { if (a.__t == null) { a.pause(); a.__t = a.currentTime || 0; } a.__t += dt; const e = a.effect?.getComputedTiming().endTime ?? Infinity; if (a.__t >= e) a.finish(); else a.currentTime = a.__t; } catch {} }
      const vs = [...document.querySelectorAll('video')].filter((v) => { const r = v.getBoundingClientRect(); return v.readyState > 1 && r.bottom > 0 && r.top < innerHeight && r.width; });
      await Promise.all(vs.map((v) => { if (v.__q == null) { if (v.paused) return; v.__q = v.currentTime; v.pause(); v.play = () => Promise.resolve(); } v.__q = (v.__q + dt / 1000) % (v.duration || 1); return new Promise((ok) => { v.addEventListener('seeked', ok, { once: true }); R.st(ok, 160); v.currentTime = v.__q; }); }));
      await new Promise((r) => R.raf(() => r()));
    },
  };
});
await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(3500);
for (const n of ['Pular', 'Recusar']) await p.getByRole('button', { name: n, exact: true }).first().click({ timeout: 1500 }).catch(() => {});
await p.waitForTimeout(1500); if (E.ESCONDE) await p.addStyleTag({ content: `${E.ESCONDE}{display:none!important}` });
const mede = () => p.evaluate(() => document.documentElement.scrollHeight).then((v) => v - +h); let H = await mede();
if (E.SO_FOTOS) {
  let at = 0, i = 0; for (const y of E.SO_Y.split(',').map(Number)) { while (Math.abs(at - y) > 1) { at += Math.max(-500, Math.min(500, y - at)); await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), at); await p.waitForTimeout(110); } await p.waitForTimeout(1700); await p.screenshot({ path: `${E.SO_FOTOS}/${E.NOME || 'f'}${i++}.png` }); }
  await b.close(); process.exit();
}
// uma passada rápida antes: carrega imagens adiadas e deixa os vídeos abertos
for (let y = 0; y < H + 700; y += 700) { H = await mede(); await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(130); } await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(1600); H = await mede(); console.log('altura', H + +h);
const cdp = await c.newCDPSession(p), ff = spawn(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(FPS), '-i', '-', '-vf', `scale=${cel ? 390 : 1280}:-2:flags=lanczos`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
await p.evaluate(() => __vt.liga()); const ini = 1.5, fim = 1.2, D = +dur, ac = 1.1, vmax = H / (D - ac), pos = (t) => { if (t <= 0) return 0; if (t >= D) return H; if (t < ac) return vmax * t * t / (2 * ac); if (t > D - ac) return H - vmax * (D - t) ** 2 / (2 * ac); return vmax * (t - ac / 2); };
const N = Math.round((ini + D + fim) * FPS), t0 = Date.now();
for (let i = 0; i < N; i++) { await p.evaluate(([d, y]) => __vt.passo(d, y), [1000 / FPS, pos(i / FPS - ini)]); const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 95, optimizeForSpeed: true }); if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r)); }
ff.stdin.end(); await new Promise((r) => ff.on('close', r)); console.log(N, 'quadros em', ((Date.now() - t0) / 1000).toFixed(0), 's'); await b.close();
