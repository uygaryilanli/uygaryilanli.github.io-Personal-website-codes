// Oyun kuralları. Hem tarayıcı (önizleme) hem sunucu (asıl karar) bu dosyayı kullanır.
export const N = 11;
export const MID = (N * N - 1) / 2;
export const RACK = 7;
export const BINGO = 50;
// 11x11 tahtaya göre torba: 58 harf + 2 joker
export const LETTERS = {
  A:[7,1],B:[1,3],C:[1,4],'Ç':[1,4],D:[1,3],E:[5,1],F:[1,7],G:[1,5],'Ğ':[1,8],H:[1,5],
  I:[2,2],'İ':[4,1],J:[1,10],K:[3,1],L:[3,1],M:[2,2],N:[3,1],O:[2,2],'Ö':[1,7],P:[1,5],
  R:[3,1],S:[2,2],'Ş':[1,4],T:[3,1],U:[2,2],'Ü':[1,3],V:[1,7],Y:[2,3],Z:[1,4],
};
export const BLANK = '*';
export const points = (l) => (LETTERS[l] ? LETTERS[l][1] : 0);

const SEEDS = {
  K3: [[0,2]], K2: [[1,1],[3,3],[5,5]], H3: [[1,5],[4,4]], H2: [[0,5],[1,3],[2,5]],
};
export const LAYOUT = (() => {
  const a = Array(N * N).fill('');
  for (const [k, list] of Object.entries(SEEDS)) for (const [r, c] of list)
    for (const [x, y] of [[r,c],[c,r]]) for (const i of [x, N - 1 - x]) for (const j of [y, N - 1 - y]) a[i * N + j] = k;
  return a;
})();

// rand(n): 0..n-1 arası tam sayı. Sunucuda kriptografik rastgelelik verilir.
export function newBag(rand) {
  const bag = [];
  let id = 0;
  for (const [l, [count]] of Object.entries(LETTERS)) for (let i = 0; i < count; i++) bag.push({ id: id++, l });
  bag.push({ id: id++, l: BLANK }, { id: id++, l: BLANK });
  return shuffle(bag, rand);
}
export function shuffle(a, rand) {
  for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

const fail = (err) => ({ ok: false, err });

// board: N*N elemanlı dizi, her eleman null ya da {l, b}. placed: [{p, l, b}]
export function evaluate(board, placed) {
  if (!placed.length) return fail('Önce tahtaya harf koy.');
  const put = new Map();
  for (const t of placed) {
    if (!Number.isInteger(t.p) || t.p < 0 || t.p >= N * N) return fail('Geçersiz kare.');
    if (board[t.p] || put.has(t.p)) return fail('Bu kare dolu.');
    if (!LETTERS[t.l]) return fail('Joker için bir harf seç.');
    put.set(t.p, t);
  }
  const at = (r, c) => (r < 0 || c < 0 || r >= N || c >= N ? null : put.get(r * N + c) || board[r * N + c]);
  const rows = new Set(placed.map((t) => Math.floor(t.p / N)));
  const cols = new Set(placed.map((t) => t.p % N));
  if (rows.size > 1 && cols.size > 1) return fail('Harfler tek bir satırda ya da sütunda olmalı.');

  const first = board.every((x) => !x);
  if (first) {
    if (!put.has(MID)) return fail('İlk kelime ortadaki yıldızdan geçmeli.');
    if (placed.length < 2) return fail('İlk kelime en az 2 harf olmalı.');
  } else {
    const touches = placed.some(({ p }) => {
      const r = Math.floor(p / N), c = p % N;
      return [[1,0],[-1,0],[0,1],[0,-1]].some(([a, b]) => {
        const i = r + a, j = c + b;
        return i >= 0 && j >= 0 && i < N && j < N && board[i * N + j];
      });
    });
    if (!touches) return fail('Kelime tahtadaki harflere değmeli.');
  }

  const read = (p, dr, dc) => {
    let r = Math.floor(p / N), c = p % N;
    while (at(r - dr, c - dc)) { r -= dr; c -= dc; }
    let word = '', sum = 0, mul = 1;
    const cells = [];
    for (; at(r, c); r += dr, c += dc) {
      const q = r * N + c, t = at(r, c);
      let v = points(t.l); // joker, yerine geçtiği harfin puanını alır
      const k = LAYOUT[q]; // aile kuralı: çarpan kalıcıdır, kareyi kullanan her yeni kelimede sayılır
      if (k === 'H2') v *= 2; else if (k === 'H3') v *= 3;
      else if (k === 'K2') mul *= 2; else if (k === 'K3') mul *= 3;
      word += t.l; sum += v; cells.push(q);
    }
    return { word, score: sum * mul, cells };
  };

  let across = rows.size === 1;
  if (placed.length === 1) across = read(placed[0].p, 0, 1).cells.length > 1;
  const main = across ? read(placed[0].p, 0, 1) : read(placed[0].p, 1, 0);
  if (!placed.every((t) => main.cells.includes(t.p))) return fail('Harflerin arasında boşluk kalmasın.');
  if (main.cells.length < 2) return fail('Kelime en az 2 harf olmalı.');
  const words = [main];
  for (const t of placed) {
    const w = across ? read(t.p, 1, 0) : read(t.p, 0, 1);
    if (w.cells.length > 1) words.push(w);
  }
  const bingo = placed.length === RACK;
  return {
    ok: true, bingo,
    words: words.map(({ word, score }) => ({ word, score })),
    score: words.reduce((s, w) => s + w.score, 0) + (bingo ? BINGO : 0),
  };
}
