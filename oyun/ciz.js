// Çiz ve tahmin et ekranı. Kelime yalnızca çizene ve bilene gelir; çizgiler 1000x750'lik ortak tuvale çizilir, herkes aynısını görür.
const RENK = ['#16233d', '#e02640', '#ff8a1f', '#ffc61a', '#14a155', '#1f6fe5', '#ff6fae', '#8a5226', '#ffffff'], AD = ['Siyah', 'Kırmızı', 'Turuncu', 'Sarı', 'Yeşil', 'Mavi', 'Pembe', 'Kahverengi', 'Silgi'], KALIN = [7, 16, 44];

export function ciz({ board, side, el, button, send, hizli, ses, buzz, who, renkAd }) {
  let S = null, l = [], no = -1, renk = 0, kalin = 0, cz = null, bek = [], sonT = 0, zaman = 0;
  const ben = () => !!S && S.phase === 'play' && S.turn === S.me, cizebilir = () => ben() && S.c.asama === 'ciz';

  /* tuval */
  const kutu = el('div', 'cz-kutu'), cv = el('canvas', 'cz-tuval'), kelime = el('p', 'cz-kelime'), ust = el('div', 'cz-ust'), x = cv.getContext('2d');
  cv.width = 1000; cv.height = 750; cv.setAttribute('aria-label', 'Çizim'); kutu.append(cv, ust); board.append(kelime, kutu);
  const kalem = (o) => { x.strokeStyle = x.fillStyle = RENK[o.c]; x.lineWidth = o.c === 8 ? KALIN[o.w] * 1.6 : KALIN[o.w]; x.lineCap = x.lineJoin = 'round'; };
  // i: bu sayıdan önceki noktalar zaten çizildi. Noktaların ortasından geçen eğri, köşeleri yumuşatır
  function boya(o, i) {
    const p = o.p; kalem(o);
    if (!i) { x.beginPath(); x.arc(p[0], p[1], x.lineWidth / 2, 0, 7); x.fill(); i = 2; }
    if (p.length <= i) return;
    x.beginPath();
    const orta = (k) => [(p[k - 2] + p[k]) / 2, (p[k - 1] + p[k + 1]) / 2];
    if (i >= 4) x.moveTo(...orta(i - 2)); else x.moveTo(p[0], p[1]);
    for (let k = i; k < p.length; k += 2) { const q = orta(k); x.quadraticCurveTo(p[k - 2], p[k - 1], q[0], q[1]); }
    x.lineTo(p.at(-2), p.at(-1)); x.stroke();
  }
  const sil = () => { x.fillStyle = '#fff'; x.fillRect(0, 0, 1000, 750); };
  const hepsi = () => { sil(); for (const o of l) boya(o, 0); };
  sil();
  function yolla() {
    clearTimeout(zaman); zaman = 0;
    while (bek.length) { const p = bek.splice(0, 200); hizli({ t: 'ciz', d: no, c: cz.c, w: cz.w, y: cz.yeni ? 1 : 0, p }); cz.yeni = false; }
  }
  const nokta = (e, r) => [Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * 1000), Math.round(Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) * 750)];
  cv.addEventListener('pointerdown', (e) => {
    if (!cizebilir() || cz || e.button > 0) return;
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {}
    const r = cv.getBoundingClientRect(), p = nokta(e, r);
    cz = { c: renk, w: kalin, p, yeni: true, id: e.pointerId, r }; l.push(cz); bek = [...p]; boya(cz, 0); zaman = setTimeout(yolla, 110);
  });
  cv.addEventListener('pointermove', (e) => {
    if (!cz || e.pointerId !== cz.id) return;
    const i = cz.p.length, a = e.getCoalescedEvents?.();
    for (const q of a?.length ? a : [e]) { const p = nokta(q, cz.r); if (Math.hypot(p[0] - cz.p.at(-2), p[1] - cz.p.at(-1)) < 5) continue; cz.p.push(...p); bek.push(...p); }
    if (cz.p.length > i) { boya(cz, i); if (!zaman) zaman = setTimeout(yolla, 110); }
  });
  const birak = (e) => { if (!cz || (e && e.pointerId !== cz.id)) return; yolla(); cz = null; };
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(t, birak);

  /* çizenin araçları */
  const arac = el('div', 'cz-arac'), renkler = el('div', 'cz-renk'), isler = el('div', 'cz-is');
  RENK.forEach((c, i) => { const b = button('', 'cz-r' + (i === 8 ? ' silgi' : ''), () => { renk = i; secim(); buzz(6); }); b.style.setProperty('--r', c); b.setAttribute('aria-label', AD[i]); renkler.append(b); });
  const kal = KALIN.map((k, i) => { const b = button('', 'cz-k', () => { kalin = i; secim(); buzz(6); }), n = el('i'); n.style.setProperty('--k', [6, 13, 24][i] + 'px'); b.append(n); b.setAttribute('aria-label', ['İnce', 'Orta', 'Kalın'][i] + ' uç'); return b; });
  const geri = button('Geri al', 'btn sm', () => { if (!cizebilir() || cz || !l.length) return; l.pop(); hepsi(); hizli({ t: 'geri', d: no }); });
  const temiz = button('Temizle', 'btn sm', () => { if (!cizebilir() || cz || !l.length) return; l = []; sil(); hizli({ t: 'temizle', d: no }); });
  const ipucu = button('', 'btn green sm', () => cizebilir() && send({ t: 'ipucu', d: no }));
  isler.append(...kal, geri, temiz, ipucu); arac.append(renkler, isler);
  const secim = () => { [...renkler.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === renk))); kal.forEach((b, i) => b.setAttribute('aria-pressed', String(i === kalin))); };
  secim();

  /* tahmin */
  const sohbet = el('ol', 'cz-soh'), form = el('form', 'cz-form'), gir = el('input'), yolBtn = el('button', 'btn green', 'Gönder');
  sohbet.setAttribute('aria-live', 'polite');
  gir.maxLength = 40; gir.placeholder = 'Tahminini yaz'; gir.setAttribute('aria-label', 'Tahminin'); gir.autocomplete = 'off'; gir.spellcheck = false; gir.enterKeyHint = 'send'; gir.setAttribute('autocapitalize', 'none');
  form.append(gir, yolBtn); side.append(arac, form, sohbet);
  form.onsubmit = (e) => { e.preventDefault(); const y = gir.value.trim(); if (y && send({ t: 'tahmin', d: no, y })) gir.value = ''; gir.focus(); };
  yolBtn.onpointerdown = (e) => e.preventDefault(); // klavye kapanmasın

  function ustYaz() { // tuvalin üstünde çıkan seçim ve sonuç ekranı
    const c = S.c, k = c.asama + c.no + (c.sec ? 's' : '') + (c.sonra === S.me) + (S.phase === 'play');
    if (ust._k === k) return; ust._k = k;
    ust.hidden = c.asama === 'ciz' || S.phase !== 'play';
    if (ust.hidden) return ust.replaceChildren();
    if (c.asama === 'sec') {
      if (!c.sec) return ust.replaceChildren(el('h3', '', who(S.turn) + ' kelime seçiyor'), el('p', '', 'Az sonra çizmeye başlayacak.'));
      const f = el('form', 'cz-kendi'), i = el('input'), b = el('button', 'btn sm', 'Bunu çiz'), d = el('div', 'cz-sec'), n = S.n;
      i.maxLength = 20; i.placeholder = 'Ya da kendin yaz'; i.autocomplete = 'off'; i.setAttribute('aria-label', 'Kendi kelimen');
      f.append(i, b); f.onsubmit = (e) => { e.preventDefault(); if (i.value.trim()) { i.blur(); send({ t: 'kelime', n, yaz: i.value }); } };
      d.append(...c.sec.map((w, j) => button(w, 'btn green', () => send({ t: 'kelime', n, i: j }))));
      return ust.replaceChildren(el('h3', '', 'Ne çizeceksin?'), d, f);
    }
    const hic = !c.bilen.length, z = [el('small', '', hic ? 'Kimse bilemedi' : c.bilen.length + ' kişi bildi'), el('h3', 'cz-cevap', c.kelime)];
    if (!c.sonra) z.push(button('Sonuçlara bak', 'btn green', () => send({ t: 'hazir', n: S.n })));
    else if (c.sonra === S.me) z.push(button('Sıra bende, başla', 'btn green', () => send({ t: 'hazir', n: S.n })));
    else z.push(el('p', '', 'Sıradaki çizer: ' + who(c.sonra)));
    ust.replaceChildren(...z);
  }
  function kelimeYaz() {
    const c = S.c; kelime.replaceChildren(); kelime.hidden = c.asama !== 'ciz';
    if (c.asama !== 'ciz') return;
    if (c.kelime) { kelime.append(el('b', '', c.kelime)); return; }
    const sz = el('span', 'cz-maske'); let g = el('span');
    for (const h of c.maske) { if (h === ' ') { sz.append(g); g = el('span'); } else g.append(el('i', h ? 'hrf' : '', h)); }
    sz.append(g); kelime.append(sz); kelime.setAttribute('aria-label', c.maske.filter((h) => h !== ' ').length + ' harf');
  }
  return {
    status(s) { const c = s.c, b = s.turn === s.me; return s.phase === 'over' ? 'Oyun bitti' : c.asama === 'sec' ? (b ? 'Sıra sende, kelime seç!' : c.i + '. çizim / ' + c.top) : c.asama === 'ara' ? 'Cevap: ' + c.kelime : b ? 'Kelimeni çiz!' : c.bilen.includes(s.me) ? 'Bildin! Diğerleri bekleniyor' : who(s.turn) + ' çiziyor'; },
    deger: (s, p) => p.score + (s.c?.kazanc[p.id] ? ' ✓' : ''),
    sinif: (s, p) => (s.c?.bilen.includes(p.id) ? ' bildi' : ''),
    show(s, old) {
      S = s; const c = s.c, yeni = old?.c;
      if (c.no !== no) { no = c.no; l = []; cz = null; bek = []; sil(); gir.value = ''; }
      if (cz && !cizebilir()) { bek = []; cz = null; clearTimeout(zaman); zaman = 0; }
      const ciziyor = s.phase === 'play' && ben();
      arac.hidden = !(ciziyor && c.asama === 'ciz'); form.hidden = ciziyor || s.phase !== 'play' || c.asama !== 'ciz' || c.bilen.includes(s.me);
      if (form.hidden && document.activeElement === gir) gir.blur();
      cv.classList.toggle('kalem', cizebilir());
      ipucu.textContent = 'İpucu (' + c.hak + ')'; ipucu.disabled = !c.hak;
      kelimeYaz(); ustYaz();
      const sk = c.no + ':' + c.soh.length + JSON.stringify(c.soh.at(-1) || 0);
      if (sohbet._k !== sk) {
        sohbet._k = sk;
        sohbet.replaceChildren(...c.soh.slice().reverse().map((m) => { const li = el('li', m.p ? 'dogru' : ''); li.append(el('b', renkAd(m.pid), who(m.pid) + ':'), document.createTextNode(m.p ? ' Bildi! +' + m.p : ' ' + m.y)); return li; }));
      }
      if (!yeni) return;
      if (c.no !== yeni.no) { if (ben()) { ses('sira'); buzz(60); } }
      else if (c.asama === 'ara' && yeni.asama === 'ciz') ses(c.bilen.length ? 'kabul' : 'sure');
      else if (c.bilen.length > yeni.bilen.length) { ses('kabul'); if (c.bilen.at(-1) === s.me) buzz([40, 40, 80]); }
      else if (c.asama === 'ciz' && yeni.asama === 'sec' && !ben()) ses('koy');
    },
    mesaj(m) {
      if (m.t === 'tuval') { no = m.d; l = m.l; cz = null; bek = []; return hepsi(); }
      if (m.d !== no) return;
      if (m.t === 'geri') { l.pop(); return hepsi(); }
      if (m.t === 'temizle') { l = []; return sil(); }
      if (m.y || !l.length) { const o = { c: m.c, w: m.w, p: m.p }; l.push(o); boya(o, 0); } else { const o = l.at(-1), i = o.p.length; o.p.push(...m.p); boya(o, i); }
    },
    stop() { S = null; no = -1; l = []; cz = null; bek = []; clearTimeout(zaman); zaman = 0; ust._k = sohbet._k = ''; sohbet.replaceChildren(); gir.blur(); },
  };
}
