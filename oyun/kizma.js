// Kızma Birader ekranı. Zar ve kurallar sunucudadır; burası yalnızca çizer ve oynatır.
const el = (c, tag = 'div') => { const e = document.createElement(tag); e.className = c; return e; };
const ARM = [[4, 0], [4, 1], [4, 2], [4, 3], [4, 4], [3, 4], [2, 4], [1, 4], [0, 4], [0, 5]];
const spin = ([r, c], k) => { for (; k; k--) [r, c] = [c, 10 - r]; return [r, c]; }; // çeyrek tur
const ROAD = [0, 1, 2, 3].flatMap((k) => ARM.map((x) => spin(x, k)));
const HOME = [0, 1, 2, 3].map((k) => [1, 2, 3, 4].map((c) => spin([5, c], k)));
const BASE = [0, 1, 2, 3].map((k) => [[0.8, 0.8], [0.8, 2.2], [2.2, 0.8], [2.2, 2.2]].map((x) => spin(x, k)));
const place = (corner, i, p) => (p < 0 ? BASE[corner][i] : p < 40 ? ROAD[(corner * 10 + p) % 40] : HOME[corner][p - 40]);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const STEP = 130;

export function kizma({ root, die, roll, send, ses, buzz, done }) {
  let S = null, key = '', men = [], queue = [], busy = false, seen = 0, asked = 0, ver = 0, sel = null, cells = {}, aim;
  const at = (e, [r, c]) => { e.style.transform = `translate(calc(var(--s)*${c}),calc(var(--s)*${r}))`; };
  for (let i = 0; i < 9; i++) die.append(el('pip'));
  const face = (v) => { die.className = 'die d' + v; die.setAttribute('aria-label', v ? 'Zar: ' + v : 'Zar'); };
  face(6);

  function build(s) {
    const k = s.corner.join() + s.players.length;
    if (k === key) return;
    key = k; men = []; cells = {};
    const kids = [], put = (c, xy) => { const e = el(c); at(e, xy); kids.push(e); return e; };
    for (let c = 0; c < 4; c++) {
      const o = s.corner.indexOf(c), cls = o < 0 ? ' bos' : ' p' + o;
      const [r, x] = [[0, 0], [0, 7], [7, 7], [7, 0]][c];
      put('kbase' + cls, [r, x]);
      for (const xy of BASE[c]) put('kslot' + cls, xy);
      for (const xy of HOME[c]) cells[xy] = put('kc ev' + cls, xy);
      for (let i = 0; i < 10; i++) cells[ROAD[c * 10 + i]] = put('kc' + (i ? '' : ' cik' + cls), ROAD[c * 10 + i]);
    }
    put('korta', [5, 5]).textContent = '★';
    aim = put('khedef', [5, 5]); aim.hidden = true;
    s.players.forEach((p, o) => { men[o] = [0, 1, 2, 3].map((i) => { const m = el('km p' + o, 'button'); m.type = 'button'; m._o = o; m._i = i; m.append(el('', 'i')); kids.push(m); return m; }); });
    root.replaceChildren(...kids);
  }
  const mine = () => !!S && S.phase === 'play' && S.turn === S.me && !busy && !asked;
  function draw() {
    const me = S.players.findIndex((p) => p.id === S.me), go = mine() && S.die, to = (i) => (S.pos[me][i] < 0 ? 0 : S.pos[me][i] + S.die);
    if (!go) sel = null;
    else if (sel == null && new Set(S.opts.map(to)).size === 1) sel = S.opts[0]; // tek hedef varsa baştan göster
    const path = [];
    if (sel != null) for (let q = Math.max(0, S.pos[me][sel] + 1); q <= to(sel); q++) path.push(place(S.corner[me], sel, q));
    const end = path.at(-1);
    for (const k in cells) cells[k].classList.toggle('yol', path.some((x) => String(x) === k));
    aim.hidden = !end;
    if (end) { at(aim, end); aim.classList.toggle('kir', men.some((a, o) => o !== me && a.some((m, i) => S.pos[o][i] >= 0 && String(place(S.corner[o], i, S.pos[o][i])) === String(end)))); }
    men.forEach((a, o) => a.forEach((m, i) => {
      at(m, place(S.corner[o], i, S.pos[o][i]));
      const can = go && o === me && S.opts.includes(i);
      m.classList.toggle('sec', can); m.classList.toggle('secili', can && i === sel); m.disabled = !can; m.tabIndex = can ? 0 : -1;
      m.setAttribute('aria-label', S.players[o].name + ', taş ' + (i + 1));
    }));
    if (S.die && !asked) face(S.die);
    roll.disabled = !mine() || (!!S.die && sel == null);
    roll.textContent = !go ? 'Zar at' : sel == null ? 'Taşını seç' : 'Oynat';
    die.classList.toggle('hadi', mine() && !S.die);
  }
  async function play(e, s, v) {
    if (!e.cont) {
      ses('karistir'); die.classList.add('don');
      for (let i = 0; i < 5; i++) { face(1 + Math.floor(Math.random() * 6)); die.classList.add('don'); await wait(110); if (v !== ver) return; }
      face(e.v); await wait(150);
    }
    if (v !== ver) return;
    if (e.i == null) return wait(s.die ? 0 : 450);
    const m = men[e.o][e.i], c = s.corner[e.o];
    m.classList.add('git');
    for (let q = e.from < 0 ? 0 : e.from + 1; q <= e.to; q++) { at(m, place(c, e.i, q)); await wait(STEP); if (v !== ver) return; }
    m.classList.remove('git');
    ses(e.to >= 40 ? 'kabul' : 'koy');
    if (e.hit) { at(men[e.hit.o][e.hit.i], place(s.corner[e.hit.o], e.hit.i, -1)); ses('yanlis', 0.08); if (s.players[e.hit.o].id === s.me) buzz([60, 50, 60]); await wait(350); }
  }
  async function loop() {
    busy = true; const v = ver;
    while (queue.length) {
      const s = queue.shift();
      if (s.ev && s.ev.k !== seen) { seen = s.ev.k; if (!document.hidden && queue.length < 3) await play(s.ev, s, v); if (v !== ver) return; }
      const was = S; S = s; busy = queue.length > 0;
      draw(); done(s, was);
    }
    busy = false;
  }
  const ask = (o) => { if (!send({ ...o, n: S.n })) return; const t = asked = Date.now(); buzz(8); draw(); setTimeout(() => { if (asked === t) { asked = 0; die.classList.remove('don'); draw(); } }, 7000); };
  roll.onclick = die.onclick = () => { if (mine() && S.die && sel != null) ask({ t: 'move', i: sel }); else if (mine() && !S.die) { ask({ t: 'roll' }); if (asked) die.classList.add('don'); } };
  root.onclick = (e) => { // parmak tam tutturamazsa en yakın oynanabilir taş seçilir
    if (!mine() || !S.die) return;
    const list = men.flat().filter((m) => m.classList.contains('sec')); let best = e.target.closest?.('.sec'), d = Infinity;
    if (sel != null) list.push(aim);
    if (!best) for (const m of list) { const b = m.getBoundingClientRect(), x = Math.hypot(b.x + b.width / 2 - e.clientX, b.y + b.height / 2 - e.clientY); if (x < d && x < b.width * 1.3) { d = x; best = m; } }
    if (!best) return;
    const same = S.opts.every((i) => S.pos[list[0]._o][i] < 0); // hepsi aynı yere çıkıyorsa ikinci dokunuş gerekmez
    if (best === aim || best._i === sel || same) return ask({ t: 'move', i: best === aim ? sel : best._i });
    sel = best._i; buzz(8); ses('koy'); draw();
  };
  return {
    busy: () => busy,
    show(s, fresh) {
      asked = 0; if (S?.n !== s.n) sel = null; // biri yeniden bağlanınca seçtiğin taş silinmesin
      if (fresh || !key) { ver++; queue = []; busy = false; seen = s.ev?.k || 0; build(s); S = s; face(s.die || s.ev?.v || 6); draw(); return done(s, null); }
      build(s); die.classList.remove('don');
      queue.push(s); if (!busy) loop();
    },
    stop() { ver++; queue = []; busy = false; key = ''; S = null; },
  };
}
