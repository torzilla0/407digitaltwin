// Ön takım ve fren — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { AXLE, BUILD, HUB, PI, SIDES, TAU, TYRE, V, WY, WZ, box, c_KN, c_merge, circlePts, cylX, cylY, cylZ, extX, extY, extZ,
  hull, latheX, latheY, mergeGeos, mesh, rbox, s_kp, s_rotKP, s_state, shapeXZ, shapeZY, tube, v2 } from './ortak.js';

const SUS = { top: 0.40, kx: 0.065, sx: 0.20, sz: -0.05 }; // sz: dikme aksın biraz arkasında (hava kutusuna yer)
const SZ = AXLE.z + SUS.sz; // dikme üstü (y), porya ve dikme içe kaçıklıkları
const sideMesh = (geo, mat, g, s) => { const m = mesh(geo, mat, g); if (s < 0) m.scale.x = -1; return m; };
export function steerInfo(S) { const st = s_state(S); return { sol: st.a[1], sag: st.a[-1], kremayer: st.d }; }
// Geometriyi grup çerçevesine pişir (indeksli + normal), c_merge için
function s_bake(o, inv) {
  const g = o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.index) { const n = g.attributes.position.count, a = new Uint32Array(n); for (let i = 0; i < n; i++) a[i] = i; g.setIndex(new THREE.BufferAttribute(a, 1)); }
  return g;
}
// İki tarafın tekerleğini tek mesh'te birleştiren üreticiler için: üçgenleri ağırlık merkezinin x'ine göre sol/sağ ayır
function s_splitX(geo, mid) {
  const pos = geo.attributes.position, nor = geo.attributes.normal, ix = geo.index.array, out = [];
  for (const side of [1, -1]) {
    const map = new Map(), P = [], N = [], I = [];
    for (let t = 0; t < ix.length; t += 3) {
      const cx = (pos.getX(ix[t]) + pos.getX(ix[t + 1]) + pos.getX(ix[t + 2])) / 3;
      if ((cx > mid) !== (side > 0)) continue;
      for (let k = 0; k < 3; k++) {
        const v = ix[t + k]; let j = map.get(v);
        if (j === undefined) { j = P.length / 3; map.set(v, j); P.push(pos.getX(v), pos.getY(v), pos.getZ(v)); N.push(nor.getX(v), nor.getY(v), nor.getZ(v)); }
        I.push(j);
      }
    }
    if (!I.length) continue;
    const q = new THREE.BufferGeometry();
    q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    q.setIndex(new THREE.BufferAttribute(P.length / 3 > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1));
    out.push([side, q]);
  }
  return out;
}
// g'nin (dönmesi istenen) alt nesnelerini sol/sağ pim eksenine bağlı iki gruba topla; aynı malzemeli meshleri birleştir.
// Dinlenme konumunda dönüşüm birim olduğu için arka takımın r_fromFront kopyası etkilenmez.
function s_steerAll(g, rotates = () => true, extra) {
  g.updateMatrixWorld(true);
  const inv = g.matrixWorld.clone().invert(), mid = (HUB.L + HUB.R) / 2, piv = {}, buckets = { 1: new Map(), '-1': new Map() };
  for (const s of [1, -1]) { const [kx, kz] = s_kp(s), p = new THREE.Group(), q = new THREE.Group(); p.position.set(kx, 0, kz); q.position.set(-kx, 0, -kz); p.add(q); piv[s] = { p, q }; }
  for (const c of [...g.children]) {
    if (!rotates(c)) continue;
    c.traverse(o => {
      if (!o.isMesh) return;
      for (const [side, geo] of s_splitX(s_bake(o, inv), mid)) { const bk = buckets[side]; if (!bk.has(o.material)) bk.set(o.material, []); bk.get(o.material).push(geo); }
    });
    g.remove(c);
  }
  for (const s of [1, -1]) {
    for (const [m, geos] of buckets[s]) mesh(geos.length === 1 ? geos[0] : c_merge(geos), m, piv[s].q);
    g.add(piv[s].p);
  }
  g.userData.anim = (th, S) => { const st = s_state(S); piv[1].p.rotation.y = st.a[1]; piv[-1].p.rotation.y = st.a[-1]; extra?.(st); };
  return g;
}
// Lastik: yanakta jant koruma nervürü ve yazı bandı, sırtta 4 boyuna kanal + yanal kesikler (tek birleşik geometri)
BUILD.lastik = ({ mat }) => {
  const g = new THREE.Group(), t = mat('#1b1d20', { roughness: 0.95, metalness: 0 }), dk = mat('#0d0e10', { roughness: 1 });
  const h = TYRE.w / 2, r0 = TYRE.rim + 0.008, r1 = TYRE.r;
  const prof = [[r0, -h + 0.012], [r0 + 0.04, -h], [r1 - 0.03, -h + 0.006], [r1 - 0.006, -h + 0.03], [r1, -h + 0.05],
    [r1, h - 0.05], [r1 - 0.006, h - 0.03], [r1 - 0.03, h - 0.006], [r0 + 0.04, h], [r0, h - 0.012]];
  const side = [], slits = [];
  for (const [xc] of SIDES) {
    mesh(latheX(prof, 72).translate(xc, WY, WZ), t, g);
    for (const sg of [-1, 1]) {
      side.push(latheX([[0.218, sg * (h - 0.009)], [0.226, sg * (h + 0.002)], [0.232, sg * (h - 0.004)]], 72).translate(xc, WY, WZ));   // jant koruma nervürü
      side.push(latheX([[0.258, sg * (h - 0.0035)], [0.258, sg * (h + 0.0015)], [0.276, sg * (h + 0.0015)], [0.276, sg * (h - 0.0045)]], 72).translate(xc, WY, WZ)); // yazı bandı
    }
    for (const dx of [-0.055, -0.018, 0.018, 0.055])                                                  // boyuna kanallar
      slits.push(latheX([[r1 - 0.004, -0.004], [r1 + 0.0005, -0.004], [r1 + 0.0005, 0.004], [r1 - 0.004, 0.004]], 72).translate(xc + dx, WY, WZ));
    for (let i = 0; i < 72; i++) {
      const a = i * TAU / 72;
      for (const [dx, L, rr, sk] of [[-0.0365, 0.03, r1, 0.35], [0.0365, 0.03, r1, -0.35], [-0.071, 0.02, r1 - 0.0055, 0.15], [0.071, 0.02, r1 - 0.0055, -0.15]]) {
        const b = new THREE.BoxGeometry(L, 0.0016, 0.0045); b.rotateY(sk); b.translate(0, rr + 0.0002, 0); b.rotateX(a + (dx > 0 ? TAU / 144 : 0)); b.translate(xc + dx, WY, WZ);
        slits.push(b);
      }
    }
  }
  mesh(c_merge(side), t, g); mesh(c_merge(slits), dk, g);
  return g;
};
// Jant: katalog D2F554A20A'daki 16" alüminyum "Univers" deseni (çağrı 01): 5 çatallı kol, kollar jant kenarına doğru genişler.
// Kesit: iç/dış flanş (J), bead seat, hump, iç rafta geniş omuz, dışa yakın derin kanal (fren kaliperine yer). 6,5J16 ET44, 5×108.
function rimProfile(xc, s) {                                       // (r, x) noktaları; u: dışa doğru (+) eksenel konum
  const R = TYRE.rim, o = [[R + 0.0175, -0.0825], [R + 0.014, -0.0795], [R + 0.002, -0.0765], [R, -0.072], [R + 0.0003, -0.058], [R + 0.0043, -0.0545],
    [R - 0.001, -0.051], [R - 0.005, -0.046], [R - 0.005, 0.0], [R - 0.023, 0.01], [R - 0.023, 0.034], [R - 0.004, 0.044], [R + 0.0043, 0.0495],
    [R + 0.0003, 0.053], [R, 0.072], [R + 0.002, 0.0765], [R + 0.014, 0.0795], [R + 0.0175, 0.0825]];
  const inner = o.slice().reverse().map(([r, u]) => [r - 0.005, u]);
  return [...o, ...inner].map(([r, u]) => [r, xc + s * u]);
}
function spokeGeo(rIn, rOut, wIn, wOut, gap, d) {                  // bir kol: iki yarım (ortada oluk), q radyal, p teğetsel
  const half = sgn => {
    const g0 = sgn * gap / 2;
    return new THREE.Shape([v2(g0 * 0.3, rIn), v2(sgn * wIn / 2, rIn), v2(sgn * wOut / 2, rOut), v2(g0, rOut), v2(g0, rIn + 0.03)]);
  };
  const geos = [-1, 1].map(sg => { const sh = half(sg); return new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 }); });
  return mergeGeos(geos);
}
BUILD.jant = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b9bec4', { roughness: 0.35, metalness: 0.8 }), d = mat('#5c6268', { roughness: 0.5, metalness: 0.6 }),
    bt = mat('#c9ced3', { roughness: 0.3, metalness: 0.9 }), rb = mat('#1b1d20', { roughness: 0.9 });
  const ax = (u0, u1, f, s) => [Math.min(f + s * u0, f + s * u1), Math.max(f + s * u0, f + s * u1)];
  for (const [xc, s] of SIDES) {
    const f = xc + s * TYRE.et;                                                                 // göbeğe oturan yüzey
    mesh(latheX(rimProfile(xc, s), 72).translate(0, WY, WZ), m, g);
    const hub = [[0.0, 0], [0.083, 0], [0.083, 0.008], [0.078, 0.016], [0.062, 0.02], [0.04, 0.021], [0.036, 0.024], [0.0, 0.024]];
    mesh(latheX(hub.map(([r, u]) => [r, f + s * u]), 56).translate(0, WY, WZ), m, g);           // orta disk (kubbeli)
    mesh(cylX(0.034, ...ax(0.024, 0.03, f, s), 24).translate(0, WY, WZ), d, g);                 // göbek kapağı
    const SD = 0.016;
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 + 0.3;
      const sp = spokeGeo(0.066, 0.197, 0.034, 0.07, 0.008, SD);                               // çatallı kol
      sp.rotateY(PI / 2); sp.rotateZ(-s * 0.1); sp.rotateX(a);
      sp.translate(f + s * 0.004 - (s < 0 ? SD : 0), WY, WZ);
      mesh(sp, m, g);
      const ba = a + 0.63, by = WY + 0.054 * Math.cos(ba), bz = WZ + 0.054 * Math.sin(ba);      // bijon cebi + bijon (5 × 108)
      mesh(cylX(0.012, ...ax(0.017, 0.0215, f, s), 16).translate(0, by, bz), d, g);
      mesh(cylX(0.0095, ...ax(0.012, 0.027, f, s), 6).translate(0, by, bz), bt, g);
    }
    // supap: iki kol arasında, dış kanal duvarında, dışa ve merkeze doğru eğik
    const va = 0.3 + TAU / 10, base = new THREE.Vector3(xc + s * 0.04, WY + 0.19 * Math.cos(va), WZ + 0.19 * Math.sin(va));
    const dir = new THREE.Vector3(s * 0.6, -0.8 * Math.cos(va), -0.8 * Math.sin(va)).normalize();
    const v = new THREE.Group(); g.add(v);
    mesh(cylY(0.0055, 0, 0.02, 10), rb, v); mesh(cylY(0.004, 0.02, 0.03, 8), d, v);
    v.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); v.position.copy(base);
  }
  return g;
};
// Fren diski: havalandırmalı (iki plaka + 36 kanatçık), şapka ve konum vidası
BUILD.frendiski = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8d9196', { roughness: 0.5, metalness: 0.75 }), r = mat('#6a5a4c', { roughness: 0.8, metalness: 0.3 }),
    dk = mat('#2a2b2d', { roughness: 0.9, metalness: 0.3 }), st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 });
  const vanes = [];
  for (const [xc, s] of SIDES) {
    const f = xc + s * TYRE.et, xd = f - s * 0.058, h = 0.013;               // sürtünme halkası (temsili Ø290, havalandırmalı)
    for (const [a0, a1] of [[-h, -0.0045], [0.0045, h]]) mesh(latheX([[0.085, a0], [0.145, a0], [0.145, a1], [0.085, a1]], 72).translate(xd, WY, WZ), m, g);
    mesh(latheX([[0.086, -0.0045], [0.143, -0.0045], [0.143, 0.0045], [0.086, 0.0045]], 48).translate(xd, WY, WZ), dk, g);  // kanal içi
    for (let i = 0; i < 36; i++) { const b = new THREE.BoxGeometry(0.0092, 0.056, 0.0035); b.translate(0, 0.116, 0); b.rotateX(i * TAU / 36); b.translate(xd, WY, WZ); vanes.push(b); }
    mesh(latheX([[0.034, 0], [0.085, 0], [0.085, 0.004], [0.034, 0.004]], 40).translate(Math.min(f, f - s * 0.004), WY, WZ), r, g);  // şapka yüzü
    mesh(latheX([[0.082, 0], [0.086, 0], [0.086, 0.045], [0.082, 0.045]], 40).translate(Math.min(f, xd + s * h), WY, WZ), r, g);    // şapka duvarı
    mesh(cylX(0.005, Math.min(f, f + s * 0.0015), Math.max(f, f + s * 0.0015), 8).translate(0, WY + 0.04, WZ + 0.02), st, g);      // konum vidası
  }
  mesh(c_merge(vanes), m, g);
  return g;
};
// Kaliper: piston gövdesi ve kabarıklığı, dış pabuç, köprü, balatalar, taşıyıcı braket, kızak pimleri + körükleri,
// hava alma nipeli, banjo rakorlu fren hortumu
BUILD.kaliper = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#3c4248', { roughness: 0.6, metalness: 0.5 }), p = mat('#8a6d4a', { roughness: 0.8 }),
    cr = mat('#5a6066', { roughness: 0.55, metalness: 0.6 }), dk = mat('#1d2024', { roughness: 0.85 }), st = mat('#b9bec3', { roughness: 0.35, metalness: 0.85 });
  for (const [xc, s] of SIDES) {
    const xd = xc + s * TYRE.et - s * 0.058;                                 // disk ortası
    const a = 0.9;                                                            // arka-üst (açı, +Y'den -Z'ye)
    const k = new THREE.Group(); g.add(k);
    mesh(rbox(0.07, 0.05, 0.11, 0.01, xd - s * 0.03, 0, 0), m, k);           // piston gövdesi (iç)
    mesh(cylX(0.027, Math.min(xd - s * 0.07, xd - s * 0.045), Math.max(xd - s * 0.07, xd - s * 0.045), 28).translate(0, -0.002, 0), m, k);  // piston kabarıklığı
    mesh(rbox(0.022, 0.035, 0.1, 0.006, xd + s * 0.022, 0, 0), m, k);        // dış pabuç
    for (const dz of [-0.025, 0.025]) mesh(rbox(0.012, 0.02, 0.03, 0.004, xd + s * 0.034, -0.004, dz), m, k);   // pabuç parmakları
    mesh(box(0.06, 0.012, 0.1, xd - s * 0.004, 0.032, 0), m, k);            // köprü
    mesh(box(0.05, 0.004, 0.06, xd - s * 0.004, 0.039, 0), cr, k);          // köprü kabartması
    for (const dx of [-0.017, 0.017]) mesh(box(0.008, 0.032, 0.09, xd + s * dx, 0.004, 0), p, k);  // balatalar
    for (const dz of [-0.062, 0.062]) mesh(rbox(0.075, 0.022, 0.012, 0.004, xd - s * 0.005, -0.008, dz), cr, k);   // taşıyıcı kolları
    mesh(rbox(0.02, 0.028, 0.15, 0.006, xd - s * 0.05, -0.04, 0), cr, k);   // taşıyıcı bağlantısı (poryaya)
    for (const dz of [-0.07, 0.07]) {                                         // kızak pimleri
      mesh(cylX(0.006, Math.min(xd - s * 0.078, xd - s * 0.035), Math.max(xd - s * 0.078, xd - s * 0.035), 10).translate(0, -0.01, dz), st, k);
      mesh(latheX([[0.006, 0], [0.01, 0.003], [0.01, 0.011], [0.006, 0.014]], 12).scale(s, 1, 1).translate(xd - s * 0.035, -0.01, dz), dk, k);
      mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 0.005, 6).rotateZ(PI / 2).translate(xd - s * 0.08, -0.01, dz), st, k);
    }
    mesh(cylY(0.0035, 0.024, 0.038, 8).translate(xd - s * 0.05, 0, 0.03), st, k);   // hava alma nipeli
    mesh(latheY([[0, 0], [0.006, 0], [0.006, 0.006], [0, 0.008]], 10).translate(xd - s * 0.05, 0.038, 0.03), mat('#b03a2e', { roughness: 0.7 }), k);
    mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.006, 6).rotateZ(PI / 2).translate(xd - s * 0.068, 0.0, -0.035), st, k);   // banjo cıvatası
    const hose = mesh(tube([[xd - s * 0.072, 0.0, -0.035], [xd - s * 0.1, 0.02, -0.05], [xd - s * 0.135, 0.07, -0.03]], 0.005, 8), dk, k);  // fren hortumu
    hose.userData.s_hose = { s, pts: [[xd - s * 0.072, 0.0, -0.035], [xd - s * 0.1, 0.02, -0.05], [xd - s * 0.135, 0.07, -0.03]] };
    k.position.set(0, WY + 0.12 * Math.cos(a), WZ - 0.12 * Math.sin(a)); k.rotation.x = -a;
  }
  return g;
};
// Göbek (D2F550B03A 03/04): pahlı flanş + merkezleme omzu, bijon diş uçları, rulman, göbek somunu
BUILD.gobek = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#7f858b', { roughness: 0.45, metalness: 0.7 }), d = mat('#4d5258', { roughness: 0.6, metalness: 0.6 });
  for (const [xc, s] of SIDES) {
    const f = xc + s * TYRE.et;
    const fl = [[0.0415, -0.012], [0.064, -0.012], [0.068, -0.009], [0.068, -0.002], [0.066, 0], [0.0325, 0], [0.0325, 0.006], [0.03, 0.008], [0.016, 0.008]];
    mesh(latheX(fl.map(([r, u]) => [r, f + s * u]), 48).translate(0, WY, WZ), m, g);                    // flanş + merkezleme omzu
    for (let i = 0; i < 5; i++) { const ba = i * TAU / 5 + 0.3 + 0.63; mesh(cylX(0.0075, Math.min(f - s * 0.012, f - s * 0.018), Math.max(f - s * 0.012, f - s * 0.018), 10).translate(0, WY + 0.054 * Math.cos(ba), WZ + 0.054 * Math.sin(ba)), m, g); }
    mesh(cylX(0.0415, Math.min(f - s * 0.012, f - s * 0.075), Math.max(f - s * 0.012, f - s * 0.075), 32).translate(0, WY, WZ), d, g); // rulman (Ø83)
    mesh(cylX(0.016, Math.min(f, f + s * 0.012), Math.max(f, f + s * 0.012), 6).translate(0, WY, WZ), d, g);    // göbek somunu
  }
  return g;
};
// Porya (aks taşıyıcı, A) ve salıncak pimi (B): rulman yuvası, alt/üst bacaklar, kaliper kulakları, rot kolu ve gözü,
// ABS sensörü, kaz boynu biçimli salıncak pimi ve sıkmalı amortisör kelepçesi
BUILD.porya = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#6c7278', { roughness: 0.7, metalness: 0.45 }), st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 }),
    dk = mat('#1d2024', { roughness: 0.8 });
  for (const [xc, s] of SIDES) {
    const kn = new THREE.Group(); kn.userData.s_knuckle = true; g.add(kn);   // dönen kısım: aks taşıyıcı
    const xk = xc - s * (c_KN - 0.005), xb = xc - s * c_KN;
    mesh(latheX([[0.044, 0], [0.062, 0], [0.064, 0.004], [0.064, 0.04], [0.062, 0.045], [0.044, 0.045]], 40).scale(-s, 1, 1).translate(xc - s * 0.03, WY, WZ), m, kn); // rulman yuvası
    mesh(rbox(0.036, 0.075, 0.045, 0.012, xk, WY - 0.085, WZ), m, kn);                                   // alt bacak
    mesh(rbox(0.036, 0.075, 0.045, 0.012, xk, WY + 0.085, WZ), m, kn);                                   // üst bacak
    for (const da of [-0.5, 0.5]) {                                                                     // kaliper kulakları
      const an = 0.9 + da, yy = WY + 0.078 * Math.cos(an), zz = WZ - 0.078 * Math.sin(an);
      mesh(rbox(0.024, 0.03, 0.03, 0.006, xk - s * 0.004, yy, zz), m, kn);
      mesh(cylX(0.0065, Math.min(xk - s * 0.018, xk + s * 0.01), Math.max(xk - s * 0.018, xk + s * 0.01), 6).translate(0, yy, zz), st, kn);
    }
    mesh(rbox(0.03, 0.035, 0.12, 0.008, xc - s * 0.065, WY - 0.03, WZ - 0.1), m, kn);                    // rot kolu
    mesh(cylY(0.016, WY - 0.047, WY - 0.013, 16).translate(xc - s * 0.065, 0, WZ - 0.165), m, kn);       // rot başı gözü
    mesh(cylY(0.006, WY - 0.06, WY - 0.047, 8).translate(xc - s * 0.065, 0, WZ - 0.165), st, kn);
    // ABS sensörü (homokinetik çandaki dişliye bakar)
    mesh(rbox(0.02, 0.012, 0.02, 0.003, xc - s * 0.084, WY + 0.07, WZ + 0.02), m, kn);
    mesh(cylY(0.007, WY + 0.05, WY + 0.08, 10).translate(xc - s * 0.084, 0, WZ + 0.02), dk, kn);
    mesh(tube([[xc - s * 0.084, WY + 0.08, WZ + 0.02], [xc - s * 0.1, WY + 0.12, WZ + 0.03], [xc - s * 0.15, WY + 0.16, WZ + 0.02]], 0.0025, 6), dk, kn);
    // salıncak pimi (kaz boynu): taşıyıcının üst mafsalından tekerleğin içinden dolanıp amortisör kelepçesine
    mesh(tube([[xb, WY + 0.125, WZ], [xc - s * 0.085, WY + 0.15, WZ - 0.008], [xc - s * 0.13, WY + 0.19, (WZ + SZ) / 2], [xc - s * (SUS.sx - 0.035), WY + 0.225, SZ]], 0.019, 12), m, g);
    mesh(cylY(0.04, WY + 0.20, WY + 0.27, 24).translate(xc - s * SUS.sx, 0, SZ), m, g);                // amortisör kelepçesi
    const lugX = xc - s * SUS.sx - s * 0.045;                                                           // sıkma kulağı + cıvata
    for (const dz of [-0.008, 0.008]) mesh(rbox(0.02, 0.06, 0.006, 0.002, lugX, WY + 0.235, SZ + dz), m, g);
    mesh(cylZ(0.0055, SZ - 0.02, SZ + 0.02, 8).translate(lugX, WY + 0.235, 0), st, g);
    mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.006, 6).rotateX(PI / 2).translate(lugX, WY + 0.235, SZ + 0.023), st, g);
  }
  return g;
};
// Direksiyonla dönen ön tekerlek grubu: lastik, jant, disk, göbek tamamen; kaliper gövdesi döner, esnek hortumu sabit fren
// borusu ucu (f_hoseEnd) ile dönen banjo arasında her açıda yeniden çizilir; poryada yalnız aks taşıyıcı döner (salıncak pimi sabit).
for (const id of ['lastik', 'jant', 'frendiski', 'gobek']) { const f = BUILD[id]; BUILD[id] = ctx => s_steerAll(f(ctx)); }
{ const f = BUILD.porya; BUILD.porya = ctx => s_steerAll(f(ctx), c => !!c.userData.s_knuckle); }
{
  const f = BUILD.kaliper;
  BUILD.kaliper = ctx => {
    const g = f(ctx); g.updateMatrixWorld(true);
    const hoses = []; g.traverse(o => { if (o.userData.s_hose) hoses.push(o); });
    const H = hoses.map(h => { const { s, pts } = h.userData.s_hose, w = pts.map(p => h.parent.localToWorld(new THREE.Vector3(...p)).toArray());
      const m = h.material; h.parent.remove(h); const hm = mesh(tube(w, 0.005, 8), m, g); return { s, w, hm, a: 0 }; });
    return s_steerAll(g, c => !c.userData.s_fixed && !H.some(h => h.hm === c), st => {
      for (const h of H) {
        const a = st.a[h.s]; if (a === h.a) continue; h.a = a;
        const pts = [s_rotKP(h.w[0], h.s, a), s_rotKP(h.w[1], h.s, a * 0.5), h.w[2]];      // banjo döner, uç (boru rakoru) sabit
        h.hm.geometry.dispose(); h.hm.geometry = tube(pts, 0.005, 8);
      }
    });
  };
}
const SPR = { y0: WY + 0.30, y1: SUS.top - 0.03 };
// körük (Y ekseni), katlantılı
function c_bellowY(y0, y1, rS, rL, n) {
  const L = y1 - y0, pts = [[rS, 0], [rS, 0.006]];
  for (let i = 0; i <= 2 * n; i++) { const t = 0.006 + (L - 0.012) * i / (2 * n), base = rL + (rS - rL) * (t / L); pts.push([i % 2 ? base * 0.84 : base, t]); }
  pts.push([rS * 0.95, L - 0.006], [rS * 0.95, L]);
  return latheY(pts, 24).translate(0, y0, 0);
}
// Amortisör (D2F552A30A): gövde + kaynak bandı, çanak yay tablası, mil keçesi, toz körüğü, darbe takozu,
// üst takoz (çelik çanak + kauçuk), 3 saplama ve mil somunu
BUILD.amortisor = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2c3035', { roughness: 0.55, metalness: 0.5 }), c = mat('#c7ccd2', { roughness: 0.2, metalness: 0.95 }),
    r = mat('#25282c', { roughness: 0.85 }), st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 });
  for (const [xc, s] of SIDES) {
    const x = xc - s * SUS.sx, bt = SPR.y0 + 0.05;
    mesh(cylY(0.026, WY + 0.20, bt, 24).translate(x, 0, SZ), m, g);                                     // gövde
    mesh(latheY([[0.026, 0], [0.029, 0.002], [0.029, 0.006], [0.026, 0.008]], 24).translate(x, WY + 0.285, SZ), m, g);   // kaynak bandı
    mesh(latheY([[0.026, 0], [0.04, 0], [0.055, 0.008], [0.058, 0.012], [0.055, 0.012], [0.04, 0.006], [0.026, 0.006]], 32).translate(x, SPR.y0 - 0.006, SZ), m, g); // çanak tabla
    mesh(latheY([[0.011, 0], [0.026, 0], [0.024, 0.008], [0.012, 0.012]], 20).translate(x, bt, SZ), m, g);                // mil keçesi
    mesh(cylY(0.011, bt + 0.01, SUS.top, 16).translate(x, 0, SZ), c, g);                                // mil
    mesh(c_bellowY(bt + 0.012, SUS.top - 0.05, 0.02, 0.026, 7).translate(x, 0, SZ), r, g);             // toz körüğü
    mesh(latheY([[0.011, 0], [0.024, 0.004], [0.026, 0.014], [0.022, 0.024], [0.011, 0.026]], 20).translate(x, SUS.top - 0.05, SZ), r, g);  // darbe takozu
    mesh(latheY([[0.012, -0.012], [0.062, -0.012], [0.066, -0.004], [0.066, 0.004], [0.058, 0.012], [0.012, 0.012]], 36).translate(x, SUS.top, SZ), r, g); // kauçuk takoz
    mesh(latheY([[0.012, 0.012], [0.06, 0.012], [0.06, 0.016], [0.03, 0.022], [0.012, 0.022]], 36).translate(x, SUS.top, SZ), m, g); // çelik çanak
    for (let i = 0; i < 3; i++) { const an = i * TAU / 3 + 0.5, px = x + 0.046 * Math.cos(an), pz = SZ + 0.046 * Math.sin(an);
      mesh(cylY(0.004, SUS.top + 0.012, SUS.top + 0.032, 8).translate(px, 0, pz), st, g);
      mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 0.006, 6).translate(px, SUS.top + 0.019, pz), st, g); }
    mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.008, 6).translate(x, SUS.top + 0.026, SZ), st, g);  // mil somunu
  }
  return g;
};
// Helezon yay (D2F550A30A, 01): kapalı ve yassı uç sarımları, katalogdaki boya işaretleri (1 kırmızı + 2 yeşil), üst tabla + izolatör
BUILD.yay = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#3a6f3e', { roughness: 0.5, metalness: 0.4 }), red = mat('#c0392b', { roughness: 0.6 }),
    grn = mat('#2ecc40', { roughness: 0.6 }), rb = mat('#25282c', { roughness: 0.85 });
  for (const [xc, s] of SIDES) {
    const x = xc - s * SUS.sx, n = 6.5, R = 0.072, A = n * TAU, ae = 0.75 * TAU, d = 0.013, H = SPR.y1 - SPR.y0 - 0.02;
    const hgt = a => a < ae ? d * a / ae : a > A - ae ? H - d * (A - a) / ae : d + (H - 2 * d) * (a - ae) / (A - 2 * ae);
    const P = a => [x + R * Math.cos(a), SPR.y0 + 0.012 + hgt(a), SZ + R * Math.sin(a)];
    const pts = []; for (let i = 0; i <= 240; i++) pts.push(V(...P(A * i / 240)));
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 330, 0.0065, 8, false), m, g);
    [[3.0 * TAU, red], [3.0 * TAU + 0.35, grn], [3.0 * TAU + 0.7, grn]].forEach(([a0, cm]) => {
      const q = []; for (let i = 0; i <= 6; i++) q.push(P(a0 + 0.18 * i / 6)); mesh(tube(q, 0.0072, 8), cm, g); });
    mesh(latheY([[0.03, 0], [0.085, 0], [0.085, 0.004], [0.07, 0.012], [0.03, 0.012]], 36).translate(x, SPR.y1 - 0.006, SZ), m, g);  // üst tabla
    mesh(latheY([[0.062, 0], [0.08, 0], [0.08, 0.004], [0.062, 0.004]], 36).translate(x, SPR.y1 - 0.01, SZ), rb, g);                 // izolatör
  }
  return g;
};
// Alt salıncak (06): preslenmiş saç üçgen, kenar dudakları, hafifletme deliği; ön burç (08) ve arka dikey burç (13) + yatak braketi (10)
BUILD.altsalincak = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#5d636a', { roughness: 0.7, metalness: 0.45 }), r = mat('#25282c', { roughness: 0.85 }),
    st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 });
  for (const [xc, s] of SIDES) {
    const y0 = WY - 0.139, bj = [xc - s * c_KN, WZ], pf = [xc - s * 0.40, WZ + 0.16], pr = [xc - s * 0.36, WZ - 0.20];   // (x, z)
    const out = hull([...circlePts(bj[0], bj[1], 0.034, 16), ...circlePts(pf[0], pf[1], 0.03, 16), ...circlePts(pr[0], pr[1], 0.045, 16)]);
    const cx = (bj[0] + pf[0] + pr[0]) / 3, cz = (bj[1] + pf[1] + pr[1]) / 3;
    const hole = hull([bj, pf, pr].flatMap(([px, pz]) => circlePts(cx + 0.42 * (px - cx), cz + 0.42 * (pz - cz), 0.012, 10)));
    mesh(extY(shapeXZ(out, [new THREE.Path(hole.map(([px, pz]) => v2(px, -pz)))]), y0, 0.006, 0.0015), m, g);
    mesh(tube([...out, out[0]].map(([px, pz]) => [px, y0 - 0.003, pz]), 0.0045, 6), m, g);           // kenar dudağı
    // ön burç (08): z ekseni
    mesh(cylZ(0.03, pf[1] - 0.03, pf[1] + 0.03, 20).translate(pf[0], y0 + 0.003, 0), m, g);
    mesh(cylZ(0.024, pf[1] - 0.034, pf[1] + 0.034, 20).translate(pf[0], y0 + 0.003, 0), r, g);
    mesh(cylZ(0.0065, pf[1] - 0.05, pf[1] + 0.05, 8).translate(pf[0], y0 + 0.003, 0), st, g);
    mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.007, 6).rotateX(PI / 2).translate(pf[0], y0 + 0.003, pf[1] + 0.053), st, g);
    // arka burç (13): dikey + braket (10)
    mesh(cylY(0.042, y0 - 0.02, y0 + 0.025, 24).translate(pr[0], 0, pr[1]), m, g);
    mesh(cylY(0.035, y0 + 0.025, y0 + 0.03, 24).translate(pr[0], 0, pr[1]), r, g);
    mesh(rbox(0.075, 0.008, 0.075, 0.004, pr[0], y0 + 0.036, pr[1]), m, g);
    for (const [dx, dz] of [[-0.028, 0], [0.028, 0], [0, -0.028]]) mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 0.006, 6).translate(pr[0] + dx, y0 + 0.043, pr[1] + dz), st, g);
  }
  return g;
};
// Rotiller: alt rotil (14) gövdesi, bilyası, toz körüğü (27), saplaması ve porya sıkma cıvatası; üst pim mafsalı (12) ve somunu
BUILD.rotiller = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8a9096', { roughness: 0.4, metalness: 0.7 }), r = mat('#25282c', { roughness: 0.85 }),
    st = mat('#b9bec3', { roughness: 0.35, metalness: 0.85 });
  for (const [xc, s] of SIDES) {
    const x = xc - s * c_KN;
    mesh(cylY(0.022, WY - 0.146, WY - 0.13, 20).translate(x, 0, WZ), m, g);                           // gövde (salıncakta)
    mesh(new THREE.SphereGeometry(0.016, 16, 12).translate(x, WY - 0.128, WZ), m, g);
    mesh(latheY([[0.022, 0], [0.024, 0.004], [0.02, 0.014], [0.01, 0.02], [0.008, 0.022]], 16).translate(x, WY - 0.13, WZ), r, g);  // toz körüğü (27)
    mesh(cylY(0.008, WY - 0.11, WY - 0.09, 10).translate(x, 0, WZ), st, g);                             // saplama
    mesh(cylZ(0.0055, WZ - 0.03, WZ + 0.03, 8).translate(x, WY - 0.1, 0), st, g);                       // sıkma cıvatası
    mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.006, 6).rotateX(PI / 2).translate(x, WY - 0.1, WZ + 0.033), st, g);
    mesh(cylY(0.02, WY + 0.112, WY + 0.128, 20).translate(x, 0, WZ), m, g);                            // üst mafsal (12)
    mesh(new THREE.SphereGeometry(0.014, 14, 10).translate(x, WY + 0.12, WZ), m, g);
    mesh(latheY([[0.02, 0], [0.018, 0.008], [0.01, 0.012]], 16).translate(x, WY + 0.128, WZ), r, g);
  }
  return g;
};
const ARB = { y: WY - 0.06, z: WZ - 0.20 };   // egzoz iniş borusunun üstünden geçer
// Viraj demiri (D2F550C01A): Ø24 çubuk, yassı uç gözleri, kauçuk yataklar (02) ve U kelepçeleri (03), bilyalı bağlantı çubukları (04)
BUILD.virajdemiri = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#383d42', { roughness: 0.55, metalness: 0.55 }), r = mat('#25282c', { roughness: 0.85 }),
    st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 });
  const xl = HUB.L - 0.24, xr = HUB.R + 0.24;
  mesh(tube([[xr, ARB.y + 0.02, WZ - 0.07], [xr + 0.02, ARB.y, ARB.z + 0.04], [xr + 0.12, ARB.y, ARB.z], [xl - 0.12, ARB.y, ARB.z],
    [xl - 0.02, ARB.y, ARB.z + 0.04], [xl, ARB.y + 0.02, WZ - 0.07]], 0.012, 10), m, g);                     // Ø24
  for (const x of [xr + 0.2, xl - 0.2]) {                                                                      // yataklar + kelepçeler
    mesh(cylX(0.022, x - 0.018, x + 0.018, 20).translate(0, ARB.y, ARB.z), r, g);
    mesh(latheX([[0.022, 0], [0.026, 0], [0.026, 0.03], [0.022, 0.03]], 20, 0).translate(x - 0.015, ARB.y, ARB.z), st, g);
    for (const dz of [-0.034, 0.034]) {
      mesh(rbox(0.03, 0.028, 0.012, 0.003, x, ARB.y + 0.012, ARB.z + dz), st, g);
      mesh(cylY(0.0055, ARB.y + 0.026, ARB.y + 0.045, 8).translate(x, 0, ARB.z + dz), st, g);
      mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.006, 6).translate(x, ARB.y + 0.029, ARB.z + dz), st, g);
    }
  }
  for (const [xc, s] of SIDES) {                                                                               // bağlantı çubukları (04)
    const xe = s > 0 ? xl : xr, bot = [xe, ARB.y + 0.02, WZ - 0.07], top = [xc - s * SUS.sx + s * 0.035, WY + 0.24, SZ - 0.035];
    mesh(rbox(0.03, 0.01, 0.036, 0.004, xe, ARB.y + 0.02, WZ - 0.07), m, g);                                  // uç gözü
    mesh(tube([bot, [(xe + top[0]) / 2, (ARB.y + top[1]) / 2, WZ - 0.05], top], 0.006, 6), st, g);
    for (const p of [bot, top]) {
      mesh(cylX(0.013, p[0] - 0.01, p[0] + 0.01, 14).translate(0, p[1], p[2]), r, g);                         // mafsal gövdesi
      mesh(cylX(0.0055, p[0] - s * 0.02, p[0] + s * 0.002, 8).translate(0, p[1], p[2]), st, g);
      mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.006, 6).rotateZ(PI / 2).translate(p[0] - s * 0.022, p[1], p[2]), st, g);
    }
  }
  return g;
};

// ---- şasi eksikleri (gece D1-C, Faz 5) — yardımcı öneki o_ ----
function o_bar(p0, p1, w, h) {                       // iki nokta arasında kutu kesitli çubuk (h yüksekliği +Y'ye yakın)
  const a = V(...p0), b = V(...p1), d = b.clone().sub(a), L = d.length(); d.normalize();
  const side = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), d).normalize(), up = new THREE.Vector3().crossVectors(d, side);
  const g = new THREE.BoxGeometry(w, h, L); g.applyMatrix4(new THREE.Matrix4().makeBasis(side, up, d));
  const m = a.add(b).multiplyScalar(0.5); g.translate(m.x, m.y, m.z); return g;
}
const o_hex = (r, h) => new THREE.CylinderGeometry(r, r, h, 6);
// Üst salıncak (D2F550B03A, 07 ön aks üçgen kolu; 10 gövde braketi C + burçlar 11; 19 dış cıvata 12×1,25-195; 21 iç cıvatalar):
// salıncak piminin (B) tepesindeki iki kulağa uzun cıvata (19) ile, iç uçları gövdeye cıvatalı C braketine burçlarla bağlanır.
// Salıncak pimi direksiyonla dönmediği için bu kol da dönmez (sabit). Kol, amortisör kelepçesinin iç yanından ve yay tablasının
// altından geçer; sol tarafta şanzımanın arkası, vites seçici kolu ile hava kutusunun altı arasında kalır. Konum ve şekil temsili.
const O_UA = { out: 0.26, inn: 0.36, yo: WY + 0.284, yi: WY + 0.32, zo: 0.055, zi: 0.105 };
BUILD.ustsalincak = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#5d636a', { roughness: 0.65, metalness: 0.5 }), r = mat('#25282c', { roughness: 0.85 }),
    st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 });
  const M = [], R = [], S = [];
  for (const [xc, s] of SIDES) {
    const O = [xc - s * O_UA.out, O_UA.yo], I = [xc - s * O_UA.inn, O_UA.yi];
    // kol: iki bacaklı preslenmiş sac (O ekseni ile I ekseni arasındaki eğik düzlemde), hafifletme deliği
    const u = V(I[0] - O[0], I[1] - O[1], 0), L = u.length(); u.normalize();
    const vz = V(0, 0, 1), n = new THREE.Vector3().crossVectors(u, vz);
    const out = hull([...circlePts(0, O_UA.zo, 0.02, 12), ...circlePts(0, -O_UA.zo, 0.02, 12), ...circlePts(L, O_UA.zi, 0.02, 12), ...circlePts(L, -O_UA.zi, 0.02, 12)]);
    const hole = hull([...circlePts(L * 0.45, 0.04, 0.012, 8), ...circlePts(L * 0.45, -0.04, 0.012, 8), ...circlePts(L * 0.75, 0.06, 0.01, 8), ...circlePts(L * 0.75, -0.06, 0.01, 8)]);
    const sh = new THREE.Shape(out.map(([a, b]) => v2(a, b))); sh.holes.push(new THREE.Path(hole.map(([a, b]) => v2(a, b))));
    const pg = new THREE.ExtrudeGeometry(sh, { depth: 0.005, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 1, curveSegments: 6 });
    pg.translate(0, 0, -0.0025); pg.applyMatrix4(new THREE.Matrix4().makeBasis(u, vz, n)); pg.translate(O[0], O[1], SZ);
    M.push(pg);
    for (const sz of [1, -1]) {
      // dış gözler (salıncak pimi kulaklarının dışında) + burç, pim kulakları
      M.push(cylZ(0.017, SZ + sz * 0.04 - 0.015, SZ + sz * 0.04 + 0.015, 18).translate(O[0], O[1], sz * 0.015));
      R.push(cylZ(0.011, SZ + sz * 0.055 - 0.017, SZ + sz * 0.055 + 0.017, 14).translate(O[0], O[1], 0));
      M.push(rbox(0.035, 0.03, 0.008, 0.003, O[0] + s * 0.017, O[1] - 0.008, SZ + sz * 0.035));
      // iç burçlar (11) + C braketi yanakları
      M.push(cylZ(0.017, SZ + sz * O_UA.zi - 0.015, SZ + sz * O_UA.zi + 0.015, 18).translate(I[0], I[1], 0));
      R.push(cylZ(0.011, SZ + sz * O_UA.zi - 0.017, SZ + sz * O_UA.zi + 0.017, 14).translate(I[0], I[1], 0));
      for (const dz of [-0.0195, 0.0195]) M.push(box(0.06, 0.05, 0.004, I[0], I[1] + 0.009, SZ + sz * O_UA.zi + dz));
      S.push(cylZ(0.006, SZ + sz * O_UA.zi - 0.026, SZ + sz * O_UA.zi + 0.026, 8).translate(I[0], I[1], 0));            // iç cıvata (21)
      S.push(o_hex(0.009, 0.006).rotateX(PI / 2).translate(I[0], I[1], SZ + sz * (O_UA.zi + 0.029)));
      S.push(cylY(0.006, I[1] + 0.036, I[1] + 0.046, 8).translate(I[0], 0, SZ + sz * 0.065));                          // braket → gövde cıvataları
      S.push(o_hex(0.009, 0.006).translate(I[0], I[1] + 0.047, SZ + sz * 0.065));
    }
    S.push(cylZ(0.006, SZ - 0.0975, SZ + 0.0975, 8).translate(O[0], O[1], 0));                                         // dış cıvata (19)
    S.push(o_hex(0.0095, 0.007).rotateX(PI / 2).translate(O[0], O[1], SZ + 0.1)); S.push(o_hex(0.0095, 0.007).rotateX(PI / 2).translate(O[0], O[1], SZ - 0.1));
    M.push(rbox(0.06, 0.008, 0.25, 0.003, I[0], I[1] + 0.032, SZ));                                                    // C braketi üst sacı (10)
  }
  mesh(mergeGeos(M), m, g); mesh(mergeGeos(R), r, g); mesh(mergeGeos(S), st, g);
  return g;
};

// Ön aks şasisi / beşik (bodywork "subframe", D2F335A21A, OPR 11983 öncesi): arka travers (01, OPR 10181–11346: 3502 CQ),
// ön çerçeve (02, OPR 11318 öncesi: 3502 AG), alt bağlantı çubuğu (04), tampon takozları (05), braketler (07/08, 21/22),
// gövde takozları (09 arka, 12 ön). Alt salıncakların ön burçları çatallara, arka burç braketleri arka köşelere; kremayer
// iki ayağa; alt tork kolu traversin ortasındaki çatala bağlanır. Viraj demiri, egzoz iniş borusu ve yakıt boruları
// traversin üstünden/altından geçer. Gerçek parça dökme/preslenmiş; şekil temsili, bağlantı noktaları mevcut parçalardan.
const O_CR = { y0: -0.268, y1: -0.21, zf: -0.265, zr: -0.345, xr: -0.27, xl: 0.43, rl: 0.405, rr: -0.245 };
// Not: intercooler basınç hortumu (BUILD.ichortum) şanzımanın altından y ≈ −0,27'de öne geçer; sol ray bu yüzden hortumun
// üstünden (y −0,242…−0,214), ön çerçevenin sol kolu hortumun dışından (x 0,50) geçer.
BUILD.onakssasisi = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#4a4f55', { roughness: 0.6, metalness: 0.5 }), r = mat('#25282c', { roughness: 0.85 }),
    st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 });
  const { y0, y1, zf, zr, xr, xl, rl, rr } = O_CR, ym = (y0 + y1) / 2, M = [], R = [], S = [];
  // arka travers: ortada alt tork kolunun geçtiği boşluk + altından köprü + tork kolu çatalı
  for (const [a, b] of [[xr, 0.094], [0.152, xl]]) M.push(rbox(b - a, y1 - y0, zf - zr, 0.008, (a + b) / 2, ym, (zf + zr) / 2));
  M.push(rbox(0.075, 0.032, zf - zr, 0.006, 0.124, -0.289, (zf + zr) / 2));
  for (const x of [0.091, 0.155]) M.push(box(0.006, 0.012, zf - zr, x, -0.268, (zf + zr) / 2));   // köprü ayakları
  const fork = [[-0.30, -0.302], [-0.30, -0.27], [-0.335, -0.262], [-0.355, -0.208], [-0.385, -0.212], [-0.398, -0.24], [-0.385, -0.268], [-0.355, -0.288], [-0.335, -0.302]];
  for (const x of [0.0975, 0.1385]) M.push(extX(shapeZY(fork), x, 0.004));
  // kremayer ayakları: üst sac + ön/arka duvar (somun altta, içeride)
  for (const x of [-0.15, 0.362]) { M.push(box(0.05, 0.003, 0.072, x, -0.1815, -0.296)); for (const dz of [-0.034, 0.034]) M.push(box(0.05, 0.03, 0.004, x, -0.195, -0.296 + dz)); }
  // arka köşeler: alt salıncak arka burç braketinin üstündeki sac, travers ucuna dik gövde, arka gövde takozları (09) + braket (22)
  for (const [xb, xo, s] of [[xl, 0.545, 1], [xr, -0.385, -1]]) {
    M.push(box(Math.abs(xo - xb), 0.008, 0.195, (xb + xo) / 2, -0.189, -0.3475));
    M.push(box(0.008, 0.087, 0.195, xb + s * 0.004, -0.2285, -0.3475));
    const mx = xb + s * 0.09, mz = -0.415;
    R.push(cylY(0.026, -0.185, -0.157, 20).translate(mx, 0, mz));
    M.push(cylY(0.03, -0.157, -0.15, 20).translate(mx, 0, mz));
    S.push(cylY(0.007, -0.20, -0.135, 8).translate(mx, 0, mz)); S.push(o_hex(0.011, 0.007).translate(mx, -0.135, mz));
  }
  // yan raylar (öne) + alt salıncak ön burç çatalları + ön gövde takozları (12) ve braketleri (21)
  for (const [x, s, zfr, xm, xb, ya, yb, rf] of [[rl, 1, 0.165, rl, 0.46, -0.242, -0.214, 0.016], [rr, -1, 0.11, -0.255, -0.30, -0.27, -0.235, 0.022]]) {
    M.push(box(0.04, yb - ya, zfr - zf, x, (ya + yb) / 2, (zfr + zf) / 2));
    const pts = hull([[x - 0.02, ya], [x - 0.02, yb], [x + 0.02, ya], [x + 0.02, yb], ...circlePts(xb, -0.227, rf, 16)]);
    for (const dz of [-0.039, 0.039]) M.push(extZ(pts, dz - 0.003, 0.006));
    const mz = zfr - 0.025;
    M.push(rbox(0.06, 0.006, 0.06, 0.003, xm, yb - 0.001, mz));
    R.push(cylY(0.026, yb + 0.002, yb + 0.026, 20).translate(xm, 0, mz));
    S.push(cylY(0.007, ya + 0.002, yb + 0.04, 8).translate(xm, 0, mz)); S.push(o_hex(0.011, 0.007).translate(xm, yb + 0.042, mz));
  }
  // alt bağlantı çubuğu (04): rayların altında, yakıt borularının altından geçen yassı çubuk
  M.push(box(rl - rr, 0.006, 0.05, (rl + rr) / 2, -0.306, -0.12));
  for (const [x, yt] of [[rl, -0.242], [rr, -0.27]]) M.push(box(0.03, yt + 0.309, 0.006, x, (yt - 0.309) / 2, -0.12));
  // ön çerçeve (02): rayların altından öne uzanan iki kol ve ön boru, uç braketleri (11), tampon takozları (05)
  const FL = [[0.50, -0.285, 0.05], [0.50, -0.285, 0.66]], FR = [[rr, -0.287, 0.05], [-0.30, -0.287, 0.66]];
  M.push(o_bar(FL[0], FL[1], 0.04, 0.03)); M.push(o_bar(FR[0], FR[1], 0.04, 0.03));
  M.push(rbox(0.05, 0.03, 0.035, 0.004, 0.49, -0.272, 0.058));                                                      // sol kolun çatala bağlantısı
  M.push(cylX(0.018, -0.32, 0.52, 20).translate(0, -0.287, 0.66));
  for (const x of [0.50, -0.30]) { M.push(rbox(0.045, 0.05, 0.045, 0.006, x, -0.272, 0.66)); S.push(cylY(0.007, -0.25, -0.232, 8).translate(x, 0, 0.66)); S.push(o_hex(0.011, 0.007).translate(x, -0.232, 0.66)); }
  for (const [x, z] of [[0.523, 0.33], [-0.274, 0.38]]) M.push(box(0.006, 0.07, 0.05, x, -0.245, z));
  for (const [x, z] of [[0.49, 0.058], [rr, 0.05]]) S.push(cylY(0.0065, -0.305, -0.255, 8).translate(x, 0, z));         // çerçeve cıvataları (15)
  mesh(mergeGeos(M), m, g); mesh(mergeGeos(R), r, g); mesh(mergeGeos(S), st, g);
  return g;
};
