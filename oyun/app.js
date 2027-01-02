import { N, MID, LAYOUT, LETTERS, BLANK, points, evaluate } from './engine.js';
import { kizma } from './kizma.js';
import { papaz } from './papaz.js';
import { okey, tasEl } from './okey.js';
import { ciz } from './ciz.js';
import { tavla } from './tavla.js';
import { pisti } from './pisti.js';
import { isim, KATEGORILER } from './isim.js';
import { tombala } from './tombala.js';
import { ses, sesAcik, sesDegistir } from './ses.js';

const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const SERVER = LOCAL ? location.origin : 'https://oyun-masasi.oyun-masasi.workers.dev';
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const COLORS = ['red', 'blue', 'green', 'orange', 'pembe', 'petrol', 'kahve', 'lacivert', 'zeytin', 'bordo', 'gri', 'hardal'];
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('oyun:' + k)); } catch { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem('oyun:' + k) : localStorage.setItem('oyun:' + k, JSON.stringify(v)); } catch {} },
};

// Başka bir site bu sayfayı çerçeve içine alamasın (GitHub Pages başlık koymaya izin vermiyor)
if (window.top !== window.self) { document.body.replaceChildren(); throw new Error('çerçeve'); }

const GAMES = [
  { id: 'kelime', name: 'Kelime Oyunu', max: 4, info: '2-4 kişi', ic: 'K', color: 'blue', rules: [
    'Herkese 7 harf dağıtılır. Sırası gelen, tahtaya yatay ya da dikey tek bir kelime koyar.',
    'İlk kelime ortadaki yıldızdan geçer. Sonrakiler tahtadaki harflere değmelidir.',
    'H2 ve H3 harfin, K2 ve K3 kelimenin puanını 2 ya da 3 katına çıkarır. Çarpan kalıcıdır: o kareyi kullanan her yeni kelime de kazanır.',
    '7 harfin hepsini birden koyan 50 puan daha alır.',
    "Kelimeler TDK'ya sorulur. Ver, gel, git gibi fiil kökleri geçerlidir. Özel isimler sayılmaz. TDK'da olmayan kelimeyi istersen masa oylar.",
    '★ jokerdir, istediğin harf olur ve o harfin puanını alır.',
    'Kelime koymak yerine harf değiştirebilir ya da pas geçebilirsin.',
    'Her oyuncunun süresi vardır. Süre dolarsa o tur pas geçilir.',
    'Torba boşken harflerini ilk bitiren, rakiplerin elindeki puanları da alır. Oyun biter, en yüksek puan kazanır.',
  ] },
  { id: 'xox', name: 'XOX', max: 2, info: '2 kişi', ic: 'X', color: 'pink', rules: [
    'Biri X, diğeri O olur. Sırası gelen boş bir kareye dokunur.',
    'Yatay, dikey ya da çapraz üç işaretini yan yana getiren eli kazanır ve 1 puan alır.',
    'Dokuz kare dolar da kimse üçleyemezse el berabere biter.',
    'İlk başlayan her elde değişir. Puanlar masa kapanana kadar sayılır.',
    'Her hamle için 1 dakikan var. Süre dolarsa sıra rakibine geçer.',
  ] },
  { id: 'kizma', name: 'Kızma Birader', max: 4, info: '2-4 kişi', ic: '6', color: 'green', rules: [
    'Herkesin 4 taşı var. Amaç, dördünü de tahtayı dolaştırıp kendi renginizdeki eve sokmak.',
    'Taş çıkarmak için 6 atmak gerekir. 6 atan bir daha atar.',
    'Rakibin üstüne gelirsen onu başlangıca yollarsın. Kendi taşının üstüne gelemezsin.',
    'Eve tam sayıyla girilir. Evde kendi taşının üstünden atlanmaz.',
    'Zarı atınca parlayan taşlarından birine dokun, gideceği yer görünür. Kırmızıysa rakibi kırarsın. Taşa yeniden ya da Oynat düğmesine basınca yürür.',
    'Her zar ve seçim için 1 dakikan var. Süre dolarsa sıra geçer.',
    'Dört taşını eve ilk sokan kazanır.',
  ] },
  { id: 'papaz', name: 'Papaz kimde kaldı', max: 4, info: '2-4 kişi', ic: '♛', color: 'orange', rules: [
    'Destede tek papaz vardır, yani onun eşi yoktur. Amaç, sonda papazla kalmamak.',
    'Kartlar dağıtılınca herkes elindeki çiftleri bulup yere atar. 3 ile 3, kız ile kız gibi. Bunun için 2 dakika var.',
    'Sırası gelen, yanındakinin kapalı kartlarından birine dokunur. Kart yukarı kalkar. Yeniden dokununca ya da düğmeye basınca çeker.',
    'Çektiğin kart elindekiyle çift olursa iki kartı da seçip yere atarsın. Olmazsa sende kalır, sıra geçer.',
    'Kartı biten kurtulur, kurtulanlar sıraya dizilir. Elinde papaz kalan kaybeder.',
    'Papaz sana gelince yalnızca sen ve onu verdiğin kişi bilirsiniz. Belli etme!',
    'Her hamle için 1 dakikan var. Süre dolarsa oyun senin yerine rastgele kart çeker.',
  ] },
  { id: 'okey', name: 'Okey', max: 4, info: '2-4 kişi', rules: [
    'Herkese 14 taş dağıtılır, ilk başlayan 15 taş alır ve çekmeden bir taş atar.',
    'Sırası gelen, yığından ya da solundakinin attığı taştan birini çeker, sonra bir taş atar.',
    'Taşların renklere göre dizili gelir, sonra parmağınla sürükleyip perlerini kendin dizersin. Taşa, sonra boş yere dokunarak da taşıyabilirsin.',
    'Ortadaki gösterge taşının bir büyüğü okeydir, her taşın yerine geçer. Yıldızlı sahte okey ise okey taşının kendi sayısı yerine kullanılır.',
    'Per, aynı renkten sıralı ya da farklı renkten aynı sayılı en az 3 taştır. 12-13-1 olur, 13-1-2 olmaz.',
    'Bitmek için 14 taşını perlere ya da 7 çifte ayır, aralarında birer boşluk bırak. Son taşını seçip Bitir düğmesine bas ya da göstergenin üstüne sürükle.',
    'Biri bitince diğerlerinden, masa kurulurken seçilen puan düşer. Okey atarak ya da çiftten bitmek iki kat, ikisi birden dört kattır.',
    'Gösterge taşının eşi sendeyse ilk hamlenden önce Gösterge düğmesine bas: diğerlerinden 1 puan düşer.',
    'Yığın biterse el berabere sayılır. Birinin puanı sıfırlanınca oyun biter, en çok puanı kalan kazanır.',
    'Süren dolarsa oyun senin yerine taş çekip onu atar.',
  ] },
  { id: 'ciz', name: 'Çiz ve tahmin et', max: 8, info: '2-8 kişi', robot: false, ayar: [
    { k: 'sure', ad: 'Çizim süresi', min: 30, max: 180, adim: 15, ilk: 90, yaz: (v) => v + ' saniye' },
    { k: 'tur', ad: 'Herkes kaç kez çizsin?', min: 1, max: 5, adim: 1, ilk: 2, yaz: (v) => v + ' kez' },
  ], rules: [
    'Sırası gelen üç kelimeden birini seçer ya da kendi kelimesini yazar, sonra çizer.',
    'Diğerleri aynı anda tahminlerini yazar. Büyük harf ve Türkçe harf farkı sorun olmaz.',
    'Erken bilen 100 puana kadar alır. Çizen, bilen her kişi için 30 puan kazanır.',
    'Bilen kişi kelimeyi görür ama diğerlerine söyleyemez.',
    'Çizen zorlanırsa İpucu düğmesiyle bir harf açabilir. Açılan her harf sonradan bilenlerin puanını 10 düşürür.',
    'Kelimeyi yazıyla yazmak yok!',
    'Herkes bilince ya da süre dolunca sıradaki çizer hazır olunca başlatır.',
  ] },
  { id: 'tavla', name: 'Tavla', max: 2, info: '2 kişi', ayar: [
    { k: 'hedef', ad: 'Kaç puanda bitsin?', min: 1, max: 15, adim: 2, ilk: 5, yaz: (v) => v + ' puan' },
    { k: 'sure', ad: 'Hamle süresi', min: 30, max: 300, adim: 30, ilk: 120, yaz: (v) => (v % 60 ? (v > 60 ? Math.floor(v / 60) + ' dk ' : '') + (v % 60) + ' sn' : v / 60 + ' dakika'), not: 'Süre dolarsa oyun zorunlu hamleyi senin yerine oynar.' },
    { k: 'mars', ad: 'Mars', ilk: 1, min: 0, max: 1, sec: [[1, '2 puan'], [0, '1 puan']] },
    { k: 'goster', ad: 'Oynayabilen pullar', ilk: 1, min: 0, max: 1, sec: [[1, 'Parlasın'], [0, 'Parlamasın']] },
  ], rules: [
    'Başta herkes birer zar atar, büyük atan başlar. Sonraki elleri kazanan başlatır.',
    'Kendi evin sağ altta. Pulların sağ üstten sola, sonra alttan sağa, evine doğru ilerler.',
    'Pula dokun, yanan yerlerden birine dokun. İstersen pulu sürükle. Çift zarda dört hamle oynanır.',
    'Rakibin iki ya da daha çok pulunun olduğu haneye girilmez. Tek pulu varsa kırılır, rakip onu sokmadan başka pul oynayamaz.',
    'İki zar da oynanabiliyorsa ikisi de oynanır. Yalnızca biri oynanabiliyorsa büyük olan oynanır.',
    'Hamleni Bitir diyene kadar geri alabilirsin.',
    'Bütün pulların evindeyse toplamaya başlarsın. Alttaki Toplanan yerine dokun.',
    '15 pulunu ilk toplayan eli alır. Rakip hiç pul toplayamadıysa mars olur.',
  ] },
  { id: 'tombala', name: 'Tombala', max: 8, info: '2-8 kişi', ayar: [
    { k: 'kart', ad: 'Kişi başı kart', min: 1, max: 3, ilk: 1, sec: [[1, '1 kart'], [2, '2 kart'], [3, '3 kart']] },
    { k: 'tur', ad: 'Kaç el oynanacak?', min: 1, max: 10, ilk: 3, adim: 1, yaz: (v) => v + ' el' },
    { k: 'cek', ad: 'Taşı kim çeksin?', min: 0, max: 1, ilk: 0, sec: [[0, 'Sırayla'], [1, 'Masayı kuran']] },
    { k: 'ara', ad: 'İki taş arasında en az', min: 2, max: 10, ilk: 4, adim: 1, yaz: (v) => v + ' saniye', not: 'Herkes kartına rahat baksın diye.' },
    { k: 'sure', ad: 'Taş çekme süresi', min: 10, max: 60, ilk: 20, adim: 5, yaz: (v) => v + ' saniye', not: 'Süre dolarsa taşı oyun çeker.' },
    { k: 'c1', ad: 'Birinci çinko', min: 5, max: 50, ilk: 10, adim: 5, yaz: (v) => v + ' puan' },
    { k: 'c2', ad: 'İkinci çinko', min: 5, max: 50, ilk: 20, adim: 5, yaz: (v) => v + ' puan' },
    { k: 'tom', ad: 'Tombala', min: 10, max: 100, ilk: 50, adim: 10, yaz: (v) => v + ' puan' },
    { k: 'ceza', ad: 'Yanlış söyleyene ceza', min: 0, max: 20, ilk: 0, sec: [[0, 'Yok'], [5, '5 puan'], [10, '10 puan']] },
    { k: 'ip', ad: 'Çekilen sayı kartta parlasın mı?', min: 0, max: 1, ilk: 0, sec: [[0, 'Hayır'], [1, 'Evet']] },
  ], rules: [
    'Önce kartına bak. Beğenmezsen "Başka kart ver" de, beğenince hazır olduğunu söyle.',
    'Sırası gelen torbaya ya da "Taş çek" düğmesine basar.',
    'Çekilen sayı kartında varsa üstüne dokunup kendin işaretle. Kaçırdığın sayıyı sonradan da işaretleyebilirsin.',
    'Bir kartında bir satırı dolduran "Çinko!" der. Aynı kartta iki satırı dolduran ikinci çinkoyu alır.',
    'Bir kartın bütün sayılarını dolduran "Tombala!" der ve el biter.',
    'Söylemezsen ödülü alamazsın. Aynı taşta birden çok kişi söylerse hepsi puan alır.',
  ] },
  { id: 'isim', name: 'İsim Şehir', max: 8, info: '2-8 kişi', ayar: [
    { k: 'kat', ad: 'Kategoriler', min: 1, max: 2047, ilk: 59, coklu: KATEGORILER, en: [3, 8], not: 'En az 3, en fazla 8 tane seç.' },
    { k: 'tur', ad: 'Kaç harf oynanacak?', min: 1, max: 15, ilk: 5, adim: 1, yaz: (v) => v + ' harf' },
    { k: 'sure', ad: 'Yazma süresi', min: 30, max: 240, ilk: 90, adim: 15, yaz: (v) => v + ' saniye' },
    { k: 'ek', ad: 'Biri bitirince kalan süre', min: 5, max: 30, ilk: 10, adim: 5, yaz: (v) => v + ' saniye' },
    { k: 'tek', ad: 'Yalnızca bir kişi bulduysa', min: 0, max: 1, ilk: 1, sec: [[1, '20 puan'], [0, '10 puan']] },
    { k: 'zor', ad: 'Zor harfler (I, J, Ö, Ü)', min: 0, max: 1, ilk: 0, sec: [[0, 'Olmasın'], [1, 'Olsun']] },
  ], rules: [
    'Sırası gelen "Dur!" der, harf belli olur. Ğ hiç çıkmaz, aynı harf tekrar gelmez.',
    'Herkes aynı anda her kategoriye o harfle başlayan bir cevap yazar.',
    'Bitiren "Kâğıdı ver"e basar. Bütün kategorileri ilk dolduran, diğerlerinin süresini kısaltır.',
    'Sonra cevaplara tek tek bakılır. Yanlış bulduğun cevaba itiraz edersin; diğer oyuncuların yarısından çoğu itiraz ederse cevap sayılmaz.',
    'Farklı cevap 10, aynı cevap 5 puandır. Kategoriyi yalnızca bir kişi bulduysa puanı ayardan seçilir.',
    'Oyun cevapların doğruluğuna karışmaz, yalnızca harfine bakar. Kararı siz verirsiniz.',
  ] },
  { id: 'pisti', name: 'Pişti', max: 4, info: '2-4 kişi', ayar: [
    { k: 'hedef', ad: 'Kaç puanda bitsin?', ilk: 101, min: 1, max: 151, sec: [[1, 'Tek el'], [51, '51'], [101, '101'], [151, '151']] },
    { k: 'esli', ad: '4 kişi olursanız', ilk: 1, min: 0, max: 1, sec: [[1, 'Eşli'], [0, 'Herkes tek']], not: 'Eşlide 1. ve 3. oturan bir takım, 2. ve 4. oturan diğer takım olur.' },
    { k: 'vale', ad: 'Vale ile yapılan pişti', ilk: 1, min: 0, max: 1, sec: [[1, '20 puan'], [0, '10 puan']] },
    { k: 'sure', ad: 'Hamle süresi', min: 15, max: 180, adim: 15, ilk: 60, yaz: (v) => v + ' saniye', not: 'Süre dolarsa oyun senin yerine rastgele kart atar.' },
  ], rules: [
    'Dağıtan kişi Kart dağıt düğmesine basar. Herkese dörder kart gelir, başta yere de üç kapalı bir açık kart konur.',
    'Sırası gelen elinden bir kart atar. Kartı seçip düğmeye basabilir ya da masaya sürükleyebilirsin.',
    'Attığın kart en üsttekiyle aynıysa ya da vale ise kartlar senindir. Yere dokunup topla.',
    'Yerde tek kart varken aynısını atarsan pişti olur: 10 puan. Valeye vale ile yapılan pişti, seçtiğiniz ayara göre 20 puan olabilir.',
    'Kapalı kartları ilk toplayan alır ve ne olduklarını yalnızca o görür.',
    'El sonunda yerde kalan kartlar, son toplayanındır.',
    'As ve vale 1, sinek ikilisi 2, karo onlusu 3, en çok kart toplamak 3 puandır. Kart sayısı eşitse o 3 puan verilmez.',
    'Seçilen puana ulaşınca oyun biter, en çok puanı olan kazanır. Eşitlik olursa bir el daha oynanır.',
  ] },
  { id: 'emlak', name: 'Emlak oyunu', info: 'Yakında', ic: '₺', color: 'blue' },
];
let pick = GAMES[0]; // masa kurarken seçilen oyun
const game = () => (S ? GAMES.find((g) => g.id === (S.game || 'kelime')) : pick);

let S = null, seat = store.get('seat'), invite = null, ws = null, tries = 0, timer;
let order = [], placed = [], sel = null, swapping = null, sentAt = 0, seenLog = null;

/* ---------- ekranlar ---------- */
let loadT;
function show(id) {
  clearTimeout(loadT);
  for (const s of ['load', 'lock', 'home', 'games', 'form', 'lobby', 'game']) $(s).hidden = s !== id;
  document.body.classList.toggle('playing', id === 'game');
  document.body.classList.toggle('masada', id === 'game' || id === 'lobby');
  if (id === 'game') keepAwake();
}
function loading(title, slow) {
  show('load');
  $('load-t').textContent = title; $('load-s').textContent = 'Birazdan hazır.'; $('load-r').hidden = true;
  loadT = setTimeout(() => { $('load-s').textContent = 'İnternet yavaş görünüyor, denemeye devam ediyorum.'; $('load-r').hidden = !slow; }, 7000);
}
let toastT;
function toast(msg) {
  $('toast').textContent = msg; $('toast').classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 2800);
}
const myTurn = () => !!S && S.phase === 'play' && S.turn === S.me && !S.pending && !sentAt;
const notNow = () => toast(S.pending ? 'Önce oylama bitsin.' : sentAt ? 'Kelime soruluyor…' : 'Sıra ' + who(S.turn) + ' oyuncusunda.');
const buzz = (n) => { try { navigator.vibrate?.(n); } catch {} };
function modal(...kids) { $('card').replaceChildren(...kids); $('modal').hidden = false; }
const closeModal = () => { $('modal').hidden = true; delete $('modal').dataset.k; };
function button(text, cls, fn) { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }

async function api(path, body) {
  const ses = store.get('ses');
  let r, d = {};
  try {
    r = await fetch(SERVER + path, { method: 'POST', headers: { 'Content-Type': ses ? 'application/json' : 'text/plain', ...(ses ? { Authorization: 'Bearer ' + ses } : {}) }, body: JSON.stringify(body) });
    d = await r.json();
  } catch { if (!r) return { status: 0, msg: 'Sunucuya ulaşılamadı. İnternetini kontrol et.' }; }
  return { ...d, status: r.status };
}
// Sunucuya giden yolu önceden açar: kişi adını yazarken bağlantı hazırlanır
let warmAt = 0;
function warm() {
  if (LOCAL || Date.now() - warmAt < 8000) return;
  warmAt = Date.now();
  const l = el('link'); l.rel = 'preconnect'; l.href = SERVER; l.crossOrigin = 'anonymous';
  document.head.append(l); setTimeout(() => l.remove(), 9000);
}
warm();
for (const id of ['name', 'pw']) for (const t of ['focus', 'input']) $(id).addEventListener(t, warm);
const clearUrl = () => history.replaceState(null, '', location.pathname);

/* ---------- giriş ---------- */
function lock(msg = '') { store.set('ses', null); $('login-err').textContent = msg; $('login-ok').disabled = false; $('pw').value = ''; show('lock'); }
function home() {
  if (!store.get('ses')) return lock();
  $('resume').hidden = !seat;
  acikMasalar();
  show('home');
}
$('login').onsubmit = async (e) => {
  e.preventDefault();
  $('login-ok').disabled = true; $('login-err').textContent = '';
  const d = await api('/api/login', { password: $('pw').value });
  $('pw').value = ''; $('login-ok').disabled = false;
  if (d.status !== 200) { $('login-err').textContent = d.msg || 'Giriş yapılamadı.'; return; }
  store.set('ses', d.token);
  home();
};
const logout = async (op) => {
  const d = await api('/api/session', { op });
  if (d.status === 0) return toast(d.msg); // sunucuda kapanmadıysa çıkılmış gibi gösterme
  lock('Çıkış yapıldı.');
};
const leaveDevice = async () => { await logout('logout'); if (!store.get('ses')) { seat = null; store.set('seat', null); } };
$('out').onclick = () => (seat ? modal(el('h2', '', 'Çıkış yapılsın mı?'), el('p', '', 'Bu cihazdan açık masana da geri dönemezsin.'), button('Çıkış yap', 'btn red', () => { closeModal(); leaveDevice(); }), button('Vazgeç', 'link', closeModal)) : leaveDevice());
$('out-all').onclick = () => modal(el('h2', '', 'Her cihazdan çıkılsın mı?'), el('p', '', 'Girişi açık kalan tüm telefon ve bilgisayarlarda şifre yeniden sorulur.'),
  button('Hepsinden çık', 'btn red', () => { closeModal(); logout('logoutAll'); }), button('Vazgeç', 'link', closeModal));

const ruleList = (g) => { const u = el('ul'); u.append(...g.rules.map((r) => el('li', '', r))); return u; };
$('game-list').append(...GAMES.map((g) => {
  const b = el(g.rules ? 'button' : 'div', 'row ' + (g.rules ? 'k-' + g.id : 'soon')), t = el('span', '', g.name);
  t.append(el('small', '', g.info)); b.append(t);
  if (g.rules) { b.type = 'button'; b.onclick = () => { pick = g; form(); }; }
  return b;
}));
const kurallar = () => { const d = el('div', 'rules'); d.append(ruleList(game())); modal(el('h2', '', 'Kurallar'), d, button('Tamam', 'btn green', () => { closeModal(); popups(); })); };
for (const b of document.querySelectorAll('[data-rules]')) b.onclick = kurallar;

function form() {
  $('form-title').textContent = invite ? 'Masaya davetlisin' : pick.name;
  ayarCiz(invite ? null : pick);
  $('rules').hidden = !!invite; $('l-time').hidden = !!invite || !['kelime', 'okey'].includes(pick.id); $('l-puan').hidden = !!invite || pick.id !== 'okey';
  $('l-not').textContent = pick.id === 'okey' ? 'Süre dolarsa oyun senin yerine taş çekip atar.' : 'Süre dolarsa o tur pas geçilir.';
  if (!invite) $('rules').replaceChildren(el('h3', '', 'Nasıl oynanır?'), ruleList(pick));
  $('form-ok').textContent = invite ? 'Masaya otur' : 'Masayı kur';
  $('name').value = store.get('name') || '';
  $('form-err').textContent = ''; $('form-ok').disabled = false;
  $('form-back').hidden = !!invite;
  kim(false);
  show('form');
}
// Kim oynayacak: kendim ya da yalnızca başkaları
let onlar = false;
function kim(x) {
  onlar = x && !invite;
  $('l-kim').hidden = !!invite; $('l-ad').hidden = onlar; $('l-kim-not').hidden = !onlar;
  $('kim-ben').setAttribute('aria-checked', String(!onlar)); $('kim-onlar').setAttribute('aria-checked', String(onlar));
  $('form-err').textContent = '';
}
$('kim-ben').onclick = () => kim(false); $('kim-onlar').onclick = () => kim(true);

// Başkaları için açtığım masalar: link ve kapatma anahtarı yalnızca bu cihazda durur
const acikListe = () => (store.get('acik') || []).filter((x) => Date.now() - x.at < 864e5);
function acikMasalar() {
  const l = acikListe(), d = $('acik'); store.set('acik', l.length ? l : null);
  d.hidden = !l.length;
  d.replaceChildren(el('h3', '', 'Başkaları için açtığın masalar'), ...l.map((x) => {
    const r = el('div', 'acik'), t = el('span', '', GAMES.find((g) => g.id === x.game)?.name || 'Masa');
    t.append(el('small', '', new Date(x.at).toLocaleTimeString('tr', { hour: '2-digit', minute: '2-digit' }) + ' açıldı'));
    r.append(t, button('Link', 'btn blue sm', () => linkVer(x)), button('Kapat', 'btn red sm', () => uzaktanKapat(x)));
    return r;
  }));
}
function linkVer(x) {
  const url = location.origin + location.pathname + '#d=' + x.code + '.' + x.link, g = GAMES.find((y) => y.id === x.game);
  modal(el('h2', '', g.name + ' masası'), el('p', '', 'Linki oynayacak kişilere gönder. En fazla ' + g.max + ' kişi girebilir. İlk giren oyunu başlatır' + (g.robot === false ? '' : ', isterse robot ekler') + '. Oyun başlayınca link kapanır.'),
    ...(navigator.share ? [button('Gönder', 'btn green', () => navigator.share({ text: g.name + ' masası hazır, tıkla gel:', url }).then(closeModal).catch(() => {}))] : []),
    button('Linki kopyala', navigator.share ? 'link' : 'btn green', async () => { try { await navigator.clipboard.writeText(url); toast('Link kopyalandı.'); } catch { toast('Kopyalanamadı.'); } }),
    button('Tamam', 'link', closeModal));
}
function uzaktanKapat(x) {
  modal(el('h2', '', 'Masa kapatılsın mı?'), el('p', '', 'İçeride oynayan varsa oyunu biter ve link çalışmaz olur.'),
    button('Masayı kapat', 'btn red', async () => {
      closeModal();
      const d = await api('/api/kapat', { code: x.code, key: x.key });
      if (d.status !== 200) return toast(d.msg || 'Olmadı, tekrar dene.');
      store.set('acik', acikListe().filter((y) => y.code !== x.code)); acikMasalar(); toast('Masa kapandı.');
    }), button('Vazgeç', 'link', closeModal));
}
// Oyunun kendi ayarları: listedeki tanımdan çizilir, son seçim hatırlanır
const ayarOku = (g) => { const x = store.get('ayar:' + g.id) || {}; return Object.fromEntries(g.ayar.map((a) => [a.k, Number.isInteger(x[a.k]) && x[a.k] >= a.min && x[a.k] <= a.max ? x[a.k] : a.ilk])); };
function ayarCiz(g) {
  $('l-ayarlar').hidden = !g?.ayar;
  $('l-ayarlar').replaceChildren(...(g?.ayar || []).map((a) => {
    const d = el('div', 'l-ayar'), v = () => ayarOku(g)[a.k], yaz = (n) => { store.set('ayar:' + g.id, { ...ayarOku(g), [a.k]: n }); tazele(); };
    d.append(el('b', '', a.ad)); let tazele;
    if (a.coklu) { // birden çok seçenek, tek sayıda saklanır
      const k = el('div', 'coklu'), say = (n) => a.coklu.filter((_, i) => n >> i & 1).length, bs = a.coklu.map((t, i) => button(t, '', () => yaz(v() ^ 1 << i)));
      d.append(k); k.append(...bs);
      tazele = () => { const n = v(), c = say(n); bs.forEach((b, i) => { const x = !!(n >> i & 1); b.setAttribute('aria-pressed', String(x)); b.disabled = x ? c <= a.en[0] : c >= a.en[1]; }); };
    } else if (a.sec) {
      const k = el('div', 'ikili'), bs = a.sec.map(([n, t]) => { const b = button(t, '', () => yaz(n)); b.setAttribute('role', 'radio'); return b; });
      k.setAttribute('role', 'radiogroup'); k.setAttribute('aria-label', a.ad); k.append(...bs); d.append(k);
      tazele = () => a.sec.forEach(([n], i) => bs[i].setAttribute('aria-checked', String(v() === n)));
    } else {
      const k = el('div', 'step'), o = el('output'), az = button('−', 'btn blue', () => yaz(Math.max(a.min, v() - a.adim))), cok = button('+', 'btn blue', () => yaz(Math.min(a.max, v() + a.adim)));
      az.setAttribute('aria-label', 'Azalt'); cok.setAttribute('aria-label', 'Artır'); k.append(az, o, cok); d.append(k);
      tazele = () => { o.textContent = a.yaz(v()); az.disabled = v() <= a.min; cok.disabled = v() >= a.max; };
    }
    if (a.not) d.append(el('small', '', a.not));
    tazele(); return d;
  }));
}

$('go-new').onclick = () => { S = null; show('games'); };
$('games-back').onclick = home;
$('form-back').onclick = () => show('games');
$('resume').onclick = $('load-r').onclick = () => seat && enter(seat);
$('enter').onsubmit = async (e) => {
  e.preventDefault();
  const name = $('name').value.trim(), used = invite, misafir = onlar && !used;
  if (!name && !misafir) { $('form-err').textContent = 'Adını yaz.'; return; }
  if (!misafir) store.set('name', name);
  $('form-ok').disabled = true; $('form-err').textContent = '';
  loading(used ? 'Oyuna bağlanılıyor' : 'Masa kuruluyor');
  const d = used ? await api('/api/join', { code: used.code, invite: used.token, name }) : await api('/api/tables', { ...(misafir ? { misafir } : { name }), minutes, game: pick.id, ...(pick.id === 'okey' ? { bas: ayar.bas, dus: ayar.dus } : {}), ...(pick.ayar ? { ayar: ayarOku(pick) } : {}) });
  $('form-ok').disabled = false;
  if (d.status === 401) return lock(d.msg);
  if (misafir && d.link) {
    const x = { code: d.code, link: d.link, key: d.key, game: pick.id, at: Date.now() };
    store.set('acik', [x, ...acikListe()].slice(0, 10));
    home(); return linkVer(x);
  }
  if (!d.token) show('form');
  if (d.status === 410) { invite = null; clearUrl(); return modal(el('h2', '', 'Davet geçersiz'), el('p', '', d.msg), button('Tamam', 'btn green', () => { closeModal(); home(); })); }
  if (!d.token) { $('form-err').textContent = d.msg || 'Olmadı, tekrar dene.'; return; }
  if (d.grup) store.set('grup', { id: d.grup, token: used.token }); // masanın sahibi olursa aynı linki paylaşabilir
  invite = null; clearUrl();
  enter({ code: used ? used.code : d.code, token: d.token });
};

/* ---------- bağlantı ---------- */
function enter(x) {
  stop();
  seat = x; store.set('seat', x); S = null; placed = []; order = []; seenLog = null; tries = 0;
  loading('Oyuna bağlanılıyor', true);
  connect();
}
function stop() { clearTimeout(timer); clearTimeout(bekle); bekle = 0; son = null; ws = null; drop(); $('net').hidden = true; }
function forget(msg) { stop(); seat = null; S = null; store.set('seat', null); closeModal(); document.title = 'Oyun Masası'; home(); if (msg) toast(msg); }

// cur: kullanılan bağlantı, socks: şu an açık ya da açılmakta olanlar, hedge: yedek deneme zamanlayıcıları
let turn = 0, cur = null, socks = [], hedge = [];
function drop(keep = null) { turn++; hedge.forEach(clearTimeout); hedge = []; const old = socks; socks = keep ? [keep] : []; cur = keep; for (const w of old) if (w !== keep) w.close(); }
// soft: eski bağlantı kapatılmadan yenisi denenir; hangisi önce ses verirse o kalır
function connect(soft = false) {
  clearTimeout(timer); clearTimeout(bekle); bekle = 0;
  const keep = soft && cur?.readyState === 1 ? cur : null;
  drop(keep);
  const t = turn;
  $('net').hidden = !S || (!keep && tries === 0);
  const again = () => {
    drop(); tries++;
    $('net').hidden = !S;
    timer = setTimeout(connect, Math.min(8000, 400 * 2 ** Math.min(tries, 5)) * (0.7 + Math.random() * 0.6));
  };
  const open = () => {
    const w = new WebSocket(SERVER.replace(/^http/, 'ws') + '/ws', ['oyun', seat.code, seat.token]);
    socks.push(w); if (!cur) ws = w;
    w.onopen = () => {
      if (t !== turn || (cur && cur !== keep)) return w.close();
      hedge.forEach(clearTimeout); hedge = [];
      const old = socks; socks = [w]; cur = ws = w; ilkMesaj = true;
      for (const x of old) if (x !== w) x.close();
    };
    w.onmessage = (e) => {
      if (w !== cur) return;
      sonSes = Date.now(); clearTimeout(bekle); bekle = 0;
      if (socks.length > 1 || hedge.length) { drop(w); $('net').hidden = true; } // eski bağlantı yaşıyormuş, yedeğe gerek yok
      if (e.data === 'pong') { if (son && son.w === w) son = null; return; } // sırayla gider: pong geldiyse hamle de ulaştı
      receive(JSON.parse(e.data));
    };
    w.onclose = (e) => {
      if (!socks.includes(w)) return;
      socks = socks.filter((x) => x !== w);
      if (cur && w !== cur) return;
      if (e.code === 4001) return forget('Bu cihaz artık masada değil.');
      if (e.code === 4003) return forget('Masadan ayrıldın.');
      if (e.code === 4004) return forget('Masa kapandı.');
      const canli = w === cur; cur = null;
      if (canli && socks.length) return; // yedek zaten yolda
      if (canli || !socks.length) again();
    };
  };
  open();
  // İlk paket yolda kaybolursa telefon saniyelerce bekler. Yedek bağlantı dener, önce açılan kazanır.
  hedge = [setTimeout(open, 1200), setTimeout(open, 3500), setTimeout(again, 12000)];
}
// Nabız: bağlantı "açık" görünüp ölmüş olabilir. Cevap gecikirse yedeği açılır.
let bekle = 0, sonSes = 0, son = null, ilkMesaj = false, yenidenT = 0;
function nabiz(ms) {
  if (cur?.readyState !== 1) return;
  cur.send('ping');
  if (!bekle) bekle = setTimeout(() => { bekle = 0; connect(true); }, ms);
}
function send(o) {
  if (cur?.readyState !== 1) { toast('Bağlantı bekleniyor…'); return false; }
  cur.send(JSON.stringify(o));
  son = Number.isInteger(o.n) ? { o, w: cur, at: Date.now() } : null;
  nabiz(1300);
  return true;
}
setInterval(() => { if (!document.hidden && seat && S && Date.now() - sonSes > 9000) nabiz(2500); }, 5000);
let gizli = 0;
function dondu() { // uygulamaya geri gelindi
  const ms = gizli ? Date.now() - gizli : 0; gizli = 0;
  keepAwake();
  if (!seat || !ws) return;
  if (cur?.readyState !== 1) { tries = Math.min(tries, 1); connect(); } else { nabiz(700); if (ms > 15000) connect(true); }
  if (ms > 1500 && S && S.phase !== 'lobby') { if (S.game === 'kizma') kb.show(S, true); else if (S.game === 'papaz') pz.show(S, true); else if (S.game === 'okey') ok.show(S, true); else if (YENI[S.game]?.kendi) yeniState(null); } // yarım kalan hareketi atla, son durumu göster
}
document.addEventListener('visibilitychange', () => { if (document.hidden) gizli = Date.now(); else dondu(); });
addEventListener('pageshow', (e) => { if (e.persisted) dondu(); });
addEventListener('online', () => { if (ws) cur?.readyState === 1 ? connect(true) : connect(); });
let wake;
async function keepAwake() { try { if (!$('game').hidden && !document.hidden && (!wake || wake.released)) wake = await navigator.wakeLock?.request('screen'); } catch {} }

function receive(m) {
  tries = 0; $('net').hidden = true;
  if (ilkMesaj && m.t === 'state') { // yeni bağlantının ilk mesajı: cevapsız kalan hamle ulaşmadıysa bir kez daha gönder
    ilkMesaj = false;
    const x = son; son = null;
    if (x && Date.now() - x.at < 15000) {
      yenidenT = Date.now();
      if (x.o.n === m.n && m.phase === 'play') { cur.send(JSON.stringify(x.o)); nabiz(2500); return; }
    }
  }
  if (['ciz', 'geri', 'temizle', 'tuval'].includes(m.t)) return YENI[S?.game]?.mesaj?.(m);
  if (m.t === 'invite') return showInvite(m);
  if (m.t === 'err') {
    sentAt = 0;
    if (m.state) state(m.state);
    if (!m.bad && Date.now() - yenidenT < 4000) return; // hamle ilk seferde ulaşmış, ikincisi reddedildi
    ses('yanlis');
    if (m.bad) askTable(m); else toast(m.msg);
  } else if (m.t === 'state') state(m);
}

/* ---------- durum ---------- */
const KENDI = new Set(['kizma', 'papaz', 'okey', 'ciz', 'tavla', 'pisti', 'isim', 'tombala']); // sesini ve kutlamasını kendisi yöneten oyunlar
let gelT; // gelmesi beklenen oyuncunun süresi dolunca "koptu" yazar
function state(s) {
  const old = S;
  if (!old || old.n !== s.n || s.phase !== 'play') sentAt = 0;
  S = s;
  clearTimeout(gelT);
  const gel = Math.max(0, ...s.players.map((p) => p.gel || 0));
  if (gel) gelT = setTimeout(() => { if (S !== s) return; for (const p of s.players) p.gel = 0; s.phase === 'lobby' ? lobby() : players(); }, gel + 200);
  ends = s.left == null ? 0 : Date.now() + s.left;
  if (old && old.n !== s.n && !KENDI.has(s.game)) sounds(old, s);
  tick();
  document.body.dataset.g = s.game || 'kelime';
  if (s.phase === 'lobby') { placed = []; seenLog = null; kb.stop(); pz.stop(); ok.stop(); for (const k in YENI) YENI[k].stop(); if (old?.phase !== 'lobby') closeModal(); return lobby(); }
  if (s.phase === 'over' && old?.phase === 'play' && !KENDI.has(s.game)) parti(s);
  $('game').className = s.game === 'kelime' ? '' : 'baska ' + s.game;
  if (YENI[s.game]) return yeniState(old);
  if (s.game === 'xox') return xox(old);
  if (s.game === 'kizma') return kizmaState(old);
  if (s.game === 'papaz') return papazState(old);
  if (s.game === 'okey') return okeyState(old);
  const have = new Set(s.rack.map((t) => t.id));
  order = order.filter((id) => have.has(id));
  for (const t of s.rack) if (!order.includes(t.id)) order.push(t.id);
  placed = s.turn === s.me ? placed.filter((t) => have.has(t.id) && !s.board[t.p] && !s.pending) : [];
  if (s.turn !== s.me || (sel != null && !have.has(sel))) sel = null;
  if (swapping) swapping = new Set([...swapping].filter((id) => have.has(id)));
  if (s.turn !== s.me || s.pending) swapping = null;
  if ($('game').hidden) show('game');
  if (old?.phase === 'play' && s.turn === s.me && old.turn !== s.me && s.phase === 'play') { buzz(60); }
  document.title = s.phase === 'play' && s.turn === s.me ? 'Sıra sende!' : 'Oyun Masası';
  draw(); players(); log(); popups();
}
function sounds(old, s) {
  if (s.phase === 'over') { if (old.phase === 'play') ses('bitti'); return; }
  if (s.phase !== 'play') return;
  const x = s.log.at(-1), fresh = old.phase === 'play' && JSON.stringify(x) !== JSON.stringify(old.log.at(-1));
  if (fresh && x) ses(x.kind === 'play' ? 'kabul' : x.kind === 'reject' ? 'yanlis' : x.kind === 'timeout' ? 'sure' : x.kind === 'swap' ? 'taslar' : 'koy');
  else if (old.pending && !s.pending) ses('yanlis');
  const mine = s.turn === s.me && !s.pending && (old.turn !== s.me || old.phase !== 'play');
  if (mine || (s.pending && !old.pending && s.pending.pid !== s.me)) ses('sira', fresh ? 0.55 : 0);
}
const who = (id) => S.players.find((p) => p.id === id)?.name || '?';

let satIds = new Set();
function lobby() {
  show('lobby');
  $('leave').textContent = S.host === S.me && !S.misafir ? 'Masayı kapat' : 'Masadan ayrıl';
  const host = S.host === S.me, list = [];
  for (let i = 0; i < game().max; i++) {
    const p = S.players[i], li = el('li', p ? COLORS[i] + (satIds.has(p.id) ? '' : ' sit') : 'empty');
    if (p) {
      li.append(el('span', '', p.name), el('small', '', p.id === S.host ? 'Masanın sahibi' : p.on ? 'Hazır' : p.gel > 0 ? 'Bağlanıyor…' : 'Bağlantısı koptu'));
      if (host && p.id !== S.me) li.append(button('Çıkar', '', () => { const g = S.grup; if (send({ t: 'kick', pid: p.id }) && g && !p.bot) toast('Grup linki de kapandı, geri gelemez.'); }));
    }
    if (!p) {
      const inv = S.invites?.[i - S.players.length];
      li.append(el('span', '', inv ? 'Davet gönderildi' : 'Boş sandalye'));
      if (host) li.append(inv ? button('İptal et', '', () => send({ t: 'uninvite', id: inv })) : button('Davet et', 'btn gold', () => send({ t: 'invite' })));
    }
    list.push(li);
  }
  $('seats').replaceChildren(...list); $('seats').classList.toggle('duo', game().max === 2); $('seats').parentNode.classList.toggle('cok', game().max > 4);
  satIds = new Set(S.players.map((p) => p.id));
  $('felt-name').textContent = game().name; $('felt-n').textContent = S.players.length + ' kişi · ' + S.limit / 6e4 + ' dk süre';
  $('b-grup').hidden = !host || S.players.length >= game().max;
  $('b-robot').hidden = $('b-grup').hidden || game().robot === false; $('b-grup').parentNode.classList.toggle('tek', $('b-robot').hidden);
  $('b-grup').textContent = S.grup ? 'Grup linkini paylaş' : 'Gruba link at';
  $('start').hidden = !host; $('start').disabled = S.players.length < 2;
  $('lobby-wait').textContent = S.players.length < 2 ? (host ? (game().robot === false ? 'Linki gruba at ya da tek tek davet et.' : 'Linki gruba at, tek tek davet et ya da robotla oyna.') : 'Diğerleri bekleniyor.') : host ? 'Herkes geldiyse başla!' : who(S.host) + ' oyunu başlatacak.';
}
$('b-grup').onclick = () => {
  const g = store.get('grup');
  if (S.grup && g?.id === S.grup) return showInvite({ grup: g.id, token: g.token });
  send({ t: 'invite', grup: true });
};
$('b-robot').onclick = () => send({ t: 'robot' });
$('start').onclick = () => send({ t: 'start' });
$('leave').onclick = () => (S.host === S.me && !S.misafir ? askClose() : send({ t: 'leave' }));
$('b-menu').onclick = () => {
  const kapat = () => { closeModal(); popups(); };
  modal(el('h2', '', game().name), button('Kurallar', 'btn', kurallar), ...(S.game === 'kelime' ? [button('Geçmiş hamleler', 'btn', gecmis)] : []),
    ...(S.host === S.me ? [button('Masayı kapat', 'btn red', askClose)] : []), button('Oyuna dön', 'link', kapat));
};
const sesYaz = () => { const a = sesAcik(), b = $('b-ses'); b.classList.toggle('kapali', !a); b.title = a ? 'Sesi kapat' : 'Sesi aç'; b.setAttribute('aria-label', b.title); };
$('b-ses').onclick = () => { sesDegistir(); sesYaz(); }; sesYaz();
function askClose() {
  modal(el('h2', '', 'Masa kapatılsın mı?'), el('p', '', 'Oyun ve puanlar silinir, tüm davetler geçersiz olur. Geri alınamaz.'),
    button('Masayı kapat', 'btn red', () => { closeModal(); send({ t: 'close' }); }), button('Vazgeç', 'link', () => { closeModal(); popups(); }));
}
function showInvite(m) {
  if (m.grup) store.set('grup', { id: m.grup, token: m.token });
  const url = location.origin + location.pathname + '#d=' + seat.code + '.' + m.token, p = m.pid && who(m.pid);
  const copy = async () => { try { await navigator.clipboard.writeText(url); toast('Davet kopyalandı.'); } catch { toast('Kopyalanamadı.'); } };
  modal(el('h2', '', m.grup ? 'Grup linki' : p ? p + ' için yeni link' : 'Tek kişilik davet'),
    el('p', '', m.grup ? 'Aile grubuna at. Masa dolana kadar tıklayan girer, şu an ' + (game().max - S.players.length) + ' boş yer var. Oyun başlayınca link kapanır.' : p ? 'Bu linki açan cihaz ' + p + ' olarak oyuna döner, eski cihazı çıkar.' : 'Yalnızca bir kişiye gönder. İlk açıp masaya oturan kullanır, sonra link ölür.'),
    ...(navigator.share ? [button('Gönder', 'btn green', () => navigator.share({ text: m.grup ? 'Oyun masası kuruldu, tıkla gel:' : 'Oyun masasına davetlisin. Bu link sana özel:', url }).then(closeModal).catch(() => {}))] : []),
    button('Linki kopyala', navigator.share ? 'link' : 'btn green', copy),
    ...(m.grup ? [button('Linki iptal et', 'link', () => { closeModal(); send({ t: 'uninvite', id: m.grup }); })] : []), button('Kapat', 'link', closeModal));
}

/* ---------- tahta: yalnızca değişen kareler yenilenir ---------- */
const cells = LAYOUT.map((k, i) => { const c = el('div'); c.setAttribute('role', 'gridcell'); c._k = ''; return c; });
$('board').append(...cells);
function draw() {
  const mine = new Map(placed.map((t) => [t.p, t])), wait = new Map((S.pending?.tiles || []).map((t) => [t.p, t])), last = new Set(S.last);
  const seatOf = (id) => S.players.findIndex((p) => p.id === id), me = seatOf(S.me), asker = S.pending ? seatOf(S.pending.pid) : 0;
  for (let i = 0; i < N * N; i++) {
    const t = mine.get(i) || wait.get(i) || S.board[i];
    const cls = t ? 'c t' + ' p' + (t.o ?? (mine.has(i) ? me : asker)) + (mine.has(i) ? ' mine' : wait.has(i) ? ' wait' : last.has(i) ? ' last' : '') + (t.b ? ' joker' : '') : 'c ' + (i === MID ? 'mid' : LAYOUT[i]);
    const txt = t ? t.l : i === MID ? '★' : LAYOUT[i], key = cls + txt, c = cells[i];
    if (c._k === key) continue;
    c._k = key; c.className = cls; c.textContent = txt;
    if (t) c.append(el('u', '', points(t.l)));
  }
  rack(); status();
}
// Kazananın ekranına konfeti yağar
function parti(s) {
  const top = Math.max(...s.players.map((p) => p.score)), me = s.players.find((p) => p.id === s.me);
  const won = YENI[s.game]?.kazandi ? YENI[s.game].kazandi(s) : s.game === 'tavla' ? s.players[s.son.o].id === s.me : s.game === 'okey' ? s.players[s.son?.o]?.id === s.me : s.game === 'papaz' ? s.kalan !== s.me : s.game === 'xox' ? s.win && s.players[s.board[s.win[0]].o].id === s.me : me.score === top;
  if (!won || document.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const d = el('div'); d.id = 'parti'; d.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 36; i++) {
    const c = el('i'), r = Math.random, v = { x: r() * 100 + 'vw', dx: r() * 120 - 60 + 'px', t: 1.5 + r() * 1.4 + 's', w: r() * 0.6 + 's', r: r() * 1000 - 500 + 'deg', c: ['#ff5a68', '#4b9bff', '#2fc27a', '#ff9a3d', '#f2b705'][i % 6] };
    for (const k in v) c.style.setProperty('--' + k, v[k]);
    d.append(c);
  }
  document.body.append(d); setTimeout(() => d.remove(), 3800);
}

/* ---------- yeni oyunlar: ortak çerçeve ---------- */
const YENI = {};
{
  const kur = (id, f) => { const b = el('div', 'y-' + id), y = el('div', 'y-' + id); $('yb').append(b); $('ys').append(y); YENI[id] = f({ board: b, side: y, el, button, send, hizli: (o) => cur?.readyState === 1 && cur.send(JSON.stringify(o)), ses, buzz, toast, modal, closeModal, who: (id) => who(id), renkAd: (id) => COLORS[S.players.findIndex((p) => p.id === id)] || '', store }); };
  kur('ciz', ciz); kur('tavla', tavla); kur('pisti', pisti); kur('isim', isim); kur('tombala', tombala);
}
function yeniState(old) {
  const s = S, m = YENI[s.game], ilk = !old || $('game').hidden || old.phase === 'lobby';
  if ($('game').hidden) show('game');
  m.show(s, ilk ? null : old, yeniBitti); if (!m.kendi) yeniBitti(s, ilk ? null : old);
}
function yeniBitti(s, old) { // ekran yerine oturunca: yazı, ses, pencere
  if (!S || S.game !== s.game) return;
  const m = YENI[s.game], my = s.phase === 'play' && s.turn === s.me;
  $('status').textContent = m.status(s);
  document.title = my ? 'Sıra sende!' : 'Oyun Masası';
  if (m.kendi && my && old?.phase === 'play' && old.turn !== s.me) { ses('sira'); buzz(60); }
  if (old?.phase === 'play' && s.phase === 'over') { ses('bitti'); parti(s); }
  klavye(); players(s); if (s === S) popups();
}
// Klavye açılınca oyun kalan yere sığsın (iPhone sayfayı küçültmez, kendimiz ölçeriz)
function klavye() {
  const v = window.visualViewport; if (!v) return;
  const acik = (S?.game === 'ciz' || S?.game === 'isim') && !$('game').hidden && document.activeElement?.tagName === 'INPUT' && v.height < 520;
  document.documentElement.style.setProperty('--vh', Math.round(v.height) + 'px');
  $('game').classList.toggle('klavye', acik); if (acik) { scrollTo(0, 0); document.activeElement.closest('.is-satir')?.scrollIntoView({ block: 'nearest' }); }
}
window.visualViewport?.addEventListener('resize', klavye);
document.addEventListener('focusin', klavye); document.addEventListener('focusout', () => setTimeout(klavye, 50));

/* ---------- Kızma Birader ---------- */
const kb = kizma({ root: $('kb'), die: $('kb-die'), roll: $('kb-roll'), send, ses, buzz, done: kizmaDone });
function kizmaState(old) {
  const fresh = !old || $('game').hidden || old.phase !== 'play';
  if ($('game').hidden) show('game');
  const x = S.log.at(-1);
  if (old && old.n !== S.n && x?.kind === 'timeout' && JSON.stringify(x) + S.log.length !== JSON.stringify(old.log.at(-1)) + old.log.length) toast(x.pid === S.me ? 'Süren doldu, sıra geçti.' : who(x.pid) + ' süresini doldurdu.');
  kb.show(S, fresh);
}
function kizmaDone(s, was) { // zar ve taş hareketi bitince
  if (!S || S.game !== 'kizma') return;
  const my = s.phase === 'play' && s.turn === s.me;
  $('status').textContent = s.phase === 'over' ? who(s.players.find((p) => p.score === 4)?.id) + ' bitirdi!' : my ? (s.die ? s.die + (new Set(s.opts.map((i) => Math.max(-1, s.pos[s.players.findIndex((p) => p.id === s.me)][i]))).size > 1 ? ' attın, taşını seç!' : ' attın, taşını oynat!') : was?.turn === s.me && s.ev?.v === 6 ? '6 attın, bir daha at!' : 'Sıra sende, zar at!') : 'Sıra: ' + who(s.turn);
  document.title = my ? 'Sıra sende!' : 'Oyun Masası';
  if (my && was && was.turn !== s.me) { ses('sira'); buzz(60); }
  if (s.phase === 'over' && was?.phase === 'play') { ses('bitti'); parti(s); }
  players(s);
  if (s === S) popups();
}

/* ---------- Papaz kimde kaldı ---------- */
const pz = papaz({ root: $('pz'), hand: $('pz-el'), act: $('pz-at'), send, ses, buzz, toast, done: papazDone });
function papazState(old) {
  const fresh = !old || $('game').hidden || old.phase !== 'play';
  if ($('game').hidden) show('game');
  const x = S.log.at(-1);
  if (old && old.n !== S.n && x?.kind === 'timeout' && JSON.stringify(x) + S.log.length !== JSON.stringify(old.log.at(-1)) + old.log.length) toast(old.ayik ? 'Süre doldu, kalan çiftler atıldı.' : x.pid === S.me ? 'Süren doldu, yerine oynandı.' : who(x.pid) + ' süresini doldurdu.');
  if (fresh) players(S);
  if (old && old.phase !== 'play' && S.phase === 'play') ses('dagit');
  pz.show(S, fresh);
}
const SIRA = ['İlk', 'İkinci', 'Üçüncü'];
function papazDone(s, was) {
  if (!S || S.game !== 'papaz') return;
  const my = s.phase === 'play' && s.turn === s.me;
  $('status').textContent = s.phase === 'over' ? (s.kalan === s.me ? 'Papaz sende kaldı!' : 'Papaz kalan: ' + who(s.kalan)) : s.ayik ? 'Çiftlerini bul!' : my ? (s.es ? 'Çift oldu, bul ve at!' : 'Sıra sende, kart çek!') : 'Sıra: ' + who(s.turn);
  document.title = my ? 'Sıra sende!' : 'Oyun Masası';
  if (my && !s.es && was && was.turn !== s.me) { ses('sira'); buzz(60); }
  const yeni = was?.phase === 'play' && s.phase === 'play' ? s.cikan.slice(was.cikan.length) : [];
  if (yeni.length) {
    const ben = yeni.includes(s.me), i = s.cikan.indexOf(ben ? s.me : yeni[0]);
    toast(ben ? SIRA[i] + ' kurtulan sensin!' : SIRA[i] + ' kurtulan: ' + who(yeni[0])); if (ben) ses('bitti');
  }
  if (s.phase === 'over' && was?.phase === 'play') { ses(s.kalan === s.me ? 'yanlis' : 'bitti'); parti(s); }
  players(s);
  if (s === S) popups();
}

/* ---------- Okey ---------- */
const ok = okey({ root: $('ok'), hand: $('ok-el'), bGos: $('ok-gos'), bBit: $('ok-bit'), bAt: $('ok-at'), send, ses, buzz, toast, store, done: okeyDone, kod: () => seat?.code });
function okeyState(old) {
  const fresh = !old || $('game').hidden || old.phase === 'lobby';
  if ($('game').hidden) show('game');
  const x = S.log.at(-1);
  if (old && old.n !== S.n && x?.kind === 'timeout' && JSON.stringify(x) + S.log.length !== JSON.stringify(old.log.at(-1)) + old.log.length) toast(x.pid === S.me ? 'Süren doldu, yerine oynandı.' : who(x.pid) + ' süresini doldurdu.');
  if (fresh) players(S);
  if (old && old.phase !== 'play' && S.phase === 'play') ses('taslar');
  ok.show(S, fresh);
}
function okeyDone(s, was) {
  if (!S || S.game !== 'okey') return;
  const my = s.phase === 'play' && s.turn === s.me;
  $('status').textContent = s.phase === 'over' ? (s.son.ber ? 'El berabere' : who(s.players[s.son.o].id) + (s.son.gos ? ' kazandı!' : ' bitti!')) : my ? (s.al ? 'Sıra sende, taş at!' : 'Sıra sende, taş çek!') : 'Sıra: ' + who(s.turn);
  document.title = my ? 'Sıra sende!' : 'Oyun Masası';
  if (my && was && was.turn !== s.me) { ses('sira'); buzz(60); }
  if (s.phase === 'over' && was?.phase === 'play') { ses('bitti'); parti(s); }
  players(s);
  if (s === S) popups();
}

/* ---------- XOX ---------- */
let marked = -1; // dokunulan ama sunucunun henüz onaylamadığı kare
const xo = Array.from({ length: 9 }, (_, p) => { const b = el('button'); b.type = 'button'; b.onclick = () => mark(p); return b; });
const NS = 'http://www.w3.org/2000/svg';
function cizim(box, cls, yollar, ciz) {
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', box); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true');
  yollar.forEach((d, i) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); if (i) p.setAttribute('class', 'iki'); if (ciz) p.setAttribute('pathLength', 1); s.append(p); });
  return s;
}
const ISARET = [['M18 18L82 82', 'M82 18L18 82'], ['M50 14a36 36 0 1 1-.01 0']];
$('xo').append(...xo);
function xox(old) {
  const s = S, x = s.log.at(-1);
  if (!sentAt) marked = -1;
  if ($('game').hidden) show('game');
  const my = s.phase === 'play' && s.turn === s.me;
  if (my && old?.phase === 'play' && old.turn !== s.me) buzz(60);
  document.title = my ? 'Sıra sende!' : 'Oyun Masası';
  if (old && old.n !== s.n && x?.kind === 'timeout') toast(x.pid === s.me ? 'Süren doldu, sıra geçti.' : who(x.pid) + ' süresini doldurdu.');
  xoDraw(); players(); popups();
}
function xoDraw() {
  const s = S, me = s.players.findIndex((p) => p.id === s.me), over = s.phase === 'over', my = !over && s.turn === s.me;
  xo.forEach((c, p) => {
    const t = s.board[p] || (p === marked ? { o: me } : null);
    const cls = t ? 'on p' + t.o + (s.win?.includes(p) ? ' win' : over ? ' dim' : '') + (s.board[p] ? '' : ' wait') : my ? 'go' : '';
    if (c.className !== cls) c.className = cls;
    const txt = t ? 'XO'[t.o] : '';
    if (c._t !== txt) { c._t = txt; c.replaceChildren(...(t ? [cizim('0 0 100 100', 'p' + t.o, ISARET[t.o], true)] : [])); }
    c.setAttribute('aria-label', `${Math.floor(p / 3) + 1}. satır ${p % 3 + 1}. kare, ${txt || 'boş'}`);
  });
  const w = s.win && s.players[s.board[s.win[0]].o];
  $('status').textContent = !over ? (my ? 'Sıra sende, ' + 'XO'[me] + ' koy!' : 'Sıra: ' + who(s.turn)) : !w ? 'Berabere!' : w.id === s.me ? 'Kazandın!' : w.name + ' kazandı!';
  $('xo-over').hidden = !over;
}
function mark(p) {
  if (!S || S.phase !== 'play' || S.board[p]) return;
  if (!myTurn()) return sentAt ? undefined : notNow();
  if (!send({ t: 'mark', n: S.n, p })) return;
  const t = sentAt = Date.now(); marked = p; buzz(8); xoDraw();
  setTimeout(() => { if (sentAt === t) { sentAt = 0; marked = -1; if (S?.game === 'xox' && S.phase !== 'lobby') xoDraw(); } }, 7000);
}
$('xo-again').onclick = () => send({ t: 'again' });
$('xo-lobby').onclick = () => send({ t: 'again', lobby: true });

/* ---------- süre ---------- */
let ends = 0;
function tick() {
  const c = $('clock'), on = !!S && S.phase === 'play' && ends > 0;
  c.hidden = !on;
  if (!on) return;
  const bar = document.querySelector('.sure'); if (bar && S.limit) bar.style.transform = `scaleX(${Math.max(0, Math.min(1, (ends - Date.now()) / S.limit)).toFixed(3)})`;
  const s = Math.max(0, Math.ceil((ends - Date.now()) / 1000)), t = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  if (c.textContent !== t) { c.textContent = t; if (S.turn === S.me && (s === 15 || s === 10 || (s > 0 && s <= 5))) ses('saat'); }
  c.classList.toggle('hurry', s <= 15);
}
setInterval(() => { if (!document.hidden) tick(); }, 250);
let minutes = Math.min(10, Math.max(1, store.get('minutes') || 2));
function setMinutes(d) {
  minutes = Math.min(10, Math.max(1, minutes + d)); store.set('minutes', minutes);
  $('t-val').textContent = minutes + ' dakika'; $('t-less').disabled = minutes === 1; $('t-more').disabled = minutes === 10;
}
// Okey kurulumu: başlangıç puanı ve her elde düşülecek puan
const ayar = { bas: 20, dus: 2, ...store.get('okey') }, AYAR = { bas: [5, 100, 5], dus: [1, 20, 1] };
function setAyar(a, d) {
  const [lo, hi, k] = AYAR[a]; ayar[a] = Math.min(hi, Math.max(lo, (Math.round(ayar[a] / k) || 1) * k + d * k)); store.set('okey', ayar);
  $(a + '-val').textContent = ayar[a] + ' puan'; $(a + '-less').disabled = ayar[a] === lo; $(a + '-more').disabled = ayar[a] === hi;
}
for (const a in AYAR) { $(a + '-less').onclick = () => setAyar(a, -1); $(a + '-more').onclick = () => setAyar(a, 1); setAyar(a, 0); }
$('t-less').onclick = () => setMinutes(-1); $('t-more').onclick = () => setMinutes(1); setMinutes(0);

function rack() {
  const on = new Set(placed.map((t) => t.id)), by = new Map(S.rack.map((t) => [t.id, t]));
  $('rack').replaceChildren(...order.map((id) => {
    const t = by.get(id), d = el('div', 'tile p' + S.players.findIndex((p) => p.id === S.me) + (on.has(id) ? ' gone' : '') + (sel === id || swapping?.has(id) ? ' sel' : ''), t.l === BLANK ? '★' : t.l);
    d.dataset.id = id;
    if (t.l !== BLANK) d.append(el('u', '', points(t.l)));
    return d;
  }));
}
function status() {
  const my = S.turn === S.me && S.phase === 'play' && !S.pending, r = placed.length ? evaluate(S.board, placed) : null;
  let t;
  if (S.pending) t = S.pending.pid === S.me ? 'Masadakiler oyluyor…' : who(S.pending.pid) + ' masaya soruyor.';
  else if (sentAt) t = "TDK'ya soruluyor…";
  else if (swapping) t = 'Değişecek harflere dokun.';
  else if (r) t = r.ok ? r.words.map((w) => w.word).join(', ') + ': ' + r.score + ' puan' : r.err;
  else t = my ? 'Sıra sende!' : 'Sıra: ' + who(S.turn);
  $('status').textContent = t + (r || swapping ? '' : ' · Torbada ' + S.bag);
  const p = $('b-play');
  p.textContent = swapping ? 'Değiştir' : r?.ok ? 'Oyna +' + r.score : 'Oyna';
  p.disabled = !my || !!sentAt || (swapping ? !swapping.size : !r?.ok);
  $('b-shuffle').textContent = placed.length ? 'Topla' : 'Karıştır';
  $('b-swap').textContent = swapping ? 'Vazgeç' : 'Değiştir';
  $('b-swap').disabled = !my || !!sentAt || S.bag < 7;
  $('b-pass').disabled = !my || !!sentAt;
}
let awayT;
function players(s = S) {
  clearTimeout(awayT);
  let next = Infinity;
  $('players').replaceChildren(...s.players.map((p, i) => {
    const mod = YENI[s.game], d = el('div', 'pl ' + COLORS[i] + (mod?.sinif?.(s, p, i) || '') + (s.turn === p.id && s.phase === 'play' ? ' turn' : '') + (p.on ? '' : ' off'));
    d.append(el('span', '', (S.game === 'xox' ? 'XO'[i] + ' · ' : '') + p.name + (p.on || s.players.length > 4 ? '' : p.gel > 0 ? ' (bağlanıyor)' : ' (koptu)')), el('b', '', mod?.deger ? mod.deger(s, p, i) : S.game === 'kizma' ? p.score + '/4' : S.game === 'papaz' ? (s.cikan?.includes(p.id) ? s.cikan.indexOf(p.id) + 1 + '. çıktı' : p.id === s.kalan ? 'Papaz!' : p.tiles + ' kart') : p.score));
    if (s.turn === p.id && s.phase === 'play') d.append(el('i', 'sure'));
    if (!p.on && !(p.gel > 0) && S.host === S.me) d.append(button('Yeni link', 'link', () => send({ t: 'invite', pid: p.id })));
    if (!p.on && p.id === S.turn && !S.pending && S.phase === 'play') {
      if (p.away >= 120000) d.append(button('Sırasını geç', 'link', () => send({ t: 'skip', n: S.n })));
      else next = Math.min(next, 120000 - p.away);
    }
    return d;
  }));
  $('players').classList.toggle('cok', s.players.length > 4);
  tick();
  if (next < Infinity) { const s = S; awayT = setTimeout(() => { if (S !== s) return; for (const p of S.players) if (!p.on) p.away += next + 500; players(); }, next + 500); }
}
function satir(x) {
  const n = who(x.pid), li = el('li', '', x.kind === 'play' ? `${n}: ${x.words.join(', ')} +${x.score}${x.bingo ? ' (7 harf!)' : ''}` : n + { swap: ` ${x.k} harf değiştirdi`, pass: ' pas geçti', timeout: ' süresini doldurdu, pas geçildi', skip: ' yoktu, sırası geçildi', reject: `: ${(x.words || []).join(', ')} kabul edilmedi` }[x.kind]);
  if (x.m) li.append(el('small', '', x.words[0] + ': ' + x.m.replace(/^[►▶\s]+/, '')));
  return li;
}
function gecmis() {
  const o = el('ol', 'log');
  o.append(...(S.log.length ? S.log.slice().reverse().map(satir) : [el('li', '', 'Henüz hamle yok.')]));
  modal(el('h2', '', 'Geçmiş'), o, button('Tamam', 'btn green', () => { closeModal(); popups(); }));
}
function log() {
  const line = satir;
  const key = JSON.stringify(S.log.at(-1)) + S.log.length;
  if (key === seenLog) return;
  const fresh = seenLog !== null; seenLog = key;
  $('log').replaceChildren(...S.log.slice().reverse().map(line));
  const x = S.log.at(-1);
  if (fresh && x?.kind === 'timeout' && x.pid === S.me) toast('Süren doldu, pas geçildi.');
  else if (fresh && x && x.pid !== S.me) toast(line({ ...x, m: '' }).textContent);
}

/* ---------- pencereler ---------- */
function popups() {
  if ((S.game === 'kizma' && kb.busy()) || (S.game === 'papaz' && pz.busy()) || (S.game === 'okey' && ok.busy()) || YENI[S.game]?.busy?.()) return;
  const ozel = S.phase === 'over' && YENI[S.game]?.sonuc?.(S);
  const k = ozel ? ozel.k : S.game === 'xox' ? '' : S.game === 'okey' && S.phase === 'over' ? 'okey' + S.el : S.phase === 'over' ? 'over' : S.pending ? 'vote' + S.n + (S.me in S.pending.votes) : '';
  if (($('modal').dataset.k || '') === k) return;
  if (!k) return $('modal').dataset.k ? closeModal() : undefined;
  if (ozel) {
    const s = S, rank = [...s.players].sort((a, b) => b.score - a.score);
    modal(el('div', 'kupa', '★'), el('h2', '', ozel.baslik), ...(ozel.alt ? [el('p', '', ozel.alt)] : []), ...(ozel.govde || rank.map((p) => { const d = el('div', 'rank ' + COLORS[s.players.indexOf(p)]); d.append(el('span', '', p.name), el('span', '', p.score + ' puan')); return d; })),
      button(ozel.yine, 'btn green', () => send({ t: 'again' })), button('Masaya dön', 'link', () => send({ t: 'again', lobby: true })), ...(S.host === S.me ? [button('Masayı kapat', 'link', askClose)] : []));
  } else if (k.startsWith('okey')) {
    const s = S, x = s.son, rank = [...s.players].sort((a, b) => b.score - a.score), top = rank.filter((p) => p.score === rank[0].score), ben = (p) => p.id === s.me, b = s.players[x.o];
    const nasil = x.ber ? 'Yığında taş kalmadı, puan düşmedi.' : x.gos ? 'Gösterge puanıyla oyun bitti.' : (x.cift && x.okeyle ? 'Çiftten, hem de okey atarak! ' : x.cift ? 'Çiftten bitti. ' : x.okeyle ? 'Okey atarak bitti! ' : '') + 'Diğerlerinden ' + x.dus + ' puan düştü.';
    const eli = el('div', 'ok-son'); for (const p of x.g || []) { const d = el('div'); d.append(...p.map(tasEl)); eli.append(d); }
    modal(el('h2', '', s.bitti ? (top.length > 1 ? 'Berabere kazandınız!' : ben(top[0]) ? 'Oyunu kazandın!' : top[0].name + ' oyunu kazandı!') : x.ber ? 'El berabere' : ben(b) ? 'Bitirdin!' : b.name + ' bitti!'), el('p', '', nasil), ...(x.g ? [eli] : []),
      ...rank.map((p) => { const d = el('div', 'rank ' + COLORS[s.players.indexOf(p)]); d.append(el('span', '', p.name), el('span', '', p.score + ' puan')); return d; }),
      button(s.bitti ? 'Yeni oyun' : 'Sonraki el', 'btn green', () => send({ t: 'again' })), button('Masaya dön', 'link', () => send({ t: 'again', lobby: true })), ...(S.host === S.me ? [button('Masayı kapat', 'link', askClose)] : []));
  } else if (k === 'over' && S.game === 'papaz') {
    const ben = S.kalan === S.me;
    modal(el('div', 'kupa kral'), el('h2', '', ben ? 'Papaz sende kaldı!' : who(S.kalan) + ' papazla kaldı!'),
      ...[...S.cikan, S.kalan].map((id, i) => { const d = el('div', 'rank pz-sira ' + COLORS[S.players.findIndex((p) => p.id === id)]); d.append(el('span', '', who(id)), el('small', '', id === S.kalan ? 'Papazla kalan' : SIRA[i] + ' kurtulan')); return d; }),
      button('Bir el daha', 'btn green', () => send({ t: 'again' })), button('Masaya dön', 'link', () => send({ t: 'again', lobby: true })), ...(S.host === S.me ? [button('Masayı kapat', 'link', askClose)] : []));
  } else if (k === 'over') {
    const rank = [...S.players].sort((a, b) => b.score - a.score), top = rank.filter((p) => p.score === rank[0].score);
    modal(el('div', 'kupa', '★'), el('h2', '', top.length > 1 ? 'Berabere!' : top[0].id === S.me ? 'Kazandın!' : top[0].name + ' kazandı!'),
      ...rank.map((p) => { const d = el('div', 'rank ' + COLORS[S.players.indexOf(p)]); d.append(el('span', '', p.name), el('span', '', S.game === 'kizma' ? p.score + '/4 evde' : p.score)); return d; }),
      button('Yeni oyun', 'btn green', () => send({ t: 'again' })), ...(YENI[S.game] ? [button('Masaya dön', 'link', () => send({ t: 'again', lobby: true }))] : []), ...(S.host === S.me ? [button('Masayı kapat', 'link', askClose)] : []), ...(YENI[S.game] ? [] : [button('Tahtaya bak', 'link', () => { $('modal').hidden = true; })]));
  } else {
    const p = S.pending, mine = p.pid === S.me;
    if (mine || S.me in p.votes) modal(el('h2', '', 'Oylar bekleniyor'), el('p', '', p.unknown.join(', ')), ...(mine ? [button('Hamleyi geri al', 'btn orange', () => send({ t: 'undo' }))] : []));
    else modal(el('h2', '', p.unknown.join(', ')), el('p', '', (p.down ? "TDK'ya şu an ulaşılamıyor. " : "Bu kelime TDK'da yok. ") + who(p.pid) + ' masaya soruyor, kabul mü? (' + p.score + ' puan)'),
      (() => { const d = el('div', 'two'); d.append(button('Kabul', 'btn green', () => send({ t: 'vote', ok: true, n: S.n })), button('Olmaz', 'btn red', () => send({ t: 'vote', ok: false, n: S.n }))); return d; })());
  }
  $('modal').dataset.k = k;
}
function askTable(m) {
  modal(el('h2', '', m.msg), el('p', '', 'Harfleri değiştirebilir ya da masadakilerin oyuna sunabilirsin.'),
    button('Düzelteyim', 'btn green', closeModal), button('Yine de masaya sor', 'link', () => { closeModal(); play(true); }));
}
function pickLetter(done) {
  const g = el('div', 'abc');
  for (const l of Object.keys(LETTERS)) g.append(button(l, '', () => { closeModal(); done(l); }));
  modal(el('h2', '', 'Joker hangi harf olsun?'), g, button('Vazgeç', 'link', closeModal));
}

/* ---------- hamle ---------- */
function put(id, p) {
  if (!myTurn()) return notNow();
  if (S.board[p] || placed.some((t) => t.p === p && t.id !== id)) return;
  const t = S.rack.find((x) => x.id === id), old = placed.find((x) => x.id === id);
  if (!t) return;
  const go = (l, b) => { placed = placed.filter((x) => x.id !== id); placed.push({ id, p, l, b }); sel = null; buzz(8); ses('tas'); draw(); };
  if (t.l !== BLANK) go(t.l, 0); else if (old) go(old.l, 1); else pickLetter((l) => go(l, 1));
}
const take = (id) => { placed = placed.filter((t) => t.id !== id); draw(); };
function play(ask = false) {
  if (!send({ t: 'play', n: S.n, tiles: placed.map(({ id, p, l, b }) => (b ? { id, p, l } : { id, p })), ...(ask ? { ask: true } : {}) })) return;
  const t = sentAt = Date.now(); status();
  setTimeout(() => { if (sentAt === t) { sentAt = 0; if (S) status(); } }, 7000);
}
$('b-play').onclick = () => {
  if (swapping) { if (send({ t: 'swap', n: S.n, ids: [...swapping] })) swapping = null; return draw(); }
  play();
};
$('b-shuffle').onclick = () => { ses('taslar'); if (placed.length) placed = []; else for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } draw(); };
$('b-swap').onclick = () => { placed = []; sel = null; swapping = swapping ? null : new Set(); draw(); };
$('b-pass').onclick = () => modal(el('h2', '', 'Pas geçilsin mi?'), el('p', '', 'Herkes üst üste ikişer kez pas geçerse oyun biter.'),
  button('Pas geç', 'btn pink', () => { closeModal(); send({ t: 'pass', n: S.n }); }), button('Vazgeç', 'link', closeModal));

/* ---------- dokunma ve sürükleme ---------- */
const ghost = $('ghost');
let drag = null, raf = 0;
const cellAt = (x, y) => {
  const { box, view: v } = drag;
  if (x < v.left || x > v.right || y < v.top || y > v.bottom) return -1;
  const c = Math.floor((x - box.x) / box.s), r = Math.floor((y - box.y) / box.s);
  return r >= 0 && c >= 0 && r < N && c < N ? r * N + c : -1;
};
function down(e) {
  if (!S || S.phase !== 'play' || drag || e.button > 0) return;
  const a = cells[0].getBoundingClientRect(), b = cells[N * N - 1].getBoundingClientRect();
  drag = { view: $('board').getBoundingClientRect(), box: { x: a.left, y: a.top, s: (b.right - a.left) / N }, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, id: null, move: false, aim: -1, pid: e.pointerId, touch: e.pointerType !== 'mouse' };
  const tile = e.target.closest('#rack .tile');
  if (tile && !tile.classList.contains('gone')) drag.id = +tile.dataset.id;
  else if (e.currentTarget.id === 'board') { const p = cellAt(e.clientX, e.clientY), t = placed.find((x) => x.p === p); drag.cell = p; if (t) drag.id = t.id; }
}
function moved() {
  raf = 0;
  if (!drag?.move) return;
  const y = drag.y - (drag.touch ? 46 : 0); // parmak harfi kapatmasın
  ghost.style.transform = `translate3d(${drag.x - 28}px,${y - 28}px,0)`;
  let p = cellAt(drag.x, y);
  if (p >= 0 && (S.board[p] || placed.some((t) => t.p === p && t.id !== drag.id))) p = -1;
  if (p !== drag.aim) { cells[drag.aim]?.classList.remove('aim'); cells[p]?.classList.add('aim'); drag.aim = p; }
}
addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.pid) return;
  drag.x = e.clientX; drag.y = e.clientY;
  if (!drag.move && drag.id != null && !swapping && !drag.no && Math.hypot(drag.x - drag.x0, drag.y - drag.y0) > 7) {
    if (!myTurn()) { drag.no = true; return notNow(); }
    drag.move = true;
    const t = S.rack.find((x) => x.id === drag.id);
    ghost.className = 'tile p' + S.players.findIndex((p) => p.id === S.me);
    ghost.textContent = t.l === BLANK ? '★' : t.l; ghost.hidden = false;
    $('rack').querySelector(`[data-id="${drag.id}"]`)?.classList.add('gone');
  }
  if (drag.move && !raf) raf = requestAnimationFrame(moved);
}, { passive: true });
function up(e) {
  if (!drag || e.pointerId !== drag.pid) return;
  if (drag.move) { drag.x = e.clientX || drag.x; drag.y = e.clientY || drag.y; moved(); }
  cancelAnimationFrame(raf); raf = 0;
  const d = drag; drag = null; ghost.hidden = true; cells[d.aim]?.classList.remove('aim');
  if (!S || S.phase !== 'play') return;
  if (d.move) {
    if (e.type === 'pointercancel') return draw();
    if (d.aim >= 0) { put(d.id, d.aim); return rack(); }
    return take(d.id);
  }
  if (e.type === 'pointercancel' || d.no) return;
  if (d.cell != null) { if (d.id != null) { if (!sentAt) take(d.id); } else if (sel != null && d.cell >= 0) put(sel, d.cell); return; }
  if (d.id == null) return;
  if (!myTurn()) return notNow();
  if (swapping) swapping.has(d.id) ? swapping.delete(d.id) : swapping.add(d.id); else sel = sel === d.id ? null : d.id;
  rack(); status();
}
for (const id of ['board', 'rack']) $(id).addEventListener('pointerdown', down);
addEventListener('pointerup', up); addEventListener('pointercancel', up);

/* ---------- uygulama olarak yükleme ---------- */
let prompt;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); prompt = e; $('install').hidden = false; });
const ios = /iPhone|iPad/.test(navigator.userAgent) && !matchMedia('(display-mode: standalone)').matches;
if (ios) $('install').hidden = false;
$('install').onclick = async () => {
  if (prompt) { prompt.prompt(); await prompt.userChoice; prompt = null; $('install').hidden = true; }
  else modal(el('h2', '', 'Ana ekrana ekle'), el('p', '', "Safari'de Paylaş düğmesine, sonra Ana Ekrana Ekle seçeneğine dokun."), button('Tamam', 'btn green', closeModal));
};
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

async function route() {
  const m = /^#d=([0-9a-f]{20})\.([0-9a-f]{64})$/.exec(location.hash);
  if (m) {
    if (seat?.code === m[1]) {
      // Aynı masada oturan kişi kendi linkine tekrar dokunduysa doğrudan dön
      clearUrl(); return enter(seat);
    }
    stop(); S = null; invite = { code: m[1], token: m[2] };
    return form();
  }
  if (location.hash) clearUrl();
  if (ws) return;
  if (!store.get('ses')) return seat ? enter(seat) : lock();
  home();
  const d = await api('/api/session', { op: 'check' });
  if (d.status === 401 && !ws) seat ? (store.set('ses', null), enter(seat)) : lock(d.msg);
}
addEventListener('hashchange', route);
route();
