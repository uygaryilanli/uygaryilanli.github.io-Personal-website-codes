// Okey ekranı. Rakiplerin elleri buraya hiç gelmez. Taşlar ilk dağıtımda renk renk dizili gelir; sonrasını oyuncu dizer, oyun hiçbir taşın yerini değiştirmez.
import { YER, SIRA, RENK, okeyTasi, joker, elKontrol } from './okey-kural.js';
const el = (c, tag = 'div', t) => { const e = document.createElement(tag); e.className = c; if (t != null) e.textContent = t; return e; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const sakin = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export const tasAdi = (t) => (t.f ? 'sahte okey' : RENK[t.c] + ' ' + t.r);
export function tasEl(t) {
  const e = el('tas ' + (t ? (t.f ? 'sahte' : 't' + t.c) : 'ters'));
  if (t) { e.append(el('', 'b', t.f ? '★' : t.r), el('', 'i')); e.setAttribute('aria-label', tasAdi(t)); }
  return e;
}

export function okey({ root, hand, bGos, bBit, bAt, send, ses, buzz, toast, done, store, kod }) {
  let S = null, queue = [], busy = false, ver = 0, seen = 0, asked = 0, sel = null, yer = [], hedef = null, yeni = 0, drag = null, raf = 0;
  const kose = ['sag-alt', 'sag-ust', 'sol-ust', 'sol-alt'].map((c) => { const d = el('ok-kose ' + c); d.append(el('ok-yer'), el('ok-ad', 'small')); root.append(d); return d; });
  const orta = el('ok-orta'), yigin = el('ok-yigin', 'button'), gos = el('ok-gos'), ipucu = el('ok-ipucu', 'p');
  yigin.type = 'button'; yigin.append(tasEl(null), el('', 'b')); yigin.setAttribute('aria-label', 'Yığından taş çek');
  gos.append(el('ok-gt'), el('', 'small')); orta.append(yigin, gos); root.append(orta, ipucu);
  const yuva = Array.from({ length: YER }, () => el('yuva')); hand.append(...yuva);
  const mi = () => S.players.findIndex((p) => p.id === S.me), k = () => S.players.length;
  const koseIdx = (i) => { const d = (i - mi() + k()) % k(); return d === 0 ? 0 : d === k() - 1 ? 3 : d; };
  const mine = () => !!S && S.phase === 'play' && S.turn === S.me && !busy && !asked;
  const cekebilir = () => mine() && !S.al, atabilir = () => mine() && S.al;
  const solTas = () => S.yer[(mi() + k() - 1) % k()];
  const bul = (id) => S.rack.find((t) => t.id === id);

  /* ıstaka: 2 sıra, 11'er yer. Dizilişi bu cihaz hatırlar */
  const sakla = () => store.set('istaka', { m: kod() + ':' + S.el, yer });
  function koy(id, p) { // dolu yere bırakılırsa taşlar en yakın boşluğa doğru kayar
    const bas = p - (p % SIRA), son = bas + SIRA - 1, eski = yer.indexOf(id);
    if (eski === p) return;
    if (eski >= 0) yer[eski] = null;
    if (yer[p] != null) {
      let a = p, b = p; while (a <= son && yer[a] != null) a++; while (b >= bas && yer[b] != null) b--;
      if (a <= son && (b < bas || a - p <= p - b)) for (; a > p; a--) yer[a] = yer[a - 1];
      else if (b >= bas) for (; b < p; b++) yer[b] = yer[b + 1];
      else { if (eski >= 0) { yer[eski] = yer[p]; } else { p = yer.lastIndexOf(null); } } // sıra dolu: yer değiştirir
    }
    yer[p] = id;
  }
  function diz() { // yalnızca ilk dağıtımda: renk renk, küçükten büyüğe; okeyler ve sahte okeyler en sonda
    const ok = okeyTasi(S.gos), gr = [[], [], [], [], []], y = Array(YER).fill(null);
    for (const t of [...S.rack].sort((a, b) => (a.r || 99) - (b.r || 99))) gr[t.f || joker(t, ok) ? 4 : t.c].push(t.id);
    const dolu = gr.filter((g) => g.length), boy = (x) => x.reduce((n, g) => n + g.length + 1, -1);
    for (let k = 0, en = 99, m = 0; k < 1 << dolu.length; k++) { // renkleri iki sıraya, aralarında boşlukla sığdır
      const a = dolu.filter((_, i) => !(k >> i & 1)), b = dolu.filter((_, i) => k >> i & 1), f = Math.max(boy(a), boy(b));
      if (f < en) { en = f; m = k; }
      if (k === (1 << dolu.length) - 1 && en <= SIRA) for (const s of [0, 1]) { let i = s * SIRA; for (const g of dolu.filter((_, q) => (m >> q & 1) === s)) { for (const id of g) y[i++] = id; i++; } }
    }
    if (y.every((id) => id == null)) dolu.flat().forEach((id, i) => { y[i] = id; }); // bir renk çok uzunsa boşluksuz
    return y;
  }
  function esitle(ilk) {
    const var_ = new Set(S.rack.map((t) => t.id));
    if (ilk) { const x = store.get('istaka'); yer = x?.m === kod() + ':' + S.el && Array.isArray(x.yer) && x.yer.length === YER && new Set(x.yer.filter((i) => i != null)).size === x.yer.filter((i) => i != null).length ? x.yer : Array(YER).fill(null); }
    yer = yer.map((id) => (var_.has(id) ? id : null));
    if (ilk && yer.every((id) => id == null)) yer = diz();
    const gelen = S.rack.filter((t) => !yer.includes(t.id));
    if (gelen.length === 1 && !ilk) { yeni = gelen[0].id; koy(yeni, hedef ?? yer.lastIndexOf(null)); }
    else for (const t of gelen) yer[yer.indexOf(null)] = t.id;
    hedef = null;
    if (!var_.has(sel)) sel = null;
    sakla();
  }
  function istaka() {
    yuva.forEach((y, i) => {
      const id = yer[i], t = id != null && bul(id), key = t ? id + (sel === id ? 's' : '') + (yeni === id ? 'y' : '') + (drag?.move && drag.id === id ? 'g' : '') : '';
      if (y._k === key) return;
      y._k = key;
      if (!t) return y.replaceChildren();
      const e = tasEl(t); e.classList.toggle('secili', sel === id); e.classList.toggle('yeni', yeni === id); e.classList.toggle('gitti', !!drag?.move && drag.id === id);
      y.replaceChildren(e);
    });
  }
  function draw() {
    istaka();
    const ok = okeyTasi(S.gos), me = mi();
    kose.forEach((d) => { d.hidden = true; });
    S.players.forEach((p, i) => {
      const n = koseIdx(i), d = kose[n], t = S.yer[i], y = d.firstChild, key = t ? t.id : '';
      d.hidden = false; d.classList.toggle('al', n === 3 && cekebilir() && !!t); d.classList.toggle('at', n === 0 && atabilir());
      if (y._k !== key) { y._k = key; y.replaceChildren(...(t ? [tasEl(t)] : [])); }
      d.lastChild.textContent = i === me ? 'Senin attığın' : p.name;
    });
    yigin.lastChild.textContent = S.kalan; yigin.disabled = !cekebilir(); yigin.classList.toggle('al', cekebilir());
    if (gos._k !== S.gos.id) { gos._k = S.gos.id; gos.firstChild.replaceChildren(tasEl(S.gos)); gos.lastChild.textContent = 'Okey: ' + tasAdi(ok); }
    ipucu.textContent = S.phase !== 'play' ? '' : cekebilir() ? (solTas() ? 'Yığından ya da soldaki taştan çek' : 'Yığından taş çek') : atabilir() ? (sel == null ? 'Atacağın taşı seç ya da sağ alta sürükle' : '') : '';
    const oy = S.phase === 'play';
    bGos.hidden = !S.ilk || S.gd || !oy; bBit.disabled = bAt.disabled = !atabilir() || sel == null; bAt.hidden = bBit.hidden = !oy;
  }
  // Rakibin eli masanın kenarındadır: sağdaki sağda, karşıdaki üstte, soldaki solda
  const yon = (i) => ({ getBoundingClientRect() {
    const r = root.getBoundingClientRect(), n = koseIdx(i);
    return { x: n === 1 ? r.right : n === 3 ? r.left : r.x + r.width / 2, y: n === 2 ? r.top + 30 : r.y + r.height / 2, width: 0, height: 0 };
  } });
  async function uc(kart, a, b, ms = 340) {
    if (!a || !b || sakin()) return;
    const A = a.getBoundingClientRect(), B = b.getBoundingClientRect(), w = 38;
    kart.classList.add('ucan'); kart.style.setProperty('--w', w + 'px'); document.body.append(kart);
    const at = (R, s) => `translate(${R.x + R.width / 2 - w / 2}px,${R.y + R.height / 2 - w * 0.7}px) scale(${s})`;
    try { await kart.animate([{ transform: at(A, 1), opacity: A.width ? 1 : 0 }, { opacity: 1, offset: 0.25 }, { opacity: 1, offset: 0.75 }, { transform: at(B, 1), opacity: B.width ? 1 : 0 }], { duration: ms, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' }).finished; } catch {}
    kart.remove();
  }
  async function play(e, s) {
    const ben = e.o === mi(), kimde = ben ? hand : yon(e.o);
    if (e.t === 'gos') { ses('kabul'); toast((ben ? 'Göstergeyi gösterdin' : S.players[e.o].name + ' göstergeyi gösterdi') + ', diğerlerinden 1 puan düştü.'); return; }
    if (e.t === 'cek') { ses('tas'); return uc(tasEl(e.tas || null), e.tas ? kose[koseIdx((e.o + k() - 1) % k())].firstChild : yigin, ben && hedef != null ? yuva[hedef] : kimde); }
    const src = ben ? yuva[yer.indexOf(e.tas.id)] : kimde;
    if (ben && src && drag?.id !== e.tas.id) src.replaceChildren(), (src._k = '');
    ses('tas');
    await uc(tasEl(e.tas), e.son || src, e.t === 'bit' ? gos : kose[koseIdx(e.o)].firstChild);
    if (e.t === 'bit') await wait(350);
  }
  async function loop() {
    busy = true; const v = ver;
    while (queue.length) {
      const s = queue.shift();
      if (s.ev && s.ev.k !== seen) { const art = s.ev.k > seen; seen = s.ev.k; if (art && s.el === S.el && !document.hidden && queue.length < 4) await play(s.ev, s); if (v !== ver) return; }
      const was = S; S = s; busy = queue.length > 0;
      if (s.turn !== s.me) yeni = 0;
      esitle(s.el !== was.el); draw(); done(s, was);
    }
    busy = false; draw();
  }
  const iste = (o) => { if (!send({ ...o, n: S.n })) return false; const t = asked = Date.now(); buzz(8); draw(); setTimeout(() => { if (asked === t) { asked = 0; if (S) draw(); } }, 7000); return true; };
  const sira = () => toast(S.phase !== 'play' ? 'El bitti.' : S.turn !== S.me ? 'Sıra sende değil.' : !S.al ? 'Önce taş çek.' : 'Taşın hazır, şimdi bir taş at.');
  const cek = (yerden, p = null) => { if (!cekebilir()) return asked || busy ? undefined : sira(); if (yerden && !solTas()) return; hedef = p; if (!iste({ t: 'take', yerden })) hedef = null; };
  const at = (id) => { if (!atabilir()) return asked || busy ? undefined : sira(); iste({ t: 'drop', id }); };
  function bitir(id) { // perler ıstakadaki boşluklardan okunur
    if (!atabilir()) return asked || busy ? undefined : sira();
    const g = []; let p = null;
    yer.forEach((x, i) => { if (i % SIRA === 0) p = null; if (x == null || x === id) { p = null; return; } if (!p) g.push(p = []); p.push(x); });
    const r = elKontrol(g.map((q) => q.map(bul)), okeyTasi(S.gos));
    if (r.ok) return iste({ t: 'bitir', id, g });
    ses('yanlis'); buzz([40, 40, 40]); toast('İşaretli taşlar per olmuyor. Perlerin arasında birer boşluk bırak.');
    const kotu = new Set(r.bad.flatMap((i) => g[i]));
    yuva.forEach((y, i) => { if (kotu.has(yer[i]) && y.firstChild) { const f = y.firstChild; f.classList.add('olmaz'); setTimeout(() => f.classList.remove('olmaz'), 1600); } });
  }
  bAt.onclick = () => sel != null && at(sel);
  bBit.onclick = () => sel != null && bitir(sel);
  bGos.onclick = () => { if (S) send({ t: 'goster' }); };

  /* dokunma ve sürükleme */
  const icinde = (r, x, y, m = 0) => x >= r.left - m && x <= r.right + m && y >= r.top - m && y <= r.bottom + m;
  const yuvaAt = (x, y) => {
    const r = hand.getBoundingClientRect(); if (!icinde(r, x, y, 16)) return -1;
    let best = -1, d = 1e9; yuva.forEach((e, i) => { const q = e.getBoundingClientRect(), z = Math.hypot(q.x + q.width / 2 - x, (q.y + q.height / 2 - y) * 0.8); if (z < d) { d = z; best = i; } }); return best;
  };
  function down(e) {
    if (!S || S.phase !== 'play' || drag || e.button > 0) return;
    const y = e.target.closest?.('.yuva'), kaynak = e.target.closest?.('.ok-yigin') ? 'y' : e.target.closest?.('.sol-alt') ? 's' : null, i = yuva.indexOf(y);
    const id = i >= 0 ? yer[i] : null;
    drag = { id, slot: i, kaynak, sag: !!e.target.closest?.('.sag-alt'), x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, pid: e.pointerId, move: false, aim: null, touch: e.pointerType !== 'mouse' };
  }
  const hayalet = el('ok-hayalet'); hayalet.hidden = true; document.body.append(hayalet);
  function moved() {
    raf = 0; if (!drag?.move) return;
    const x = drag.x, y = drag.y - (drag.touch ? 34 : 0), w = drag.w;
    hayalet.style.transform = `translate3d(${x - w / 2}px,${y - w * 0.7}px,0)`;
    const p = yuvaAt(x, y); let a = p >= 0 ? yuva[p] : null;
    if (!a && drag.id != null && atabilir()) a = icinde(kose[0].getBoundingClientRect(), x, y, 34) ? kose[0] : icinde(gos.getBoundingClientRect(), x, y, 14) ? gos : null;
    drag.p = p; if (a !== drag.aim) { drag.aim?.classList.remove('hedef'); a?.classList.add('hedef'); drag.aim = a; }
  }
  addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.pid) return;
    drag.x = e.clientX; drag.y = e.clientY;
    if (!drag.move && !drag.no && Math.hypot(drag.x - drag.x0, drag.y - drag.y0) > 7) {
      const t = drag.id != null ? bul(drag.id) : null;
      if (!t && !(drag.kaynak && cekebilir() && (drag.kaynak === 'y' || solTas()))) { drag.no = true; return; }
      drag.move = true; drag.w = yuva[0].getBoundingClientRect().width * 1.25;
      hayalet.style.setProperty('--w', drag.w + 'px'); hayalet.replaceChildren(tasEl(t || (drag.kaynak === 's' ? solTas() : null))); hayalet.hidden = false; istaka();
    }
    if (drag.move && !raf) raf = requestAnimationFrame(moved);
  }, { passive: true });
  function up(e) {
    if (!drag || e.pointerId !== drag.pid) return;
    if (drag.move) { drag.x = e.clientX || drag.x; drag.y = e.clientY || drag.y; moved(); }
    cancelAnimationFrame(raf); raf = 0;
    const d = drag; drag = null; hayalet.hidden = true; d.aim?.classList.remove('hedef');
    if (!S || S.phase !== 'play') return;
    const iptal = e.type === 'pointercancel';
    if (d.move && !iptal) {
      if (d.id != null && bul(d.id)) { if (d.p >= 0) { koy(d.id, d.p); yeni = 0; sel = null; ses('tas'); sakla(); } else if (d.aim === kose[0]) { istaka(); return at(d.id); } else if (d.aim === gos) { istaka(); return bitir(d.id); } }
      else if (d.kaynak && d.p >= 0) return cek(d.kaynak === 's', d.p);
      return draw();
    }
    if (iptal || d.no || d.move) return draw();
    if (d.kaynak) return cek(d.kaynak === 's');
    if (d.sag) return sel != null ? at(sel) : undefined;
    if (d.slot < 0) return;
    if (d.id != null) sel = sel === d.id ? null : d.id; else if (sel != null) { koy(sel, d.slot); sel = null; yeni = 0; ses('tas'); sakla(); }
    buzz(8); draw();
  }
  for (const r of [root, hand]) r.addEventListener('pointerdown', down);
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  yigin.onclick = (e) => { if (e.detail === 0) cek(false); }; // klavye ile
  return {
    busy: () => busy,
    show(s, fresh) {
      asked = 0;
      if (fresh || !S) { ver++; queue = []; busy = false; hedef = null; yeni = 0; seen = s.ev?.k || 0; const ayni = S && S.el === s.el && yer.length; S = s; if (!ayni) sel = null; esitle(!ayni); yeni = 0; draw(); return done(s, null); }
      queue.push(s); if (!busy) loop();
    },
    stop() { ver++; queue = []; busy = false; S = null; yer = []; sel = null; drag = null; hayalet.hidden = true; for (const x of document.querySelectorAll('.ucan')) x.remove(); },
  };
}
