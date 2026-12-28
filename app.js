// 407 2.0 HDi motor atlası — sahne, seçim, X-ray, patlatma, çalıştırma
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BUILD, slider, C, steerInfo, VITESLER } from './builders.js';
import { Akis } from './akis.js';   // akış animasyonları (Faz 2.1)
import { birlestir } from './birlestir.js';   // çizim çağrısı azaltma (Faz 0.4)
// ---- [U2] giriş ekranı: modül app.js gövdesinden önce değerlendirilir, kartlar model kurulurken de dokunulabilir ----
import { ilerleme, init as girisInit } from './giris.js';
// parçalar kurulurken arada tarayıcıya nefes (MessageChannel: arka plan sekmesinde yavaşlatılmaz), ilerleme çubuğu boyansın
const nefes = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
// ---- [/U2] ----

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const DATA = await (await fetch('parts.json')).json();
const SYS = Object.fromEntries(DATA.sistemler.map(s => [s.id, s]));
const GUVEN = DATA.guvenler;

// ---- sahne ----
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111317);
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.32;
const camera = new THREE.PerspectiveCamera(40, 1, 0.01, 40);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.minDistance = 0.15; controls.maxDistance = 8;
const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(1.5, 3, 2.5); scene.add(sun);
const rim = new THREE.DirectionalLight(0x9fb4cc, 0.6); rim.position.set(-2, 1.2, -2.5); scene.add(rim);
scene.add(new THREE.HemisphereLight(0xdfe6ee, 0x1a1c20, 0.5));
const grid = new THREE.GridHelper(8, 80, 0x2c323a, 0x1f242a); grid.position.z = -1.4; scene.add(grid);

// araç çerçevesi: zemin, ön aks ortası. Motor krank ekseni zeminden ~42 cm, aksın ~16 cm önünde (tahmini)
const arac = new THREE.Group(); scene.add(arac);
const motor = new THREE.Group(); motor.position.set(-0.08, 0.42, 0.16); arac.add(motor);
// ---- performans (Faz 0.4): birlestir.js her parçayı birkaç mesh'e indirir (≈ 950 → ≈ 270 çizim çağrısı) ----
// Hareketli alt nesneler (anim, kapı grupları…) korunur, hareketsiz meshler onların çerçevesinde köşe renkli tek mesh olur.
// Sözleşme ve ayrıntı: birlestir.js başındaki açıklama.

// ---- parçalar ----
const pickables = [], entries = [];
let nefesT = performance.now(), kurulan = 0;   // [U2] ilerleme
ilerleme(0, DATA.parcalar.length);
for (const p of DATA.parcalar) {
  const mats = [];
  const ctx = { mat: (color, o = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: o.roughness ?? 0.6, metalness: o.metalness ?? 0.3, side: THREE.DoubleSide });
    m.userData = { base: new THREE.Color(color), shell: o.kabuk || 0 }; mats.push(m); return m;
  } };
  const build = BUILD[p.id];
  if (!build) { console.warn('üretici yok', p.id); continue; }
  const obj = birlestir(build(ctx));
  motor.add(obj);
  const live = new Set();                                  // parçada gerçekten kullanılan malzemeler (birleşik + korunan)
  obj.traverse(o => { if (o.isMesh) { o.userData.part = p; pickables.push(o); if (o.material?.userData?.base) live.add(o.material); } });
  const e = { p, obj, mats: [...live], base: obj.position.clone(), off: new THREE.Vector3(...p.patlat) };
  entries.push(e); p._e = e;
  kurulan++; if (performance.now() - nefesT > 50) { ilerleme(kurulan, DATA.parcalar.length); await nefes(); nefesT = performance.now(); }   // [U2]
}
ilerleme(DATA.parcalar.length, DATA.parcalar.length);   // [U2]
const byId = Object.fromEntries(DATA.parcalar.map(p => [p.id, p]));

// ---- durum ----
// Kaporta varsayılan gizli (Faz 0.1); Kaporta düğmesinin durumu tarayıcıda hatırlanır.
const LS = {
  get(k, d) { try { const v = localStorage.getItem('atlas407.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('atlas407.' + k, JSON.stringify(v)); } catch { /* depolama kapalı olabilir */ } },
};
const S = { sel: null, focus: null, xray: true, sysColor: false, exp: 0, th: 0.35, run: false, steer: 0, body: false, vites: 'P',
  rpm: 800, vgt: 0, ders: null, gizlenen: new Set(), izole: null };
// [U1] S.gizlenen: kullanıcının menüden gizlediği parça id'leri · S.izole: "Sadece bunu göster" ile tek gösterilen parça (nav.js)
// İkinci gece paylaşılan alanları (docs/GECE_CALISMASI_2.md):
//   S.vites 'P' | 'R' | 'N' | 'D' | '1'..'4' (sahibi vites.js; kol konumu builders/ortak.js kolKonumu)
//   S.rpm   motor devri, dev/dk (sahibi devir.js; varsayılan 800 rölanti)
//   S.vgt   turbo kanat açıklığı 0 kapalı … 1 açık (devir.js S.rpm'den yazar; S.ders doluyken yazmaz)
//   S.ders  oynayan ders (dersler.js) ya da null
// ---- eklenti kancaları (gece D2+): ayrı modüller app.js'in çekirdeğine dokunmadan bağlanır ----
// Modül init(api) içinde api.hooks.<ad>.push(fn) yapar (api = window.__atlas + yardımcılar, dosyanın sonunda).
//   info(p, el)            bilgi paneli çizildikten sonra (el = #info)
//   pick(hit, hits, {x,y}) dokunuş; true dönerse varsayılan seçim yapılmaz (hit null olabilir)
//   tick(dt, now)          her karede, çizimden önce
//   pose()                 pose() sonunda
//   look()                 applyLook() sonunda
const hooks = { info: [], pick: [], tick: [], pose: [], look: [] };

const _sysCol = {}, sysCol = id => _sysCol[id] ??= new THREE.Color(SYS[id].renk);
function applyLook() {
  for (const { p, mats, obj } of entries) {
    // [U1] tek gösterim varsa yalnız o parça; yoksa kullanıcının gizledikleri seçim/odakla da görünmez
    obj.visible = S.izole ? S.izole === p.id
      : (!p.gizli || S.sel === p) && (p.sistem !== 'kaporta' || S.body || S.sel === p || S.focus === 'kaporta') && !S.gizlenen.has(p.id);
    let ghost = false;
    if (S.xray) ghost = S.sel ? S.sel !== p : (S.focus ? p.sistem !== S.focus : false);
    const isSel = S.sel === p;
    for (const m of mats) {
      const shell = m.userData.shell;
      m.color.copy(S.sysColor ? sysCol(p.sistem) : m.userData.base);
      if (m.userData.uVC) m.userData.uVC.value = S.sysColor ? 0 : 1;   // birleşik malzeme: köşe rengi ya da düz sistem rengi
      const tr = ghost || (shell > 0 && !isSel);
      if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }   // OPAQUE tanımı programa gömülü: değişince yenile
      m.opacity = ghost ? 0.045 : (shell > 0 && !isSel ? shell : 1);
      m.depthWrite = !m.transparent;
      m.forceSinglePass = ghost;                                        // %4,5 hayalet: çift yüzü tek geçişte çiz (çizim çağrısı yarıya iner)
      m.emissive.set(isSel ? 0xff6b4a : 0x000000);
      m.emissiveIntensity = isSel ? 0.2 : 0;
    }
  }
  for (const h of hooks.look) h();
}
function pose() {
  for (const e of entries) {
    e.obj.userData.anim?.(S.th, S);
    e.obj.traverse(o => { if (o !== e.obj && o.userData.anim) o.userData.anim(S.th, S); });
    e.obj.position.copy(e.base).addScaledVector(e.off, S.exp);
  }
  const deg = ((S.th * 180 / Math.PI) % 720 + 720) % 720;
  const phase = ['Güç', 'Egzoz', 'Emme', 'Sıkıştırma'][Math.floor(deg / 180)];
  const st = steerInfo(S), wa = Math.round((st.sol + st.sag) / 2 * 180 / Math.PI);
  $('stat').textContent = `Krank ${Math.round(deg % 360)}° · 1. silindir: ${phase}` + (wa ? ` · Teker ${Math.abs(wa)}° ${wa > 0 ? 'sola' : 'sağa'}` : '');
  for (const h of hooks.pose) h();
}

// ---- sistem odağı (eskiden alttaki çipler; artık sol menüde, nav.js) ----
// odakla('krank'): sistem opak, diğerleri saydam; "Bu ne işe yarar?" kartı açılır. odakla(null): odak yok (Tümü).
function odakla(sid) {
  S.focus = sid && SYS[sid] ? sid : null;
  if (S.sel && S.focus && S.sel.sistem !== S.focus) closeInfo();
  applyLook(); kartGoster(S.focus); save();
}

// ---- bilgi paneli ----
const info = $('info');
// Türkçe katalog adı (Faz 2.2: name_tr), altında küçük gri harfle katalogdaki özgün ad
function rowsHtml(rows, code = false) {
  if (!rows.length) return '';
  return `<table class="pn">${rows.map(r => `<tr><td>${esc(r.pn)}</td><td>${code ? `${esc(r.code)} · ` : ''}${esc(r.name_tr || r.name)}${r.qty && r.qty !== '01' ? ` <small>× ${esc(+r.qty)}</small>` : ''}${r.name_tr ? `<small class="en" lang="en">${esc(r.name)}</small>` : ''}${r.applicable ? `<small class="ap">${esc(r.applicable_tr || r.applicable)}</small>` : ''}</td></tr>`).join('')}</table>`;
}
function showInfo(p, fly = false) {
  if (tur && !turAdim) turDur();          // kullanıcı başka parça seçti: tur durur (Faz 2.3)
  S.sel = p;
  const d = p.ref ? DATA.cizimler[p.ref] : null;
  const [gAd, gAc] = GUVEN[p.guven];
  info.innerHTML = `<button class="x" data-close="info" aria-label="Kapat">×</button>
    <h2>${esc(p.ad)}</h2>
    <div class="meta"><i style="background:${esc(SYS[p.sistem].renk)}"></i>${esc(SYS[p.sistem].ad)}
      <span class="badge b-${esc(p.guven)}" title="${esc(gAc)}">${esc(gAd)}</span>${p.adet ? `<span>${esc(p.adet)} adet</span>` : ''}</div>
    <dl><dt>Ölçü</dt><dd>${esc(p.olcu)}</dd>${p.arac ? `<dt>Araçta</dt><dd>${esc(p.arac)}</dd>` : ''}${p.not ? `<dt>Not</dt><dd>${esc(p.not)}</dd>` : ''}</dl>
    ${p.satirlar.length ? `<div class="src">PSA parça numaraları (Türkçe ad; altında katalogdaki adı)</div>${rowsHtml(p.satirlar)}` : ''}
    <div class="acts"><button id="bFocus">Odakla</button></div>
    ${d ? `<figure><img src="${esc(d.img)}" alt="PSA çizimi ${esc(d.baslik)}" loading="lazy">
      <figcaption>Çizim ${esc(p.ref)} · ${esc(d.baslik)}${p.cagri.length ? ` · çizimdeki no: ${esc(p.cagri.join(', '))}` : ''}${d.uygulama ? ` · ${esc(d.uygulama)}` : ''}</figcaption></figure>
      <details><summary>Bu çizimdeki tüm parçalar (${d.satirlar.length})</summary>${rowsHtml(d.satirlar, true)}</details>` : ''}
    <div class="src">Kaynak: ${esc(p.kaynak)}</div>`;
  info.classList.add('show'); $('help').classList.remove('show'); frame();
  $('bFocus').onclick = () => flyTo(p);
  for (const h of hooks.info) h(p, info);          // [U1] nav.js: "Sadece bunu göster", "Gizle", "Tümünü göster" + dar ekranda tutamak
  applyLook(); save();
  if (fly) flyTo(p);
}
function closeInfo() { if (tur) turDur(); S.sel = null; info.classList.remove('show'); frame(); applyLook(); save(); }
document.addEventListener('click', ev => { const c = ev.target.closest('[data-close]'); if (!c) return;
  if (c.dataset.close === 'info') closeInfo(); else { $(c.dataset.close).classList.remove('show'); frame(); } });

// ---- yardım ----
$('helpBody').innerHTML = `<p>Motor: ${esc(DATA.motor)}.</p>
  <p>Parça adları, numaraları ve çizimler PSA'nın orijinal parça kataloğundan (catcar.info). Şekiller bu çizimlere bakılarak kodla üretildi; ölçek bilinen sabitlerden: çap 85, strok 88, silindir aralığı 93, biyel 145, kafa yüksekliği 134 mm.</p>
  <dl>${Object.entries(GUVEN).map(([k, [a, b]]) => `<dt><span class="badge b-${esc(k)}">${esc(a)}</span></dt><dd>${esc(b)}</dd>`).join('')}</dl>
  <p class="src">${esc(DATA.varsayim)}</p>
  ${DATA.video ? `<p class="src">${esc(DATA.video)}</p>` : ''}
  <p class="src">Motorun araçtaki yeri tahmini: krank ekseni zeminden ~42 cm, ön aksın ~16 cm önünde (sağ aks milinin karterin arkasından geçebilmesi için). Aks mesafesi 2,725 m. Turbo, egzoz, EGR, yakıt, soğutma, aksesuar, elektrik ve şanzıman parçalarının yerleri temsili.</p>
  <p class="src">${esc(DATA.surum)}</p>`;
$('bHelp').onclick = () => { const h = $('help'); const show = !h.classList.contains('show'); h.classList.toggle('show', show);
  if (show) { info.classList.remove('show'); if (window.__atlas?.nav?.dar) window.__atlas.nav.kapat(); } frame(); };

// ---- dokunarak seçme ----
const ray = new THREE.Raycaster();
let down = null;
canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, performance.now()]; });
canvas.addEventListener('pointerup', e => {
  if (!down) return;
  const moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]), quick = performance.now() - down[2] < 450;
  down = null; if (moved < 9 && quick) pick(e.clientX, e.clientY);
});
function isShown(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
function isGhost(p) { return S.xray && (S.sel ? S.sel !== p : (S.focus ? p.sistem !== S.focus : false)); }
function pick(x, y) {
  const r = canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1), camera);
  const hits = ray.intersectObjects(pickables, false);
  const hits2 = hits.filter(h => h.object.parent && isShown(h.object));
  const shell = h => h.object.material?.userData?.shell > 0 && S.sel !== h.object.userData.part;   // yarı saydam kabuk (kaporta, kapaklar) içteki parçanın önüne geçmesin
  const hit = hits2.find(h => !isGhost(h.object.userData.part) && !shell(h)) || hits2.find(h => !isGhost(h.object.userData.part)) || hits2[0];
  for (const h of hooks.pick) if (h(hit || null, hits2, { x, y })) return;
  if (hit) showInfo(hit.object.userData.part); else closeInfo();
}

// ---- kamera ----
const FRONT = { pos: new THREE.Vector3(0.15, 1.38, 1.3), tgt: new THREE.Vector3(0.0, 0.6, 0.14) };   // videodaki gibi: tamponun önünde, ayakta
let fly = null;
function flyTo(p) {
  const box = new THREE.Box3().setFromObject(p._e.obj), c = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3()).length();
  const dir = camera.position.clone().sub(controls.target).normalize();
  startFly(c.clone().addScaledVector(dir, Math.max(0.3, size * 1.9)), c);
}
function startFly(pos, tgt) { fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: tgt, s: performance.now() }; }
$('bReset').onclick = () => startFly(FRONT.pos.clone(), FRONT.tgt.clone());   // [U2] "Kaput önü" yerine üst çubukta "Görünümü sıfırla"

// ---- düğmeler ----
$('bXray').onclick = e => { S.xray = !S.xray; e.currentTarget.classList.toggle('on', S.xray); if (S.sel) showInfo(S.sel); else applyLook(); save(); };
$('bColor').onclick = e => { S.sysColor = !S.sysColor; e.currentTarget.classList.toggle('on', S.sysColor); applyLook(); save(); };
$('bRun').onclick = () => { S.run = !S.run; $('bRun').textContent = S.run ? '❚❚ Durdur' : '▶ Çalıştır'; $('bRun').classList.toggle('on', S.run); };
$('rExp').addEventListener('input', e => { S.exp = +e.target.value; pose(); if (akis.acik) renderAkis(); save(); });
// direksiyon: −1…1 (artı = sola); ortaya yakınsa sıfıra oturt, çift dokunuşta düzle
// [U2] Direksiyon kaydırıcısı arayüzden kaldırıldı (S.steer 0 kalır); kod, kaydırıcı geri eklenirse çalışır
$('rSteer')?.addEventListener('input', e => { let v = -e.target.value; if (Math.abs(v) < 0.04) v = 0; S.steer = v; pose(); save(); });
$('rSteer')?.addEventListener('dblclick', e => { e.target.value = 0; S.steer = 0; pose(); save(); });
// ---- vites kolu (Faz 3.3): P → R → N → D → 1 → 2 → 3 → 4 (1–4: kol M'de, sıralı mod); kabindeki kol ve şanzıman seçici kolu S.vites'i okur ----
const vitesOku = v => typeof v === 'number' ? (['P', 'R', 'N', 'D', 'D'][Math.max(0, Math.min(4, Math.round(v)))]) : (VITESLER.includes(String(v)) ? String(v) : 'P');
function renderVites() { $('bVites').textContent = `Vites: ${S.vites}`; }
function vitesSec(v) { S.vites = vitesOku(v); renderVites(); pose(); save(); }
$('bVites').onclick = () => vitesSec(VITESLER[(VITESLER.indexOf(S.vites) + 1) % VITESLER.length]);

// ---- akış (Faz 2.1) ----
// "Akışlar" düğmesi alttaki ikinci çip satırını açar; her akış kendi çipiyle aç/kapa. Mantık akis.js'te.
const akis = new Akis(motor, entries, S);
const akisOf = sid => akis.defs.find(d => d.sistem === sid);
let akisSon = null;                                       // açıklama satırında gösterilen akış
function renderAkis() {
  $('akisBar').hidden = !akis.acik; $('bAkis').classList.toggle('on', akis.acik); $('bAkis').setAttribute('aria-expanded', String(akis.acik));
  const hepsi = akis.defs.every(d => akis.on.has(d.id));
  $('akisChips').innerHTML = `<button data-a="*" class="${hepsi ? 'on' : ''}">Hepsi</button>` + akis.defs.map(d =>
    `<button data-a="${esc(d.id)}" class="${akis.on.has(d.id) ? 'on' : ''}" aria-pressed="${akis.on.has(d.id)}"><i style="background:${esc(d.renk)}"></i>${esc(d.ad)}</button>`).join('');
  const son = akis.defs.find(d => d.id === akisSon && akis.on.has(d.id)) || akis.defs.find(d => akis.on.has(d.id));
  $('akisYol').innerHTML = S.exp > 0.25 && akis.on.size ? 'Patlatmada akışlar gizlenir; görmek için Patlat\'ı sıfıra al.'
    : son ? `<b style="color:${esc(son.renk)}">${esc(son.ad)}:</b> ${esc(son.yol)}` : 'Bir akış seç: renkli çizgi, o sıvının ya da havanın parçaların içinden geçtiği yolu gösterir.';
}
function akisAc(v) { akis.setAcik(v); renderAkis(); }
$('bAkis').onclick = () => {
  const v = !akis.acik;
  if (v && !akis.on.size) { const f = akisOf(S.focus); if (f) { akis.show(f.id); akisSon = f.id; } }   // odaktaki sistemin akışıyla aç
  akisAc(v); kartCiz(); save();
};
$('akisChips').addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]'); if (!b) return;
  const id = b.dataset.a;
  if (id === '*') { const hepsi = akis.defs.every(d => akis.on.has(d.id)); for (const d of akis.defs) akis.show(d.id, !hepsi); }
  else { akis.toggle(id); if (akis.on.has(id)) akisSon = id; }
  renderAkis(); kartCiz(); save();
});

// ---- sistem kartı ve tur (Faz 2.3) ----
// Sistem çipi seçilince "Bu ne işe yarar?" kartı açılır. "Tur" o sistemde o an var olan parçaları sırayla gösterir
// (gizli parçalar başka parça yoksa), ≈4 sn'de bir kendiliğinden ilerler; Önceki / Sonraki / Durdur.
const kart = $('kart'), TUR_MS = 4000;
let kartSys = null, tur = null, turAdim = false, turBitti = false;
function turListesi(sid) {
  const ids = SYS[sid]?.tur || [], var_ = entries.map(e => e.p).filter(p => p.sistem === sid);
  const sirali = [...ids.map(id => var_.find(p => p.id === id)).filter(Boolean), ...var_.filter(p => !ids.includes(p.id))];
  const acik = sirali.filter(p => !p.gizli && !S.gizlenen.has(p.id));          // [U1] kullanıcının gizledikleri turda atlanır
  return acik.length ? acik : sirali;
}
function kartCiz() {
  kart.hidden = !kartSys; if (!kartSys) return;
  const s = SYS[kartSys], n = turListesi(kartSys).length, f = akisOf(kartSys), p = tur && tur.list[tur.i];
  kart.classList.toggle('tur', !!tur);
  kart.innerHTML = `<button class="x" data-kart="kapat" aria-label="Kartı kapat">×</button>
    <h3><i style="background:${esc(s.renk)}"></i>${esc(s.ad)}</h3>
    <p>${esc(s.anlatim || 'Bu sistem için kısa anlatım henüz yazılmadı.')}</p>
    ${tur ? `<div class="tn">Tur: ${tur.i + 1} / ${tur.list.length} · <b>${esc(p.ad)}</b></div>
      <div class="ka"><button data-kart="onceki" ${tur.i ? '' : 'disabled'}>‹ Önceki</button><button data-kart="sonraki">${tur.i + 1 < tur.list.length ? 'Sonraki ›' : 'Bitir'}</button><button data-kart="dur">■ Durdur</button></div>`
    : `<div class="ka"><button data-kart="tur" ${n ? '' : 'disabled'}>${n ? `${turBitti ? '↻ Turu tekrarla' : '▶ Tur'} <small>${n} parça</small>` : 'Bu sistemde henüz parça yok'}</button>${f ? `<button data-kart="akis" class="${akis.acik && akis.on.has(f.id) ? 'on' : ''}"><i style="background:${esc(f.renk)}"></i>Akışı göster</button>` : ''}</div>`}`;
}
function kartGoster(sid) { if (sid !== kartSys) { turDur(); turBitti = false; } kartSys = sid && SYS[sid] ? sid : null; kartCiz(); }
function turBaslat() { const list = turListesi(kartSys); if (!list.length) return; tur = { list, i: 0, timer: 0 }; turBitti = false; turGit(0); }
function turGit(i) {
  if (!tur) return;
  clearTimeout(tur.timer);
  if (i >= tur.list.length) { turDur(); turBitti = true; kartCiz(); return; }
  tur.i = Math.max(0, i);
  turAdim = true; try { showInfo(tur.list[tur.i], true); } finally { turAdim = false; }
  kartCiz();
  tur.timer = setTimeout(() => turGit(tur ? tur.i + 1 : 0), TUR_MS);
}
function turDur() { if (!tur) return; clearTimeout(tur.timer); tur = null; kartCiz(); }
kart.addEventListener('click', ev => {
  const b = ev.target.closest('[data-kart]'); if (!b) return;
  const a = b.dataset.kart;
  if (a === 'kapat') { turDur(); kartSys = null; kartCiz(); save(); }
  else if (a === 'tur') turBaslat();
  else if (a === 'dur') turDur();
  else if (a === 'onceki') turGit(tur.i - 1);
  else if (a === 'sonraki') turGit(tur.i + 1);
  else if (a === 'akis') { const f = akisOf(kartSys), on = !(akis.acik && akis.on.has(f.id)); akis.show(f.id, on); if (on) { akisSon = f.id; akisAc(true); } else renderAkis(); kartCiz(); save(); }
});
// alt çubuğun yüksekliği değişince (akış satırı açılınca) paneller ve kart onun üstünde kalsın
const dock = document.querySelector('.dock');
new ResizeObserver(() => { document.documentElement.style.setProperty('--dock-h', dock.offsetHeight + 'px'); frame(); }).observe(dock);

// ---- yeniden yüklemede durumu koru ----
function save() {
  window.claude?.hot?.snapshot?.(() => ({ sel: S.sel?.id ?? null, focus: S.focus, xray: S.xray, sysColor: S.sysColor, exp: S.exp, th: S.th, steer: S.steer, body: S.body, vites: S.vites,
    cam: camera.position.toArray(), tgt: controls.target.toArray(), akis: akis.active(), akisAcik: akis.acik, kart: kartSys }));
}
function start(d = {}) {
  if (d.cam) { camera.position.fromArray(d.cam); controls.target.fromArray(d.tgt); controls.update(); }
  else { camera.position.copy(FRONT.pos); controls.target.copy(FRONT.tgt); controls.update(); }
  Object.assign(S, { focus: d.focus ?? null, xray: d.xray ?? true, sysColor: !!d.sysColor, exp: d.exp ?? 0, th: d.th ?? 0.35, steer: $('rSteer') ? d.steer ?? 0 : 0, body: d.body ?? LS.get('body', false), vites: vitesOku(d.vites ?? 'P') });
  renderVites();
  $('bXray').classList.toggle('on', S.xray); $('bColor').classList.toggle('on', S.sysColor); $('rExp').value = S.exp; if ($('rSteer')) $('rSteer').value = -S.steer;
  pose(); applyLook();
  for (const id of d.akis || []) akis.show(id);
  akis.setAcik(!!d.akisAcik); renderAkis(); kartGoster(d.kart && d.kart === S.focus ? d.kart : null);
  if (d.sel && byId[d.sel]) showInfo(byId[d.sel]);
  save();
}
const hot = window.claude?.hot;
if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
controls.addEventListener('end', save);

// ---- döngü ----
// açık panel sahnenin bir kısmını örter: görüntüyü boş tarafa kaydır
// [U1] geniş ekranda: sağdaki panel (bilgi / yardım) ve soldaki sabit menü (nav.js, __atlas.navDockW) arasında ortala;
// dar / dikey ekranda bilgi paneli alttan açılır: görüntü yukarı kayar (menü orada 3D'nin üstüne açılır, kaydırmaz)
const darEkran = () => matchMedia('(max-width: 900px), (orientation: portrait)').matches;
function frame() {
  const w = innerWidth, h = innerHeight, open = ['info', 'help'].map($).find(el => el.classList.contains('show'));
  const sol = window.__atlas?.navDockW || 0;
  if (!open && !sol) { camera.clearViewOffset(); return; }
  if (open && darEkran()) { const r = open.getBoundingClientRect(); camera.setViewOffset(w, h, 0, Math.max(0, (h - r.top) / 2 - 40), w, h); return; }
  const sag = open ? open.getBoundingClientRect().width + 10 : 0;
  camera.setViewOffset(w, h, (sag - sol) / 2, 0, w, h);
}
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; frame(); camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
$('load').remove();
setTimeout(() => { $('hint').style.opacity = 0; }, 6000);
let last = performance.now();
renderer.setAnimationLoop(now => {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (S.run) { S.th += dt * Math.PI * 2 * (S.rpm > 0 ? S.rpm / 60 / GOSTERIM_N : 0.5); pose(); }   // devirle orantılı, gerçeğin 1/GOSTERIM_N'i (devir.js; 800 → 32 dev/dk); S.rpm yoksa 30 dev/dk
  if (fly) {
    const k = Math.min(1, (now - fly.s) / 450), e = k * k * (3 - 2 * k);
    camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.t0, fly.t1, e);
    if (k === 1) { fly = null; save(); }
  }
  akis.tick(dt);
  for (const h of hooks.tick) h(dt, now);
  controls.update(); renderer.render(scene, camera);
});

// test için
window.__atlas = { DATA, S, entries, camera, controls, pick, showInfo, applyLook, pose, byId, THREE, scene, renderer, slider, C,
  akis, akisAc, renderAkis,                                                     // akış (Faz 2.1): __atlas.akis.show('hava'), akisAc(true)
  vitesSec, renderVites,                                                        // vites: __atlas.vitesSec('D')
  kart: { goster: kartGoster, turBaslat, turGit, turDur, get tur() { return tur && { i: tur.i, n: tur.list.length, id: tur.list[tur.i]?.id }; } },   // Faz 2.3
  flyNow() { if (fly) { camera.position.copy(fly.p1); controls.target.copy(fly.t1); fly = null; controls.update(); } } };   // test: uçuşu bitir

// ---- eklentiler ----
// Her eklenti kendi modülündedir ve init(api) dışa aktarır. Ajanlar yalnız kendi işaretli bloğunu doldurur
// (import bildirimleri ES modülünde yukarı taşınır; init çağrısı burada, sırayla çalışır). DOM ve CSS'i modül kendisi ekler.
const api = Object.assign(window.__atlas, { hooks, LS, save, frame, closeInfo, flyTo, startFly, esc, $, SYS, motor, canvas, pickables, odakla });
// ==== [U1] sol menü ve görünürlük (önce yüklenir: diğer modüller api.nav'ı kullanabilir) ====
import { init as navInit } from './nav.js';   // kategori → sistem → parça ağacı, arama, göz simgeleri, tek gösterim; __atlas.nav
navInit(api);
// ==== [/U1] ====
// ==== [D2-A] kaporta açma, çağrı numaraları ====
import { init as kapiInit } from './kapilar.js';   // Faz 1.5: kapılar, bagaj, kaput açılır (S.kapi)
import { init as cagriInit } from './cagri.js';    // Faz 2.4: çizimde çağrı numarası halkaları
kapiInit(api);
cagriInit(api);
// ==== [/D2-A] ====
//
//
//
// ==== [D2-B] elektrik tesisatı ====
import { init as elkInit } from './elektrik.js';   // sigorta haritası + demet vurgusu (Faz 4)
elkInit(api);
// ==== [/D2-B] ====
//
//
//
// ==== [D2-C] ölçüm aracı, performans ====
// [U2] "Ölç" arayüzden kaldırıldı; yalnız adres parametresiyle yüklenir: index.html?olc=1 (performans: birlestir.js, yukarıda)
const adres = new URLSearchParams(location.search);
if (adres.has('olc')) await import('./olcum.js').then(m => m.init(api));   // Faz 2.5: "Ölç" düğmesi, iki dokunuşla mm
// ==== [/D2-C] ====
//
//
//
// ==== [D3-A] fotoğraf karşılaştırması ====
// [U2] "Fotoğraf" arayüzden kaldırıldı; yalnız adres parametresiyle yüklenir: index.html?foto=1
if (adres.has('foto')) await import('./foto.js').then(m => m.init(api));   // Faz F: "📷 Fotoğraf" düğmesi, aracın fotoğrafı yarı saydam üstte
// ==== [/D3-A] ====
//
//
//
// ==== [D3-B] sistem akış haritası ====
import { init as haritaInit } from './harita.js';   // Faz 2.6: "Harita" düğmesi, büyük SVG akış haritası, 3D ile iki yönlü bağlantı
haritaInit(api);
// ==== [/D3-B] ====
//
//
//
// ==== [D3-C] belirti rehberi ve bakım modu ====
import { init as rehberInit } from './rehber.js';   // Faz 2.7–2.8: "Rehber" düğmesi (Belirtiler / Bakım), parlatma ve bakım modu
rehberInit(api);
// ==== [/D3-C] ====
//
//
//
// ==== [G2-A] şanzıman içi ve vites geçişleri (ikinci gece D1-A) ====
import { init as vitesInit } from './vites.js';   // ROADMAP 7.1: "İçini göster", vites düğmeleri, oran, kapalı elemanlar, otomatik geçiş (__atlas.vites)
vitesInit(api);
// ==== [/G2-A] ====
//
//
//
// ==== [G2-B] "nasıl çalışır" dersleri (ikinci gece D1-B) ====
import { init as dersInit } from './dersler.js';   // ROADMAP 7.2: Rehber > Dersler sekmesi (4 zamanlı çevrim, common rail, VGT, FAP); __atlas.dersler
dersInit(api);
// ==== [/G2-B] ====
//
//
//
// ==== [G2-C] devir kaydırıcısı ve motor eğrileri (ikinci gece D1-C) ====
import { init as devirInit, GOSTERIM_N } from './devir.js';   // alt çubukta "Devir" (S.rpm, S.vgt) ve "Eğriler" kartı; GOSTERIM_N döngüdeki Çalıştır hızında
devirInit(api);
// ==== [/G2-C] ====
//
//
//
// ==== [G2-D2] işlem rehberleri (ikinci gece D2a) ====
import { init as islemInit } from './islemler.js';   // ROADMAP 7.4: Rehber > İşlemler sekmesi (adım adım, sökülen parçalar kalkar); __atlas.islemler
islemInit(api);
// ==== [/G2-D2] ====
//
//
//
// ==== [U2] arayüz yenilemesi: sade üst çubuk, Görünüm menüsü, katlanır alt çubuk, bağlama göre Vites / Devir, giriş ekranı ====
import { init as arayuzInit } from './arayuz.js';   // __atlas.alt (katla, ac), __atlas.arayuz
arayuzInit(api);
girisInit(api);                                     // __atlas.giris (ac, kapat); başlığa dokununca açılır (giris.js yukarıda içe aktarıldı)
// ==== [/U2] ====
