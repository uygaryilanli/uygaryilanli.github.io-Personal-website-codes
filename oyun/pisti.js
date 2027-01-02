// Pişti ekranı. Kartı sen dağıtır, sen atar, yerdekileri sen toplarsın. Kapalı kartların ne olduğu buraya hiç gelmez.
import { SEKIL, svg, YAZI, AD, RENK, TAC } from './papaz.js';
const sakin = () => matchMedia('(prefers-reduced-motion:reduce)').matches, bekle = (ms) => new Promise((r) => setTimeout(r, ms));

export function pisti({ board, side, el, button, send, ses, buzz, toast, who, renkAd }) {
  let S = null, sec = null, ver = 0, gorulen = 0, soruldu = 0, dongu = false, sira = [], tut = null;
  const ben = () => S.players.findIndex((p) => p.id === S.me), bende = () => !!S && S.phase === 'play' && S.turn === S.me && !soruldu && !dongu;
  const taraf = (i) => (S.ps.esli ? i % 2 : i), adi = (c) => RENK[c.s][0].toLocaleUpperCase('tr') + RENK[c.s].slice(1) + ' ' + AD[c.r];
  const yuz = (c, tag = 'div') => { const e = el(tag, 'kart ps-k ' + (c.s === 1 || c.s === 2 ? 'al' : 'kara')); if (tag === 'button') e.type = 'button'; e.append(el('b', '', YAZI(c.r)), svg(SEKIL[c.s])); e.setAttribute('aria-label', adi(c)); return e; };
  const sirt = (c = '') => { const e = el('div', 'kart sirt ' + c); e.append(svg(TAC)); return e; };
  /* masa */
  const ms = el('div', 'ps'), orta = el('div', 'ps-orta'), deste = el('button', 'ps-deste'), yer = el('button', 'ps-yer'), yerSay = el('p', 'ps-say'), altim = el('p', 'ps-benim'), kisi = ['', 'sag', 'ust', 'sol'].map((c) => c && el('div', 'ps-kisi ' + c));
  deste.type = yer.type = 'button'; orta.append(deste, yer); ms.append(...kisi.slice(1), orta, yerSay, altim); board.append(ms);
  const elim = el('div', 'ps-el'), act = button('', 'btn green', () => hamle()); side.append(elim, act);
  const konum = (i) => { const k = S.players.length, d = (i - ben() + k) % k; return d === 0 ? 0 : k === 2 ? 1 : k === 3 ? (d === 1 ? 1 : 3) : d; }; // senden sonra oynayan sağda
  const yerOf = (i) => (i === ben() ? elim : kisi[konum(i)]);
  function iste(o) { if (!bende() || !send({ ...o, n: S.n })) return; const t = soruldu = Date.now(); buzz(8); ciz(); setTimeout(() => { if (soruldu === t) { soruldu = 0; if (S) ciz(); } }, 7000); }
  const atKart = (id) => { if (bende() && S.ps.asama === 'at') iste({ t: 'at', id }); };
  const hamle = () => { if (!bende()) return; const a = S.ps.asama; if (a === 'dagit') iste({ t: 'dagit' }); else if (a === 'al') iste({ t: 'topla' }); else if (sec != null) atKart(sec); };
  deste.onclick = () => { if (bende() && S.ps.asama === 'dagit') hamle(); }; yer.onclick = () => { if (bende() && (S.ps.asama === 'al' || sec != null)) hamle(); };

  function ciz() {
    const p = S.ps, k = S.players.length, b = bende(), oynar = S.phase === 'play';
    if (!S.rack.some((c) => c.id === sec) || S.turn !== S.me) sec = null;
    for (const d of kisi.slice(1)) { d.hidden = true; d.className = d.className.replace(/ (turn|red|blue|green|orange)/g, ''); }
    S.players.forEach((x, i) => {
      const say = p.al[taraf(i)], pis = p.pis[taraf(i)], yazi = say + (pis ? ' · ' + pis + ' pişti' : '');
      if (i === ben()) { altim.textContent = (p.esli ? 'Takımın topladı: ' : 'Topladığın: ') + yazi.replace(/^\d+/, '$& kart'); return; }
      const d = kisi[konum(i)], f = el('div', 'ps-fan'); d.hidden = false; d.classList.add(renkAd(x.id)); d.classList.toggle('turn', oynar && S.turn === x.id);
      for (let j = 0; j < x.tiles; j++) f.append(sirt(renkAd(x.id)));
      d.replaceChildren(f, el('b', '', x.name), el('small', '', p.esli && taraf(i) === taraf(ben()) ? 'Eşin' : 'Topladı: ' + yazi));
    });
    ms.className = 'ps k' + k;
    deste.replaceChildren(...Array.from({ length: Math.min(3, Math.ceil(p.deste / 12)) }, () => sirt('blue')), ...(p.deste ? [el('span', '', p.deste)] : [])); deste.disabled = !(b && p.asama === 'dagit'); deste.classList.toggle('parla', b && p.asama === 'dagit'); deste.setAttribute('aria-label', 'Deste, ' + p.deste + ' kart');
    const l = [...Array.from({ length: p.kapali }, (_, i) => [sirt('blue'), i * 37]), ...p.yer.map((c) => [yuz(c), c.id])];
    yer.replaceChildren(...(l.length ? l : [[el('div', 'kart yer'), 0]]).map(([e, h], i) => { if (l.length) { e.style.setProperty('--r', ((h * 47) % 31) - 15 + 'deg'); e.style.setProperty('--x', ((h * 29) % 17) - 8 + '%'); e.style.setProperty('--y', ((h * 13) % 11) - 5 + '%'); } return e; }));
    yer.disabled = !(b && (p.asama === 'al' || sec != null)); yer.classList.toggle('parla', b && p.asama === 'al'); yer.setAttribute('aria-label', 'Yerdeki kartlar');
    yerSay.textContent = p.yn ? 'Yerde ' + p.yn + ' kart' : oynar && p.asama !== 'dagit' ? 'Yer boş' : '';
    elim.replaceChildren(...S.rack.map((c) => { const e = yuz(c, 'button'); e._c = c; e.classList.toggle('secili', c.id === sec); e.setAttribute('aria-pressed', c.id === sec); return e; }));
    elim.classList.toggle('pasif', !(b && p.asama === 'at'));
    act.hidden = !oynar; act.disabled = !b || (p.asama === 'at' && sec == null);
    act.textContent = S.turn !== S.me ? 'Sıranı bekle' : p.asama === 'dagit' ? 'Kart dağıt' : p.asama === 'al' ? 'Kartları topla' : sec == null ? 'Atacağın kartı seç' : 'Bu kartı at';
  }
  async function uc(kart, a, b, { ms: sure = 320, gec = 0, don = 0 } = {}) {
    if (!a || !b || sakin()) return;
    const A = a.getBoundingClientRect(), B = b.getBoundingClientRect(), w = Math.round(yer.getBoundingClientRect().width) || 60;
    kart.classList.add('ucan'); kart.style.width = w + 'px'; kart.style.setProperty('--w', w + 'px'); document.body.append(kart);
    const yerlestir = (R, r) => `translate(${R.x + R.width / 2 - w / 2}px,${R.y + R.height / 2 - w * 0.7}px) rotate(${r}deg)`;
    try { await kart.animate([{ transform: yerlestir(A, 0) }, { transform: yerlestir(B, don) }], { duration: sure, delay: gec, easing: 'cubic-bezier(.3,.6,.35,1)', fill: 'both' }).finished; } catch {}
    kart.remove();
  }
  async function oynat(s, v) {
    const e = s.ps.ev, k = S.players.length;
    if (e.t === 'dagit') {
      ses('dagit'); const is = [];
      for (let t = 0; t < 2; t++) for (let i = 1; i <= k; i++) is.push(uc(sirt('blue'), deste, yerOf((e.o + i) % k), { ms: 260, gec: is.length * 70 }));
      if (e.ilk) is.push(uc(sirt('blue'), deste, yer, { ms: 260, gec: is.length * 70 }));
      return Promise.all(is);
    }
    if (e.t === 'at') {
      const b = e.o === ben(), src = b ? [...elim.children].find((x) => x._c?.id === e.c.id) : yerOf(e.o), d = tut?.son || src; tut = null;
      const h = e.c.id, kart = yuz(e.c); ses('kart'); const u = uc(kart, d, yer, { don: ((h * 47) % 31) - 15 }); if (b && src) src.style.visibility = 'hidden'; await u;
      if (v !== ver || !e.pis) return;
      const y = el('div', 'ps-bant', e.pis === 2 ? 'VALE PİŞTİ!' : 'PİŞTİ!'); S = s; ciz(); ms.append(y); ses('kabul'); buzz([40, 40, 120]); await bekle(1100); y.remove();
      return;
    }
    if (e.t === 'al') { const l = [...yer.querySelectorAll('.kart')].slice(-5).map((x) => x.cloneNode(true)); yer.replaceChildren(); ses('kart'); await Promise.all(l.map((x, i) => uc(x, yer, e.o === ben() ? altim : kisi[konum(e.o)], { ms: 340, gec: i * 35 }))); }
  }
  async function calistir(bitti) {
    dongu = true; const v = ver;
    while (sira.length) {
      const [s, old] = sira.shift();
      if (s.ps && s.ps.ev.k !== gorulen) { const art = s.ps.ev.k > gorulen; gorulen = s.ps.ev.k; if (art && !document.hidden && sira.length < 4 && s.ps.ev.t !== 'yeni') await oynat(s, v); if (v !== ver) return; }
      const gz = !S.ps.gizli && s.ps.gizli; S = s; dongu = sira.length > 0; ciz(); bitti(s, old);
      if (gz) toast('Kapalı kartlar: ' + gz.map((c) => '♠♥♦♣'[c.s] + YAZI(c.r)).join('  '));
    }
    dongu = false;
  }
  /* kartı parmakla masaya sürükleme; dokunma da çalışır */
  elim.addEventListener('pointerdown', (e) => { const k = e.target.closest?.('.ps-k'); if (!k || tut?.p || !bende() || S.ps.asama !== 'at') return; tut = { id: e.pointerId, c: k._c, k, x: e.clientX, y: e.clientY }; try { elim.setPointerCapture(e.pointerId); } catch {} });
  elim.addEventListener('pointermove', (e) => {
    const d = tut; if (!d || d.id !== e.pointerId) return;
    if (!d.p) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 10) return; d.w = d.k.offsetWidth; d.p = yuz(d.c); d.p.classList.add('ucan'); d.p.style.width = d.w + 'px'; document.body.append(d.p); d.k.style.opacity = 0.25; }
    d.p.style.transform = `translate(${e.clientX - d.w / 2}px,${e.clientY - d.w}px) rotate(-4deg) scale(1.08)`;
  });
  const birak = (e) => {
    const d = tut; if (!d || d.id !== e.pointerId) return; tut = null;
    if (d.p) { const son = d.p.getBoundingClientRect(); d.p.remove(); d.k.style.opacity = ''; if (e.type === 'pointerup' && e.clientY < elim.getBoundingClientRect().top - 8) { tut = { son: { getBoundingClientRect: () => son } }; atKart(d.c.id); } return; }
    if (e.type !== 'pointerup' || !bende()) return;
    if (sec === d.c.id) return atKart(sec);
    sec = d.c.id; buzz(8); ses('koy'); ciz();
  };
  for (const t of ['pointerup', 'pointercancel']) elim.addEventListener(t, birak);
  elim.addEventListener('click', (e) => { if (e.detail) return; const c = e.target.closest?.('.ps-k')?._c; if (!c || !bende() || S.ps.asama !== 'at') return; if (sec === c.id) atKart(sec); else { sec = c.id; ciz(); } }); // klavyeyle

  const takim = (s, t) => s.players.filter((_, i) => (s.ps.esli ? i % 2 : i) === t), adlar = (s, t) => takim(s, t).map((p) => p.name).join(' ve ');
  return {
    kendi: true, busy: () => dongu,
    show(s, old, bitti) {
      soruldu = 0;
      if (!old) { ver++; sira = []; dongu = false; sec = null; S = s; gorulen = s.ps.ev.k; for (const x of document.querySelectorAll('.ucan,.ps-bant')) x.remove(); ciz(); return bitti(s, null); }
      sira.push([s, old]); if (!dongu) calistir(bitti);
    },
    status(s) {
      const p = s.ps, b = s.turn === s.me; if (s.phase === 'over') return 'El bitti';
      if (p.asama === 'dagit') return b ? 'Kartları sen dağıt!' : who(s.turn) + ' kart dağıtacak';
      if (p.asama === 'al') return b ? 'Tuttu! Kartları topla' : who(s.turn) + ' kartları topluyor';
      return b ? 'Sıra sende, kart at!' : 'Sıra: ' + who(s.turn);
    },
    deger: (s, p) => p.score + (s.ayar?.hedef > 1 && s.players.length < 4 ? ' / ' + s.ayar.hedef : ''),
    kazandi(s) { const t = s.ps.ozet.map((_, i) => (s.bitti ? s.players[i].score : s.ps.ozet[i].top)), i = s.players.findIndex((p) => p.id === s.me); return t[s.ps.esli ? i % 2 : i] === Math.max(...t); },
    sonuc(s) {
      const o = s.ps.ozet, t = o.map((_, i) => i), puan = t.map((i) => s.players[i].score), el0 = o.map((x) => x.top), olcu = s.bitti ? puan : el0, en = Math.max(...olcu), ust = t.filter((i) => olcu[i] === en), bi = s.players.findIndex((p) => p.id === s.me), benT = s.ps.esli ? bi % 2 : bi;
      const cok = s.ps.esli, kim = ust[0] === benT ? null : adlar(s, ust[0]);
      const tablo = el('table', 'ps-tablo'), satir = (ad, f, c = '') => { const r = el('tr', c); r.append(el('th', '', ad), ...t.map((i) => el('td', '', f(o[i], i)))); return r; }, bas = el('tr'); bas.append(el('th'), ...t.map((i) => { const h = el('th'); h.append(...takim(s, i).map((p) => el('span', renkAd(p.id), p.name))); return h; }));
      tablo.append(bas, satir('Kart sayısı', (x) => x.kart), ...[['Çok kart', 'cok'], ['Aslar', 'as'], ['Valeler', 'vale'], ['Sinek 2', 'sinek2'], ['Karo 10', 'karo10'], ['Pişti', 'pisti']].filter(([, a]) => o.some((x) => x[a])).map(([ad, a]) => satir(ad, (x) => x[a] || '–')), satir('Bu el', (x) => '+' + x.top, 'top'), satir('Toplam', (_, i) => puan[i], 'top'));
      return { k: 'pisti' + s.el + s.bitti, baslik: ust.length > 1 ? 'El berabere!' : s.bitti ? (kim ? kim + ' oyunu kazandı!' : cok ? 'Oyunu kazandınız!' : 'Oyunu kazandın!') : kim ? kim + ' eli aldı!' : cok ? 'Eli aldınız!' : 'Eli aldın!', govde: [tablo], yine: s.bitti ? 'Yeni oyun' : 'Sonraki el' };
    },
    stop() { ver++; sira = []; dongu = false; S = null; sec = null; soruldu = 0; tut = null; },
  };
}
