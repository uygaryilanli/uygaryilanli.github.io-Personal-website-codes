/* Uygar Yılanlı portfolyo: yolda ilerleyen Snaky + büyük görsel penceresi */
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Snaky'nin yolu: duraklardan geçen kıvrım, kaydırdıkça uzar ---------- */
const trail = document.getElementById("trail");
const svg = document.getElementById("trailSvg");
const head = document.getElementById("trailHead");
const still = matchMedia("(prefers-reduced-motion: reduce)");
let guide = null, total = 0, table = [], shown = -1;

function drawTrail() {
  const box = trail.getBoundingClientRect();
  const pts = [...trail.querySelectorAll(".step__node")].map((n) => {
    const r = n.getBoundingClientRect();
    return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top];
  });
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], k = (y1 - y0) * 0.55;
    d += `C${x0} ${y0 + k} ${x1} ${y1 - k} ${x1} ${y1}`;
  }
  const w = innerWidth < 700 ? 20 : 34;
  svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
  svg.innerHTML =
    `<defs><mask id="grow" maskUnits="userSpaceOnUse" x="-80" y="-80" width="${box.width + 160}" height="${box.height + 160}">
       <path class="m" d="${d}" stroke="#fff" stroke-width="${w + 14}" stroke-linecap="round" fill="none"/></mask></defs>
     <path d="${d}" fill="none" stroke="#dccb9d" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 19"/>
     <g mask="url(#grow)" fill="none" stroke-linecap="round">
       <path d="${d}" stroke="#14532b" stroke-width="${w + 8}"/>
       <path d="${d}" stroke="#4cc552" stroke-width="${w}"/>
       <path d="${d}" stroke="#2f9c40" stroke-width="${w * 0.42}" stroke-dasharray="1 ${w * 1.35}"/>
     </g>`;
  guide = svg.querySelector(".m");
  total = guide.getTotalLength();
  guide.style.strokeDasharray = `${total} ${total + 200}`;
  table = Array.from({ length: 121 }, (_, i) => { const l = (total * i) / 120; return [l, guide.getPointAtLength(l).y]; });
  shown = -1;
  crawl();
}

function crawl() {
  if (!guide) return;
  const want = innerHeight * 0.62 - trail.getBoundingClientRect().top;
  let len = total;
  if (!still.matches) {
    const hit = table.find(([, y]) => y >= want);
    len = hit ? hit[0] : total;
    if (hit && hit[0] > 0) { // iki örnek arasını doldur: akıcı ilerlesin
      const i = table.indexOf(hit), [l0, y0] = table[i - 1];
      len = l0 + (hit[0] - l0) * Math.max(0, Math.min(1, (want - y0) / (hit[1] - y0 || 1)));
    }
  }
  if (Math.abs(len - shown) < 0.5) return;
  shown = len;
  guide.style.strokeDashoffset = total - len;
  const p = guide.getPointAtLength(len), q = guide.getPointAtLength(Math.max(0, len - 8));
  const tilt = Math.max(-16, Math.min(16, (q.x - p.x) * 2.4));
  head.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${tilt}deg)`;
}

let queued = false;
addEventListener("scroll", () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; crawl(); });
}, { passive: true });
new ResizeObserver(drawTrail).observe(trail);
still.addEventListener("change", drawTrail);
(document.fonts ? document.fonts.ready : Promise.resolve()).then(drawTrail);

/* ---------- Ekran görüntüsünü büyüt ---------- */
const viewer = document.getElementById("viewer");
const big = document.getElementById("viewerImg");
let group = [], at = 0;
function show(i) {
  at = (i + group.length) % group.length;
  big.src = group[at].src;
  big.alt = group[at].alt;
}
document.querySelectorAll(".shot").forEach((b) => {
  b.setAttribute("aria-label", `Enlarge. ${b.firstElementChild.alt}`);
  b.addEventListener("click", () => {
    group = [...b.parentElement.querySelectorAll("img")];
    show(group.indexOf(b.firstElementChild));
    viewer.showModal();
  });
});
document.getElementById("vPrev").addEventListener("click", () => show(at - 1));
document.getElementById("vNext").addEventListener("click", () => show(at + 1));
document.getElementById("vClose").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });
viewer.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") show(at + 1);
  if (e.key === "ArrowLeft") show(at - 1);
});
