// Adım adım işlem rehberleri (ikinci gece D2a · ROADMAP 7.4): Rehber panelinde "İşlemler" sekmesi.
// İşlem listesi → giriş (uyarı, süre, zorluk, aletler, parça numaraları) → adımlar (‹ Geri / ▶ Otomatik / İleri ›).
// Her adımda kamera uçar, parçalar vurgulanır / soluklaşır / gizlenir; sökülen parçalar yumuşak hareketle kalkar ve sonraki
// adımlarda sökülmüş kalır, geri adımda yerine döner. İşaretler (ayar pimi yeri, tapa…) 3D'de halka + yazıyla gösterilir.
// Veri: islemler.json (şema aşağıda). Parça numaraları YALNIZ parts.json satırlarından okunur (uydurma numara yok).
//
// islemler.json:
//   { uyari, kaynaklar: { <id>: { ad, url, kisa } }, islemler: [İşlem] }
//   İşlem: { id, ad, kisa?, ozet?, sure, zorluk, aletler[], uyarilar[], kaynaklar[<kaynak id>], parcalar?[{ id, ara?, not? }], adimlar[Adım] }
//   Adım:  { baslik, metin, kamera?{ konum[x,y,z], hedef[x,y,z], cerceve?: 'motor' | 'dunya' }, sure?,
//            vurgula[], goster[], gizle[], yerine[],                       // parça id'leri (gizle/goster ve hareketler birikir)
//            hareket[{ parca, vektor?[dx,dy,dz] (m, motor çerçevesi) | aci?[ax,ay,az] (derece), pivot?[x,y,z], sure?, gecikme? }],
//            alt?{ '<parça.alt>': sayı }, altSure?,                         // builder kancaları: S.islem.alt['karter.tapa'] (birikir); değer
//                                                                           önceki adımdaki değerden altSure sn'de (yoksa 1,2) doğrusal geçer
//            isaret?[{ ad, konum?[x,y,z] | parca }], akis?['yakit'…], anim?{ th: [başlangıç°, bitiş°] | sayı, sure },
//            tork?{ ad?, deger, birim?, kaynak?, not? } | [...], uyari?, uyariBuyuk?, soluk?: false, pn?[{ id, ara?, not? }] }
//   hareket/yerine/gizle/goster/alt adım adım birikir: adım i'nin durumu = 0…i adımlarının toplamı. Geri adımda fark geri oynar.
//   aci: pivot verilmezse parçanın kutusunun ortası etrafında döner. vektor ve aci aynı kayıtta olabilir.
// Sözleşme (AI_DEVIR 8b): malzemelere yalnız hooks.look içinde saydamlık + emissive; konumlar hooks.pose'ta pose()'un yazdığı
// taban + patlatma konumunun ÜSTÜNE eklenir (kapanınca sıfırlanır, pose() eski hâline getirir). S.islem = { id, adim, alt } ya da null.
import { sekmeEkle, rehberCiz, rehberAc } from './rehber.js';

const CSS = `
.is-liste{display:grid;gap:7px;margin:6px 0 4px}
.is-liste button{text-align:left;min-height:58px;padding:8px 12px;font-size:15px;line-height:1.25}
.is-liste button b{display:block;font-weight:600}
.is-liste button small{display:block;color:var(--mut);font-size:12.5px;margin-top:3px}
.is-ust{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 2px}
.is-ust span{color:var(--mut);font-size:13px;font-variant-numeric:tabular-nums;white-space:nowrap;flex:none}
.is-ust .rh-back{text-align:left;line-height:1.25}
.is-sabit{margin:4px 0 8px;font-size:13px;color:#f2b84b;border:1px solid #f2b84b66;border-radius:10px;padding:6px 9px;background:#f2b84b0f}
.is-sabit b{color:#ffcf6b}
.is-bilgi{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}
.is-bilgi span{font-size:13px;background:#0c0e11;border:1px solid var(--line);border-radius:999px;padding:2px 10px;color:#d3d8de}
.is-bilgi b{font-weight:600;color:var(--ink)}
.rh ul.is-al{margin:2px 0 8px;padding-left:20px;font-size:14px}
.rh ul.is-al li{margin:2px 0}
.rh ul.is-uy{margin:2px 0 8px;padding-left:20px;font-size:14px;color:#ffd0c4}
.rh ul.is-uy li{margin:3px 0}
.is-basla{width:100%;min-height:48px;margin:8px 0 4px;border-color:var(--acc);background:#3a1d17;font-weight:600}
.is-nk{display:flex;gap:4px;flex-wrap:wrap;margin:2px 0 6px}
.is-nk button{min-height:26px;min-width:26px;padding:0 6px;font-size:12px;border-radius:999px;color:var(--mut)}
.is-nk button.on{border-color:#ffa23a;color:var(--ink);background:#3a2a14}
.is-nk button.ok{color:#ffa23a}
.rh .is-bas{margin:4px 0 4px;font-size:16.5px;color:var(--ink);font-weight:600}
.is-tork{display:flex;flex-wrap:wrap;gap:6px;align-items:baseline;margin:4px 0 8px;padding:6px 10px;border:1px solid #5fb4ff66;border-radius:10px;background:#5fb4ff12;font-size:14px}
.is-tork b{color:#9cc3ff;font-weight:600;font-variant-numeric:tabular-nums}
.is-tork small{color:var(--mut);font-size:12px}
.is-tork a{color:#9cc3ff}
.is-adim-uyari{margin:4px 0 8px;font-size:14px;color:#ffe1d8;border:1px solid #ff6b4a99;border-radius:10px;padding:7px 10px;background:#ff6b4a1c;font-weight:500}
.is-adim-uyari.buyuk{font-size:15px;border-width:2px;background:#ff6b4a2e}
.rh .is-ctl{position:sticky;bottom:-14px;z-index:1;margin:10px -14px -14px;padding:8px 14px 12px;background:#15181d;border-top:1px solid var(--line);flex-wrap:nowrap}
.rh .is-ctl button{min-height:44px;flex:1 1 auto;padding:6px 10px}
.rh .is-ctl button[data-is=oynat]{flex:1.6 1 auto}
.rh details.is-k{margin:8px 0 0;font-size:13px;color:var(--mut)}
.rh details.is-k summary{cursor:pointer;min-height:30px}
.is-etiket{position:fixed;left:0;top:0;z-index:2;pointer-events:none;transform:translate(-50%,calc(-100% - 12px));background:#15181df0;border:1px solid #ffa23a;color:var(--ink);
  border-radius:8px;padding:2px 8px;font-size:13px;white-space:nowrap;box-shadow:0 2px 8px #0008}
.is-etiket[hidden]{display:none}
`;

const RENK = { vurgu: 0xffa23a, isaret: 0xffa23a };
const SOLUK = 0.07;                                     // ilgisiz parçaların saydamlığı (X-ray hayaleti 0,045; biraz daha belirgin)
const HAREKET_SN = 1.2;                                 // hareket süresi verilmezse (sn)
const ease = x => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };

export async function init(api) {
  const { THREE, S, hooks, entries, byId, esc, motor, camera, controls, $ } = api;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  let D = { uyari: '', kaynaklar: {}, islemler: [] };
  try { D = await (await fetch('islemler.json')).json(); } catch (e) { console.warn('islemler.json okunamadı', e); }

  // ---- durum ----
  // R.bas: { id → { v: Vector3, e: [ax,ay,az] (rad), pivot: Vector3 } } — gösterilen (ara) dönüşüm; R.from/R.to geçişin uçları
  const R = { is: null, i: -1, oynat: false, t: 0, kayit: null, from: new Map(), to: new Map(), cur: new Map(), alt0: {}, alt1: {},
    isaretler: [], body: null, sekmeVar: false };
  const liste = () => D.islemler.filter(x => (x.adimlar || []).length);
  const IS = () => Object.fromEntries(liste().map(x => [x.id, x]));
  const adim = () => (R.is && R.i >= 0) ? R.is.adimlar[R.i] : null;
  const dikey = () => innerWidth < innerHeight;
  const rad = d => d * Math.PI / 180;

  function dogrula() {
    for (const x of D.islemler) for (const a of x.adimlar || []) {
      for (const k of ['vurgula', 'goster', 'gizle', 'yerine']) for (const id of a[k] || []) if (!byId[id]) console.warn('islemler.json: parça yok', x.id, id);
      for (const h of a.hareket || []) if (!byId[h.parca]) console.warn('islemler.json: hareket parçası yok', x.id, h.parca);
    }
  }
  dogrula();

  // ---- parçanın kutusunun ortası (motor çerçevesi, patlatma 0): aci için varsayılan pivot ----
  const _orta = new Map();
  function orta(id) {
    if (_orta.has(id)) return _orta.get(id);
    const e = byId[id]?._e; if (!e) return new THREE.Vector3();
    const p = e.obj.position.clone(), q = e.obj.quaternion.clone();
    e.obj.position.copy(e.base); e.obj.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(e.obj), c = box.isEmpty() ? new THREE.Vector3() : box.getCenter(new THREE.Vector3());
    motor.updateMatrixWorld(true); motor.worldToLocal(c);
    e.obj.position.copy(p); e.obj.quaternion.copy(q); e.obj.updateMatrixWorld(true);
    _orta.set(id, c); return c;
  }

  // ---- adım i'ye kadar biriken durum: dönüşümler, gizliler, alt kanallar ----
  function birikim(i) {
    const tr = new Map(), giz = new Set(), alt = {};
    if (!R.is) return { tr, giz, alt };
    for (let k = 0; k <= i && k < R.is.adimlar.length; k++) {
      const a = R.is.adimlar[k];
      for (const id of a.yerine || []) tr.delete(id);
      for (const h of a.hareket || []) {
        if (!byId[h.parca]?._e) continue;
        const o = tr.get(h.parca) || { v: new THREE.Vector3(), e: [0, 0, 0], pivot: null };
        if (h.vektor) o.v.add(new THREE.Vector3(...h.vektor));
        if (h.aci) { for (let j = 0; j < 3; j++) o.e[j] += rad(h.aci[j] || 0); o.pivot ??= h.pivot ? new THREE.Vector3(...h.pivot) : orta(h.parca); }
        tr.set(h.parca, o);
      }
      for (const id of a.gizle || []) giz.add(id);
      for (const id of a.goster || []) giz.delete(id);
      for (const id of a.yerine || []) giz.delete(id);
      Object.assign(alt, a.alt || {});
    }
    return { tr, giz, alt };
  }
  const kopya = m => new Map([...m].map(([id, o]) => [id, { v: o.v.clone(), e: [...o.e], pivot: o.pivot }]));

  // ---- konum kancası: pose() taban + patlatmayı yazdıktan sonra işlem dönüşümü eklenir ----
  // pose() kökün konumunu her çağrıda yeniden yazar ama dönüşünü yazmayabilir (kök anim'i yoksa): önceki çağrıda eklenen dönüş,
  // anim yeniden yazmadıysa (sonuç aynı duruyorsa) önce geri alınır; böylece dönüş birikmez ve işlem bitince silinir.
  const _q = new THREE.Quaternion(), _eu = new THREE.Euler(), _p = new THREE.Vector3(), son = new Map();
  hooks.pose.push(() => {
    for (const [id, s] of son) { const e = byId[id]?._e; if (e && e.obj.quaternion.angleTo(s.qRes) < 1e-5) e.obj.quaternion.premultiply(s.inv); }
    son.clear();
    if (!R.is) return;
    for (const [id, o] of R.cur) {
      const e = byId[id]?._e; if (!e) continue;
      if (o.e[0] || o.e[1] || o.e[2]) {                    // pivot etrafında döndür: P' = pivot + R(P − pivot), Q' = R·Q
        _q.setFromEuler(_eu.set(o.e[0], o.e[1], o.e[2]));
        _p.copy(e.obj.position).sub(o.pivot).applyQuaternion(_q).add(o.pivot);
        e.obj.position.copy(_p); e.obj.quaternion.premultiply(_q);
        son.set(id, { qRes: e.obj.quaternion.clone(), inv: _q.clone().invert() });
      }
      e.obj.position.add(o.v);
    }
  });

  // ---- geçiş: R.from → R.to, her parça kendi süresi ve gecikmesiyle ----
  let gecis = null;                                      // { sure: { id → [gecikme, sure] }, t, toplam }
  function gecisKur(a, geri) {
    const sure = new Map();
    for (const h of (a && !geri ? a.hareket || [] : [])) sure.set(h.parca, [h.gecikme || 0, h.sure ?? HAREKET_SN]);
    let toplam = 0;
    for (const id of new Set([...R.from.keys(), ...R.to.keys()])) { if (!sure.has(id)) sure.set(id, [0, HAREKET_SN]); const [g, s] = sure.get(id); toplam = Math.max(toplam, g + s); }
    const altVar = Object.keys(R.alt0).length || Object.keys(R.alt1).length;
    const altT = altVar ? (a && !geri && a.altSure !== undefined ? +a.altSure : HAREKET_SN) : 0;   // alt kanallar: altSure sn'de (yoksa 1,2 sn)
    gecis = { sure, t: 0, toplam: Math.max(toplam, altT), altT };
  }
  const SIFIR = { v: new THREE.Vector3(), e: [0, 0, 0], pivot: null };
  function gecisIlerle(dt) {
    if (!gecis) return false;
    gecis.t += dt;
    const ids = new Set([...R.from.keys(), ...R.to.keys()]); R.cur.clear();
    for (const id of ids) {
      const a = R.from.get(id) || SIFIR, b = R.to.get(id) || SIFIR, [g, s] = gecis.sure.get(id) || [0, HAREKET_SN];
      const k = ease(s > 0 ? (gecis.t - g) / s : 1);
      R.cur.set(id, { v: a.v.clone().lerp(b.v, k), e: [0, 1, 2].map(j => a.e[j] + (b.e[j] - a.e[j]) * k), pivot: b.pivot || a.pivot || orta(id) });
    }
    const alt = {};                                      // alt kanallar da aynı geçişle
    const t01 = gecis.altT > 0 ? Math.min(1, gecis.t / gecis.altT) : 1;   // doğrusal: sayaç gibi kanallar (ör. elcik basma sayısı) düzgün ilerler
    for (const k of new Set([...Object.keys(R.alt0), ...Object.keys(R.alt1)])) alt[k] = (R.alt0[k] || 0) + ((R.alt1[k] || 0) - (R.alt0[k] || 0)) * t01;
    S.islem = { id: R.is.id, adim: R.i, alt };
    if (gecis.t >= gecis.toplam) gecis = null;
    return true;
  }

  // ---- başlangıç durumunu sakla / geri yükle ----
  function kaydet() {
    R.kayit = { th: S.th, exp: S.exp, run: S.run, akisAcik: api.akis.acik, akisOn: new Set(api.akis.active()),
      cam: camera.position.clone(), tgt: controls.target.clone() };
    if (S.run) $('bRun')?.click();
    if (S.exp) { S.exp = 0; const r = $('rExp'); if (r) r.value = 0; }
  }
  function geriYukle() {
    const k = R.kayit; if (!k) return;
    S.th = k.th; S.exp = k.exp; { const r = $('rExp'); if (r) r.value = k.exp; }
    for (const d of api.akis.defs) api.akis.show(d.id, k.akisOn.has(d.id));
    api.akisAc(k.akisAcik);
    if (k.run && !S.run) $('bRun')?.click();
    api.startFly(k.cam, k.tgt);
    R.kayit = null;
  }
  function akisUygula(list) {
    const want = new Set(list || []);
    for (const d of api.akis.defs) api.akis.show(d.id, want.has(d.id));
    api.akis.setAcik(want.size > 0);
  }

  // ---- işaretler: küçük parlak halka + HTML yazı (ekrana izdüşümle) ----
  const halkaGeo = new THREE.TorusGeometry(0.016, 0.0032, 8, 28), topGeo = new THREE.SphereGeometry(0.0055, 12, 8);
  function isaretKur(list) {
    isaretKaldir();
    for (const s of list || []) {
      const p = s.konum ? new THREE.Vector3(...s.konum) : (s.parca && byId[s.parca]?._e ? orta(s.parca).clone() : null);
      if (!p) continue;
      const g = new THREE.Group(); g.name = 'islem:isaret'; g.position.copy(p);
      const mat = new THREE.MeshBasicMaterial({ color: RENK.isaret, depthTest: false, transparent: true, toneMapped: false });
      const h = new THREE.Mesh(halkaGeo, mat), b = new THREE.Mesh(topGeo, mat);
      h.renderOrder = b.renderOrder = 60; h.raycast = b.raycast = () => {};
      g.add(h, b); motor.add(g);
      const el = document.createElement('div'); el.className = 'is-etiket'; el.textContent = s.ad || ''; el.hidden = !s.ad; document.body.appendChild(el);
      R.isaretler.push({ g, h, el, mat });
    }
  }
  function isaretKaldir() {
    for (const s of R.isaretler) { s.g.removeFromParent(); s.mat.dispose(); s.el.remove(); }
    R.isaretler = [];
  }
  const _v = new THREE.Vector3();
  function isaretGuncelle(now) {
    if (!R.isaretler.length) return;
    const rh = api.rehber?.durum, gizle = !!(rh && (!rh.acik || rh.kucuk)) || !!S.sel;
    const c = api.canvas.getBoundingClientRect(), f = 0.75 + 0.25 * Math.sin(now * 0.006);
    camera.updateMatrixWorld();
    for (const s of R.isaretler) {
      s.h.quaternion.copy(camera.quaternion); s.g.scale.setScalar(f);
      s.g.getWorldPosition(_v); _v.project(camera);
      const vis = !gizle && _v.z < 1 && Math.abs(_v.x) < 1.05 && Math.abs(_v.y) < 1.05;
      s.el.hidden = !vis || !s.el.textContent;
      if (vis) s.el.style.cssText = `left:${c.left + (_v.x + 1) / 2 * c.width}px;top:${c.top + (1 - _v.y) / 2 * c.height}px`;
    }
  }

  // ---- 3D görünüm (look kancası) ----
  function kumeler() {
    const a = adim(); if (!a) return null;
    const b = birikim(R.i);
    const ilgili = new Set([...(a.vurgula || []), ...(a.goster || []), ...(a.hareket || []).map(h => h.parca), ...(a.isaret || []).map(s => s.parca).filter(Boolean)]);
    return { vur: new Set(a.vurgula || []), ilgili, giz: b.giz, tasindi: new Set(b.tr.keys()), soluk: a.soluk !== false };
  }
  hooks.look.push(() => {
    if (!R.is || S.sel) return;
    const k = kumeler(); if (!k) return;
    for (const e of entries) {
      const id = e.p.id;
      if (k.giz.has(id)) { e.obj.visible = false; continue; }
      if (k.ilgili.has(id) || k.tasindi.has(id)) e.obj.visible = true;   // gizli/kaporta/iç parça da gösterilir
      if (!e.obj.visible) continue;
      const ic = k.ilgili.has(id) || !k.soluk;
      for (const m of e.mats) {
        let tr, op;
        if (ic) { const sh = m.userData.shell; tr = sh > 0 && !k.vur.has(id); op = tr ? Math.max(sh, 0.3) : 1; }
        else if (k.tasindi.has(id)) { tr = true; op = 0.35; }                 // sökülüp kenara alınmış: yarı saydam
        else { tr = true; op = SOLUK; }
        if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
        m.opacity = op; m.depthWrite = !tr; m.forceSinglePass = tr;
        m.emissive.setHex(0x000000); m.emissiveIntensity = 0;
      }
    }
    boya(performance.now());
  });
  function boya(now) {
    const a = adim(); if (!a || S.sel) return;
    const f = 0.5 + 0.5 * Math.sin(now * 0.006);
    for (const id of a.vurgula || []) { const e = byId[id]?._e; if (!e || !e.obj.visible) continue;
      for (const m of e.mats) { m.emissive.setHex(RENK.vurgu); m.emissiveIntensity = 0.16 + 0.26 * f; } }
  }

  // ---- adımın zamana bağlı durumu: krank açısı (anim.th) ----
  function uygula() {
    const a = adim(); if (!a) return false;
    const an = a.anim; if (!an || S.run) return false;
    const per = an.sure || 5;
    if (Array.isArray(an.th)) { const u = Math.min(1, R.t / per); S.th = rad(an.th[0] + (an.th[1] - an.th[0]) * ease(u)); return true; }
    if (typeof an.th === 'number') { S.th = rad(an.th); return true; }
    return false;
  }
  const sureOf = a => {
    const h = Math.max(0, ...(a.hareket || []).map(x => (x.gecikme || 0) + (x.sure ?? HAREKET_SN)), a.anim?.sure || 0, a.altSure || 0);
    return a.sure ?? Math.max(7, Math.min(16, (a.metin || '').length / 15), h + 2);
  };

  // ---- akış: başlat / adım / bitir ----
  function sec(id) {                                     // işlemin giriş sayfası (adımlar başlamadan)
    const X = IS()[id]; if (!X) return false;
    if (R.is && R.is.id !== id) bitir();
    if (!R.kayit) kaydet();
    R.is = X; R.i = -1; R.oynat = false; R.from.clear(); R.to.clear(); R.cur.clear(); R.alt0 = {}; R.alt1 = {}; gecis = null;
    S.islem = { id: X.id, adim: -1, alt: {} };
    isaretKaldir(); akisUygula([]);
    if (S.sel) api.closeInfo();
    api.applyLook(); api.pose();
    const ps = (X.parcalar || []).map(r => byId[r.id]).filter(p => p?._e);
    if (ps.length) sigdir(ps);
    rehberCiz();
    return true;
  }
  function git(i) {
    if (!R.is) return;
    const n = R.is.adimlar.length, j = Math.max(0, Math.min(n - 1, i | 0)), geri = j < R.i;
    const b = birikim(j);
    R.from = kopya(R.cur); R.to = b.tr; R.alt0 = { ...(S.islem?.alt || {}) }; R.alt1 = b.alt;
    R.i = j; R.t = 0;
    const a = adim();
    gecisKur(a, geri);
    gecisIlerle(0);
    akisUygula(a.akis);
    isaretKur(a.isaret);
    if (S.sel) api.closeInfo();
    uygula();
    api.applyLook(); api.pose(); isaretGuncelle(performance.now());
    if (a.kamera) {
      const cer = a.kamera.cerceve === 'dunya' ? (v => new THREE.Vector3(...v)) : (v => motor.localToWorld(new THREE.Vector3(...v)));
      motor.updateMatrixWorld(true);
      const h = cer(a.kamera.hedef), p = cer(a.kamera.konum);
      if (dikey()) p.sub(h).multiplyScalar(1.7).add(h);       // dikey ekranda panel alttadır: geri çekil
      api.startFly(p, h);
    } else {
      const ps = [...new Set([...(a.vurgula || []), ...(a.hareket || []).map(h => h.parca)])].map(id => byId[id]).filter(p => p?._e);
      if (ps.length) sigdir(ps);
    }
    rehberCiz();
  }
  function bitir() {
    if (!R.is && !R.kayit) return;
    R.is = null; R.i = -1; R.oynat = false; gecis = null;
    R.from.clear(); R.to.clear(); R.cur.clear(); R.alt0 = {}; R.alt1 = {};
    S.islem = null;
    isaretKaldir();
    geriYukle();
    api.applyLook(); api.pose(); api.save?.();
  }
  function oynat(on = !R.oynat) {
    if (!R.is) return;
    R.oynat = !!on;
    if (R.oynat && R.i < 0) git(0);
    else if (R.oynat && R.i === R.is.adimlar.length - 1 && R.t >= sureOf(adim())) git(0);
    rehberCiz();
  }
  function sigdir(ps) {
    const box = new THREE.Box3();
    for (const p of ps) box.expandByObject(p._e.obj);
    if (box.isEmpty()) return;
    const c = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()).length();
    const dir = camera.position.clone().sub(controls.target).normalize();
    api.startFly(c.clone().addScaledVector(dir, Math.max(0.45, size * 1.5) * (dikey() ? 1.5 : 1)), c);
  }

  // ---- her kare: panel küçükken (parça seçildi) işlem bekler ----
  function ilerle(dt, now = performance.now()) {
    if (!R.is) return;
    isaretGuncelle(now);
    if (R.i < 0) return;
    const rh = api.rehber?.durum;
    if (rh && (!rh.acik || rh.kucuk)) return;
    if (S.sel) return;
    R.t += dt;
    const g = gecisIlerle(dt), u = uygula();
    if (g || u) api.pose();
    if (R.oynat && R.t >= sureOf(adim())) {
      if (R.i + 1 < R.is.adimlar.length) git(R.i + 1);
      else { R.oynat = false; rehberCiz(); }
    }
    boya(now);
  }
  hooks.tick.push((dt, now) => ilerle(dt, now));

  // ---- parça numaraları: yalnız parts.json satırları ('ara' satır adında süzgeç, eşleşme yoksa ilk satırlar) ----
  const low = s => String(s ?? '').toLocaleLowerCase('tr');
  function satirlar(ref) {
    const p = byId[ref.id]; if (!p) return [];
    let rows = p.satirlar;
    if (ref.ara) { const q = low(ref.ara), f = rows.filter(r => low(r.name_tr).includes(q) || low(r.name).includes(q)); rows = f; }
    const gor = new Set();
    return rows.filter(r => !gor.has(r.pn) && gor.add(r.pn)).slice(0, ref.ara ? 4 : 3);
  }
  function pnHtml(refs) {
    const out = [];
    for (const r of refs || []) {
      const p = byId[r.id], rows = satirlar(r);
      out.push(`<div class="rh-p"><button class="rh-ad" data-p="${esc(r.id)}">${esc(p?.ad || r.id)}</button>${r.not ? `<div class="rh-n">${esc(r.not)}</div>` : ''}
        <div class="rh-pn">${rows.length ? rows.map(x => `<span><b>${esc(x.pn)}</b>${esc(x.name_tr || x.name)}</span>`).join('') : '<span>Katalogda bu araç için numara yok</span>'}</div></div>`);
    }
    return out.join('');
  }
  const kaynakLi = id => { const k = D.kaynaklar[id]; return k ? `<li><a href="${esc(k.url)}" target="_blank" rel="noopener">${esc(k.ad)}</a></li>` : ''; };
  const kaynakKisa = id => { const k = D.kaynaklar[id]; return k ? `<a href="${esc(k.url)}" target="_blank" rel="noopener">${esc(k.kisa || k.ad)}</a>` : ''; };
  function torkHtml(t) {
    if (!t) return '';
    return [].concat(t).map(x => {
      const deger = x.deger === null || x.deger === undefined || x.deger === '' ? null : `${x.deger}${x.birim ? ' ' + x.birim : (typeof x.deger === 'number' ? ' Nm' : '')}`;
      return `<div class="is-tork">${x.ad ? `<span>${esc(x.ad)}:</span>` : '<span>Sıkma torku:</span>'} <b>${esc(deger ?? 'kaynak bulunamadı')}</b>
        ${x.not ? `<small>${esc(x.not)}</small>` : ''}<small>${x.kaynak ? 'Kaynak: ' + kaynakKisa(x.kaynak) : (deger ? 'kaynak bulunamadı' : 'servis kılavuzuna bakın')}</small></div>`;
    }).join('');
  }

  // ---- panel ----
  const sabit = () => `<div class="is-sabit"><b>Uyarı:</b> ${esc(D.uyari)}</div>`;
  function listeHtml() {
    const L = liste();
    return `${sabit()}<p>Bakımda sık yapılan işler, adım adım. Bir işlem seç: önce gereken aletler ve uyarılar, sonra adımlar gelir; sökülen parçalar 3D'de yerinden kalkar.</p>
      <div class="is-liste">${L.length ? L.map(x => `<button data-islem="${esc(x.id)}"><b>${esc(x.ad)}</b><small>${esc(x.kisa ? x.kisa + ' · ' : '')}${x.adimlar.length} adım${x.sure ? ' · ' + esc(x.sure) : ''}${x.zorluk ? ' · ' + esc(x.zorluk) : ''}</small></button>`).join('') : '<p class="src">Henüz işlem yok.</p>'}</div>`;
  }
  function girisHtml() {
    const X = R.is;
    return `<div class="is-ust"><button class="rh-back" data-is="liste">‹ Tüm işlemler</button><span>${X.adimlar.length} adım</span></div>
      <h3>${esc(X.ad)}</h3>${sabit()}
      <div class="is-bilgi">${X.sure ? `<span>Süre: <b>${esc(X.sure)}</b></span>` : ''}${X.zorluk ? `<span>Zorluk: <b>${esc(X.zorluk)}</b></span>` : ''}</div>
      ${X.ozet ? `<p>${esc(X.ozet)}</p>` : ''}
      ${(X.uyarilar || []).length ? `<h4>Uyarılar</h4><ul class="is-uy">${X.uyarilar.map(u => `<li>${esc(u)}</li>`).join('')}</ul>` : ''}
      ${(X.aletler || []).length ? `<h4>Aletler ve malzeme</h4><ul class="is-al">${X.aletler.map(u => `<li>${esc(u)}</li>`).join('')}</ul>` : ''}
      ${(X.parcalar || []).length ? `<h4>Parçalar (PSA numaraları katalogdan)</h4>${pnHtml(X.parcalar)}` : ''}
      <button class="is-basla" data-is="basla">▶ Adımlara başla</button>
      ${(X.kaynaklar || []).length ? `<details class="is-k"><summary>Kaynaklar (${X.kaynaklar.length})</summary><ul class="rh-k">${X.kaynaklar.map(kaynakLi).join('')}</ul></details>` : ''}`;
  }
  function adimHtml() {
    const X = R.is, a = adim(), n = X.adimlar.length, son = R.i === n - 1;
    return `<div class="is-ust"><button class="rh-back" data-is="giris">‹ ${esc(X.ad)}</button><span>Adım ${R.i + 1} / ${n}</span></div>
      <div class="is-sabit"><b>Bilgi amaçlıdır;</b> servis kılavuzuna bakın, emin değilseniz ustaya yaptırın.</div>
      <div class="is-nk" role="group" aria-label="Adımlar">${X.adimlar.map((x, j) => `<button data-git="${j}" class="${j === R.i ? 'on' : j < R.i ? 'ok' : ''}" aria-label="Adım ${j + 1}: ${esc(x.baslik)}" title="${esc(x.baslik)}">${j + 1}</button>`).join('')}</div>
      <h4 class="is-bas">${esc(a.baslik)}</h4>
      ${a.uyari ? `<div class="is-adim-uyari${a.uyariBuyuk ? ' buyuk' : ''}">⚠ ${esc(a.uyari)}</div>` : ''}
      <p>${esc(a.metin)}</p>
      ${torkHtml(a.tork)}
      ${(a.pn || []).length ? pnHtml(a.pn) : ''}
      <div class="rh-ctl is-ctl"><button data-is="geri" ${R.i ? '' : 'disabled'}>‹ Geri</button>
        <button data-is="oynat" class="${R.oynat ? 'on' : ''}">${R.oynat ? '■ Durdur' : '▶ Otomatik'}</button>
        <button data-is="ileri">${son ? 'Bitir ✓' : 'İleri ›'}</button></div>`;
  }

  function sekme() {
    if (R.sekmeVar || !liste().length) return;
    R.sekmeVar = true;
    sekmeEkle({
      id: 'islem', ad: 'İşlemler',
      ciz(body) { R.body = body; return !R.is ? listeHtml() : R.i < 0 ? girisHtml() : adimHtml(); },
      tikla(ev, b) {
        if (b.dataset.islem) { sec(b.dataset.islem); return true; }
        if (b.dataset.git !== undefined) { R.oynat = false; git(+b.dataset.git); return true; }
        const x = b.dataset.is; if (!x) return false;
        if (x === 'liste') { bitir(); rehberCiz(); }
        else if (x === 'giris') { const id = R.is?.id; bitir(); if (id) sec(id); }
        else if (x === 'basla') git(0);
        else if (x === 'geri') git(R.i - 1);
        else if (x === 'ileri') { if (R.is && R.i + 1 < R.is.adimlar.length) git(R.i + 1); else { bitir(); rehberCiz(); } }
        else if (x === 'oynat') oynat();
        return true;
      },
      birak() { bitir(); },
      pill() { return R.is ? 'İşlem: ' + R.is.ad : 'İşlemler'; },
    });
  }
  sekme();

  // ---- test ve video için ----
  window.__atlas.islemler = {
    ac(id) { sekme(); rehberAc('islem'); return id ? sec(id) : true; },
    git(n) { R.oynat = false; git(n); },
    oynat: on => oynat(on),
    kapat() { bitir(); rehberCiz(); },
    ilerle: (dt = 1 / 60) => ilerle(dt),
    bitirGecis() { if (gecis) { gecisIlerle(1e3); api.pose(); } },   // geçişi hemen bitir (test / ekran görüntüsü)
    yukle(d) { bitir(); D = d; _orta.clear(); dogrula(); sekme(); rehberCiz(); },   // test: başka veri yükle
    get D() { return D; },
    get durum() {
      const a = adim(), b = R.is && R.i >= 0 ? birikim(R.i) : null;
      return { id: R.is?.id ?? null, adim: R.is ? R.i : null, n: R.is?.adimlar.length ?? 0, baslik: a?.baslik ?? null, oynat: R.oynat,
        tasinan: [...R.cur.keys()], gizli: b ? [...b.giz] : [], isaret: R.isaretler.length, gecis: !!gecis, alt: S.islem?.alt ?? null };
    },
  };
}
