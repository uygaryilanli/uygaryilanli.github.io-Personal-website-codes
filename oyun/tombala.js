// Tombala ekranı: torbadan taşı çeken de, kartını işaretleyen de, çinkoyu söyleyen de oyuncudur.
export function tombala({ board, side, el, button, send, ses, buzz, toast, modal, closeModal, who, renkAd, store }) {
  let S = null, id = null, isaret = new Set(), acilis = 0, saat = 0, kartK = '', gor = 0, bantT = 0;
  const t = () => S.tb, ceker = () => !!S && S.phase === 'play' && t().asama === 'cek' && S.turn === S.me, ODUL = ['1. çinko', '2. çinko', 'Tombala'];

  const ust = el('div', 'tb-ust'), torba = button('', 'tb-torba', () => cek()), kalan = el('b'), orta = el('div', 'tb-orta'), tas = el('b', 'tb-tas'), kim = el('small'), yan = el('div', 'tb-yan'), son = el('div', 'tb-son'), hepsi = button('Çekilenler', 'btn sm', () => tablo());
  torba.setAttribute('aria-label', 'Torbadan taş çek'); tas.setAttribute('aria-live', 'polite'); torba.append(kalan); orta.append(tas, kim); yan.append(son, hepsi); ust.append(torba, orta, yan);
  const odul = el('div', 'tb-odul'), kartlar = el('div', 'tb-kartlar'), bant = el('div', 'tb-bant'); bant.hidden = true; board.append(ust, odul, kartlar, bant);
  const cinko = button('Çinko!', 'btn tb-soz', () => soyle('cinko')), tom = button('Tombala!', 'btn tb-soz', () => soyle('tombala')), ana = button('', 'btn green', () => cek()), degis = button('Başka kart ver', 'btn', () => send({ t: 'degis' }));
  side.append(cinko, tom, degis, ana);

  function cek() {
    if (!S || S.phase !== 'play') return;
    if (t().asama === 'sec') return !t().hazir.includes(S.me) && send({ t: 'hazirim' });
    if (!ceker()) return;
    if (Date.now() < acilis) return toast('Biraz bekle, herkes kartına baksın');
    buzz(15); send({ t: 'cek', n: S.n });
  }
  const soyle = (tip) => { if (S?.phase === 'play' && t().asama !== 'sec') { buzz(20); send({ t: 'soyle', tip, i: [...isaret] }); } };
  function bas(b) { // işaret yalnızca bu telefonda durur, söyleyince sunucu denetler
    const n = b._n; if (!S || S.phase !== 'play' || t().asama === 'sec' || isaret.has(n)) return;
    if (!t().cik.includes(n)) { toast(n + ' daha çekilmedi'); buzz(30); b.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 160 }); return; }
    isaret.add(n); store.set('tombala', { id, i: [...isaret] }); ses('tas'); buzz(12); boya();
  }
  const boya = () => { for (const b of kartlar.querySelectorAll('button')) { const v = isaret.has(b._n); b.classList.toggle('var', v); b.classList.toggle('bak', !v && !!S.ayar.ip && t().cik.includes(b._n)); b.setAttribute('aria-pressed', String(v)); } };
  function kartCiz() {
    const k = JSON.stringify(t().kartlar); if (k === kartK) return; kartK = k;
    board.classList.toggle('uc', t().kartlar.length === 3); side.classList.toggle('uc', t().kartlar.length === 3); kartlar.style.setProperty('--sira', t().kartlar.length * 3); kartlar.style.setProperty('--adet', t().kartlar.length);
    kartlar.replaceChildren(...t().kartlar.map((l, i) => { const d = el('div', 'tb-kart r' + i); d.append(...l.map((n) => { if (!n) return el('i'); const b = button(String(n), '', () => bas(b)); b._n = n; return b; })); return d; }));
  }
  function tablo() {
    const d = el('div', 'tb-tablo'), c = new Set(t().cik); d.append(...Array.from({ length: 90 }, (_, i) => el('span', c.has(i + 1) ? 'var' : '', String(i + 1))));
    modal(el('h2', '', 'Çekilen taşlar'), el('p', '', c.size + ' taş çekildi'), d, button('Kapat', 'btn green', closeModal));
  }
  function dugme() {
    if (!S) return; const o = t(), oy = S.phase === 'play', sec = oy && o.asama === 'sec', hz = o.hazir.includes(S.me), bek = Math.ceil((acilis - Date.now()) / 1000);
    cinko.hidden = tom.hidden = !oy || sec; degis.hidden = !sec || hz; ana.hidden = !oy; side.classList.toggle('sec', sec);
    cinko.disabled = !!o.odul[1] && o.odul[1].no !== o.cik.length || o.asama === 'son' && !!o.odul[2];
    ana.disabled = sec ? hz : !ceker() || bek > 0;
    ana.textContent = sec ? (hz ? 'Diğerleri bekleniyor' : 'Bu kartla hazırım') : o.asama === 'son' ? (o.odul[2] ? 'Tombala yapan başka var mı?' : 'Torba bitti, son sözler!') : !ceker() ? who(S.turn) + (side.classList.contains('uc') ? ' çekecek' : ' taş çekecek') : bek > 0 ? 'Kartına bak… ' + bek : 'Taş çek';
    torba.classList.toggle('hazir', ceker() && bek <= 0);
  }
  function bantla(e) { clearTimeout(bantT); bant.replaceChildren(el('b', '', e.tip === 'tombala' ? 'TOMBALA!' : ODUL[e.tip === 'cinko1' ? 0 : 1].toLocaleUpperCase('tr') + '!'), el('span', '', who(e.pid) + ' +' + e.p)); bant.hidden = false; bant.style.animation = 'none'; void bant.offsetWidth; bant.style.animation = ''; bantT = setTimeout(() => (bant.hidden = true), 1600); }
  return {
    kendi: false, busy: () => false,
    status(s) { const o = s.tb, b = s.turn === s.me; return s.phase === 'over' ? 'El bitti' : o.asama === 'sec' ? 'Kartını seç' : o.asama === 'son' ? 'Son söz hakkı!' : b ? 'Taşı sen çek!' : s.el + '. el / ' + s.ayar.tur; },
    deger: (s, p) => p.score + (s.tb?.asama === 'sec' && s.tb.hazir.includes(p.id) ? ' ✓' : ''),
    sinif: () => '',
    show(s, old) {
      S = s; const o = s.tb, e = o.ev;
      if (o.id !== id) { id = o.id; const k = store.get('tombala'); isaret = new Set(k?.id === id ? k.i : []); kartK = ''; bant.hidden = true; }
      acilis = Date.now() + s.ayar.ara * 1000 - o.yas; if (!saat) saat = setInterval(dugme, 250);
      kartCiz(); boya(); kalan.textContent = 90 - o.cik.length;
      const sn = o.cik.at(-1); tas.textContent = sn || '?'; tas.classList.toggle('bos', !sn);
      kim.textContent = sn ? (o.ceken ? who(o.ceken) + ' çekti' : 'Süre doldu, oyun çekti') : 'Taş bekleniyor'; kim.className = sn && o.ceken ? renkAd(o.ceken) : '';
      son.replaceChildren(...o.cik.slice(-6, -1).reverse().map((n) => el('span', '', String(n)))); hepsi.disabled = !sn;
      odul.replaceChildren(...ODUL.map((ad, i) => { const x = o.odul[i], d = el('div', x ? 'alindi' : ''); d.append(el('small', '', ad), x ? el('b', renkAd(x.kim[0]), x.kim.map(who).join(', ')) : el('b', '', s.ayar[['c1', 'c2', 'tom'][i]] + (o.kartlar.length === 3 ? '' : ' puan'))); return d; }));
      dugme();
      if (!old || gor === e.k || e.k < gor) { gor = e.k; return; }
      gor = e.k;
      if (e.tip === 'tas') { ses('taslar'); tas.animate([{ transform: 'translateX(-70px) scale(.3)', opacity: 0 }, { transform: 'scale(1.14)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); torba.animate([{ transform: 'rotate(-7deg)' }, { transform: 'rotate(7deg)' }, { transform: 'none' }], { duration: 260 }); if (ceker()) buzz(25); }
      else if (e.tip === 'yanlis') { ses('yanlis'); toast((e.pid === s.me ? 'Yanlış ' + (e.soz === 'tombala' ? 'tombala' : 'çinko') + '! İşaretlerine bak' : who(e.pid) + ' yanlış söyledi') + (e.p ? ' (−' + e.p + ')' : '')); }
      else if (e.tip !== 'el') { bantla(e); ses('kabul'); buzz([40, 40, 100]); }
      else ses('dagit');
    },
    kazandi(s) { const en = Math.max(...s.players.map((p) => (s.bitti ? p.score : s.tb.kazanc[p.id] || 0))), b = s.players.find((p) => p.id === s.me); return en > 0 && (s.bitti ? b.score : s.tb.kazanc[b.id] || 0) === en; },
    sonuc(s) {
      const o = s.tb, ad = (l) => l.map((p) => p.name).join(' ve '), en = Math.max(...s.players.map((p) => p.score)), ilk = s.players.filter((p) => p.score === en), tk = s.players.filter((p) => o.odul[2]?.kim.includes(p.id)), ben = (l) => l.length === 1 && l[0].id === s.me;
      const g = s.players.slice().sort((a, b) => b.score - a.score).map((p) => { const r = el('div', 'rank ' + renkAd(p.id)), k = o.kazanc[p.id] || 0; r.append(el('span', '', p.name), el('b', '', p.score + (k ? ' (' + (k > 0 ? '+' : '−') + Math.abs(k) + ')' : ''))); return r; });
      return { k: 'tombala' + o.id + s.bitti, baslik: s.bitti ? (ben(ilk) ? 'Oyunu kazandın!' : ad(ilk) + ' kazandı!') : !tk.length ? 'Tombala yapan olmadı' : ben(tk) ? 'Tombala yaptın!' : ad(tk) + ' tombala yaptı!', govde: g, yine: s.bitti ? 'Yeni oyun' : 'Sonraki el' };
    },
    stop() { S = null; id = null; kartK = ''; gor = 0; clearInterval(saat); saat = 0; clearTimeout(bantT); bant.hidden = true; },
  };
}
