// Ses efektleri: küçük dosyalar bir kez iner, bellekte hazır bekler. Telefonlar ilk dokunuştan önce ses çaldırmaz.
const VOL = { koy: 0.5, kabul: 0.7, yanlis: 0.55, sira: 0.8, saat: 0.45, sure: 0.6, bitti: 0.8, karistir: 0.5 };
const AC = window.AudioContext || window.webkitAudioContext, buf = {};
let ctx, on = true;
try { on = localStorage.getItem('oyun:ses-kapali') !== '1'; } catch {}

function wake() {
  if (!on || !AC) return;
  if (!ctx) { try { ctx = new AC(); } catch { return; } for (const n of Object.keys(VOL)) load(n); }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
async function load(n) {
  try { const r = await fetch('sesler/' + n + '.mp3'); if (r.ok) ctx.decodeAudioData(await r.arrayBuffer(), (b) => { buf[n] = b; }, () => {}); } catch {}
}
for (const t of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(t, wake, { capture: true, passive: true });

export function ses(n, wait = 0) {
  if (!on || !buf[n] || ctx.state !== 'running') return; // beklemedeyken biriken sesler sonradan topluca çalmasın
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = buf[n]; g.gain.value = VOL[n];
  s.connect(g).connect(ctx.destination);
  s.onended = () => g.disconnect();
  s.start(ctx.currentTime + wait);
}
export const sesAcik = () => on;
export function sesDegistir() {
  on = !on;
  try { on ? localStorage.removeItem('oyun:ses-kapali') : localStorage.setItem('oyun:ses-kapali', '1'); } catch {}
  if (on) { wake(); setTimeout(ses, 60, 'sira'); } else ctx?.suspend().catch(() => {});
  return on;
}
