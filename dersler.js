// "Nasıl çalışır?" mini dersleri (ikinci gece B · ROADMAP 7.2).
// Rehber panelinde "Dersler" sekmesi: ders listesi → adım adım anlatım (‹ Geri / İleri ›, ▶ Otomatik oynat).
// Her adımda kamera uçar, parçalar vurgulanır / soluklaşır / gizlenir, gerekirse kesit düzlemi ve akış açılır;
// model S.th (krank açısı) ve S.vgt (turbo kanatları) ile oynar. S.ders = { id, adim, … } oynayan dersi bildirir
// (devir.js S.ders doluyken S.vgt'ye yazmaz). Ders bitince / sekme değişince / panel kapanınca (birak) her şey eski
// hâline döner: S.ders = null, kesit düzlemleri kalkar, kaplamalar silinir, akışlar ve S.th / S.vgt / Çalıştır geri gelir.
// Veri: dersler.json (adımlar, kaynaklar). Sayılar kaynaklı; p-V eğrisi, enjeksiyon zamanlaması ve kanat açıları temsili.
// Sözleşme (AI_DEVIR 8b): parça malzemelerine yalnız hooks.look / hooks.tick içinde saydamlık + emissive yazılır;
// kesit için malzemelere clippingPlanes konur ve bitince null yapılır. Ders kaplamaları (FAP kurum kesiti) yalnız ders
// sırasında vardır.
import { sekmeEkle, rehberCiz, rehberAc } from './rehber.js';
import { C, slider, FLOOR } from './builders/ortak.js';

const CSS = `
.dr-liste{display:grid;gap:7px;margin:6px 0 4px}
.dr-liste button{text-align:left;min-height:56px;padding:8px 12px;font-size:15px;line-height:1.25}
.dr-liste button b{display:block;font-weight:600}
.dr-liste button small{display:block;color:var(--mut);font-size:12.5px;margin-top:3px}
.dr-ust{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 2px}
.dr-ust span{color:var(--mut);font-size:13px;font-variant-numeric:tabular-nums}
.rh .dr-bas{margin:4px 0 4px;font-size:16.5px;color:var(--ink);font-weight:600}
.dr-nk{display:flex;gap:4px;flex-wrap:wrap;margin:2px 0 6px}
.dr-nk button{min-height:26px;min-width:26px;padding:0 6px;font-size:12px;border-radius:999px;color:var(--mut)}
.dr-nk button.on{border-color:#ffa23a;color:var(--ink);background:#3a2a14}
.dr-nk button.ok{color:#ffa23a}
.rh .dr-ctl{position:sticky;bottom:-14px;z-index:1;margin:10px -14px -14px;padding:8px 14px 12px;background:#15181d;border-top:1px solid var(--line);flex-wrap:nowrap}
.rh .dr-ctl button{min-height:44px;flex:1 1 auto;padding:6px 10px}
.rh .dr-ctl button[data-dr=oynat]{flex:1.6 1 auto}
.dr-sema{margin:6px 0 8px;border:1px solid var(--line);border-radius:12px;background:#0c0e11;padding:6px 6px 4px}
.dr-sema svg{display:block;width:100%;max-width:440px;height:auto;margin:0 auto}
@media (orientation:portrait) and (min-width:600px){.dr-iki{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:12px;align-items:start}.dr-iki .dr-sema{margin-top:0}}
.dr-sema svg text{font-family:inherit}
.dr-sema .dr-alt{font-size:12px;color:var(--mut);margin:2px 4px 0}
.dr-git{margin:4px 0 6px;min-height:40px;border-color:#ffa23a;font-size:14px}
.rh details.dr-k{margin:8px 0 0;font-size:13px;color:var(--mut)}
.rh details.dr-k summary{cursor:pointer;min-height:30px}
`;

const RENK = { vurgu: 0xffa23a };
const ZAMAN = [                                   // 1. silindir: 0° = yanma ÜÖN'ü (app.js pose() ile aynı sıra)
  { ad: 'Yanma (güç)', a: 0, b: 180, renk: '#ff6a3d' }, { ad: 'Egzoz', a: 180, b: 360, renk: '#f2b84b' },
  { ad: 'Emme', a: 360, b: 540, renk: '#5fb4ff' }, { ad: 'Sıkıştırma', a: 540, b: 720, renk: '#3ccf8e' }];

// ---- p-V modeli (temsili): hacim krank–biyel kinematiğinden (C.R, C.L, C.bore), ε = 18 (kaynak: psa_dw10) ----
const EPS = 18, ALAN = Math.PI * C.bore ** 2 / 4, VD = ALAN * 2 * C.R, VC = VD / (EPS - 1);
const cm3 = v => v * 1e6;
function hacim(deg) { const yp = slider(deg * Math.PI / 180).yp; return VC + ALAN * (C.R + C.L - yp); }   // m³
const P_IN = 0.95, P_EX = 1.15, N_C = 1.35, K_YAN = 2.2;   // emme / egzoz basıncı (bar), politropik üs, yanma çarpanı — temsili
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function basinc(deg) {
  deg = ((deg % 720) + 720) % 720;
  const pmot = P_IN * Math.pow((VC + VD) / hacim(deg), N_C);                     // sıkıştırma / genleşme (yanmasız)
  const a = deg >= 540 ? deg - 720 : deg;                                         // −180 … 540
  const xb = a < -6 ? 0 : 1 - Math.exp(-5 * Math.min(1, (a + 6) / 55) ** 2);      // yanan oran (Wiebe biçimi)
  if (deg >= 540 || deg < 130) return pmot * (1 + K_YAN * xb);
  if (deg < 190) { const s = smooth(130, 188, deg); return pmot * (1 + K_YAN * xb) * (1 - s) + P_EX * s; }   // egzoz supabı açılır
  if (deg < 350) return P_EX;
  if (deg < 372) { const s = smooth(350, 372, deg); return P_EX * (1 - s) + P_IN * s; }
  return P_IN;
}
const PV = []; for (let d = 0; d <= 720; d += 2) PV.push([d, cm3(hacim(d)), basinc(d)]);
const PMAX = Math.max(...PV.map(q => q[2]));

// ---- enjeksiyon zamanlaması (temsili): km77 — iki pilot, ikiye bölünmüş ana, iki son enjeksiyona kadar ----
const ENJ = [
  { ad: 'Pilot 1', a: -24, b: -20, renk: '#9cc3ff' }, { ad: 'Pilot 2', a: -14, b: -11, renk: '#9cc3ff' },
  { ad: 'Ana', a: -4, b: 4, renk: '#ffa23a' }, { ad: 'Ana (2. kısım)', a: 6, b: 12, renk: '#ffa23a' },
  { ad: 'Son 1', a: 26, b: 31, renk: '#ff6a3d' }, { ad: 'Son 2 (rejenerasyonda)', a: 80, b: 88, renk: '#ff6a3d', kesik: true }];
const RAIL = { min: 250, max: 1650 };            // bar, km77

// ---- FAP ölçüleri (builders/egzoz.js BUILD.fap ile aynı: FX, FAP_Z0, FAP_Z1, yc = FLOOR + 0.02) ----
const FAPG = { x: -0.03, y: FLOOR + 0.02, z0: -0.715, z1: -1.055, h: 0.14 };

export async function init(api) {
  const { THREE, S, hooks, entries, byId, esc, motor, renderer, camera, controls, $ } = api;
  let D;
  try { D = await (await fetch('dersler.json')).json(); } catch (e) { console.warn('dersler.json okunamadı', e); return; }
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const DERS = Object.fromEntries(D.dersler.map(d => [d.id, d]));
  for (const d of D.dersler) for (const a of d.adimlar) for (const k of ['vurgula', 'goster', 'gizle', 'saydam'])
    for (const id of a[k] || []) if (!byId[id]) console.warn('dersler.json: parça yok', d.id, id);

  // ---- kesitler: motor çerçevesinde düzlem noktası + normal; düzlemin önündeki (normalin tersindeki) yarı kesilir ----
  const KESIT = {
    silindir1: { nokta: [C.cylX[0], 0, 0], normal: [-1, 0, 0],
      parcalar: ['blok', 'kafa', 'conta', 'kamyatagi', 'kapak', 'karter', 'kepler', 'krank', 'pistonlar', 'segmanlar', 'biyeller',
        'emmesupap', 'egzozsupap', 'yaylar', 'kulbutor', 'itici', 'kamlar', 'enjektorler', 'kizdirma', 'egzozman', 'kafacivata', 'kepcivata'] },
    fap: { nokta: [FAPG.x, FAPG.y, (FAPG.z0 + FAPG.z1) / 2], normal: [-1, 0, 0], parcalar: ['fap'] },
  };

  // ---- durum ----
  const R = { ders: null, i: 0, oynat: false, t: 0, kayit: null, kesit: null, kesitMats: new Set(), onde: new Set(), kaplama: null, el: null, body: null };
  const adim = () => R.ders?.adimlar[R.i] || null;
  const dikey = () => innerWidth < innerHeight;
  const sureOf = a => a.sure ?? Math.max(8, Math.min(16, (a.metin || '').length / 14));
  const rad = d => d * Math.PI / 180;
  const degOf = th => ((th * 180 / Math.PI) % 720 + 720) % 720;

  // ayrı tutulan alt düğümlerin (anim / keep) malzemeleri: "saydam" parçada bunlar opak kalır (ör. turbo kanatları, çubuk, kol, kapsül)
  const _hm = new Map();
  function hareketliMats(e) {
    if (_hm.has(e)) return _hm.get(e);
    const s = new Set();
    e.obj.traverse(o => { if (!o.isMesh || !o.material?.userData?.base) return;
      for (let a = o; a && a !== e.obj; a = a.parent) if (a.userData.anim || a.userData.keep) { s.add(o.material); break; } });
    _hm.set(e, s); return s;
  }

  // ---- başlangıç durumunu sakla / geri yükle ----
  function kaydet() {
    R.kayit = { th: S.th, exp: S.exp, vgt: S.vgt, run: S.run, akisAcik: api.akis.acik, akisOn: new Set(api.akis.active()),
      cam: camera.position.clone(), tgt: controls.target.clone(), clip: renderer.localClippingEnabled };
    if (S.run) $('bRun')?.click();                          // Çalıştır durur (dersin kendi krank hareketi var)
    if (S.exp) { S.exp = 0; const r = $('rExp'); if (r) r.value = 0; }
  }
  function geriYukle() {
    const k = R.kayit; if (!k) return;
    S.th = k.th; S.vgt = k.vgt; S.exp = k.exp; { const r = $('rExp'); if (r) r.value = k.exp; }
    for (const d of api.akis.defs) api.akis.show(d.id, k.akisOn.has(d.id));
    api.akisAc(k.akisAcik);
    renderer.localClippingEnabled = k.clip;
    if (k.run && !S.run) $('bRun')?.click();
    api.startFly(k.cam, k.tgt);
    R.kayit = null;
  }

  // ---- kesit düzlemi ----
  function kesitKur(ad) {
    if (R.kesit === ad) return;
    kesitKaldir();
    const K = KESIT[ad]; if (!K) return;
    motor.updateMatrixWorld(true);
    const p = motor.localToWorld(new THREE.Vector3(...K.nokta));
    const n = new THREE.Vector3(...K.normal).transformDirection(motor.matrixWorld);
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(n, p);
    renderer.localClippingEnabled = true;
    for (const id of K.parcalar) for (const m of byId[id]?._e?.mats || []) { m.clippingPlanes = [plane]; R.kesitMats.add(m); }
    // tamamen düzlemin önünde (kesilen tarafta) kalan parçalar görüşü kapatmasın: ders boyunca gizlenir
    const box = new THREE.Box3(), c = new THREE.Vector3();
    for (const e of entries) {
      if (K.parcalar.includes(e.p.id)) continue;
      box.setFromObject(e.obj); if (box.isEmpty()) continue;
      let mx = -Infinity;
      for (let i = 0; i < 8; i++) { c.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z); mx = Math.max(mx, plane.distanceToPoint(c)); }
      if (mx < -0.01) R.onde.add(e.p.id);
    }
    R.kesit = ad;
  }
  function kesitKaldir() {
    for (const m of R.kesitMats) m.clippingPlanes = null;
    R.kesitMats.clear(); R.kesit = null; R.onde.clear();
    if (!R.kayit) return;
    renderer.localClippingEnabled = R.kayit.clip;
  }

  // ---- FAP kurum kesiti kaplaması (yalnız ders sırasında) ----
  function kaplamaKur() {
    if (R.kaplama) return R.kaplama;
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 208;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const geo = new THREE.PlaneGeometry(FAPG.z0 - FAPG.z1, FAPG.h); geo.rotateY(Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, toneMapped: false });
    const m = new THREE.Mesh(geo, mat); m.name = 'ders:fap-kesit'; m.raycast = () => {};
    m.position.set(FAPG.x + 0.0008, FAPG.y, (FAPG.z0 + FAPG.z1) / 2);
    motor.add(m);
    R.kaplama = { m, cv, tex, son: -1, t: 0 };
    kaplamaCiz(0.3, false, 0);
    return R.kaplama;
  }
  function kaplamaCiz(kurum, yanma, now) {
    const K = R.kaplama; if (!K) return;
    const key = Math.round(kurum * 100) + (yanma ? 1000 + Math.floor(now / 90) % 8 : 0);
    if (key === K.son) return; K.son = key;
    const g = K.cv.getContext('2d'), W = K.cv.width, H = K.cv.height, n = 8, ch = H / n, tikac = 14;
    g.fillStyle = '#6f7378'; g.fillRect(0, 0, W, H);           // gözenekli kanal duvarları
    for (let i = 0; i < n; i++) {                              // renkler gösterim için: temiz kanal açık, kurum siyah
      const y = i * ch, giris = i % 2 === 0;                 // giriş kanalı: önü (solda, motor tarafı) açık, arkası tıpalı
      g.fillStyle = giris ? '#d6d2c8' : '#bfc2c4'; g.fillRect(0, y + 2, W, ch - 4);
      g.fillStyle = '#4a4e53'; g.fillRect(giris ? W - tikac : 0, y + 2, tikac, ch - 4);   // tıpa
      if (giris && kurum > 0.01) {                            // kurum: giriş kanallarının duvarlarında, arkaya doğru kalınlaşır
        for (let s = 0; s < 32; s++) {
          const x = s * (W - tikac) / 32, w = (W - tikac) / 32 + 1, k = kurum * (0.6 + 0.4 * s / 31), d = Math.max(1, k * (ch / 2 - 3.5));
          if (yanma) { const f = 0.5 + 0.5 * Math.sin(now * 0.02 + s * 1.7 + i); g.fillStyle = `rgb(255,${80 + 90 * f | 0},${10 + 20 * f | 0})`; }
          else g.fillStyle = '#0b0b0c';
          g.fillRect(x, y + 2, w, d); g.fillRect(x, y + ch - 2 - d, w, d);
        }
      }
    }
    g.strokeStyle = '#3a6fb0'; g.lineWidth = 2;                  // gaz yönü okları (önden arkaya)
    for (let i = 0; i < n; i += 2) { const y = i * ch + ch / 2; g.beginPath(); g.moveTo(26, y); g.lineTo(70, y); g.lineTo(62, y - 5); g.moveTo(70, y); g.lineTo(62, y + 5); g.stroke(); }
    K.tex.needsUpdate = true;
  }
  function kaplamaKaldir() {
    const K = R.kaplama; if (!K) return;
    K.m.removeFromParent(); K.m.geometry.dispose(); K.m.material.dispose(); K.tex.dispose(); R.kaplama = null;
  }

  // ---- akışlar: adımın listesi gösterilir, diğerleri kapanır. Alt çubuktaki akış satırı açılmaz (dar ekranda paneli
  //      ve sahneyi küçültüyor); ders bitince akisAc(eski) çubuğu ve düğmeyi eski hâline getirir. ----
  function akisUygula(list) {
    const want = new Set(list || []);
    for (const d of api.akis.defs) api.akis.show(d.id, want.has(d.id));
    api.akis.setAcik(want.size > 0);
  }

  // ---- 3D görünüm (look kancası): vurgula / goster / kesit parçaları opak, gizle gizli, saydam yarı saydam, diğerleri soluk ----
  function kumeler() {
    const a = adim(); if (!a) return null;
    const vur = new Set(a.vurgula || []), gos = new Set([...(a.goster || []), ...(a.kesit ? KESIT[a.kesit]?.parcalar || [] : [])]);
    return { vur, gos, giz: new Set([...(a.gizle || []), ...R.onde]), say: new Set(a.saydam || []) };
  }
  hooks.look.push(() => {
    if (!R.ders || S.sel) return;
    const k = kumeler(); if (!k) return;
    for (const e of entries) {
      const id = e.p.id;
      if (k.giz.has(id)) { e.obj.visible = false; continue; }
      if (!e.obj.visible) continue;
      const ic = k.vur.has(id) || k.gos.has(id), say = k.say.has(id) ? hareketliMats(e) : null;
      for (const m of e.mats) {
        let tr, op;
        if (say && !say.has(m)) { tr = true; op = 0.14; }                                  // gövde yarı saydam, içi görünür
        else if (ic || say) { const sh = m.userData.shell; tr = sh > 0; op = tr ? Math.max(sh, 0.3) : 1; }
        else { tr = true; op = 0.045; }                                                    // X-ray hayaleti gibi soluk
        if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
        m.opacity = op; m.depthWrite = !tr; m.forceSinglePass = tr;
        m.emissive.setHex(0x000000); m.emissiveIntensity = 0;
      }
    }
    boya(performance.now());
  });
  function boya(now) {
    const k = kumeler(); if (!k || S.sel) return;
    const f = 0.5 + 0.5 * Math.sin(now * 0.006);
    for (const id of k.vur) { const e = byId[id]?._e; if (!e || !e.obj.visible) continue;
      const say = k.say.has(id) ? hareketliMats(e) : null;
      for (const m of e.mats) { if (say && !say.has(m)) continue; m.emissive.setHex(RENK.vurgu); m.emissiveIntensity = 0.16 + 0.26 * f; } }
  }

  // ---- adımın zamana bağlı durumu: krank açısı, turbo kanatları, kurum, sıcaklık ----
  function uygula(dt, aninda = false) {
    const a = adim(); if (!a) return;
    const an = a.anim || {}, per = an.sure || 5, t = R.t;
    let poz = false;
    if (S.run) { /* kullanıcı Çalıştır'a bastı: krank açısını app.js ilerletir, ders dokunmaz */ }
    else if (Array.isArray(an.th)) {
      const tur = per + 0.6, u = Math.min(1, (t % tur) / per);                               // sonda kısa bekleme, sonra baştan
      S.th = rad(an.th[0] + (an.th[1] - an.th[0]) * u); poz = true;
    } else if (typeof an.th === 'number') { S.th = rad(an.th); poz = true; }
    if (an.vgt !== undefined) {
      const hedef = an.vgt === 'sal' ? 0.5 - 0.5 * Math.cos(2 * Math.PI * t / per) : Math.max(0, Math.min(1, +an.vgt || 0));
      const v0 = Number.isFinite(S.vgt) ? S.vgt : 0, v = aninda ? hedef : v0 + (hedef - v0) * Math.min(1, dt * 5);
      if (Math.abs(v - v0) > 1e-5 || aninda) { S.vgt = v; poz = true; }
    }
    const lerp = (x, def) => Array.isArray(x) ? x[0] + (x[1] - x[0]) * Math.min(1, t / per) : (typeof x === 'number' ? x : def);
    S.ders = { id: R.ders.id, adim: R.i, n: R.ders.adimlar.length, th: S.th, vgt: S.vgt,
      kurum: lerp(an.kurum, S.ders?.kurum ?? 0.3), sicaklik: lerp(an.sicaklik, an.kurum !== undefined ? 300 : null), yanma: !!an.yanma };
    if (poz) api.pose();
    if (R.kaplama) kaplamaCiz(S.ders.kurum, S.ders.yanma, performance.now());
  }

  // ---- akış: başlat / adım / bitir ----
  function baslat(id) {
    const L = DERS[id]; if (!L) return false;
    if (!R.kayit) kaydet();
    R.ders = L; R.oynat = false;
    git(0);
    return true;
  }
  function git(i) {
    if (!R.ders) return;
    R.i = Math.max(0, Math.min(R.ders.adimlar.length - 1, i | 0)); R.t = 0;
    const a = adim();
    if (a.kesit) kesitKur(a.kesit); else kesitKaldir();
    if (a.kesit === 'fap') kaplamaKur(); else kaplamaKaldir();
    akisUygula(a.akis);
    if (S.sel) api.closeInfo();
    uygula(0, true);
    api.applyLook();
    if (a.kamera) {
      const cer = a.kamera.cerceve === 'dunya' ? (v => new THREE.Vector3(...v)) : (v => motor.localToWorld(new THREE.Vector3(...v)));
      const h = cer(a.kamera.hedef), p = cer(a.kamera.konum);
      if (dikey()) p.sub(h).multiplyScalar(2.0).add(h);                                       // dikey ekranda sahnenin görünen kısmı alçak: geri çekil
      api.startFly(p, h);
    }
    rehberCiz();
  }
  function bitir() {
    if (!R.ders && !R.kayit) return;
    R.ders = null; R.oynat = false; R.el = null;
    S.ders = null;
    kesitKaldir(); kaplamaKaldir();
    geriYukle();
    api.applyLook(); api.pose(); api.save?.();
  }
  function oynat(on = !R.oynat) {
    if (!R.ders) return;
    R.oynat = !!on;
    if (R.oynat && R.i === R.ders.adimlar.length - 1 && R.t >= sureOf(adim())) git(0);
    rehberCiz();
  }

  // ---- her kare: panel küçükken (parça seçildi) ders bekler ----
  function ilerle(dt, now = performance.now()) {
    if (!R.ders) return;
    const rh = api.rehber?.durum;
    if (rh && (!rh.acik || rh.kucuk)) return;
    if (S.sel) return;
    R.t += dt;
    uygula(dt);
    if (R.oynat && R.t >= sureOf(adim())) {
      if (R.i + 1 < R.ders.adimlar.length) git(R.i + 1);
      else { R.oynat = false; rehberCiz(); }
    }
    boya(now); semaGuncelle();
  }
  hooks.tick.push((dt, now) => ilerle(dt, now));

  // ---- şemalar (SVG) ----
  const f1 = x => (Math.round(x * 10) / 10).toLocaleString('tr');
  function pvSvg() {
    const W = 380, H = 206, x0 = 44, x1 = 372, y0 = 30, y1 = 170, Vm = 560, Pm = Math.ceil(PMAX / 10) * 10;
    const X = v => x0 + (x1 - x0) * v / Vm, Y = p => y1 - (y1 - y0) * Math.min(p, Pm) / Pm;
    const yol = (a, b) => PV.filter(q => q[0] >= a && q[0] <= b).map((q, i) => `${i ? 'L' : 'M'}${X(q[1]).toFixed(1)} ${Y(q[2]).toFixed(1)}`).join('');
    const vC = cm3(VC), vM = cm3(VC + VD);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Basınç–hacim diyagramı (temsili)">`;
    let lx = 8;                                                                                   // renk açıklaması (üstte, tek satır)
    for (const z of [ZAMAN[2], ZAMAN[3], ZAMAN[0], ZAMAN[1]]) { s += `<rect x="${lx}" y="6" width="12" height="5" rx="2" fill="${z.renk}"/><text x="${lx + 16}" y="12" fill="#c8ced5" font-size="11">${esc(z.ad)}</text>`; lx += 30 + z.ad.length * 6.3; }
    for (let p = 0; p <= Pm; p += 20) s += `<line x1="${x0}" x2="${x1}" y1="${Y(p)}" y2="${Y(p)}" stroke="#2b3038"/><text x="${x0 - 6}" y="${Y(p) + 4}" fill="#9aa3ad" font-size="11" text-anchor="end">${p}</text>`;
    for (let v = 100; v <= 400; v += 100) s += `<text x="${X(v)}" y="${y1 + 14}" fill="#9aa3ad" font-size="11" text-anchor="middle">${v}</text>`;
    s += `<line x1="${X(vC)}" x2="${X(vC)}" y1="${y0}" y2="${y1}" stroke="#9aa3ad" stroke-dasharray="3 3"/><text x="${X(vC)}" y="${y1 + 14}" fill="#c8ced5" font-size="10.5" text-anchor="middle">ÜÖN</text>`;
    s += `<text x="${X(vM)}" y="${y1 + 14}" fill="#c8ced5" font-size="10.5" text-anchor="middle">AÖN</text>`;
    s += `<line x1="${X(vM)}" x2="${X(vM)}" y1="${y0}" y2="${y1}" stroke="#9aa3ad" stroke-dasharray="3 3"/>`;
    for (const z of ZAMAN) s += `<path d="${yol(z.a, z.b)}" fill="none" stroke="${z.renk}" stroke-width="2.2" stroke-linejoin="round" data-pv="${z.a}"/>`;
    s += `<text x="${x1}" y="${y0 + 48}" fill="#9aa3ad" font-size="10.5" text-anchor="end">emme ve egzoz ≈ 1 bar (en alttaki çizgiler)</text>`;
    s += `<text x="${(x0 + x1) / 2}" y="${H - 4}" fill="#9aa3ad" font-size="11.5" text-anchor="middle">Hacim (cm³)</text>`;
    s += `<text x="12" y="${(y0 + y1) / 2}" fill="#9aa3ad" font-size="11.5" text-anchor="middle" transform="rotate(-90 12 ${(y0 + y1) / 2})">Basınç (bar)</text>`;
    s += `<circle id="dr-pv-nokta" r="6" fill="#fff" stroke="#111" stroke-width="2" cx="${X(vC)}" cy="${Y(basinc(0))}"/>`;
    s += `<text id="dr-pv-yazi" x="${x1}" y="${y0 + 30}" fill="#eef1f4" font-size="12.5" text-anchor="end"></text>`;
    s += `</svg><div class="dr-alt">Temsili eğri: sıkıştırma oranı 18:1 (kaynaklı), hacim krank–biyel geometrisinden, basınç politropik yaklaşımla; ölçüm değildir. ÜÖN: üst ölü nokta, AÖN: alt ölü nokta.</div>`;
    R.pvOlcek = { X, Y };
    return s;
  }
  function enjSvg() {
    const W = 380, H = 222, x0 = 92, x1 = 300, A0 = -40, A1 = 110, X = a => x0 + (x1 - x0) * (a - A0) / (A1 - A0), yT = 24, yB = 24 + ENJ.length * 15 + 4;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Enjeksiyon zaman çizelgesi (temsili)">`;
    s += `<text x="4" y="13" fill="#c8ced5" font-size="12">1. silindir · krank açısı (ÜÖN = 0°)</text>`;
    for (let a = -40; a <= 100; a += 20) s += `<line x1="${X(a)}" x2="${X(a)}" y1="${yT}" y2="${yB}" stroke="#2b3038"/><text x="${X(a)}" y="${yB + 13}" fill="#9aa3ad" font-size="10.5" text-anchor="middle">${a > 0 ? '+' : ''}${a}°</text>`;
    s += `<line x1="${X(0)}" x2="${X(0)}" y1="${yT - 4}" y2="${yB}" stroke="#9aa3ad" stroke-dasharray="3 3"/>`;
    ENJ.forEach((e, i) => { const y = yT + 3 + i * 15;
      s += `<text x="4" y="${y + 9}" fill="#c8ced5" font-size="11">${esc(e.ad.replace(' (rejenerasyonda)', ' *'))}</text>`
        + `<rect x="${X(e.a)}" y="${y}" width="${Math.max(3, X(e.b) - X(e.a))}" height="10" rx="2" fill="${e.renk}" ${e.kesik ? 'fill-opacity="0.4" stroke="#ff6a3d" stroke-dasharray="2 2"' : ''}/>`; });
    s += `<line id="dr-enj-m" x1="${X(0)}" x2="${X(0)}" y1="${yT - 4}" y2="${yB}" stroke="#fff" stroke-width="2"/>`;
    s += `<text id="dr-enj-yazi" x="4" y="${yB + 32}" fill="#eef1f4" font-size="12.5"></text>`;
    // enjektör ucu: gövde, iğne, 6 delikten sis (temsili)
    const cx = 344, ty = 92;
    s += `<text x="${cx}" y="13" fill="#9aa3ad" font-size="10.5" text-anchor="middle">enjektör</text>`;
    s += `<rect x="${cx - 12}" y="20" width="24" height="${ty - 22}" rx="4" fill="#3a3f45" stroke="#9aa3ad"/><path d="M${cx - 12} ${ty - 2} L${cx - 5} ${ty + 12} L${cx + 5} ${ty + 12} L${cx + 12} ${ty - 2} Z" fill="#3a3f45" stroke="#9aa3ad"/>`;
    s += `<rect id="dr-enj-igne" x="${cx - 3}" y="28" width="6" height="${ty - 20}" rx="3" fill="#d8dce0"/>`;
    s += `<g id="dr-enj-sis" opacity="0">${[-55, -32, -10, 10, 32, 55].map(a => { const r = a * Math.PI / 180, L = 34; return `<path d="M${cx} ${ty + 12} L${(cx + Math.sin(r - 0.13) * L).toFixed(1)} ${(ty + 12 + Math.cos(r - 0.13) * L).toFixed(1)} L${(cx + Math.sin(r + 0.13) * L).toFixed(1)} ${(ty + 12 + Math.cos(r + 0.13) * L).toFixed(1)} Z" fill="#d8e83c" fill-opacity="0.75"/>`; }).join('')}</g>`;
    // rail basıncı (km77): rölantide ≈ 250 bar, gerektiğinde 1650 bar
    const r0 = 4, r1 = 300, RX = b => r0 + (r1 - r0) * b / 1800, ry = H - 40;
    s += `<text x="${r0}" y="${ry - 7}" fill="#c8ced5" font-size="12">Rail basıncı (bar)</text><rect x="${r0}" y="${ry}" width="${r1 - r0}" height="10" rx="5" fill="#1c2026" stroke="#2b3038"/>`;
    s += `<rect x="${RX(RAIL.min)}" y="${ry}" width="${RX(RAIL.max) - RX(RAIL.min)}" height="10" rx="5" fill="#d8e83c" fill-opacity="0.55"/>`;
    for (const [b, t] of [[RAIL.min, '250 · rölantide'], [RAIL.max, '1650 · en çok']]) s += `<line x1="${RX(b)}" x2="${RX(b)}" y1="${ry - 3}" y2="${ry + 13}" stroke="#eef1f4"/><text x="${RX(b)}" y="${ry + 25}" fill="#c8ced5" font-size="10.5" text-anchor="${b > 1000 ? 'end' : 'start'}">${t}</text>`;
    s += `</svg><div class="dr-alt">Zamanlama temsili (açılar gösterim için). Enjeksiyon sayısı ve rail basıncı kaynaklı (km77). * Son 2 yalnız FAP temizliğinde.</div>`;
    R.enjX = X;
    return s;
  }
  function vgtSvg() {
    const W = 380, H = 196, cx = 96, cy = 98;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Kanat halkası, önden (temsili)">`;
    s += `<circle cx="${cx}" cy="${cy}" r="86" fill="#1a1d22" stroke="#4b5056" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="62" fill="#111317" stroke="#2b3038"/>`;
    for (let i = 0; i < 9; i++) { const a = i * 2 * Math.PI / 9; s += `<line x1="${cx + Math.cos(a) * 6}" y1="${cy + Math.sin(a) * 6}" x2="${cx + Math.cos(a) * 28}" y2="${cy + Math.sin(a) * 28}" stroke="#9aa0a6" stroke-width="4" stroke-linecap="round"/>`; }
    s += `<circle cx="${cx}" cy="${cy}" r="7" fill="#9aa0a6"/>`;
    s += `<g id="dr-vgt-k">${Array.from({ length: 11 }, () => '<line stroke="#ffa23a" stroke-width="4.5" stroke-linecap="round"/>').join('')}</g>`;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4, r0 = 84, r1 = 66;
      s += `<path d="M${cx + Math.cos(a) * r0} ${cy + Math.sin(a) * r0} L${cx + Math.cos(a + 0.3) * r1} ${cy + Math.sin(a + 0.3) * r1}" stroke="#ff6a3d" stroke-width="2" marker-end="url(#dr-ok)"/>`; }
    s += `<defs><marker id="dr-ok" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#ff6a3d"/></marker></defs>`;
    const b0 = 206, b1 = 366;
    s += `<text x="${b0}" y="30" fill="#c8ced5" font-size="12">Kanat açıklığı</text><rect x="${b0}" y="40" width="${b1 - b0}" height="12" rx="6" fill="#1c2026" stroke="#2b3038"/>`;
    s += `<rect id="dr-vgt-bar" x="${b0}" y="40" width="0" height="12" rx="6" fill="#ffa23a"/>`;
    s += `<text x="${b0}" y="68" fill="#9aa3ad" font-size="10.5">kapalı</text><text x="${b1}" y="68" fill="#9aa3ad" font-size="10.5" text-anchor="end">açık</text>`;
    s += `<text id="dr-vgt-yazi" x="${b0}" y="96" fill="#eef1f4" font-size="13"></text>`;
    s += `<text id="dr-vgt-y2" x="${b0}" y="116" fill="#c8ced5" font-size="11.5"></text><text id="dr-vgt-y3" x="${b0}" y="132" fill="#c8ced5" font-size="11.5"></text>`;
    s += `<text x="${b0}" y="166" fill="#9aa3ad" font-size="10.5">Türbin önden · kırmızı oklar: egzoz</text>`;
    s += `</svg><div class="dr-alt">Temsili çizim: 11 kanat ve açıları gösterim içindir. İlke kaynaklı (paultan.org).</div>`;
    return s;
  }
  function fapSvg() {
    const W = 380, H = 168, b0 = 14, b1 = 300;
    const satir = (y, ad, id, renk) => `<text x="${b0}" y="${y - 6}" fill="#c8ced5" font-size="12">${ad}</text><rect x="${b0}" y="${y}" width="${b1 - b0}" height="12" rx="6" fill="#1c2026" stroke="#2b3038"/>`
      + `<rect id="${id}" x="${b0}" y="${y}" width="0" height="12" rx="6" fill="${renk}"/><text id="${id}-t" x="${b1 + 8}" y="${y + 11}" fill="#eef1f4" font-size="12.5"></text>`;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="FAP doluluk, fark basıncı ve sıcaklık (temsili)">`;
    s += satir(24, 'Kurum doluluğu', 'dr-fap-k', '#6d6f73') + satir(70, 'Fark basıncı (sensör)', 'dr-fap-p', '#9cc3ff') + satir(116, 'Egzoz sıcaklığı (FAP girişi)', 'dr-fap-s', '#ff6a3d');
    const TX = c => b0 + (b1 - b0) * c / 700;
    for (const [c, t] of [[450, '450 °C katkılı'], [550, '550 °C katkısız']]) s += `<line x1="${TX(c)}" x2="${TX(c)}" y1="112" y2="132" stroke="#eef1f4" stroke-dasharray="2 2"/><text x="${TX(c)}" y="146" fill="#c8ced5" font-size="10.5" text-anchor="${c > 500 ? 'start' : 'end'}">${t}</text>`;
    s += `</svg><div class="dr-alt">Kurum, fark basıncı ve normal sürüş sıcaklığı temsili. Yanma sıcaklıkları kaynaklı: katkısız &gt; 550 °C, Eolys'le ≈ 450 °C (Millet 2003; Stellantis).</div>`;
    return s;
  }
  const SEMA = { pv: pvSvg, enjeksiyon: enjSvg, vgt: vgtSvg, fap: fapSvg };

  function semaGuncelle() {
    const b = R.body; if (!b || !R.ders || !b.isConnected) return;
    const tip = R.ders.sema, q = s => b.querySelector(s);
    const deg = degOf(S.th);
    if (tip === 'pv' && R.pvOlcek) {
      const n = q('#dr-pv-nokta'); if (!n) return;
      const v = cm3(hacim(deg)), p = basinc(deg), z = ZAMAN.find(z => deg >= z.a && deg < z.b) || ZAMAN[0];
      n.setAttribute('cx', R.pvOlcek.X(v).toFixed(1)); n.setAttribute('cy', R.pvOlcek.Y(p).toFixed(1)); n.setAttribute('fill', z.renk);
      q('#dr-pv-yazi').textContent = `${z.ad} · ${Math.round(deg % 360)}° · ${Math.round(v)} cm³ · ${p < 10 ? f1(p) : Math.round(p)} bar`;
      b.querySelectorAll('[data-pv]').forEach(el => el.setAttribute('stroke-width', +el.dataset.pv === z.a ? '4' : '2.2'));
    } else if (tip === 'enjeksiyon' && R.enjX) {
      const m = q('#dr-enj-m'); if (!m) return;
      const a = deg >= 360 ? deg - 720 : deg, x = R.enjX(Math.max(-40, Math.min(110, a)));
      m.setAttribute('x1', x.toFixed(1)); m.setAttribute('x2', x.toFixed(1)); m.setAttribute('opacity', a < -40 || a > 110 ? '0.3' : '1');
      const e = ENJ.find(e => a >= e.a - 0.5 && a <= e.b + 0.5);
      q('#dr-enj-igne').setAttribute('y', e ? '21' : '28');
      q('#dr-enj-sis').setAttribute('opacity', e ? (e.kesik ? '0.5' : '1') : '0');
      const z = ZAMAN.find(z => deg >= z.a && deg < z.b) || ZAMAN[0];
      q('#dr-enj-yazi').textContent = `${a > 0 ? '+' : ''}${Math.round(a)}° · ${e ? e.ad + ': iğne açık, yakıt püskürüyor' : z.ad + ': iğne kapalı'}`;
    } else if (tip === 'vgt') {
      const g = q('#dr-vgt-k'); if (!g) return;
      const v = Number.isFinite(S.vgt) ? Math.max(0, Math.min(1, S.vgt)) : 0, f = 0.12 + v * 0.85, cx = 96, cy = 98, rp = 50, L = 21;
      [...g.children].forEach((ln, i) => { const a = i * 2 * Math.PI / 11, px = cx + Math.cos(a) * rp, py = cy + Math.sin(a) * rp;
        const d = a + Math.PI / 2 + f, ux = Math.cos(d), uy = Math.sin(d);                     // teğetten f kadar içe dönük
        ln.setAttribute('x1', (px - ux * L * 0.25).toFixed(1)); ln.setAttribute('y1', (py - uy * L * 0.25).toFixed(1));
        ln.setAttribute('x2', (px + ux * L * 0.75).toFixed(1)); ln.setAttribute('y2', (py + uy * L * 0.75).toFixed(1)); });
      q('#dr-vgt-bar').setAttribute('width', (160 * v).toFixed(1));
      q('#dr-vgt-yazi').textContent = `Açıklık: %${Math.round(v * 100)}`;
      q('#dr-vgt-y2').textContent = v < 0.35 ? 'Dar geçit: gaz hızlanır,' : v > 0.65 ? 'Geniş geçit: gaz rahat akar,' : 'Ara konum:';
      q('#dr-vgt-y3').textContent = v < 0.35 ? 'düşük devirde erken basınç' : v > 0.65 ? 'yüksek devirde karşı basınç az' : 'beyin devre ve yüke göre ayarlar';
    } else if (tip === 'fap') {
      const k = S.ders?.kurum ?? 0, s = S.ders?.sicaklik, bw = 286; if (!q('#dr-fap-k')) return;
      q('#dr-fap-k').setAttribute('width', (bw * k).toFixed(1)); q('#dr-fap-k-t').textContent = `%${Math.round(k * 100)}`;
      q('#dr-fap-p').setAttribute('width', (bw * (0.08 + 0.92 * k)).toFixed(1)); q('#dr-fap-p-t').textContent = k > 0.6 ? 'yüksek' : k > 0.3 ? 'orta' : 'düşük';
      const sc = s ?? 300;
      q('#dr-fap-s').setAttribute('width', (bw * Math.min(1, sc / 700)).toFixed(1)); q('#dr-fap-s-t').textContent = `≈ ${Math.round(sc / 10) * 10} °C`;
    }
  }

  // ---- panel ----
  const kaynakLi = id => { const k = D.kaynaklar[id]; return k ? `<li><a href="${esc(k.url)}" target="_blank" rel="noopener">${esc(k.ad)}</a></li>` : ''; };
  function listeHtml() {
    return `<p>Kısa, adım adım dersler. Bir ders seç: kamera ilgili yere gider, parçalar hareket eder. İstersen otomatik oynat.</p>
      <div class="dr-liste">${D.dersler.map(d => `<button data-ders="${esc(d.id)}"><b>${esc(d.ad)}</b><small>${esc(d.kisa)} · ${d.adimlar.length} adım</small></button>`).join('')}</div>
      <div class="rh-uyari">${esc(D.uyari)}</div>`;
  }
  function dersHtml() {
    const L = R.ders, a = adim(), n = L.adimlar.length, son = R.i === n - 1, bel = a.belirti && api.rehber?.D?.belirtiler?.find(b => b.id === a.belirti);
    return `<div class="dr-ust"><button class="rh-back" data-dr="liste">‹ Tüm dersler</button><span>Adım ${R.i + 1} / ${n}</span></div>
      <h3>${esc(L.ad)}</h3>
      <div class="dr-nk" role="group" aria-label="Adımlar">${L.adimlar.map((x, j) => `<button data-git="${j}" class="${j === R.i ? 'on' : j < R.i ? 'ok' : ''}" aria-label="Adım ${j + 1}: ${esc(x.baslik)}" title="${esc(x.baslik)}">${j + 1}</button>`).join('')}</div>
      <h4 class="dr-bas">${esc(a.baslik)}</h4>
      <div class="dr-iki"><div><p>${esc(a.metin)}</p>
      ${bel ? `<button class="dr-git" data-dr="belirti">Belirti rehberinde aç: ${esc(bel.ad)} ›</button>` : ''}</div>
      ${SEMA[L.sema] ? `<div class="dr-sema">${SEMA[L.sema]()}</div>` : ''}</div>
      <details class="dr-k"><summary>Kaynaklar (${L.kaynak.length})</summary><ul class="rh-k">${L.kaynak.map(kaynakLi).join('')}</ul></details>
      <div class="rh-uyari">${esc(D.uyari)}</div>
      <div class="rh-ctl dr-ctl"><button data-dr="geri" ${R.i ? '' : 'disabled'}>‹ Geri</button>
        <button data-dr="oynat" class="${R.oynat ? 'on' : ''}">${R.oynat ? '■ Durdur' : '▶ Otomatik oynat'}</button>
        <button data-dr="ileri">${son ? 'Bitir ✓' : 'İleri ›'}</button></div>`;
  }
  sekmeEkle({
    id: 'ders', ad: 'Dersler',
    ciz(body) { R.body = body; const h = R.ders ? dersHtml() : listeHtml(); queueMicrotask(semaGuncelle); return h; },
    tikla(ev, b) {
      if (b.dataset.ders) { baslat(b.dataset.ders); return true; }
      if (b.dataset.git !== undefined) { R.oynat = false; git(+b.dataset.git); return true; }
      const x = b.dataset.dr; if (!x) return false;
      if (x === 'liste') { bitir(); rehberCiz(); }
      else if (x === 'geri') git(R.i - 1);
      else if (x === 'ileri') { if (R.ders && R.i + 1 < R.ders.adimlar.length) git(R.i + 1); else { bitir(); rehberCiz(); } }
      else if (x === 'oynat') oynat();
      else if (x === 'belirti') { const id = adim()?.belirti; if (id) api.rehber?.belirti(id); }   // sekme değişir → birak → ders kapanır
      return true;
    },
    birak() { bitir(); },
    pill() { return R.ders ? 'Ders: ' + R.ders.ad : 'Dersler'; },
  });

  // ---- test ve video için ----
  window.__atlas.dersler = {
    ac(id) { rehberAc('ders'); return baslat(id); },
    git(n) { R.oynat = false; git(n); },
    oynat: on => oynat(on),
    kapat() { bitir(); rehberCiz(); },
    ilerle: (dt = 1 / 60) => ilerle(dt),
    zaman(t) { if (!R.ders) return; R.t = +t || 0; uygula(0, true); api.applyLook(); semaGuncelle(); },   // adım içinde t saniyeye atla
    D, KESIT,
    get durum() { const a = adim(); let clip = 0; api.scene.traverse(o => { const m = o.material; if (m && !Array.isArray(m) && m.clippingPlanes?.length) clip++; });
      return { id: R.ders?.id ?? null, adim: R.ders ? R.i : null, n: R.ders?.adimlar.length ?? 0, baslik: a?.baslik ?? null, oynat: R.oynat, kesit: R.kesit,
        clipMesh: clip, renderClip: renderer.clippingPlanes.length, localClip: renderer.localClippingEnabled, kaplama: !!R.kaplama, t: R.t }; },
  };
}
