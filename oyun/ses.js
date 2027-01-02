// Ses efektleri: küçük dosyalar bir kez iner, bellekte hazır bekler. Telefonlar ilk dokunuştan önce ses çaldırmaz.
const VOL = { koy: 0.45, kabul: 0.6, yanlis: 0.6, sira: 0.7, saat: 0.45, sure: 0.6, bitti: 0.75, zar: 0.8, kart: 0.7, dagit: 0.65, tas: 0.6, taslar: 0.6, pul: 0.75, kir: 0.85, piyon: 0.45 };
const CISIM = new Set(['zar', 'kart', 'dagit', 'tas', 'taslar', 'pul', 'kir', 'piyon']); // gerçek eşya gibi her seferinde biraz farklı çınlar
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
  if (CISIM.has(n)) { s.playbackRate.value = 0.94 + Math.random() * 0.12; g.gain.value *= 0.85 + Math.random() * 0.15; }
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
