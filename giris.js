// 407 atlası — giriş ekranı (arayüz yenilemesi U2)
// İlk açılışta, model arka planda kurulurken bir giriş ekranı gösterilir: başlık, yükleme ilerlemesi ve beş başlangıç kartı
// (Motoru keşfet · Nasıl çalışır · Sistem haritası · Arıza ve bakım rehberi · Adım adım işlemler). Model hazır olmadan bir
// karta dokunulursa seçim saklanır, model hazır olunca uygulanır. "Bir daha gösterme" tarayıcıda hatırlanır; üst çubuktaki
// başlığa dokununca ekran yeniden açılır.
// HTML index.html'de (#giris; ilk boyamadan önce küçük bir satır içi betik gösterip göstermeyeceğine karar verir), CSS de orada.
// Bu modül app.js'ten statik olarak içe aktarılır, yani app.js'in gövdesinden ÖNCE değerlendirilir: kart dokunuşları ve
// ilerleme yazısı model kurulurken de çalışır. app.js parçaları kurarken ilerleme(i, n) çağırır; sonunda init(api) bağlanır.
// Atlama: index.html?giris=0 (araçlar: shoot2, video) ya da __atlas.giris.kapat().
// API: __atlas.giris = { ac, kapat, sec(kart), get acik, get hazir }
const LSK = 'atlas407.';
const lsGet = (k, d) => { try { const v = localStorage.getItem(LSK + k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(LSK + k, JSON.stringify(v)); } catch { /* depolama kapalı olabilir */ } };

const el = document.getElementById('giris');
const bar = el?.querySelector('.gr-bar i'), yazi = el?.querySelector('.gr-yuk span'), cb = el?.querySelector('#grGizle');
let api = null, hazir = false, bekleyen = null;

export function ilerleme(i, n) {
  const k = n ? Math.max(0, Math.min(1, i / n)) : 0;
  if (bar) bar.style.width = `${(k * 100).toFixed(1)}%`;
  if (yazi && !hazir) yazi.textContent = i >= n ? 'Sahne hazırlanıyor…' : `Model hazırlanıyor: ${i} / ${n} parça`;
  const l = document.getElementById('load'); if (l) l.textContent = i >= n ? 'Sahne hazırlanıyor…' : `Motor yükleniyor… ${i} / ${n}`;
}

const acik = () => !!el && !el.hidden;
function ipucu() {                                         // giriş kapanınca dokunma ipucu birkaç saniye görünsün
  const h = document.getElementById('hint'); if (!h) return;
  h.style.opacity = 1; clearTimeout(ipucu.t); ipucu.t = setTimeout(() => { h.style.opacity = 0; }, 6000);
}
function ac() {
  if (!el) return;
  el.hidden = false; el.classList.toggle('gr-hazir', hazir);
  if (cb) cb.checked = !!lsGet('giris.gizle', false);
  for (const b of el.querySelectorAll('[data-g]')) b.classList.remove('gr-bekle');
  el.querySelector('[data-g="kesif"]')?.focus({ preventScroll: true });
}
function kapat() {
  if (!el || el.hidden) return;
  el.hidden = true; ipucu();
}

// Harita, Rehber, Dersler ve İşlemler modülleri JSON'larını arka planda yükleyip sonra hazır olur: hazır olana dek kısa aralıkla dene
function bekle(hazirMi, yap, deneme = 0) {
  if (hazirMi()) { yap(); return; }
  if (deneme < 80) setTimeout(() => bekle(hazirMi, yap, deneme + 1), 100);
}
function rehberAc(sekme) {
  bekle(() => !!api.rehber, () => {
    const r = api.rehber; r.ac(sekme);
    if (r.durum?.sekme === sekme) return;                   // sekme (Dersler, İşlemler) sonradan eklenir: düğmesi çıkınca aç (panel kapatıldıysa bırak)
    bekle(() => !r.durum?.acik || !!document.querySelector(`#rehber [data-tab="${sekme}"]`), () => { if (r.durum?.acik) r.ac(sekme); });
  });
}
function uygula(kart) {
  kapat();
  const nav = api.nav, genis = nav && !nav.dar;
  if (kart === 'kesif') { nav?.ac(); return; }              // menü açık (dikeyde 3D'nin üstüne açılır, seçince kapanır)
  if (genis) nav.kapat();                                   // diğer kartlarda menü kapalı başlar
  if (kart === 'ders') rehberAc('ders');
  else if (kart === 'harita') bekle(() => !!api.harita, () => api.harita.ac());
  else if (kart === 'rehber') rehberAc('belirti');
  else if (kart === 'islem') rehberAc('islem');
}
function sec(kart) {
  if (hazir) { uygula(kart); return; }
  bekleyen = kart;                                          // model kurulurken: seçimi sakla, hazır olunca uygula
  for (const b of el.querySelectorAll('[data-g]')) b.classList.toggle('gr-bekle', b.dataset.g === kart);
}

if (el) {
  el.addEventListener('click', ev => {
    const b = ev.target.closest('[data-g]');
    if (b) { sec(b.dataset.g); return; }
    if (ev.target.closest('[data-gr="kapat"]')) { bekleyen = null; kapat(); }   // model hazır değilse arkada yükleme yazısı görünür
  });
  cb?.addEventListener('change', () => lsSet('giris.gizle', cb.checked));
  addEventListener('keydown', ev => { if (ev.key === 'Escape' && acik() && hazir) kapat(); });
}

export function init(a) {
  api = a; hazir = true;
  el?.classList.add('gr-hazir');
  if (bar) bar.style.width = '100%';
  if (yazi) yazi.textContent = 'Model hazır';
  const t = document.querySelector('.top .title');
  if (t) {
    t.setAttribute('role', 'button'); t.tabIndex = 0; t.title = 'Giriş ekranı';
    t.addEventListener('click', ac);
    t.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ac(); } });
  }
  if (bekleyen) { const k = bekleyen; bekleyen = null; uygula(k); }
  api.giris = { ac, kapat, sec, get acik() { return acik(); }, get hazir() { return hazir; } };
}
