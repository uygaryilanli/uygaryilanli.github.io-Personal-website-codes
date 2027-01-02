// İsim Şehir ekranı: harfi durdur, kâğıdını doldur, cevapları birlikte denetle. Başkasının kâğıdı sırası gelmeden telefona gelmez.
export const KATEGORILER = ['İsim', 'Şehir', 'Ülke', 'Hayvan', 'Bitki', 'Eşya', 'Yiyecek', 'Meslek', 'Ünlü', 'Film ya da dizi', 'Marka'];
const HARF = [...'ABCÇDEFGHİKLMNOPRSŞTUVYZ'];
const sade = (x) => x.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[^a-z0-9]/g, '');

export function isim({ board, side, el, button, send, hizli, ses, buzz, who, renkAd }) {
  let S = null, no = '', son = 0, don = 0, saat = 0, yazildi = '', emin = false, bekle = 0;
  const g = () => S.is, yazar = () => !!S && S.phase === 'play' && g().asama === 'yaz' && !g().tamam.includes(S.me);

  const bas = el('div', 'is-bas'), harf = el('b', 'is-harf'), bilgi = el('div', 'is-bilgi'), baslik = el('h3'), alt = el('p'), sure = el('b', 'is-sure'), govde = el('div', 'is-govde'), kagit = el('div', 'is-kagit');
  harf.setAttribute('aria-live', 'polite'); bilgi.append(baslik, alt); bas.append(harf, bilgi, sure); kagit.append(bas, govde); board.append(kagit);
  const ana = button('', 'btn green', () => basildi()); side.append(ana);

  /* kâğıt */
  const gir = [], oku = () => gir.map((i) => i.value.trim());
  function yolla() { if (!yazar() || !gir.length) return; const c = oku(), k = c.join('|'); if (k !== yazildi) { yazildi = k; hizli({ t: 'yaz', el: g().el, c }); } }
  const tutar = (x) => sade(x).length >= 2 && x.trim()[0].toLocaleUpperCase('tr') === g().harf;
  function isaret(i) { const x = gir[i].value.trim(); gir[i].parentElement.className = 'is-satir' + (!x ? '' : tutar(x) ? ' tamam' : ' yanlis'); emin = false; dugme(); }
  function kagitKur() {
    gir.length = 0;
    govde.replaceChildren(...g().kats.map((k, i) => {
      const l = el('label', 'is-satir'), x = el('input');
      x.maxLength = 24; x.autocomplete = 'off'; x.spellcheck = false; x.enterKeyHint = i < g().kats.length - 1 ? 'next' : 'done'; x.value = g().cev?.[i] || '';
      x.oninput = () => { isaret(i); clearTimeout(bekle); bekle = setTimeout(yolla, 1500); }; x.onchange = x.onblur = yolla; // telefon kapansa da yazılan kaybolmasın
      x.onfocus = () => setTimeout(() => x.scrollIntoView({ block: 'center' }), 250);
      x.onkeydown = (e) => { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); const s = gir.slice(i + 1).find((y) => !y.value.trim()); if (s) s.focus(); else x.blur(); };
      l.append(el('span', '', KATEGORILER[k]), x); gir.push(x); return l;
    }));
    yazildi = oku().join('|'); gir.forEach((_, i) => isaret(i));
  }
  function basildi() {
    if (!S || S.phase !== 'play') return; const o = g();
    if (o.asama === 'cek') return S.turn === S.me && send({ t: 'dur', n: S.n });
    if (o.asama === 'oy') return S.turn === S.me && send({ t: 'ilerle', n: S.n });
    if (!yazar()) return;
    if (!emin && gir.some((x) => !tutar(x.value))) { emin = true; buzz(20); return dugme(); } // boş varsa bir kez daha sor
    document.activeElement?.blur?.(); send({ t: 'yaz', el: o.el, c: oku(), tamam: 1 });
  }
  function dugme() {
    const o = g(), b = S.turn === S.me; ana.hidden = S.phase !== 'play';
    ana.disabled = o.asama === 'yaz' ? !yazar() : !b;
    ana.textContent = o.asama === 'cek' ? (b ? 'Dur!' : who(S.turn) + ' harfi durduracak') : o.asama === 'oy' ? (b ? (o.kat < o.kats.length - 1 ? 'Sıradaki: ' + KATEGORILER[o.kats[o.kat + 1]] : 'Turu bitir') : who(S.turn) + ' ilerletecek') : !yazar() ? 'Diğerleri bekleniyor' : emin ? 'Eksikler var, yine de ver' : 'Kâğıdı ver';
  }
  /* cevapları denetleme */
  function oyCiz() {
    const o = g(), n = S.n;
    govde.replaceChildren(...o.liste.map((x) => {
      const r = el('div', 'is-cevap' + (x.p ? '' : ' sifir')), m = el('div'), ben = x.pid === S.me, bas = x.i.includes(S.me);
      m.append(el('small', renkAd(x.pid), who(x.pid)), el('b', x.e ? 'cizik' : '', x.c || 'Boş')); r.append(m);
      const not = x.y ? o.harf + ' ile başlamıyor' : x.e ? (x.i.includes(x.pid) ? 'Vazgeçti' : 'Sayılmadı') : x.i.length ? x.i.length + ' itiraz' : ''; if (not) m.append(el('em', '', not));
      if (x.c && !x.y) { const d = button(ben ? (bas ? 'Geri al' : 'Vazgeç') : bas ? 'İtirazı al' : 'Yanlış', 'btn sm is-it', () => send({ t: 'itiraz', n, pid: x.pid })); d.setAttribute('aria-pressed', String(bas)); r.append(d); }
      r.append(el('span', 'is-puan', '+' + x.p)); return r;
    }));
  }
  function cekCiz() {
    const o = g(); govde.replaceChildren();
    if (!o.onceki) { const p = el('p', 'is-kats', o.kats.map((k) => KATEGORILER[k]).join(' • ')); govde.append(el('h4', '', 'Bu oyunda yazılacaklar'), p); return; }
    govde.append(el('h4', '', o.onceki.harf + ' harfinde alınan puanlar'), ...S.players.slice().sort((a, b) => o.onceki.puan[b.id] - o.onceki.puan[a.id]).map((p) => { const r = el('div', 'is-cevap'), m = el('div'); m.append(el('b', renkAd(p.id), who(p.id))); r.append(m, el('span', 'is-puan', '+' + o.onceki.puan[p.id])); return r; }));
  }
  const dondur = (ac) => { clearInterval(don); don = 0; if (ac) don = setInterval(() => { if (!document.hidden) harf.textContent = HARF[Math.floor(Math.random() * HARF.length)]; }, 75); };
  function tik() { // kalan süre kâğıdın üstünde de durur; süre biterken yazılanlar gönderilir
    if (!S || S.phase !== 'play' || g().asama !== 'yaz') { sure.hidden = true; return; }
    const ms = son - Date.now(), s = Math.max(0, Math.ceil(ms / 1000)), t = String(s);
    sure.hidden = false; if (sure.textContent !== t) { sure.textContent = t; sure.classList.toggle('az', s <= 10); if (s && s <= 5 && S.turn !== S.me) ses('saat'); }
    if (ms < 1600) yolla();
  }
  return {
    kendi: false, busy: () => false,
    status(s) { const o = s.is, b = s.turn === s.me; return s.phase === 'over' ? 'Oyun bitti' : o.asama === 'cek' ? (b ? 'Harfi sen durdur!' : 'Harf seçiliyor') : o.asama === 'yaz' ? (o.tamam.includes(s.me) ? 'Kâğıdını verdin' : 'Kâğıdını doldur!') : 'Cevaplara bakın'; },
    deger: (s, p) => p.score + (s.is?.asama === 'yaz' && s.is.tamam.includes(p.id) ? ' ✓' : ''),
    sinif: (s, p) => (s.is?.asama === 'yaz' && s.is.tamam.includes(p.id) ? ' bildi' : ''),
    show(s, old) {
      S = s; const o = s.is, e = old?.is; son = Date.now() + (s.left || 0);
      const k = s.phase + o.el + o.asama + o.kat, yeni = k !== no; no = k;
      kagit.dataset.a = o.asama;
      if (!saat) saat = setInterval(tik, 200);
      if (yeni) { sure.textContent = ''; emin = false; dondur(s.phase === 'play' && o.asama === 'cek'); govde.scrollTop = 0; if (o.asama !== 'yaz') { gir.length = 0; document.activeElement?.blur?.(); } }
      if (o.harf) harf.textContent = o.harf; else if (!don) harf.textContent = '★';
      if (o.asama === 'cek') { baslik.textContent = o.el + '. tur'; alt.textContent = s.turn === s.me ? 'Dur de, harf belli olsun' : who(s.turn) + ' durduracak'; if (yeni) cekCiz(); }
      else if (o.asama === 'yaz') {
        if (yeni) kagitKur();
        const t = !yazar(); for (const x of gir) x.disabled = t;
        baslik.textContent = o.harf + ' ile başlasın';
        alt.textContent = o.bitiren ? who(o.bitiren) + ' bitirdi, acele et!' : o.tamam.length ? o.tamam.length + ' kişi kâğıdını verdi' : o.el + '. tur / ' + o.top;
      } else if (o.asama === 'oy') { baslik.textContent = KATEGORILER[o.kats[o.kat]]; alt.textContent = o.kat + 1 + ' / ' + o.kats.length + ' • Yanlış olana itiraz et'; oyCiz(); }
      else { baslik.textContent = 'Oyun bitti'; alt.textContent = o.top + ' tur oynandı'; if (yeni) cekCiz(); }
      dugme(); tik();
      if (!e) return;
      if (o.asama === 'yaz' && e.asama === 'cek') { ses('kabul'); buzz(40); harf.animate([{ transform: 'scale(1.5)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); }
      else if (o.asama === 'yaz' && o.bitiren && !e.bitiren) { ses('sure'); buzz([60, 40, 60]); }
      else if (o.asama === 'yaz' && o.tamam.length > e.tamam.length) ses('kart');
      else if (o.asama === 'oy' && e.asama === 'yaz') ses('dagit');
      else if (o.asama === 'oy' && o.kat !== e.kat) ses('kart');
      else if (o.asama === 'oy' && JSON.stringify(o.liste) !== JSON.stringify(e.liste)) ses('koy');
      else if (o.asama === 'cek' && e.asama === 'oy' && s.turn === s.me) { ses('sira'); buzz(60); }
    },
    stop() { S = null; clearTimeout(bekle); no = ''; dondur(false); clearInterval(saat); saat = 0; gir.length = 0; govde.replaceChildren(); },
  };
}
