// 407 2.0 HDi (DW10BTED4 / RHR) — parça şekil üreticileri.
// Birim metre. Motor çerçevesi: orijin krank ekseni ortası, +X krank boyunca şanzıman
// tarafına (1. silindir bu uçta), +Y yukarı, +Z aracın önüne (emme önde, egzoz arkada).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ---- sabitler (kaynaklı olanlar yorumda) ----
const deck = 0.2355;                       // krank ekseninden blok tablasına: 145 + 44 + 46,5 (yaklaşık)
export const C = {
  bore: 0.085,                             // çap 85 (mymotorlist)
  R: 0.044,                                // strok 88 / 2
  L: 0.145,                                // biyel merkezler arası (PSA DW10 dokümanı)
  pitch: 0.093,                            // silindir aralığı 85 + 8
  compH: 0.0465,                           // pim merkezinden piston tepesine (yaklaşık)
  deck,
  headBot: deck + 0.0013,                  // conta 1,30 mm
  headTop: deck + 0.0013 + 0.134,          // kafa yüksekliği 134 (Revue Technique)
  cylX: [0.1395, 0.0465, -0.0465, -0.1395],// 1. silindir şanzıman ucunda (PSA)
  mainX: [-0.186, -0.093, 0, 0.093, 0.186],
  bx: 0.215,                               // blok yarı boyu
  camY: 0.3725, camZin: 0.032, camZex: -0.032,
  carTop: 0.405, covTop: 0.462,
  tX: -0.236,                              // triger kayışı düzlemi
  belt: 0.009525,                          // kayış hatvesi 3/8"
  firing: [0, 540, 180, 360],              // 1-3-4-2 ateşleme: silindir başına krank açısı (derece)
};
const PI = Math.PI, TAU = PI * 2;
const v2 = (x, y) => new THREE.Vector2(x, y);

// ---- yardımcılar ----
// (z, y) düzleminde çizilen şekli X boyunca uzatır: x0 → x0 + depth
function shapeZY(pts, holes = []) {
  const s = new THREE.Shape(pts.map(([z, y]) => v2(-z, y)));
  for (const h of holes) s.holes.push(h);
  return s;
}
function holeZY(z, y, r) { const p = new THREE.Path(); p.absarc(-z, y, r, 0, TAU, true); return p; }
function extX(shape, x0, depth, bevel = 0, curve = 12) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, curveSegments: curve, bevelEnabled: bevel > 0,
    bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2 });
  g.rotateY(PI / 2); g.translate(x0, 0, 0); return g;
}
// (x, z) düzleminde çizilen şekli Y boyunca uzatır: y0 → y0 + depth
function shapeXZ(pts, holes = []) {
  const s = new THREE.Shape(pts.map(([x, z]) => v2(x, -z)));
  for (const h of holes) s.holes.push(h);
  return s;
}
function holeXZ(x, z, r) { const p = new THREE.Path(); p.absarc(x, -z, r, 0, TAU, true); return p; }
function extY(shape, y0, depth, bevel = 0) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, curveSegments: 24, bevelEnabled: bevel > 0,
    bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2 });
  g.rotateX(-PI / 2); g.translate(0, y0, 0); return g;
}
// (x, y) düzleminde çizilen şekli Z boyunca uzatır
function extZ(pts, z0, depth, bevel = 0) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => v2(x, y))),
    { depth, curveSegments: 8, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2 });
  g.translate(0, 0, z0); return g;
}
// eksen etrafında döndürme: noktalar [yarıçap, eksen yönü konum]
function latheY(pts, seg = 48) { return new THREE.LatheGeometry(pts.map(([r, y]) => v2(r, y)), seg); }
function latheX(pts, seg = 48) { const g = latheY(pts, seg); g.rotateZ(-PI / 2); return g; }
function cylX(r, x0, x1, seg = 32) {
  const g = new THREE.CylinderGeometry(r, r, Math.abs(x1 - x0), seg); g.rotateZ(-PI / 2);
  g.translate((x0 + x1) / 2, 0, 0); return g;
}
function cylZ(r, z0, z1, seg = 24) { const g = new THREE.CylinderGeometry(r, r, z1 - z0, seg); g.rotateX(PI / 2); g.translate(0, 0, (z0 + z1) / 2); return g; }
function cylY(r, y0, y1, seg = 24) {
  const g = new THREE.CylinderGeometry(r, r, Math.abs(y1 - y0), seg); g.translate(0, (y0 + y1) / 2, 0); return g;
}
function box(sx, sy, sz, x, y, z) { const g = new THREE.BoxGeometry(sx, sy, sz); g.translate(x, y, z); return g; }
function mesh(geo, mat, parent) { const m = new THREE.Mesh(geo, mat); if (parent) parent.add(m); return m; }

// dişli ana hattı (XY düzleminde, merkez 0)
function gearShape(teeth, rRoot, rTip, holes = [], skip = 0) {
  const s = new THREE.Shape();
  const step = TAU / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const missing = i >= teeth - skip;
    const pts = missing
      ? [[rRoot, 0], [rRoot, 0.5], [rRoot, 1]]
      : [[rRoot, 0], [rRoot, 0.18], [rTip, 0.32], [rTip, 0.68], [rRoot, 0.82], [rRoot, 1]];
    for (const [r, f] of pts) {
      const t = a + f * step;
      if (i === 0 && f === 0) s.moveTo(r * Math.cos(t), r * Math.sin(t)); else s.lineTo(r * Math.cos(t), r * Math.sin(t));
    }
  }
  for (const h of holes) s.holes.push(h);
  return s;
}
function circHole(x, y, r) { const p = new THREE.Path(); p.absarc(x, y, r, 0, TAU, true); return p; }
// dişli: X ekseni boyunca kalınlık, merkez (y, z)
function gearX(teeth, rRoot, rTip, x0, width, holes = [], skip = 0) {
  const g = new THREE.ExtrudeGeometry(gearShape(teeth, rRoot, rTip, holes, skip),
    { depth: width, bevelEnabled: false, curveSegments: 6 });
  g.translate(0, 0, -width / 2); g.rotateY(PI / 2); g.translate(x0, 0, 0); return g;
}

// noktalar kümesinin dışbükey zarfı
function hull(points) {
  const p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
const circlePts = (u, v, r, n = 24, a0 = 0, a1 = TAU) =>
  Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [u + r * Math.cos(a), v + r * Math.sin(a)]; });

// Kayış/zincir yolu: saat yönü tersine sıralı daireler [u=z, v=y, r] etrafından dıştan sarar
export function beltPath(circles, step = 0.004) {
  const n = circles.length, segs = [];
  for (let i = 0; i < n; i++) {
    const [au, av, ar] = circles[i], [bu, bv, br] = circles[(i + 1) % n];
    const du = bu - au, dv = bv - av, D = Math.hypot(du, dv), d = [du / D, dv / D];
    const m = [d[1], -d[0]];                    // dış (sağ) normal
    const sb = (ar - br) / D, cb = Math.sqrt(1 - sb * sb);
    const nrm = [cb * m[0] + sb * d[0], cb * m[1] + sb * d[1]];
    segs.push({ nrm, t1: [au + ar * nrm[0], av + ar * nrm[1]], t2: [bu + br * nrm[0], bv + br * nrm[1]] });
  }
  const pts = [];
  for (let i = 0; i < n; i++) {
    const s = segs[i], next = segs[(i + 1) % n];
    const L = Math.hypot(s.t2[0] - s.t1[0], s.t2[1] - s.t1[1]);
    const k = Math.max(1, Math.ceil(L / step));
    for (let j = 0; j < k; j++) pts.push([s.t1[0] + (s.t2[0] - s.t1[0]) * j / k, s.t1[1] + (s.t2[1] - s.t1[1]) * j / k]);
    const [cu, cv, cr] = circles[(i + 1) % n];
    let a0 = Math.atan2(s.nrm[1], s.nrm[0]), a1 = Math.atan2(next.nrm[1], next.nrm[0]);
    while (a1 < a0) a1 += TAU;
    const ka = Math.max(2, Math.ceil(cr * (a1 - a0) / step));
    for (let j = 0; j < ka; j++) { const a = a0 + (a1 - a0) * j / ka; pts.push([cu + cr * Math.cos(a), cv + cr * Math.sin(a)]); }
  }
  return pts;
}
// kapalı yol boyunca dikdörtgen kesitli şerit (kayış, zincir). Yol (u=z, v=y), genişlik X'te.
function ribbon(path, x0, width, inner, outer) {
  const n = path.length, pos = [], idx = [];
  const nr = path.map((p, i) => {
    const a = path[(i - 1 + n) % n], b = path[(i + 1) % n];
    const tu = b[0] - a[0], tv = b[1] - a[1], l = Math.hypot(tu, tv);
    return [tv / l, -tu / l];
  });
  for (let i = 0; i < n; i++) {
    const [u, v] = path[i], [nu, nv] = nr[i];
    for (const [off, x] of [[inner, x0 - width / 2], [outer, x0 - width / 2], [outer, x0 + width / 2], [inner, x0 + width / 2]])
      pos.push(x, v + nv * off, u + nu * off);
  }
  for (let i = 0; i < n; i++) {
    const a = i * 4, b = ((i + 1) % n) * 4;
    for (let k = 0; k < 4; k++) {
      const k2 = (k + 1) % 4;
      idx.push(a + k, b + k, b + k2, a + k, b + k2, a + k2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

// ---- triger yerleşimi (temsili güzergâh, ölçüler doğrulanmış) ----
const rp = t => t * C.belt / TAU;                     // diş sayısından hatve yarıçapı
export const PULLEYS = {
  krankdisli: { u: 0, v: 0, r: rp(21) },               // 21 diş (0513 A9)
  pompadisli: { u: 0.150, v: 0.168, r: rp(22) },        // temsili
  gergi:      { u: 0.072, v: 0.322, r: 0.030 },         // Ø60
  kamdisli:   { u: C.camZex, v: C.camY, r: rp(42) },    // 42 diş (0805 E7)
  avara:      { u: -0.106, v: 0.238, r: 0.030 },        // Ø60
  supompasi:  { u: -0.090, v: 0.100, r: rp(19) },       // temsili
};
const BELT_ORDER = ['krankdisli', 'pompadisli', 'gergi', 'kamdisli', 'avara', 'supompasi'];
const beltCircles = () => BELT_ORDER.map(k => [PULLEYS[k].u, PULLEYS[k].v, PULLEYS[k].r]);

// ---- kam profili ----
const CAM = { base: 0.0175, lift: 0.0045, k: 1.45 };
function camR(phi) { // phi: burundan açı
  const a = Math.atan2(Math.sin(phi), Math.cos(phi)) * CAM.k;
  return CAM.base + (Math.abs(a) < PI / 2 ? CAM.lift * Math.cos(a) ** 2 : 0);
}
// supap olayları (krank derecesi, en yüksek kalkış): emme ÜÖN'den 110° sonra, egzoz 110° önce
function valveEvent(cyl, kind) { const f = C.firing[cyl]; return kind === 'in' ? f + 470 : f + 250; }
function lobeAngle(evDeg) { return PI - (evDeg * PI / 180) / 2; }
export function camLift(evDeg, theta) {
  const nose = lobeAngle(evDeg) + theta / 2;           // dünya açısı
  return camR(nose - PI) - CAM.base;
}

// ---- üreticiler: her biri (ctx) => Object3D; ctx.mat(renk, seçenek) parçaya kayıtlı malzeme verir ----
export const BUILD = {};

// Blok yüzey ayrıntıları (katalog çizimi D2F001C73A'ya göre): silindir şişkinlikleri, duvarı izleyen dikey kaburgalar,
// yatay kaburga, karter oturma rayı, göbek tapaları (6, Ø27), yağ filtresi ve su pompası bağlantı yüzeyleri,
// aksesuar braketi ve yağ çubuğu kılavuzu kulakları, şanzıman flanşında cıvata delikleri. Ölçüler temsili.
function blokDetay(g, m, mat) {
  const pm = mat('#8b9096', { roughness: 0.45, metalness: 0.6 });         // işlenmiş yüzey / tapa
  for (const sd of [1, -1]) {
    // silindir şişkinlikleri: dışa bakan yay parçası (içe taşmaz)
    for (const x of C.cylX) {
      const r = 0.051, zc = 0.062, al = Math.acos((0.104 - zc) / r), pts = [];
      for (let i = 0; i <= 20; i++) { const f = -al + 2 * al * i / 20; pts.push([x + r * Math.sin(f), sd * (zc + r * Math.cos(f))]); }
      mesh(extY(shapeXZ(sd > 0 ? pts : pts.slice().reverse()), 0.118, deck - 0.004 - 0.118, 0.002), m, g);
    }
    // dikey kaburgalar: yatak duvarlarının hizasında, dış profili izler
    const rib = [[0.105, 0.118], [0.113, 0.112], [0.124, 0.05], [0.141, 0.0], [0.141, -0.072], [0.132, -0.072], [0.132, 0.0], [0.117, 0.05], [0.106, 0.11]]
      .map(([z, y]) => [sd * z, y]);
    for (const x of C.mainX) mesh(extX(shapeZY(sd > 0 ? rib : rib.slice().reverse()), x - 0.0045, 0.009, 0.0015), m, g);
    // yatay kaburga (y ≈ 0,05) ve karter oturma rayı (y −0,075)
    mesh(box(2 * C.bx - 0.02, 0.007, 0.008, 0, 0.05, sd * 0.121), m, g);
    mesh(box(2 * C.bx, 0.008, 0.012, 0, -0.071, sd * 0.137), m, g);
    // göbek tapaları (Ø27) her silindirin altında, kaburgaların arasında
    for (const x of C.cylX) {
      mesh(cylZ(0.017, 0.109, 0.116, 24).translate(x, 0.085, 0).scale(1, 1, sd), m, g);               // tapa yuvası
      mesh(cylZ(0.0135, 0.116, 0.118, 24).translate(x, 0.085, 0).scale(1, 1, sd), pm, g);            // tapa
    }
  }
  // yağ filtresi gövdesi oturma yüzeyi (ön, x −0,08) — yagfiltresi parçasıyla aynı konum
  mesh(rbox(0.08, 0.085, 0.01, 0.006, -0.08, 0.02, 0.133), pm, g);
  for (const [dx, dy] of [[-0.03, 0.033], [0.03, 0.033], [-0.03, -0.033], [0.03, -0.033]])
    mesh(cylZ(0.0045, 0.138, 0.141).translate(-0.08 + dx, 0.02 + dy, 0), m, g);
  // su pompası oturma yüzeyi (triger ucu) — supompasi parçasının ekseninde
  { const P = PULLEYS.supompasi, f = mesh(earsX(0.047, 3, 0.011, -C.bx - 0.004, -C.bx, 0.3), pm, g); f.position.set(0, P.v, P.u); }
  // aksesuar braketi kulakları (ön, triger tarafı) ve yağ çubuğu kılavuz kulağı
  for (const [x, y, z0] of [[-0.175, 0.13, 0.109], [-0.175, -0.04, 0.133], [-0.12, -0.04, 0.133]]) {
    mesh(cylZ(0.011, z0 - 0.004, z0 + 0.012, 16).translate(x, y, 0), m, g);
    mesh(cylZ(0.0045, z0 + 0.012, z0 + 0.0135, 12).translate(x, y, 0), pm, g);
  }
  mesh(cylY(0.0095, -0.045, 0.03, 16).translate(0.155, 0, 0.142), m, g);
  mesh(box(0.012, 0.075, 0.012, 0.155, -0.0075, 0.134), m, g);
  // tabla üstünde yağ dönüş / su kanalı ağızları (çizimdeki 7 tapa yerleri)
  for (const x of [-0.186, 0.186]) for (const z of [0.092, -0.092]) mesh(cylY(0.0045, deck - 0.0006, deck, 12).translate(x, 0, z), pm, g);
}
BUILD.blok = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#5b6066', { roughness: 0.85, metalness: 0.3 });
  const outer = [[0.105, deck], [0.107, 0.12], [0.118, 0.05], [0.133, 0.0], [0.133, -0.075]];
  const inner = [[0.125, -0.075], [0.125, 0.0], [0.111, 0.045], [0.099, 0.11], [0.097, deck]];
  const wall = outer.concat(inner);
  mesh(extX(shapeZY(wall), -C.bx, 2 * C.bx), m, g);
  mesh(extX(shapeZY(wall.map(([z, y]) => [-z, y]).reverse()), -C.bx, 2 * C.bx), m, g);
  // tabla: 4 silindir deliği + 10 cıvata deliği
  const holes = C.cylX.map(x => holeXZ(x, 0, C.bore / 2));
  for (const x of C.mainX) for (const z of [0.075, -0.075]) holes.push(holeXZ(x, z, 0.0065));
  mesh(extY(shapeXZ([[-C.bx, -0.105], [C.bx, -0.105], [C.bx, 0.105], [-C.bx, 0.105]], holes), deck - 0.012, 0.012), m, g);
  // silindir gömlekleri (içi görünür)
  const liner = latheY([[C.bore / 2, 0.085], [0.0505, 0.085], [0.0505, deck - 0.012], [C.bore / 2, deck - 0.012], [C.bore / 2, 0.085]], 40);
  for (const x of C.cylX) { const l = mesh(liner, m, g); l.position.x = x; }
  // uç duvarlar
  const endP = [[-0.105, deck], [0.105, deck], [0.107, 0.12], [0.118, 0.05], [0.133, 0], [0.133, -0.075],
    [-0.133, -0.075], [-0.133, 0], [-0.118, 0.05], [-0.107, 0.12]];
  mesh(extX(shapeZY(endP, [holeZY(0, 0, 0.034)]), -C.bx, 0.012), m, g);
  mesh(extX(shapeZY(endP, [holeZY(0, 0, 0.048)]), C.bx - 0.012, 0.012), m, g);
  // şanzıman bağlantı flanşı
  const fl = [[-0.15, 0.17], [0.15, 0.17], [0.165, 0.1], [0.165, -0.06], [0.13, -0.105], [-0.13, -0.105], [-0.165, -0.06], [-0.165, 0.1]];
  const flH = [holeZY(0, 0, 0.052)];
  for (const [z, y] of [[-0.145, 0.15], [0.145, 0.15], [-0.155, 0.04], [0.155, 0.04], [-0.15, -0.06], [0.15, -0.06], [-0.1, -0.095], [0.1, -0.095]]) flH.push(holeZY(z, y, 0.0055));
  mesh(extX(shapeZY(fl, flH), C.bx, 0.012, 0.002), m, g);                                     // şanzıman cıvata delikleri
  // yatak duvarları (5)
  const bh = new THREE.Shape(); const r = 0.031;
  bh.moveTo(0.125, -0.075); bh.lineTo(0.085, -0.075); bh.lineTo(0.085, 0); bh.lineTo(r, 0);
  bh.absarc(0, 0, r, 0, PI, false); bh.lineTo(-0.085, 0); bh.lineTo(-0.085, -0.075); bh.lineTo(-0.125, -0.075);
  bh.lineTo(-0.125, 0.085); bh.lineTo(0.125, 0.085); bh.lineTo(0.125, -0.075);
  for (const x of C.mainX) mesh(extX(bh, x - 0.011, 0.022), m, g);
  blokDetay(g, m, mat);
  return g;
};

BUILD.kepler = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#7a8087', { roughness: 0.7, metalness: 0.4 });
  const s = new THREE.Shape(); const r = 0.031;
  s.moveTo(-0.06, 0); s.lineTo(-r, 0); s.absarc(0, 0, r, PI, TAU, false); s.lineTo(0.06, 0);
  s.lineTo(0.06, -0.032); s.lineTo(0.05, -0.042); s.lineTo(-0.05, -0.042); s.lineTo(-0.06, -0.032); s.lineTo(-0.06, 0);
  for (const x of C.mainX) mesh(extX(s, x - 0.011, 0.022, 0.001), m, g);
  return g;
};

BUILD.kepcivata = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b9ad86', { roughness: 0.45, metalness: 0.7 });
  const geo = boltGeo(0.0095, 0.006, 0.081);
  for (const x of C.mainX) for (const z of [0.045, -0.045]) {
    const b = mesh(geo, m, g); b.rotation.x = PI; b.position.set(x, -0.042, z);
  }
  return g;
};
// cıvata: altı köşe baş (yukarı +Y) + gövde aşağı
function boltGeo(rHead, rShank, len) {
  const head = new THREE.CylinderGeometry(rHead, rHead, rHead * 0.9, 6); head.translate(0, rHead * 0.45, 0);
  const sh = new THREE.CylinderGeometry(rShank, rShank, len, 12); sh.translate(0, -len / 2, 0);
  const wash = new THREE.CylinderGeometry(rHead * 1.25, rHead * 1.25, 0.0015, 18); wash.translate(0, 0.0007, 0);
  return mergeGeos([head, sh, wash]);
}
function mergeGeos(list) {
  // basit birleştirme (aynı öznitelikler)
  const geos = list.map(g => g.index ? g.toNonIndexed() : g);
  const pos = [], nor = [];
  for (const g of geos) { pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return out;
}

BUILD.karter = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8f969e', { roughness: 0.6, metalness: 0.5 });
  const prof = [[-0.212, -0.081], [0.212, -0.081], [0.212, -0.205], [0.2, -0.218], [-0.008, -0.218], [-0.05, -0.135],
    [-0.2, -0.135], [-0.212, -0.123]];
  mesh(extZ(prof, -0.118, 0.236, 0.008), m, g);
  mesh(box(0.432, 0.006, 0.27, 0, -0.078, 0), m, g);                       // flanş
  const plug = cylY(0.009, -0.231, -0.219, 6); plug.translate(0.12, 0, 0.04); mesh(plug, m, g);
  return g;
};

// Silindir kapağı ayrıntıları — katalog çizimi D2F002A72A ("A"): ön yüzde silindir başına iki yuvarlak emme kanalı
// çıkıntısı, alt kenarda döküm dudağı, içte kapak cıvatası kuyuları, arka yüzde manifold saplamaları ve somunları,
// arka üstte döküm kaburgaları, uç duvarlarda tapalar (5, 7), şanzıman ucunda su çıkışı yüzeyi ve kaldırma kulağı.
// Ana ölçüler, delikler ve komşu parçaların konumları değişmedi; ayrıntıların ölçüleri temsili.
function detayKafa(g, m, mat, hb, ht) {
  const st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 }), dk = mat('#7d848b', { roughness: 0.65, metalness: 0.4 });
  const zF = 0.112, zR = -0.112;
  // ön yüz: emme kanalı çıkıntıları (yarım silindir + kubbe üst), yakıt rayının altında kalır
  for (const x of C.cylX) for (const dx of [-0.018, 0.018]) {
    const y0 = hb + 0.012, y1 = 0.322, r = 0.0135;
    const c = new THREE.CylinderGeometry(r, r, y1 - y0, 20); c.translate(0, (y0 + y1) / 2, 0); c.scale(1, 1, 0.55); c.translate(x + dx, 0, zF);
    mesh(c, m, g);
    const d = new THREE.SphereGeometry(r, 20, 10, 0, TAU, 0, PI / 2); d.scale(1, 0.7, 0.55); d.translate(x + dx, y1, zF); mesh(d, m, g);
  }
  // alt kenar dudağı (conta yüzeyinde hafif taşan döküm kenar)
  mesh(rbox(2 * C.bx, 0.009, 0.232, 0.003, 0, hb + 0.0045, 0), m, g);
  // içte kapak cıvatası kuyuları (cıvata başları y 0.318'de)
  const well = latheY([[0.0075, hb + 0.022], [0.0125, hb + 0.022], [0.0125, 0.312], [0.0105, 0.317], [0.0075, 0.317]], 18);
  for (const x of C.mainX) for (const z of [0.075, -0.075]) mesh(well.clone().translate(x, 0, z), m, g);
  // arka yüz: manifold saplamaları + somunları (manifold flanşı z −0.134…−0.124)
  const PY = hb + 0.055;
  for (const x of [-0.186, -0.093, 0, 0.093, 0.186]) for (const dy of [-0.028, 0.028]) {
    mesh(cylZ(0.004, -0.142, zR - 0.012), st, g).position.set(x, PY + dy, 0);
    const n = new THREE.CylinderGeometry(0.0065, 0.0065, 0.006, 6); n.rotateX(PI / 2); n.translate(x, PY + dy, -0.137); mesh(n, st, g);
  }
  // arka üst: flanşın üstünde döküm kaburgaları
  for (const x of C.mainX) mesh(rbox(0.008, 0.03, 0.006, 0.002, x, 0.352, zR - 0.003), m, g);
  // uç duvar tapaları (çizimde 5 ve 7)
  const plug = (x, y, z, r, sx) => { const p = cylX(r, 0, 0.0016, 20); p.translate(x - (sx < 0 ? 0.0016 : 0), y, z); mesh(p, dk, g); };
  for (const sx of [1, -1]) { plug(sx * C.bx, 0.29, -0.065, 0.011, sx); plug(sx * C.bx, 0.255, 0.07, 0.006, sx); }
  // şanzıman ucu: su çıkış gövdesinin oturduğu yüzey (sucikis bu yüzeye bağlanır)
  mesh(rbox(0.004, 0.054, 0.092, 0.003, C.bx + 0.002, 0.267, 0.0), m, g);
  // şanzıman ucu: kaldırma kulağı (ön üst köşe)
  const ear = new THREE.Shape(); ear.moveTo(-0.018, 0); ear.lineTo(0.018, 0); ear.lineTo(0.012, 0.03); ear.absarc(0, 0.03, 0.012, 0, PI, false); ear.lineTo(-0.018, 0);
  const h = new THREE.Path(); h.absarc(0, 0.03, 0.0055, 0, TAU, true); ear.holes.push(h);
  const eg = new THREE.ExtrudeGeometry(ear, { depth: 0.006, bevelEnabled: false, curveSegments: 16 });
  eg.rotateY(PI / 2); eg.translate(C.bx, ht - 0.028, 0.088); mesh(eg, m, g);
}

BUILD.kafa = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#a9b0b8', { roughness: 0.6, metalness: 0.4 });
  const hb = C.headBot, ht = C.headTop;
  const prof = [[-0.11, hb], [0.11, hb], [0.112, hb + 0.014], [0.112, ht - 0.016], [0.104, ht], [-0.104, ht],
    [-0.112, ht - 0.016], [-0.112, hb + 0.014]];
  // içi görünsün diye ortası boş kafa: alt plaka + yan duvarlar + uç duvarlar
  mesh(extY(shapeXZ([[-C.bx, -0.11], [C.bx, -0.11], [C.bx, 0.11], [-C.bx, 0.11]],
    C.cylX.map(x => holeXZ(x, 0, 0.012))), hb, 0.022), m, g);
  const side = s => [[s * 0.112, hb], [s * 0.112, ht - 0.016], [s * 0.104, ht], [s * 0.092, ht], [s * 0.092, hb]];
  mesh(extX(shapeZY(side(1)), -C.bx, 2 * C.bx), m, g);
  mesh(extX(shapeZY(side(-1).reverse()), -C.bx, 2 * C.bx), m, g);
  mesh(extX(shapeZY(prof), -C.bx, 0.012), m, g);
  mesh(extX(shapeZY(prof), C.bx - 0.012, 0.012), m, g);
  // supap yuvaları arası enine duvarlar (yatak altları)
  for (const x of C.mainX) mesh(box(0.012, 0.05, 0.184, x, ht - 0.025, 0), m, g);
  // egzoz kanal flanşları (arka) ve manifold yüzeyi
  for (const x of C.cylX) mesh(new THREE.BoxGeometry(0.036, 0.028, 0.012).translate(x, hb + 0.055, -0.118), m, g);
  mesh(box(0.42, 0.05, 0.006, 0, hb + 0.055, -0.113), m, g);
  // enjektör kuyuları (üstte yaka)
  for (const x of C.cylX) {
    mesh(latheY([[0.008, hb + 0.02], [0.0115, hb + 0.02], [0.0115, ht + 0.026], [0.0135, ht + 0.026], [0.0135, ht + 0.03], [0.008, ht + 0.03], [0.008, hb + 0.02]], 20)
      .translate(x, 0, 0), m, g);
  }
  detayKafa(g, m, mat, hb, ht);
  return g;
};

BUILD.conta = ({ mat }) => {
  const m = mat('#3b3f45', { roughness: 0.4, metalness: 0.6 });
  const holes = C.cylX.map(x => holeXZ(x, 0, C.bore / 2 + 0.001));
  for (const x of C.mainX) for (const z of [0.075, -0.075]) holes.push(holeXZ(x, z, 0.007));
  return mesh(extY(shapeXZ([[-C.bx, -0.106], [C.bx, -0.106], [C.bx, 0.106], [-C.bx, 0.106]], holes), C.deck, 0.0013), m);
};

BUILD.kamyatagi = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#aeb4bb', { roughness: 0.55, metalness: 0.45 });
  const ht = C.headTop, t = C.carTop;
  // çerçeve + yatak köprüleri (içindeki eksantrikler görünsün)
  const r = 0.0145, dy = C.camY - ht, dx = Math.sqrt(r * r - dy * dy), e = Math.asin(dy / r);
  const s = new THREE.Shape(); s.moveTo(-0.098, ht);
  for (const c of [-C.camZin, -C.camZex].sort((a, b) => a - b)) { s.lineTo(c - dx, ht); s.absarc(c, C.camY, r, PI + e, -e, true); }
  s.lineTo(0.098, ht); s.lineTo(0.098, t - 0.01); s.lineTo(0.09, t); s.lineTo(-0.09, t); s.lineTo(-0.098, t - 0.01); s.lineTo(-0.098, ht);
  for (const x of [...C.mainX, -0.209, 0.207]) mesh(extX(s, x - 0.008, 0.016), m, g);
  for (const sd of [1, -1]) mesh(box(0.43, t - ht, 0.01, 0, (t + ht) / 2, sd * 0.093), m, g);
  return g;
};

BUILD.kapak = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#33373c', { roughness: 0.7, metalness: 0.15 });   // videoda siyah plastik
  const b = C.carTop, t = C.covTop;
  const prof = [[-0.092, b], [0.092, b], [0.092, b + 0.025], [0.08, t - 0.01], [0.05, t], [-0.05, t], [-0.08, t - 0.01], [-0.092, b + 0.025]];
  mesh(extX(shapeZY(prof), -0.205, 0.41, 0.004), m, g);
  // emme odası (ön tarafta boylamasına) ve giriş dirseği
  mesh(cylX(0.03, -0.17, 0.17, 28).translate(0, b + 0.028, 0.098), m, g);
  for (const x of [-0.17, 0.17]) mesh(new THREE.SphereGeometry(0.03, 20, 12).scale(0.5, 1, 1).translate(x, b + 0.028, 0.098), m, g);
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.15, b + 0.028, 0.098), new THREE.Vector3(0.2, b + 0.035, 0.11),
    new THREE.Vector3(0.23, b + 0.045, 0.17), new THREE.Vector3(0.235, b + 0.05, 0.215)]);
  mesh(new THREE.TubeGeometry(curve, 24, 0.028, 20), m, g);
  for (const x of C.cylX) mesh(box(0.03, 0.03, 0.03, x, b + 0.012, 0.085), m, g);           // emme ağızları
  mesh(cylY(0.02, t - 0.012, t + 0.022, 24).translate(0.19, 0, 0.045), m, g);               // yağ doldurma (videodan: ön, şanzıman tarafı)
  mesh(cylY(0.026, t + 0.022, t + 0.034, 24).translate(0.19, 0, 0.045), mat('#25282c'), g);
  return g;
};

BUILD.motorkapagi = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2b2e33', { roughness: 0.75, metalness: 0.1 });
  const y0 = C.covTop + 0.022;
  const top = [[-0.2, -0.085], [-0.15, -0.115], [0.17, -0.115], [0.225, -0.07], [0.225, 0.12], [0.18, 0.15], [-0.15, 0.15], [-0.2, 0.1]];
  mesh(extY(shapeXZ(top), y0, 0.022, 0.012), m, g);
  for (let i = 0; i < 4; i++) {
    const r = mesh(new THREE.BoxGeometry(0.035, 0.014, 0.2), m, g);
    r.position.set(-0.11 + i * 0.075, y0 + 0.038, 0.02); r.rotation.y = 0.35;
  }
  mesh(box(0.11, 0.008, 0.045, 0.1, y0 + 0.036, -0.075), mat('#6d737a', { roughness: 0.4, metalness: 0.7 }), g); // HDi plakası
  return g;
};

// ---- krank mekanizması (hareketli) ----
BUILD.krank = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#c4bfb5', { roughness: 0.35, metalness: 0.8 });
  for (const x of C.mainX) mesh(cylX(0.030, x - 0.012, x + 0.012), m, g);
  const pinUp = [1, -1, -1, 1];          // 1 ve 4 yukarı, 2 ve 3 aşağı
  C.cylX.forEach((x, i) => {
    mesh(cylX(0.025, x - 0.013, x + 0.013).translate(0, pinUp[i] * C.R, 0), m, g);
    for (const side of [-1, 1]) {
      const mx = x + side * 0.0465;
      const a = side < 0 ? mx + 0.012 : x + 0.013, b = side < 0 ? x - 0.013 : mx - 0.012;
      const py = pinUp[i] * C.R;
      const pts = [...circlePts(0, py, 0.034, 20), ...circlePts(0, 0, 0.036, 20),
        ...circlePts(0, 0, 0.074, 16, (py > 0 ? -PI / 2 : PI / 2) - 1.1, (py > 0 ? -PI / 2 : PI / 2) + 1.1)];
      mesh(extX(shapeZY(hull(pts)), a, b - a, 0.0015), m, g);
    }
  });
  mesh(cylX(0.021, -0.30, -0.198), m, g);                 // ön uç
  mesh(cylX(0.047, 0.198, 0.233), m, g);                  // arka flanş
  mesh(gearX(18, 0.0155, 0.0175, -0.207, 0.009), m, g);   // yağ pompası dişlisi (18 diş)
  g.userData.anim = th => { g.rotation.x = th; };
  return g;
};

function pistonGeo() {
  const h = C.compH, R = C.bore / 2 - 0.0002;
  const pts = [[0, 0.012], [0.035, 0.009], [0.035, -0.033], [R, -0.033]];
  let y = 0.021;
  pts.push([R, y]);
  for (let i = 0; i < 3; i++) { pts.push([R - 0.002, y], [R - 0.002, y + 0.0025], [R, y + 0.0025]); y += 0.007; pts.push([R, y]); }
  pts.push([R, h], [0.023, h], [0.025, h - 0.006], [0.022, h - 0.013], [0.012, h - 0.018], [0, h - 0.015]);
  return latheY(pts, 48);
}
// krank açısına göre piston pimi yüksekliği ve biyel açısı
function slider(th) {
  const s = Math.sin(th), c = Math.cos(th);
  const yp = C.R * c + Math.sqrt(C.L * C.L - (C.R * s) ** 2);
  return { yp, pinY: C.R * c, pinZ: C.R * s, ang: Math.atan2(-C.R * s, yp - C.R * c) };
}
const cylTheta = (th, i) => th + ([0, PI, PI, 0][i]);

BUILD.pistonlar = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#d3d6da', { roughness: 0.4, metalness: 0.6 });
  const pg = pistonGeo(), pin = cylX(0.014, -0.031, 0.031, 20);
  const ps = C.cylX.map(x => { const p = new THREE.Group(); mesh(pg, m, p); mesh(pin, m, p); p.position.x = x; g.add(p); return p; });
  g.userData.anim = th => ps.forEach((p, i) => { p.position.y = slider(cylTheta(th, i)).yp; });
  return g;
};

BUILD.segmanlar = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#55595e', { roughness: 0.35, metalness: 0.85 });
  const ring = new THREE.TorusGeometry(C.bore / 2 - 0.0012, 0.0011, 6, 48); ring.rotateX(PI / 2);
  const ps = C.cylX.map(x => {
    const p = new THREE.Group(); p.position.x = x;
    for (let k = 0; k < 3; k++) { const r = mesh(ring, m, p); r.position.y = 0.02225 + k * 0.007; }
    g.add(p); return p;
  });
  g.userData.anim = th => ps.forEach((p, i) => { p.position.y = slider(cylTheta(th, i)).yp; });
  return g;
};

function rodShape() {
  const s = new THREE.Shape(), L = C.L;
  s.moveTo(0.0105, L - 0.018);
  s.absarc(0, L, 0.0215, -0.5, PI + 0.5, false);
  s.lineTo(-0.0105, L - 0.018);
  s.lineTo(-0.0135, 0.05); s.lineTo(-0.045, 0.012); s.lineTo(-0.045, -0.012);
  s.absarc(0, 0, 0.0475, PI + 0.26, TAU - 0.26, false);
  s.lineTo(0.045, 0.012); s.lineTo(0.0135, 0.05); s.lineTo(0.0105, L - 0.018);
  s.holes.push(circHole(0, 0, 0.0268), circHole(0, L, 0.0145));
  return s;
}
function placeRod(o, th, x) {
  const k = slider(th);
  o.position.set(x, k.pinY, k.pinZ);
  o.rotation.x = k.ang;
}
BUILD.biyeller = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#99a0a7', { roughness: 0.45, metalness: 0.75 });
  const geo = new THREE.ExtrudeGeometry(rodShape(), { depth: 0.022, bevelEnabled: true, bevelThickness: 0.001, bevelSize: 0.001, bevelSegments: 1, curveSegments: 18 });
  geo.translate(0, 0, -0.011); geo.rotateY(PI / 2);
  const rods = C.cylX.map(x => { const r = mesh(geo, m, g); r.userData.x = x; return r; });
  g.userData.anim = th => rods.forEach((r, i) => placeRod(r, cylTheta(th, i), r.userData.x));
  return g;
};
BUILD.biyelcivata = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b9ad86', { roughness: 0.45, metalness: 0.7 });
  const geo = boltGeo(0.0072, 0.0045, 0.05);
  const sets = C.cylX.map(x => {
    const s = new THREE.Group(); s.userData.x = x;
    for (const z of [0.033, -0.033]) { const b = mesh(geo, m, s); b.rotation.x = PI; b.position.set(0, -0.028, z); }
    g.add(s); return s;
  });
  g.userData.anim = th => sets.forEach((s, i) => placeRod(s, cylTheta(th, i), s.userData.x));
  return g;
};

BUILD.krankdisli = ({ mat }) => {
  const m = mat('#9aa0a6', { roughness: 0.4, metalness: 0.8 }), r = PULLEYS.krankdisli.r;
  const o = mesh(gearX(21, r - 0.0032, r - 0.0006, C.tX, 0.0285, [circHole(0, 0, 0.021)]), m);
  o.userData.anim = th => { o.rotation.x = th; }; return o;
};
BUILD.hedef = ({ mat }) => {
  const m = mat('#8b9096', { roughness: 0.4, metalness: 0.8 });
  const o = mesh(gearX(60, 0.046, 0.05, -0.2575, 0.0098, [circHole(0, 0, 0.021)], 2), m);
  o.userData.anim = th => { o.rotation.x = th; }; return o;
};
BUILD.kasnak = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#5d6268', { roughness: 0.6, metalness: 0.5 });
  const pts = [[0.021, -0.016], [0.034, -0.016], [0.034, -0.004], [0.06, -0.004], [0.06, -0.0125]];
  const n = 12;
  for (let i = 0; i <= n; i++) pts.push([i % 2 ? 0.0685 : 0.072, -0.0125 + 0.025 * i / n]);
  pts.push([0.06, 0.0125], [0.06, 0.004], [0.034, 0.004], [0.034, 0.012], [0.021, 0.012], [0.021, -0.016]);
  mesh(latheX(pts, 56).translate(-0.282, 0, 0), m, g);
  mesh(boltGeo(0.011, 0.007, 0.07).rotateZ(PI / 2).translate(-0.299, 0, 0), mat('#b9ad86', { metalness: 0.7, roughness: 0.4 }), g);
  g.userData.anim = th => { g.rotation.x = th; }; return g;
};
BUILD.flexplate = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#7c8288', { roughness: 0.55, metalness: 0.6 });
  mesh(latheX([[0.03, -0.0012], [0.138, -0.0012], [0.138, 0.0012], [0.03, 0.0012], [0.03, -0.0012]], 64).translate(0.234, 0, 0), m, g);
  mesh(gearX(135, 0.141, 0.1455, 0.238, 0.011, [circHole(0, 0, 0.136)]), m, g);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8; mesh(cylX(0.006, 0.232, 0.238, 6).translate(0, 0.037 * Math.cos(a), 0.037 * Math.sin(a)), m, g); }
  g.userData.anim = th => { g.rotation.x = th; }; return g;
};

// ---- supap mekanizması ----
const VALVES = [], VZ = 0.0145;   // { x, z, kind, cyl, ev }
C.cylX.forEach((x, cyl) => {
  for (const dx of [-0.0165, 0.0165]) {
    VALVES.push({ x: x + dx, z: VZ, kind: 'in', cyl, ev: valveEvent(cyl, 'in') });
    VALVES.push({ x: x + dx, z: -VZ, kind: 'ex', cyl, ev: valveEvent(cyl, 'ex') });
  }
});
const vBase = C.headBot + 0.0014, vTip = vBase + 0.105, RATIO = 2.0;
const valveLift = (v, th) => RATIO * camLift(v.ev, th);

function valveGeo(rHead) {
  return latheY([[0, 0], [rHead, 0], [rHead, 0.0018], [rHead - 0.002, 0.004], [0.0045, 0.012], [0.003, 0.02],
    [0.003, 0.105], [0, 0.105]], 28);
}
function buildValves(kind, color) {
  return ({ mat }) => {
    const g = new THREE.Group(), m = mat(color, { roughness: 0.3, metalness: 0.85 });
    const geo = valveGeo(kind === 'in' ? 0.015 : 0.0125);
    const vs = VALVES.filter(v => v.kind === kind).map(v => { const o = mesh(geo, m, g); o.position.set(v.x, vBase, v.z); o.userData.v = v; return o; });
    g.userData.anim = th => vs.forEach(o => { o.position.y = vBase - valveLift(o.userData.v, th); });
    return g;
  };
}
BUILD.emmesupap = buildValves('in', '#d9d9d6');
BUILD.egzozsupap = buildValves('ex', '#c9b9a6');

BUILD.yaylar = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#4f8fbf', { roughness: 0.4, metalness: 0.6 });
  const H = 0.038, turns = 6.5, rr = 0.0098;
  const pts = Array.from({ length: 121 }, (_, i) => { const t = i / 120; return new THREE.Vector3(rr * Math.cos(t * turns * TAU), t * H, rr * Math.sin(t * turns * TAU)); });
  const spring = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.0016, 6);
  const ret = latheY([[0.003, 0], [0.0105, 0], [0.0105, 0.002], [0.006, 0.006], [0.003, 0.006], [0.003, 0]], 20);
  const items = VALVES.map(v => {
    const s = mesh(spring, m, g); s.position.set(v.x, 0.300, v.z);
    const r = mesh(ret, m, g); r.position.set(v.x, 0.300 + H, v.z);
    return { s, r, v };
  });
  g.userData.anim = th => items.forEach(({ s, r, v }) => {
    const l = valveLift(v, th); s.scale.y = (H - l) / H; r.position.y = 0.300 + H - l;
  });
  return g;
};

const ADJ_Z = 0.055;
BUILD.itici = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b5b9bd', { roughness: 0.35, metalness: 0.8 });
  const geo = latheY([[0, 0], [0.006, 0], [0.006, 0.03], [0.004, 0.0315], [0.0035, 0.0329], [0, 0.0329]], 20);
  for (const v of VALVES) { const o = mesh(geo, m, g); o.position.set(v.x, vTip - 0.0329 + 0.001, Math.sign(v.z) * ADJ_Z); }
  return g;
};
BUILD.kulbutor = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8c9298', { roughness: 0.45, metalness: 0.75 });
  // yan profil (z, y): ayarlayıcı ucundan supap ucuna; pivot ayarlayıcı topunda
  const len = ADJ_Z - VZ;
  const prof = [[0, 0.002], [0, 0.009], [len * 0.35, 0.0105], [len * 0.65, 0.0105], [len, 0.009], [len + 0.004, 0.006],
    [len + 0.004, 0.002], [len * 0.65, -0.001], [len * 0.35, -0.001]];
  const fingerGeo = new THREE.ExtrudeGeometry(new THREE.Shape(prof.map(([u, y]) => v2(-u, y))),
    { depth: 0.0105, bevelEnabled: false });
  fingerGeo.translate(0, 0, -0.00525); fingerGeo.rotateY(PI / 2);
  const roller = cylX(0.0085, -0.004, 0.004, 18).translate(0, 0.003, 0);
  const items = VALVES.map(v => {
    const s = Math.sign(v.z), f = new THREE.Group();
    f.position.set(v.x, vTip, s * ADJ_Z);
    const fm = mesh(fingerGeo, m, f); fm.scale.z = -s;          // supaba doğru uzansın
    const rl = mesh(roller.clone().translate(0, 0, -s * len * 0.5), m, f);
    g.add(f); return { f, v, s };
  });
  g.userData.anim = th => items.forEach(({ f, v, s }) => { f.rotation.x = s * Math.asin(Math.min(0.5, valveLift(v, th) / len)) * -1; });
  return g;
};

BUILD.kamlar = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#c9c2b2', { roughness: 0.35, metalness: 0.8 });
  const lobePts = Array.from({ length: 72 }, (_, i) => { const a = i * TAU / 72; const r = camR(a); return v2(r * Math.cos(a), r * Math.sin(a)); });
  const lobeGeo = new THREE.ExtrudeGeometry(new THREE.Shape(lobePts), { depth: 0.012, bevelEnabled: false });
  lobeGeo.translate(0, 0, -0.006); lobeGeo.rotateZ(PI / 2); lobeGeo.rotateY(PI / 2);   // burun yerel +Y
  // lobe yerel açısı: şekil +X'te (yerel) burun; döndürme X ekseni etrafında
  const cams = [];
  for (const kind of ['in', 'ex']) {
    const c = new THREE.Group(); c.position.set(0, C.camY, kind === 'in' ? C.camZin : C.camZex);
    const x0 = kind === 'ex' ? -0.25 : -0.212;
    mesh(cylX(0.0115, x0, 0.205, 20), m, c);
    for (const x of [...C.mainX, -0.209]) mesh(cylX(0.0135, x - 0.008, x + 0.008, 24), m, c);
    for (const v of VALVES.filter(v => v.kind === kind)) {
      const l = mesh(lobeGeo, m, c); l.position.x = v.x;
      // yerel +Y'den +Z'ye ölçülen açı: şekilde burun (şeklin +x'i) dünya +Y'ye denk → döndürme = lobeAngle
      l.rotation.x = lobeAngle(v.ev);
    }
    g.add(c); cams.push(c);
  }
  g.userData.anim = th => cams.forEach(c => { c.rotation.x = th / 2; });
  return g;
};

BUILD.kamzincir = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#4a4f55', { roughness: 0.5, metalness: 0.8 });
  const x = -0.195;
  const path = beltPath([[C.camZex, C.camY, 0.022], [C.camZin, C.camY, 0.022]], 0.003);
  mesh(ribbon(path, x, 0.009, -0.002, 0.004), m, g);
  const sprockets = [C.camZin, C.camZex].map(z => {
    const s = mesh(gearX(22, 0.0195, 0.0225, x, 0.007), m, g); s.position.set(0, C.camY, z); return s;
  });
  mesh(box(0.008, 0.006, 0.05, x, C.camY + 0.027, 0), mat('#2f3236'), g);   // kızak
  g.userData.anim = th => sprockets.forEach(s => { s.rotation.x = th / 2; });
  return g;
};

// ---- triger ----
BUILD.kayis = ({ mat }) => {
  const m = mat('#1e2023', { roughness: 0.85, metalness: 0.05 });
  return mesh(ribbon(beltPath(beltCircles(), 0.003), C.tX, 0.0254, -0.0018, 0.0032), m);
};
function toothedPulley(key, teeth, width, holes = []) {
  return ({ mat }) => {
    const P = PULLEYS[key], m = mat('#9ba1a7', { roughness: 0.4, metalness: 0.8 });
    const o = mesh(gearX(teeth, P.r - 0.0034, P.r - 0.0006, C.tX, width, holes));
    o.material = m; o.position.set(0, P.v, P.u);
    const ratio = PULLEYS.krankdisli.r / P.r;
    o.userData.anim = th => { o.rotation.x = th * ratio; };
    return o;
  };
}
BUILD.kamdisli = toothedPulley('kamdisli', 42, 0.027,
  [...Array(5)].map((_, i) => circHole(0.037 * Math.cos(i * TAU / 5), 0.037 * Math.sin(i * TAU / 5), 0.012)).concat([circHole(0, 0, 0.012)]));
BUILD.pompadisli = toothedPulley('pompadisli', 22, 0.027, [circHole(0, 0, 0.01)]);
function roller(key, color) {
  return ({ mat }) => {
    const P = PULLEYS[key], g = new THREE.Group(), m = mat(color, { roughness: 0.35, metalness: 0.7 });
    const w = 0.0135;
    mesh(latheX([[0.008, -w], [P.r - 0.003, -w], [P.r, -w + 0.002], [P.r, w - 0.002], [P.r - 0.003, w], [0.008, w], [0.008, -w]], 40), m, g);
    if (key === 'gergi') mesh(box(0.006, 0.05, 0.022, 0.016, -0.018, 0.006), mat('#3a3e43'), g);   // eksantrik kol
    g.position.set(C.tX, P.v, P.u);
    const ratio = PULLEYS.krankdisli.r / P.r;
    g.userData.anim = th => { g.children[0].rotation.x = th * ratio; };
    return g;
  };
}
BUILD.gergi = roller('gergi', '#c9ccd0');
BUILD.avara = roller('avara', '#c9ccd0');

BUILD.kapaklar = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#3a3f46', { roughness: 0.8, metalness: 0.05, kabuk: 0.22 });
  const pts = hull(beltCircles().flatMap(([u, v, r]) => circlePts(u, v, r + 0.022, 20)));
  mesh(extX(shapeZY(pts, [holeZY(0, 0, 0.026)]), C.tX - 0.03, 0.003), m, g);       // ön yüz
  const inner = hull(beltCircles().flatMap(([u, v, r]) => circlePts(u, v, r + 0.019, 20)));
  const ring = shapeZY(pts, [new THREE.Path(inner.map(([z, y]) => v2(-z, y)).reverse())]);
  mesh(extX(ring, C.tX - 0.03, 0.048), m, g);                                         // yan duvar
  mesh(box(0.046, 0.004, 0.24, C.tX - 0.004, 0.205, 0.0), mat('#15171a', { kabuk: 0.5 }), g); // üst/alt kapak birleşimi
  return g;
};

BUILD.supompasi = ({ mat }) => {
  const g = new THREE.Group(), P = PULLEYS.supompasi, m = mat('#a3a9af', { roughness: 0.5, metalness: 0.6 });
  mesh(latheX([[0, -0.008], [0.045, -0.008], [0.045, 0.004], [0, 0.004]], 36).translate(-0.211, P.v, P.u), m, g);
  const pul = mesh(gearX(19, P.r - 0.0034, P.r - 0.0006, C.tX, 0.027, [circHole(0, 0, 0.008)]), mat('#9ba1a7', { roughness: 0.4, metalness: 0.8 }), g);
  pul.position.set(0, P.v, P.u);
  const ratio = PULLEYS.krankdisli.r / P.r;
  g.userData.anim = th => { pul.rotation.x = th * ratio; };
  return g;
};

BUILD.kafacivata = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b9ad86', { roughness: 0.45, metalness: 0.7 });
  const geo = boltGeo(0.0095, 0.006, 0.126);
  for (const x of C.mainX) for (const z of [0.075, -0.075]) { const b = mesh(geo, m, g); b.position.set(x, 0.318, z); }
  return g;
};


// =====================================================================
// İkinci dalga: hava/turbo, egzoz/FAP, EGR, yakıt (konumlar temsili)
// =====================================================================
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function tube(pts, r, rs = 12) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal');
  return new THREE.TubeGeometry(c, Math.max(24, pts.length * 14), r, rs, false);
}
// iki nokta arasında döndürülmüş kap (katalizör, soğutucu)
function canBetween(p0, p1, r, neck, ribs = 0) {
  const a = V(...p0), b = V(...p1), L = a.distanceTo(b);
  const pts = [[0, 0], [neck, 0], [neck, 0.015], [r, Math.min(0.05, L * 0.2)]];
  if (ribs) for (let i = 1; i <= ribs; i++) { const y = L * i / (ribs + 1); pts.push([r, y - 0.004], [r + 0.003, y - 0.002], [r + 0.003, y + 0.002], [r, y + 0.004]); }
  pts.push([r, L - Math.min(0.05, L * 0.2)], [neck, L - 0.015], [neck, L], [0, L]);
  const g = latheY(pts, 36);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()));
  g.translate(a.x, a.y, a.z); return g;
}
function rbox(sx, sy, sz, r, x, y, z) { const g = new RoundedBoxGeometry(sx, sy, sz, 3, r); g.translate(x, y, z); return g; }
// salyangoz gövde: (z, y) düzleminde spiral + teğet ağız, X boyunca kalınlık w; merkez (0,0)
function volute(r0, r1, bore, w, L, mirror) {
  const pts = [], a0 = 0.25, rr = t => r0 + (r1 - r0) * t / TAU;
  for (let i = 0; i <= 64; i++) { const t = a0 + (TAU - a0) * i / 64; pts.push([rr(t) * Math.cos(t), rr(t) * Math.sin(t)]); }
  const rL = rr(a0) * Math.cos(a0);
  pts.push([r1, L], [rL, L]);
  const m = mirror ? -1 : 1;
  const s = new THREE.Shape(pts.map(([x, y]) => v2(m * x, y)));
  s.holes.push(circHole(0, 0, bore));
  return extX(s, -w / 2, w, 0.006);
}
const TB = { x: 0.06, y: 0.185, z: -0.245 };     // turbo yatak gövdesi ortası x≈0.07 (temsili)
const COMP_IN = [0.178, TB.y, TB.z], COMP_OUT = [0.113, TB.y - 0.062, TB.z + 0.056];
const DOSER = [0.235, C.carTop + 0.05, 0.24];
const ICP = { x: 0.58, y: -0.02, z: 0.54 };      // intercooler merkezi (temsili)
const AB = { x: 0.52, y: 0.34, z: 0.0 };         // hava kutusu merkezi (temsili)
const FLOOR = -0.22;                              // araç tabanı (motor çerçevesinde, temsili)

// Salyangoz: (z, y) düzleminde büyüyen spiral boyunca dairesel kesit + teğet ağız. dir: +1 saat yönü tersi, -1 saat yönü.
// tEnd: ağzın başladığı açı; Rc0→Rc1 merkez yarıçapı, rs0→rs1 kesit yarıçapı, L: teğet ağız boyu.
function scrollGeo(Rc0, Rc1, rs0, rs1, tEnd, dir, L, sweep = 5.7, n = 72, m = 20) {
  const P = [], idx = [];
  const ring = (cz, cy, uz, uy, tz, ty, r) => {             // u: radyal, t: ilerleme yönü; kesit u-x düzleminde
    for (let j = 0; j <= m; j++) { const f = j / m * TAU; P.push(Math.sin(f) * r, cy + uy * Math.cos(f) * r, cz + uz * Math.cos(f) * r); }
  };
  let k = 0;
  for (let i = 0; i <= n; i++, k++) {
    const q = i / n, t = tEnd - dir * sweep * (1 - q), Rc = Rc0 + (Rc1 - Rc0) * q, r = rs0 + (rs1 - rs0) * Math.pow(q, 0.8);
    ring(Rc * Math.cos(t), Rc * Math.sin(t), Math.cos(t), Math.sin(t), 0, 0, r);
  }
  const vz = -dir * Math.sin(tEnd), vy = dir * Math.cos(tEnd), ez = Rc1 * Math.cos(tEnd), ey = Rc1 * Math.sin(tEnd);
  for (let i = 1; i <= 6; i++, k++) {                        // teğet ağız (kesit yarıçapı sabit, yönü düzleşir)
    const d = L * i / 6, cz = ez + vz * d, cy = ey + vy * d;
    ring(cz, cy, Math.cos(tEnd), Math.sin(tEnd), 0, 0, rs1);   // kesit düzlemi teğete dik (radyal + x)
  }
  for (let i = 0; i < k - 1; i++) for (let j = 0; j < m; j++) {
    const a = i * (m + 1) + j, b = a + m + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(idx); g.computeVertexNormals();
  return { geo: g, mouth: [ez + vz * L, ey + vy * L], dirv: [vz, vy] };
}
function earsX(r, n, rEar, x0, x1, a0 = 0) {                  // yuvarlak flanş + cıvata kulakları (X eksenli)
  const sh = new THREE.Shape(); const N = 72;
  for (let i = 0; i <= N; i++) {
    const a = i / N * TAU; let rr = r;
    for (let k = 0; k < n; k++) { const da = Math.atan2(Math.sin(a - a0 - k * TAU / n), Math.cos(a - a0 - k * TAU / n)); rr = Math.max(rr, r + rEar * Math.max(0, 1 - Math.abs(da) / 0.45)); }
    sh[i ? 'lineTo' : 'moveTo'](rr * Math.cos(a), rr * Math.sin(a));
  }
  const g = new THREE.ExtrudeGeometry(sh, { depth: x1 - x0, bevelEnabled: false, curveSegments: 4 });
  g.rotateY(PI / 2); g.translate(x0, 0, 0);                  // şekil (z?,y) — rotateY sonrası (x,y) → (·, y, -x)
  return g;
}
// GT1749V (Garrett 756047 / 753556). Katalog çizimi D2F003L16A'daki görünüme göre: kompresör salyangozu ve teğet çıkışı,
// yatak gövdesi (üstte yağ girişi, altta 2 cıvatalı dönüş flanşı), türbin salyangozu + 4 saplamalı giriş flanşı,
// 3 kulaklı çıkış flanşı, değişken kanat vakum kapsülü (A) ve ayar çubuğu. Ölçüler temsili; bağlantı noktaları önceki sürümle aynı.
BUILD.turbo = ({ mat }) => {
  const g = new THREE.Group();
  const iron = mat('#5b5f63', { roughness: 0.8, metalness: 0.45 }), alu = mat('#b9bec3', { roughness: 0.45, metalness: 0.6 }),
    ch = mat('#7d8287', { roughness: 0.55, metalness: 0.6 }), st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 }),
    cap = mat('#2b2e32', { roughness: 0.55, metalness: 0.35 });
  const loc = p => [p[0], p[1] - TB.y, p[2] - TB.z];
  // --- kompresör (alüminyum) ---
  const xc = 0.112, co = loc(COMP_OUT);
  const tC = Math.atan2(co[1], co[2]) - 0.84;
  const cs = scrollGeo(0.047, 0.055, 0.012, 0.023, tC, 1, 0.062);
  mesh(cs.geo.translate(xc, 0, 0), alu, g);
  mesh(latheX([[0.0, 0.088], [0.066, 0.088], [0.069, 0.092], [0.069, 0.1], [0.058, 0.104], [0.05, 0.118], [0.038, 0.13], [0.03, 0.136], [0.0, 0.136]], 56), alu, g); // arka plaka + iç cidar
  mesh(latheX([[0.024, 0.134], [0.0285, 0.134], [0.0285, 0.163], [0.031, 0.166], [0.031, 0.171], [0.0285, 0.173], [0.0285, 0.178], [0.024, 0.178]], 40), alu, g);   // giriş ağzı + boncuk
  mesh(latheX([[0.0, 0.14], [0.012, 0.14], [0.012, 0.142], [0.0, 0.142]], 16), st, g);                                          // kompresör çark somunu
  for (let i = 0; i < 7; i++) { const a = i * TAU / 7, b = box(0.02, 0.002, 0.012, 0.142, 0.01, 0); b.rotateX(a); mesh(b, mat('#d8dce0', { roughness: 0.3, metalness: 0.9 }), g); } // çark kanatları (görünen)
  { const [mz, my] = cs.mouth, [vz, vy] = cs.dirv;                                                                                // çıkış ağzı boncuğu
    const r = new THREE.TorusGeometry(0.024, 0.0025, 8, 32); r.lookAt(new THREE.Vector3(0, vy, vz)); r.translate(xc, my - vy * 0.008, mz - vz * 0.008); mesh(r, alu, g); }
  mesh(latheX([[0.068, 0.084], [0.071, 0.084], [0.071, 0.091], [0.068, 0.091]], 48), st, g);                                   // kelepçe halkası
  // --- yatak gövdesi (dökme demir) ---
  mesh(latheX([[0.0, 0.044], [0.05, 0.044], [0.05, 0.05], [0.036, 0.054], [0.034, 0.07], [0.038, 0.082], [0.06, 0.084], [0.06, 0.088], [0.0, 0.088]], 40), ch, g);
  mesh(rbox(0.026, 0.05, 0.03, 0.006, 0.066, 0.03, 0.0), ch, g);                                                                // üst yağ girişi çıkıntısı
  mesh(cylY(0.007, 0.055, 0.064, 6).translate(0.066, 0, 0), st, g);                                                            // banjo/rakor
  mesh(rbox(0.032, 0.03, 0.026, 0.005, 0.066, -0.038, 0.0), ch, g);                                                             // alt yağ dönüş boynu
  mesh(rbox(0.05, 0.006, 0.03, 0.002, 0.066, -0.055, 0.0), ch, g);                                                              // dönüş flanşı
  for (const dx of [-0.018, 0.018]) mesh(cylY(0.0045, -0.052, -0.046, 6).translate(0.066 + dx, 0, 0), st, g);                  // 2 cıvata
  mesh(latheX([[0.03, 0.04], [0.058, 0.04], [0.058, 0.042], [0.03, 0.042]], 40), st, g);                                       // ısı kalkanı
  // --- türbin (dökme demir) ---
  const xt = 0.02, ti = [0.05, 0.07];                        // giriş ağzı hedefi (z, y): üstteki egzoz manifoldu toplayıcısına
  const tT = Math.atan2(ti[1], ti[0]) + 0.9;
  const ts = scrollGeo(0.040, 0.047, 0.010, 0.020, tT, -1, 0.045);
  mesh(ts.geo.translate(xt, 0, 0), iron, g);
  mesh(latheX([[0.0, 0.0], [0.05, 0.0], [0.052, 0.006], [0.052, 0.034], [0.048, 0.04], [0.0, 0.04]], 48), iron, g);            // türbin gövdesi göbeği
  { const [mz, my] = ts.mouth, [vz, vy] = ts.dirv, f = new THREE.Group();                                                        // giriş flanşı (4 saplama)
    mesh(rbox(0.06, 0.008, 0.056, 0.008, 0, 0, 0), iron, f);
    for (const [a, b] of [[-0.022, -0.02], [0.022, -0.02], [-0.022, 0.02], [0.022, 0.02]]) {
      mesh(cylY(0.0045, 0.004, 0.022, 8).translate(a, 0, b), st, f); mesh(cylY(0.0075, 0.004, 0.011, 6).translate(a, 0, b), st, f); }
    f.position.set(xt, my, mz); f.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, vy, vz)); g.add(f); }
  mesh(latheX([[0.024, -0.03], [0.034, -0.03], [0.036, -0.026], [0.036, 0.002], [0.024, 0.002]], 40), iron, g);               // çıkış boynu
  mesh(earsX(0.042, 3, 0.012, -0.03, -0.022, 0.5), iron, g);                                                                     // 3 kulaklı çıkış flanşı
  for (let k = 0; k < 3; k++) { const a = 0.5 + k * TAU / 3; const n = mesh(cylX(0.006, -0.036, -0.03, 6), st, g); n.position.set(0, 0.049 * Math.sin(a), -0.049 * Math.cos(a)); }
  // --- değişken kanat aktüatörü (A): vakum kapsülü, braket, ayar çubuğu, kol ---
  const AC = [0.105, -0.085, -0.055];
  mesh(latheY([[0, 0], [0.026, 0], [0.031, 0.004], [0.033, 0.011], [0.035, 0.012], [0.035, 0.015], [0.032, 0.017], [0.028, 0.028], [0.012, 0.032], [0, 0.032]], 40)
    .translate(...AC), cap, g);                                                                                                  // iki kabuklu kapsül, kıvrık kenar
  mesh(cylY(0.0035, AC[1] - 0.012, AC[1], 8).translate(AC[0] + 0.012, 0, AC[2]), cap, g);                                      // vakum hortum memesi
  mesh(rbox(0.012, 0.05, 0.05, 0.003, AC[0] - 0.004, AC[1] + 0.05, AC[2] + 0.01), st, g);                                       // braket (kompresör gövdesine)
  mesh(tube([[AC[0], AC[1] + 0.032, AC[2]], [AC[0] - 0.03, AC[1] + 0.055, AC[2] + 0.004], [0.03, -0.035, -0.05]], 0.0025, 6), st, g); // çubuk
  mesh(cylX(0.004, AC[0] - 0.05, AC[0] - 0.035, 6).translate(0, AC[1] + 0.05, AC[2] + 0.003), st, g);                          // ayar somunu
  mesh(rbox(0.006, 0.03, 0.01, 0.002, 0.03, -0.025, -0.05), st, g);                                                             // kanat ayar kolu
  g.position.set(0, TB.y, TB.z);
  return g;
};
BUILD.turboyag = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#9ea3a8', { roughness: 0.35, metalness: 0.8 }), h = mat('#24272b', { roughness: 0.8, metalness: 0.1 });
  mesh(tube([[0.12, 0.12, -0.13], [0.12, 0.2, -0.16], [0.09, 0.235, -0.22], [0.067, 0.22, -0.245]], 0.004), m, g);
  mesh(tube([[0.067, 0.15, -0.245], [0.07, 0.09, -0.22], [0.08, 0.02, -0.16], [0.085, -0.03, -0.135]], 0.008), h, g);
  return g;
};

BUILD.havakutusu = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2c2f34', { roughness: 0.8, metalness: 0.05 });
  mesh(rbox(0.38, 0.06, 0.24, 0.015, AB.x, AB.y - 0.04, AB.z), m, g);                  // alt gövde
  mesh(rbox(0.38, 0.06, 0.24, 0.015, AB.x, AB.y + 0.035, AB.z), m, g);                 // kapak
  mesh(box(0.325, 0.074, 0.153, AB.x, AB.y, AB.z), mat('#d9c58c', { roughness: 0.9, metalness: 0 }), g); // filtre elemanı
  mesh(tube([[AB.x - 0.05, AB.y - 0.06, AB.z + 0.12], [AB.x - 0.06, AB.y - 0.1, AB.z + 0.25], [AB.x - 0.08, AB.y - 0.16, AB.z + 0.45],
    [AB.x - 0.09, AB.y - 0.18, AB.z + 0.56]], 0.035), m, g);                                                      // emiş borusu
  return g;
};
BUILD.debimetre = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#3d4146', { roughness: 0.6, metalness: 0.2 });
  const x0 = AB.x - 0.19, y = AB.y - 0.03, z = AB.z - 0.09;
  mesh(latheX([[0.03, 0], [0.038, 0], [0.038, 0.09], [0.03, 0.09]], 32).translate(x0 - 0.09, y, z), m, g);
  mesh(box(0.04, 0.03, 0.03, x0 - 0.045, y + 0.045, z), mat('#1e2125'), g);
  return g;
};
BUILD.turbogiris = ({ mat }) => {
  const m = mat('#25282c', { roughness: 0.85, metalness: 0.05 });
  const x0 = AB.x - 0.28, y = AB.y - 0.03, z = AB.z - 0.09;
  return mesh(tube([[x0, y, z], [x0 - 0.03, y, z - 0.05], [0.24, 0.28, -0.2], [0.24, 0.2, -0.245], COMP_IN.map((v, i) => i ? v : v - 0.006)], 0.03), m);
};
BUILD.intercooler = ({ mat }) => {
  const g = new THREE.Group(), alu = mat('#a7adb3', { roughness: 0.5, metalness: 0.6 });
  mesh(box(0.147, 0.24, 0.076, ICP.x, ICP.y, ICP.z), mat('#4b5056', { roughness: 0.7, metalness: 0.5 }), g);   // petek
  for (let i = 0; i < 16; i++) mesh(box(0.149, 0.003, 0.077, ICP.x, ICP.y - 0.115 + i * 0.0153, ICP.z), alu, g);
  for (const s of [1, -1]) mesh(rbox(0.16, 0.04, 0.085, 0.012, ICP.x, ICP.y + s * 0.14, ICP.z), alu, g);         // su depoları
  mesh(cylX(0.026, ICP.x - 0.12, ICP.x - 0.07).translate(0, ICP.y - 0.14, ICP.z), alu, g);
  mesh(cylX(0.028, ICP.x - 0.12, ICP.x - 0.07).translate(0, ICP.y + 0.14, ICP.z), alu, g);
  return g;
};
BUILD.ichortum = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#25282c', { roughness: 0.85, metalness: 0.05 });
  mesh(tube([COMP_OUT, [0.125, 0.0, -0.22], [0.2, -0.2, -0.24], [0.36, -0.27, -0.04], [0.45, -0.25, 0.3], [ICP.x - 0.12, ICP.y - 0.14, ICP.z]], 0.025), m, g);
  mesh(tube([[ICP.x - 0.12, ICP.y + 0.14, ICP.z], [0.42, 0.3, 0.45], [0.3, 0.44, 0.33], [DOSER[0], DOSER[1], DOSER[2] + 0.03]], 0.028), m, g);
  return g;
};
BUILD.dozaj = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#9da3a9', { roughness: 0.45, metalness: 0.6 });
  const [x, y, z] = DOSER;
  const body = new THREE.CylinderGeometry(0.032, 0.032, 0.05, 28); body.rotateX(PI / 2); body.translate(x, y, z); mesh(body, m, g);
  mesh(rbox(0.04, 0.05, 0.045, 0.008, x + 0.04, y + 0.005, z), mat('#2a2d31'), g);
  return g;
};

// ---- egzoz ----
const PORT_Y = C.headBot + 0.055, COLL = [0.025, 0.255, -0.195];
BUILD.egzozman = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#4c4f54', { roughness: 0.85, metalness: 0.4 });
  mesh(extZ([[-0.197, PORT_Y - 0.0395], [0.197, PORT_Y - 0.0395], [0.197, PORT_Y + 0.0395], [-0.197, PORT_Y + 0.0395]], -0.134, 0.01, 0.002), m, g);
  for (const x of C.cylX)
    mesh(tube([[x, PORT_Y, -0.13], [x * 0.75 + 0.006, PORT_Y - 0.004, -0.158], [COLL[0] + (x - COLL[0]) * 0.3, 0.27, -0.185], [COLL[0], COLL[1], COLL[2]]], 0.017, 14), m, g);
  mesh(new THREE.SphereGeometry(0.033, 20, 14).scale(1.4, 1, 1).translate(...COLL), m, g);
  mesh(box(0.075, 0.01, 0.05, COLL[0], 0.24, -0.195), m, g);
  return g;
};
BUILD.isikalkani = ({ mat }) => {
  const m = mat('#c9cdd1', { roughness: 0.35, metalness: 0.8, kabuk: 0.55 });
  const arc = [[-0.125, 0.345], [-0.16, 0.34], [-0.195, 0.32], [-0.22, 0.285], [-0.228, 0.24]];
  const band = arc.concat(arc.slice().reverse().map(([z, y]) => [z + 0.003, y - 0.003]));
  return mesh(extX(shapeZY(band), -0.2, 0.4), m);
};
const TOUT = [TB.x - 0.09, TB.y, TB.z];
const PC0 = [-0.06, 0.12, -0.27], PC1 = [-0.075, -0.05, -0.33];
BUILD.oncat = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8e9398', { roughness: 0.45, metalness: 0.75 });
  mesh(tube([TOUT, [-0.045, 0.18, -0.25], PC0], 0.03), m, g);
  mesh(canBetween(PC0, PC1, 0.05, 0.03), m, g);
  return g;
};
const FAP_Z0 = -0.70, FAP_Z1 = -1.06, FX = -0.03;
BUILD.fap = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#9a9fa4', { roughness: 0.45, metalness: 0.75 });
  mesh(tube([PC1, [-0.07, -0.12, -0.38], [-0.045, FLOOR + 0.03, -0.45], [FX, FLOOR + 0.02, -0.5]], 0.032), m, g);
  mesh(canBetween([FX, FLOOR + 0.02, -0.5], [FX, FLOOR + 0.02, FAP_Z0 + 0.01], 0.066, 0.032, 2), m, g);   // katalizör
  const oct = [], R = 0.082;
  for (let i = 0; i < 8; i++) { const a = PI / 8 + i * PI / 4; oct.push([FX + R * Math.cos(a), FLOOR + 0.02 + R * Math.sin(a)]); }
  mesh(extZ(oct, FAP_Z1, FAP_Z0 - FAP_Z1 - 0.01, 0.006), m, g);                                            // FAP
  mesh(canBetween([FX, FLOOR + 0.02, FAP_Z1], [FX, FLOOR + 0.02, FAP_Z1 - 0.06], 0.07, 0.026), m, g);
  return g;
};
BUILD.fapsensor = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2d3035', { roughness: 0.6, metalness: 0.2 }), p = mat('#a8adb2', { roughness: 0.4, metalness: 0.7 });
  const S = [0.17, 0.33, -0.17];
  mesh(rbox(0.045, 0.03, 0.03, 0.006, ...S), m, g);
  mesh(tube([[S[0] - 0.01, S[1] - 0.02, S[2]], [0.1, 0.1, -0.3], [0.02, -0.1, -0.5], [FX + 0.05, FLOOR + 0.07, FAP_Z0 + 0.03]], 0.003, 6), p, g);
  mesh(tube([[S[0] + 0.01, S[1] - 0.02, S[2]], [0.13, 0.08, -0.32], [0.06, -0.12, -0.8], [FX + 0.05, FLOOR + 0.07, FAP_Z1 - 0.02]], 0.003, 6), p, g);
  mesh(tube([[-0.02, 0.06, -0.31], [-0.03, 0.08, -0.36], [-0.05, 0.12, -0.38]], 0.004, 6), p, g);         // sıcaklık sondası
  return g;
};
BUILD.arkaegzoz = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8d9297', { roughness: 0.5, metalness: 0.7 });
  const zr = -2.885;   // arka aks (araç: -2,725; motor aksın 16 cm önünde)
  mesh(tube([[FX, FLOOR + 0.02, FAP_Z1 - 0.06], [-0.12, FLOOR - 0.02, -1.4], [-0.42, FLOOR - 0.03, -2.0], [-0.44, FLOOR + 0.02, zr + 0.25],
    [-0.44, FLOOR + 0.12, zr], [-0.36, FLOOR + 0.03, zr - 0.3], [-0.22, FLOOR - 0.01, -3.13]], 0.025), m, g);
  mesh(rbox(0.5, 0.17, 0.3, 0.05, -0.12, FLOOR - 0.01, -3.3), m, g);
  mesh(tube([[-0.36, FLOOR - 0.03, -3.4], [-0.4, FLOOR - 0.04, -3.55], [-0.42, FLOOR - 0.05, -3.64]], 0.024), m, g);
  return g;
};

// ---- EGR ----
const EGR = { x: 0.272, y: 0.35 };
BUILD.egrvalf = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b1b6bb', { roughness: 0.45, metalness: 0.6 });
  mesh(rbox(0.055, 0.055, 0.06, 0.01, EGR.x, EGR.y + 0.02, 0.14), m, g);
  mesh(latheY([[0, 0], [0.03, 0], [0.033, 0.01], [0.03, 0.022], [0, 0.022]], 28).translate(EGR.x, EGR.y + 0.047, 0.14), mat('#2c2f33'), g);
  mesh(tube([[EGR.x, EGR.y + 0.03, 0.17], [0.26, 0.42, 0.21], [DOSER[0] + 0.01, DOSER[1] - 0.01, DOSER[2] - 0.01]], 0.013), m, g);
  return g;
};
BUILD.egrsogutucu = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#9ca1a6', { roughness: 0.5, metalness: 0.65 });
  mesh(tube([[0.19, PORT_Y + 0.01, -0.14], [0.235, 0.36, -0.11], [EGR.x, EGR.y, -0.07]], 0.012), m, g);
  mesh(canBetween([EGR.x, EGR.y, -0.07], [EGR.x, EGR.y, 0.1], 0.028, 0.013, 4), m, g);
  mesh(tube([[EGR.x, EGR.y, 0.1], [EGR.x, EGR.y + 0.01, 0.115]], 0.013), m, g);
  for (const z of [-0.04, 0.07]) mesh(cylY(0.007, EGR.y + 0.02, EGR.y + 0.045).translate(EGR.x, 0, z), mat('#2a2d31'), g); // su bağlantıları
  return g;
};
BUILD.egrvakum = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2b2e33', { roughness: 0.6, metalness: 0.2 }), l = mat('#1c1e21', { roughness: 0.8 });
  for (const z of [0.1, 0.15]) mesh(rbox(0.035, 0.04, 0.03, 0.005, 0.275, 0.22, z), m, g);
  mesh(rbox(0.05, 0.08, 0.06, 0.01, -0.02, -0.04, 0.17), m, g);                                            // vakum deposu
  mesh(tube([[-0.02, 0.0, 0.17], [0.05, 0.12, 0.2], [0.2, 0.2, 0.17], [0.275, 0.2, 0.12]], 0.0025, 6), l, g);
  mesh(tube([[0.275, 0.245, 0.1], [0.28, 0.32, 0.12], [EGR.x, EGR.y + 0.06, 0.14]], 0.0025, 6), l, g);
  mesh(tube([[0.275, 0.245, 0.15], [0.25, 0.3, 0.0], [0.17, 0.25, -0.2], [TB.x + 0.02, TB.y - 0.06, TB.z - 0.05]], 0.0025, 6), l, g);
  return g;
};

// ---- yakıt ----
BUILD.ybpompa = ({ mat }) => {
  const g = new THREE.Group(), P = PULLEYS.pompadisli, m = mat('#9aa0a6', { roughness: 0.5, metalness: 0.65 });
  mesh(cylX(0.042, -0.222, -0.165, 32).translate(0, P.v, P.u), m, g);
  mesh(rbox(0.05, 0.075, 0.075, 0.012, -0.14, P.v, P.u), m, g);
  mesh(cylY(0.011, P.v + 0.03, P.v + 0.062).translate(-0.14, 0, P.u), mat('#2b2e33'), g);              // basınç regülatörü
  mesh(cylY(0.006, P.v + 0.03, P.v + 0.045).translate(-0.155, 0, P.u - 0.02), m, g);                    // çıkış
  return g;
};
const RAIL = { y: 0.345, z: 0.128 };
BUILD.rail = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#a3a9af', { roughness: 0.35, metalness: 0.8 });
  mesh(cylX(0.011, -0.19, 0.19, 24).translate(0, RAIL.y, RAIL.z), m, g);
  for (const x of C.cylX) mesh(cylY(0.006, RAIL.y, RAIL.y + 0.017).translate(x, 0, RAIL.z), m, g);
  mesh(cylX(0.009, 0.19, 0.225).translate(0, RAIL.y, RAIL.z), mat('#2b2e33'), g);                      // basınç sensörü
  return g;
};
BUILD.enjektorler = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#c3c7cb', { roughness: 0.35, metalness: 0.75 }), k = mat('#26292d');
  const geo = latheY([[0, 0.2425], [0.0035, 0.2425], [0.0035, 0.262], [0.0085, 0.266], [0.0085, 0.4], [0.011, 0.405], [0.011, 0.45],
    [0.009, 0.455], [0.009, 0.468], [0, 0.468]], 24);
  for (const x of C.cylX) {
    mesh(geo.clone().translate(x, 0, 0), m, g);
    mesh(box(0.018, 0.012, 0.03, x, 0.474, -0.006), k, g);
    mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.012, 10).rotateX(PI / 2).translate(x, 0.462, 0.014), m, g);
  }
  return g;
};
BUILD.ybborular = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b3b8bd', { roughness: 0.3, metalness: 0.85 }), P = PULLEYS.pompadisli;
  mesh(tube([[-0.155, P.v + 0.045, P.u - 0.02], [-0.17, 0.25, 0.15], [-0.2, 0.31, 0.14], [-0.2, RAIL.y, RAIL.z], [-0.19, RAIL.y, RAIL.z]], 0.003, 8), m, g);
  for (const x of C.cylX) mesh(tube([[x, RAIL.y + 0.017, RAIL.z], [x, 0.40, 0.145], [x, 0.455, 0.142], [x + 0.008, 0.478, 0.08], [x + 0.004, 0.468, 0.03], [x, 0.462, 0.02]], 0.003, 8), m, g);
  return g;
};
BUILD.donus = ({ mat }) => {
  const m = mat('#1d1f22', { roughness: 0.8, metalness: 0.05 });
  const pts = [...C.cylX].sort((a, b) => b - a).map(x => [x, 0.481, -0.006]);
  return mesh(tube([...pts, [-0.2, 0.47, -0.02], [-0.25, 0.4, -0.02], [-0.27, 0.2, 0.0]], 0.003, 6), m);
};
const FF = [-0.17, 0.28, 0.21];                  // videodan: ön, triger tarafı (el pompalı)
BUILD.yakitfiltre = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8c9298', { roughness: 0.55, metalness: 0.5 });
  mesh(latheY([[0, 0], [0.04, 0], [0.042, 0.01], [0.042, 0.1], [0, 0.1]], 32).translate(FF[0], FF[1] - 0.06, FF[2]), m, g);
  mesh(latheY([[0, 0], [0.046, 0], [0.046, 0.02], [0.03, 0.034], [0, 0.034]], 32).translate(FF[0], FF[1] + 0.04, FF[2]), mat('#2b2e33'), g);
  mesh(cylY(0.007, FF[1] - 0.085, FF[1] - 0.06).translate(FF[0], 0, FF[2]), mat('#2b2e33'), g);          // su sensörü
  mesh(new THREE.SphereGeometry(0.02, 18, 12).scale(1, 1.4, 1).translate(FF[0] + 0.01, FF[1] + 0.02, FF[2] + 0.06), mat('#1c1e21', { roughness: 0.9 }), g); // el pompası
  mesh(box(0.02, 0.012, 0.03, FF[0] + 0.035, FF[1] + 0.05, FF[2] + 0.02), mat('#d8c48c', { roughness: 0.7 }), g);   // hızlı bağlantı
  return g;
};
const TANK = { x: 0.08, z: -2.28 };
BUILD.yakithatti = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#3b3f44', { roughness: 0.6, metalness: 0.3 });
  for (const dx of [0, 0.02]) mesh(tube([[FF[0] + dx, FF[1] - 0.085, FF[2]], [-0.1 + dx, 0.05, 0.24], [-0.06 + dx, -0.1, 0.2], [0.0 + dx, FLOOR - 0.06, 0.1], [0.05 + dx, FLOOR - 0.06, -0.3],
    [0.13 + dx, FLOOR - 0.07, -1.2], [0.13 + dx, FLOOR - 0.07, -1.9], [TANK.x + 0.05 + dx, FLOOR, TANK.z + 0.23]], 0.004, 6), m, g);
  mesh(box(0.06, 0.014, 0.2, 0.14, FLOOR - 0.085, -1.0), mat('#9aa0a6', { metalness: 0.7, roughness: 0.4 }), g); // yakıt soğutucu
  return g;
};
BUILD.depo = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#26292d', { roughness: 0.85, metalness: 0.05 });
  const x = TANK.x, y0 = FLOOR;
  const prof = [[-0.38, -0.02], [0.38, -0.02], [0.4, 0.14], [0.17, 0.2], [0.13, 0.12], [-0.13, 0.12], [-0.17, 0.2], [-0.4, 0.14]]
    .map(([a, b]) => [x + a, y0 + b]);
  mesh(extZ(prof, TANK.z - 0.22, 0.44, 0.02), m, g);
  mesh(latheY([[0, 0], [0.06, 0], [0.06, 0.025], [0, 0.025]], 28).translate(x + 0.25, y0 + 0.2, TANK.z), mat('#4a4e53'), g);
  mesh(tube([[x - 0.35, y0 + 0.15, TANK.z - 0.12], [x - 0.5, y0 + 0.3, TANK.z - 0.45], [x - 0.78, y0 + 0.5, TANK.z - 0.75]], 0.022), m, g); // dolum borusu
  mesh(rbox(0.13, 0.15, 0.2, 0.02, x + 0.5, y0 + 0.1, TANK.z + 0.05), mat('#3b5f8a', { roughness: 0.7, metalness: 0.05 }), g); // katkı deposu
  return g;
};
BUILD.beyin = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#33363b', { roughness: 0.7, metalness: 0.15 });
  mesh(rbox(0.2, 0.08, 0.15, 0.012, 0.52, 0.42, 0.28), m, g);
  mesh(rbox(0.16, 0.035, 0.11, 0.006, 0.52, 0.48, 0.28), mat('#9aa0a6', { roughness: 0.5, metalness: 0.6 }), g);
  return g;
};


// =====================================================================
// Üçüncü dalga: soğutma, yağlama, aksesuar kayışı, elektrik, şanzıman ve aktarma (konumlar temsili)
// =====================================================================
const AXLE = { y: 0.326 - 0.42, z: -0.16 };   // 205/60 R16 yarıçapı 326 mm       // ön aks (tekerlek merkezi) motor çerçevesinde
const DIFF = { y: -0.10, z: -0.16 };
const HUB = { L: 0.86, R: -0.70 };
const RAD = { x: -0.05, y: -0.02, z: 0.56 };

BUILD.radyator = ({ mat }) => {
  const g = new THREE.Group(), core = mat('#5a6168', { roughness: 0.7, metalness: 0.5 }), tank = mat('#2c2f34', { roughness: 0.8, metalness: 0.05 });
  mesh(box(0.557, 0.38, 0.027, RAD.x, RAD.y, RAD.z), core, g);
  for (let i = 0; i < 24; i++) mesh(box(0.559, 0.002, 0.028, RAD.x, RAD.y - 0.18 + i * 0.0157, RAD.z), mat('#9aa0a6', { metalness: 0.7, roughness: 0.4 }), g);
  for (const s of [-1, 1]) mesh(rbox(0.04, 0.4, 0.05, 0.01, RAD.x + s * 0.2985, RAD.y, RAD.z), tank, g);
  mesh(cylY(0.02, 0, 0.03).rotateX(PI / 2).translate(0.249, 0.14, RAD.z - 0.04), tank, g);           // giriş
  mesh(cylY(0.02, 0, 0.03).rotateX(PI / 2).translate(-0.349, -0.17, RAD.z - 0.04), tank, g);          // çıkış
  return g;
};
BUILD.fan = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#26292d', { roughness: 0.75, metalness: 0.1 });
  const z = RAD.z - 0.045;
  const ring = new THREE.TorusGeometry(0.19, 0.012, 8, 64); ring.translate(RAD.x, RAD.y, z); mesh(ring, m, g);
  for (let i = 0; i < 4; i++) {
    const a = i * PI / 2 + PI / 4, st = mesh(new THREE.BoxGeometry(0.008, 0.18, 0.008), m, g);
    st.position.set(RAD.x + 0.1 * Math.cos(a), RAD.y + 0.1 * Math.sin(a), z); st.rotation.z = a - PI / 2;
  }
  const rotor = new THREE.Group(); rotor.position.set(RAD.x, RAD.y, z - 0.01); g.add(rotor);
  mesh(cylY(0.05, -0.03, 0.03, 28).rotateX(PI / 2), m, rotor);
  for (let i = 0; i < 7; i++) { const b = mesh(new THREE.BoxGeometry(0.13, 0.05, 0.004), m, rotor); const a = i * TAU / 7;
    b.position.set(0.1 * Math.cos(a), 0.1 * Math.sin(a), 0); b.rotation.set(0.35, 0, a); }
  g.userData.anim = th => { rotor.rotation.z = -th * 1.3; };
  return g;
};
BUILD.genlesme = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#d9d4c4', { roughness: 0.6, metalness: 0.0, kabuk: 0.7 });
  mesh(rbox(0.17, 0.13, 0.12, 0.02, -0.40, 0.33, 0.25), m, g);
  mesh(cylY(0.03, 0.395, 0.415, 24).translate(-0.44, 0, 0.25), mat('#2b2e33'), g);
  mesh(tube([[-0.349, 0.16, RAD.z - 0.03], [-0.37, 0.24, 0.45], [-0.40, 0.27, 0.32]], 0.006, 8), mat('#1f2226', { roughness: 0.8 }), g);
  return g;
};
BUILD.sucikis = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8f969d', { roughness: 0.6, metalness: 0.4 });
  mesh(rbox(0.06, 0.07, 0.08, 0.012, 0.245, 0.255, 0.0), m, g);
  mesh(cylY(0.018, 0, 0.04).rotateX(PI / 2).translate(0.25, 0.255, 0.04), m, g);
  mesh(cylY(0.012, 0, 0.035).rotateZ(-PI / 2).translate(0.275, 0.24, -0.02), m, g);
  mesh(cylY(0.007, 0.29, 0.31).translate(0.235, 0, -0.025), mat('#3c9a4b', { roughness: 0.6 }), g);     // yeşil sıcaklık sensörü
  return g;
};
BUILD.hortumlar = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#1f2226', { roughness: 0.85, metalness: 0.05 });
  mesh(tube([[0.25, 0.255, 0.075], [0.32, 0.3, 0.22], [0.3, 0.22, 0.42], [0.249, 0.14, RAD.z - 0.045]], 0.018), m, g);
  mesh(tube([[-0.349, -0.17, RAD.z - 0.045], [-0.33, -0.15, 0.35], [-0.33, -0.06, 0.2], [-0.25, -0.03, 0.12]], 0.018), m, g);
  return g;
};

// ---- yağlama ----
BUILD.yagpompasi = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8e949a', { roughness: 0.55, metalness: 0.55 }), c = mat('#4a4f55', { roughness: 0.5, metalness: 0.8 });
  const x = -0.207, py = -0.11;
  mesh(rbox(0.065, 0.05, 0.1, 0.008, -0.18, py, 0.0), m, g);
  const sp = mesh(gearX(22, 0.0195, 0.0225, x, 0.007), c, g); sp.position.set(0, py, 0);
  mesh(ribbon(beltPath([[0, 0, 0.0185], [0, py, 0.0215]], 0.003), x, 0.007, -0.002, 0.004), c, g);
  mesh(tube([[-0.16, py - 0.02, 0.0], [-0.06, -0.165, 0.0], [0.04, -0.195, 0.0]], 0.009), m, g);
  mesh(cylY(0.035, -0.212, -0.205, 28).translate(0.06, 0, 0), m, g);                                     // süzgeç
  g.userData.anim = th => { sp.rotation.x = th * (0.0175 / 0.0215); };
  return g;
};
BUILD.yagfiltresi = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#9aa0a6', { roughness: 0.55, metalness: 0.5 }), k = mat('#2b2e33');
  const x = -0.08, z = 0.158;
  mesh(latheY([[0, 0], [0.042, 0], [0.042, 0.1], [0, 0.1]], 32).translate(x, -0.005, z), m, g);
  mesh(latheY([[0, 0], [0.036, 0], [0.036, 0.03], [0.03, 0.042], [0, 0.042]], 32).translate(x, 0.095, z), k, g);
  mesh(rbox(0.05, 0.06, 0.04, 0.006, x, 0.02, 0.122), m, g);
  mesh(cylY(0.006, 0, 0.025).rotateZ(PI / 2).translate(x - 0.042, 0.02, z), k, g);                       // basınç müşürü
  return g;
};
BUILD.yagcubugu = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#c9b16a', { roughness: 0.5, metalness: 0.4 });
  mesh(tube([[0.155, -0.03, 0.14], [0.156, 0.15, 0.149], [0.155, 0.44, 0.15]], 0.005, 8), m, g);
  mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.008, 20).rotateX(PI / 2).translate(0.155, 0.458, 0.15), mat('#f2d21b', { roughness: 0.55 }), g);   // sarı sap (videodan)
  return g;
};
BUILD.fiskiyeler = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b0b5ba', { roughness: 0.4, metalness: 0.7 });
  for (const x of C.cylX) {
    mesh(box(0.012, 0.012, 0.012, x, 0.052, -0.05), m, g);
    mesh(tube([[x, 0.055, -0.048], [x, 0.07, -0.038], [x, 0.082, -0.022]], 0.0028, 6), m, g);
  }
  return g;
};

// ---- aksesuar kayışı ----
const AX0 = -0.282;
const ACC = { krank: [0, 0, 0.072], komp: [0.22, -0.15, 0.055], alt: [0.27, 0.12, 0.028], gergi: [0.10, 0.13, 0.035] };
const accRatio = r => 0.072 / r;
BUILD.akskayis = ({ mat }) => mesh(ribbon(beltPath([ACC.krank, ACC.komp, ACC.alt, ACC.gergi], 0.003), AX0, 0.0214, -0.002, 0.0035),
  mat('#1e2023', { roughness: 0.85, metalness: 0.05 }));
function vPulley(r, w) {
  const pts = [[0.008, -w / 2]], n = 10;
  for (let i = 0; i <= n; i++) pts.push([i % 2 ? r - 0.003 : r, -w / 2 + w * i / n]);
  pts.push([0.008, w / 2], [0.008, -w / 2]);
  return latheX(pts, 40);
}
BUILD.alternator = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b5bac0', { roughness: 0.5, metalness: 0.6 }), k = mat('#3a3e43', { roughness: 0.6, metalness: 0.4 });
  const [u, v, r] = ACC.alt;
  const body = mesh(latheX([[0, 0], [0.07, 0], [0.075, 0.01], [0.075, 0.1], [0.06, 0.13], [0, 0.13]], 36), m, g); body.position.set(-0.27, v, u);
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; mesh(box(0.06, 0.004, 0.012, -0.22, v + 0.076 * Math.sin(a), u + 0.076 * Math.cos(a)).rotateX(0), k, g); }
  const pul = mesh(vPulley(r, 0.024), k, g); pul.position.set(AX0, v, u);
  g.userData.anim = th => { pul.rotation.x = th * accRatio(r); };
  return g;
};
BUILD.kompresor = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#a3a9af', { roughness: 0.5, metalness: 0.55 }), k = mat('#2f3236', { roughness: 0.6, metalness: 0.4 });
  const [u, v, r] = ACC.komp;
  mesh(cylX(0.06, -0.265, -0.12, 32).translate(0, v, u), m, g);
  mesh(rbox(0.06, 0.04, 0.05, 0.008, -0.17, v + 0.07, u), m, g);                                         // basınç bloğu
  const pul = mesh(vPulley(r, 0.024), k, g); pul.position.set(AX0, v, u);
  mesh(cylX(0.045, AX0 - 0.018, AX0 - 0.012, 28).translate(0, v, u), k, g);                             // kavrama diski
  g.userData.anim = th => { pul.rotation.x = th * accRatio(r); };
  return g;
};
BUILD.akgergi = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#c9ccd0', { roughness: 0.35, metalness: 0.7 });
  const [u, v, r] = ACC.gergi;
  const rl = mesh(latheX([[0.008, -0.012], [r, -0.012], [r, 0.012], [0.008, 0.012], [0.008, -0.012]], 36), m, g); rl.position.set(AX0, v, u);
  mesh(box(0.01, 0.07, 0.025, AX0 + 0.016, v - 0.03, u + 0.01), mat('#3a3e43'), g);
  g.userData.anim = th => { rl.rotation.x = th * accRatio(r); };
  return g;
};

// ---- elektrik ----
BUILD.mars = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#3d4146', { roughness: 0.55, metalness: 0.5 }), a = mat('#b5bac0', { roughness: 0.5, metalness: 0.6 });
  const y = 0.05, z = -0.19;
  mesh(cylX(0.045, 0.27, 0.40, 28).translate(0, y, z), m, g);
  mesh(latheX([[0, 0], [0.045, 0], [0.03, 0.04], [0.015, 0.045], [0, 0.045]], 28).translate(0.225, y, z), a, g);
  mesh(cylX(0.024, 0.28, 0.37, 20).translate(0, y + 0.06, z), m, g);                                     // solenoid
  return g;
};
BUILD.aku = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#1f2328', { roughness: 0.7, metalness: 0.05 });
  mesh(rbox(0.175, 0.19, 0.278, 0.01, 0.66, 0.26, 0.28), m, g);
  mesh(rbox(0.177, 0.02, 0.28, 0.006, 0.66, 0.36, 0.28), mat('#3b5f8a', { roughness: 0.6 }), g);
  mesh(cylY(0.01, 0.365, 0.385).translate(0.62, 0, 0.17), mat('#c0392b'), g);
  mesh(cylY(0.01, 0.365, 0.385).translate(0.62, 0, 0.39), mat('#2b2e33'), g);
  return g;
};
BUILD.kizdirma = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#c7cbd0', { roughness: 0.4, metalness: 0.75 });
  for (const x of C.cylX) {
    mesh(tube([[x, C.headBot + 0.008, 0.028], [x, 0.345, 0.083]], 0.0045, 8), m, g);
    mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.01, 6).translate(x, 0.35, 0.086), m, g);
  }
  mesh(rbox(0.06, 0.075, 0.035, 0.006, -0.30, 0.33, -0.10), mat('#2b2e33'), g);
  return g;
};

// ---- şanzıman ve aktarma ----
// Şanzıman (ZF 4HP20) — katalog çizimleri D2F222B05A (komple) ve D2F222E01A (gövde, çan, filtre) bakılarak:
// açık çan + tork konvertörü, kulaklı bağlantı flanşı (marş motoru bölgesi boş), çan kaburgaları, yan hidrolik blok kapağı
// (cıvatalı), alt filtre karteri + boşaltma tapası, seviye tapası, diferansiyel şişkinliği, aks keçe yuvaları, vites mili ve kolu,
// konum anahtarı ve ana konnektör, soğutucu rakorları, havalandırma. Ana ölçüler/bağlantılar önceki sürümle aynı (temsili).
function bellFlangeGeo(rIn, rOut, ears, rEar, x0, x1) {        // ears: açı listesi (rad); açı: y = sin a, z = −cos a
  const sh = new THREE.Shape(), N = 120;
  for (let i = 0; i <= N; i++) {
    const a = i / N * TAU; let rr = rOut;
    for (const e of ears) { const da = Math.abs(Math.atan2(Math.sin(a - e), Math.cos(a - e))); if (da < 0.16) rr = Math.max(rr, rOut + rEar * Math.cos(da / 0.16 * PI / 2)); }
    sh[i ? 'lineTo' : 'moveTo'](rr * Math.cos(a), rr * Math.sin(a));
  }
  sh.holes.push(circHole(0, 0, rIn));
  const g = new THREE.ExtrudeGeometry(sh, { depth: x1 - x0, bevelEnabled: false, curveSegments: 4 });
  g.rotateY(PI / 2); g.translate(x0, 0, 0);
  return g;
}
BUILD.sanziman = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#a6acb2', { roughness: 0.6, metalness: 0.5 }),
    dk = mat('#8e949a', { roughness: 0.65, metalness: 0.5 }), st = mat('#c3c8cd', { roughness: 0.35, metalness: 0.85 }),
    rb = mat('#25282c', { roughness: 0.85, metalness: 0.05 }), pl = mat('#33363b', { roughness: 0.7, metalness: 0.15 });
  const X0 = 0.227;
  // çan: açık ağızlı kabuk (dış ve iç yüz), arka duvar gövdeye birleşir
  mesh(latheX([[0.172, 0.0], [0.185, 0.0], [0.185, 0.012], [0.175, 0.03], [0.16, 0.13], [0.03, 0.135], [0.03, 0.127], [0.152, 0.122], [0.166, 0.03], [0.172, 0.012]], 64)
    .translate(X0, 0, 0), m, g);
  // bağlantı flanşı + 9 kulak (marş motoru sektörü ~0,35 rad boş) + cıvatalar
  const ears = [-0.45, 0.95, 1.55, 2.15, 2.75, 3.35, 3.95, 4.55, 5.15];
  mesh(bellFlangeGeo(0.172, 0.19, ears, 0.018, X0, X0 + 0.012), m, g);
  for (const a of ears) { const b = mesh(cylX(0.0065, X0 + 0.012, X0 + 0.02, 6), st, g); b.position.set(0, 0.198 * Math.sin(a), -0.198 * Math.cos(a)); }
  // çan kaburgaları (radyal, koni boyunca)
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12 + 0.12; if (Math.abs(Math.atan2(Math.sin(a - 0.35), Math.cos(a - 0.35))) < 0.4) continue;
    const r = new THREE.Shape([v2(0, 0.186), v2(0.012, 0.187), v2(0.11, 0.162), v2(0.11, 0.155), v2(0, 0.178)]);
    const rg = new THREE.ExtrudeGeometry(r, { depth: 0.006, bevelEnabled: false }); rg.translate(0, 0, -0.003);
    rg.rotateX(a); rg.translate(X0 + 0.012, 0, 0); mesh(rg, m, g);
  }
  // tork konvertörü (çanın içinde; X-ray ile görünür)
  mesh(latheX([[0.02, 0.012], [0.1, 0.012], [0.135, 0.03], [0.142, 0.05], [0.138, 0.075], [0.11, 0.095], [0.05, 0.1], [0.02, 0.1]], 48).translate(X0, 0, 0), dk, g);
  mesh(cylX(0.012, X0 + 0.004, X0 + 0.014, 16), st, g);                                                 // pilot göbeği
  for (let k = 0; k < 4; k++) { const n = mesh(cylX(0.007, X0 + 0.009, X0 + 0.016, 6), st, g); const a = k * TAU / 4 + 0.4; n.position.set(0, 0.125 * Math.sin(a), 0.125 * Math.cos(a)); } // tahrik plakası saplamaları
  // ana gövde
  mesh(rbox(0.245, 0.335, 0.26, 0.03, 0.4625, -0.0025, 0.0), m, g);
  for (const x of [0.37, 0.415, 0.46]) mesh(box(0.006, 0.12, 0.012, x, 0.05, -0.136), m, g);              // arka yüz kaburgaları
  for (const y of [-0.12, -0.04, 0.04, 0.12]) mesh(box(0.008, 0.01, 0.2, 0.588, y, 0.0), m, g);           // uç yüz kaburgaları
  // yan hidrolik blok kapağı (ön yüz) + flanş + cıvatalar
  mesh(rbox(0.105, 0.25, 0.03, 0.012, 0.528, -0.035, 0.148), dk, g);
  mesh(rbox(0.115, 0.26, 0.008, 0.004, 0.528, -0.035, 0.134), dk, g);
  for (const [x, y] of [[0.476, 0.09], [0.528, 0.092], [0.58, 0.09], [0.476, -0.035], [0.58, -0.035], [0.476, -0.16], [0.528, -0.162], [0.58, -0.16]])
    mesh(cylZ(0.005, 0.137, 0.143, 6).translate(x, y, 0), st, g);
  for (const y of [-0.1, -0.035, 0.03]) mesh(box(0.09, 0.006, 0.006, 0.528, y, 0.165), dk, g);           // kapak üzeri nervürler
  mesh(rbox(0.035, 0.03, 0.022, 0.004, 0.53, 0.04, 0.174), pl, g);                                        // ana elektrik konnektörü
  mesh(tube([[0.53, 0.055, 0.174], [0.52, 0.11, 0.17], [0.48, 0.17, 0.12]], 0.005, 6), pl, g);
  // alt filtre karteri, boşaltma tapası, seviye tapası
  mesh(rbox(0.18, 0.04, 0.2, 0.01, 0.47, -0.19, 0.0), m, g);
  for (const x of [0.39, 0.47, 0.55]) for (const z of [-0.09, 0.09]) mesh(cylY(0.0045, -0.212, -0.206, 6).translate(x, 0, z), st, g);
  mesh(cylY(0.011, -0.222, -0.21, 6).translate(0.5, 0, 0.03), st, g);                                   // boşaltma tapası
  mesh(cylX(0.01, 0.585, 0.596, 6).translate(0, -0.12, 0.06), st, g);                                    // seviye tapası
  // diferansiyel şişkinliği + aks keçe yuvaları
  mesh(latheX([[0.03, 0.30], [0.07, 0.30], [0.095, 0.33], [0.1, 0.38], [0.1, 0.48], [0.095, 0.53], [0.07, 0.56], [0.03, 0.56]], 40).translate(0, DIFF.y, DIFF.z), m, g);
  for (const x of [0.36, 0.43, 0.5]) mesh(latheX([[0.098, x], [0.104, x], [0.104, x + 0.008], [0.098, x + 0.008]], 40).translate(0, DIFF.y, DIFF.z), m, g);
  mesh(latheX([[0.026, 0.56], [0.036, 0.56], [0.036, 0.59], [0.032, 0.6], [0.026, 0.6]], 28).translate(0, DIFF.y, DIFF.z), m, g);
  mesh(latheX([[0.026, 0.27], [0.032, 0.27], [0.036, 0.28], [0.036, 0.30], [0.026, 0.30]], 28).translate(0, DIFF.y, DIFF.z), m, g);
  for (const x of [0.596, 0.27]) mesh(latheX([[0.016, x], [0.027, x], [0.027, x + 0.004], [0.016, x + 0.004]], 28).translate(0, DIFF.y, DIFF.z), rb, g); // keçeler
  // vites seçici mili + kolu, konum anahtarı
  mesh(cylY(0.016, 0.163, 0.18, 20).translate(0.46, 0, -0.1), m, g);
  mesh(cylY(0.006, 0.18, 0.2, 10).translate(0.46, 0, -0.1), st, g);
  mesh(rbox(0.016, 0.008, 0.075, 0.003, 0.46, 0.196, -0.13), st, g);
  mesh(new THREE.SphereGeometry(0.008, 12, 10).translate(0.46, 0.204, -0.163), st, g);                   // kablo mafsalı
  mesh(rbox(0.05, 0.05, 0.018, 0.006, 0.5, 0.11, -0.14), pl, g);                                         // konum anahtarı
  mesh(rbox(0.022, 0.016, 0.014, 0.003, 0.52, 0.14, -0.142), pl, g);
  // soğutucu rakorları, devir sensörleri, havalandırma
  for (const y of [-0.08, -0.02]) mesh(cylZ(0.009, 0.13, 0.146, 6).translate(0.455, y, 0), st, g);
  for (const x of [0.38, 0.43]) { mesh(cylY(0.01, 0.163, 0.185, 12).translate(x, 0, -0.06), pl, g); mesh(rbox(0.016, 0.012, 0.02, 0.003, x, 0.19, -0.06), pl, g); }
  mesh(cylY(0.004, 0.163, 0.2, 8).translate(0.41, 0, 0.0), rb, g); mesh(cylY(0.008, 0.2, 0.21, 10).translate(0.41, 0, 0.0), rb, g);
  return g;
};
BUILD.sanzimanbeyni = ({ mat }) => mesh(rbox(0.12, 0.03, 0.09, 0.006, 0.45, 0.182, 0.07), mat('#33363b', { roughness: 0.7, metalness: 0.15 }));
BUILD.sanzimansogutucu = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8d9399', { roughness: 0.5, metalness: 0.6 });
  mesh(rbox(0.07, 0.08, 0.07, 0.01, 0.40, 0.04, 0.165), m, g);
  mesh(tube([[0.42, 0.0, 0.14], [0.44, -0.05, 0.12], [0.46, -0.08, 0.13]], 0.005, 6), m, g);
  return g;
};
BUILD.akslar = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#7f858b', { roughness: 0.45, metalness: 0.7 }), b = mat('#25282c', { roughness: 0.85, metalness: 0.05 });
  const y = DIFF.y, z = DIFF.z;
  const shaft = (x0, x1) => mesh(cylX(0.014, x0, x1, 16).translate(0, y + (AXLE.y - y) * 0.5, z), m, g);
  shaft(0.62, HUB.L - 0.08); shaft(HUB.R + 0.08, 0.25);
  for (const [x0, x1] of [[0.60, 0.66], [HUB.L - 0.1, HUB.L - 0.03], [0.25, 0.19], [HUB.R + 0.1, HUB.R + 0.03]])
    mesh(canBetween([x0, y, z], [x1, y, z], 0.04, 0.016, 3), b, g);                                       // körükler
  for (const x of [HUB.L, HUB.R]) mesh(cylX(0.06, x - 0.03, x, 28).translate(0, AXLE.y, AXLE.z), m, g);  // göbekler
  mesh(cylX(0.031, -0.04, 0.0, 20).translate(0, y, z), m, g);                                               // ara yatak
  mesh(box(0.03, 0.05, 0.03, -0.02, y + 0.04, z + 0.02), m, g);
  return g;
};
BUILD.takozsag = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#6f757b', { roughness: 0.6, metalness: 0.5 }), r = mat('#25282c', { roughness: 0.85 });
  mesh(box(0.22, 0.025, 0.07, -0.325, 0.47, 0.03), m, g);
  mesh(cylY(0.0465, 0.41, 0.47, 32).translate(-0.46, 0, 0.03), r, g);
  mesh(rbox(0.13, 0.015, 0.13, 0.004, -0.47, 0.405, 0.03), m, g);
  mesh(cylY(0.012, 0, 0.16).rotateX(PI / 2).translate(-0.40, 0.475, 0.07), m, g);                        // üst tork kolu
  for (const z of [0.07, 0.23]) mesh(cylX(0.026, -0.41, -0.39, 20).translate(0, 0.475, z), r, g);
  return g;
};
BUILD.takozsol = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#6f757b', { roughness: 0.6, metalness: 0.5 }), r = mat('#25282c', { roughness: 0.85 });
  mesh(box(0.08, 0.03, 0.12, 0.58, 0.18, -0.03), m, g);
  mesh(cylY(0.035, 0, 0.06).rotateX(PI / 2).translate(0.58, 0.215, -0.06), r, g);
  mesh(box(0.2, 0.03, 0.05, 0.68, 0.215, -0.03), m, g);
  return g;
};
BUILD.torkkolu = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#6f757b', { roughness: 0.6, metalness: 0.5 }), r = mat('#25282c', { roughness: 0.85 });
  const a = [0.12, -0.19, -0.13], b = [0.12, -0.24, -0.36];
  mesh(tube([a, b], 0.012, 8), m, g);
  for (const p of [a, b]) mesh(cylX(0.025, p[0] - 0.015, p[0] + 0.015, 20).translate(0, p[1], p[2]), r, g);
  mesh(box(0.05, 0.04, 0.04, 0.12, -0.18, -0.115), m, g);
  return g;
};

export { slider };

// ================= 4. dalga · B1: ön takım, tekerlek ve fren =================
// Tekerlek: 205/60 R16 (Ø 652 mm), jant 6,5J16 ET44 (katalog D2F554A20A / A01A). Ön iz ≈ 1,56 m (HUB).
// Konum ve şekiller temsili; numaralar D2F550B03A, D2F550A30A, D2F552A30A, D2F550C01A çizimlerinden.
const TYRE = { r: 0.326, rim: 0.2032, w: 0.205, rimW: 0.165, et: 0.044 };
const SIDES = [[HUB.L, 1], [HUB.R, -1]];            // [tekerlek merkezi x, dışa doğru işaret]
const WY = AXLE.y, WZ = AXLE.z;
const SUS = { top: 0.40, kx: 0.065, sx: 0.20, sz: -0.05 }; // sz: dikme aksın biraz arkasında (hava kutusuna yer)
const SZ = AXLE.z + SUS.sz; // dikme üstü (y), porya ve dikme içe kaçıklıkları
const sideMesh = (geo, mat, g, s) => { const m = mesh(geo, mat, g); if (s < 0) m.scale.x = -1; return m; };

BUILD.lastik = ({ mat }) => {
  const g = new THREE.Group(), t = mat('#1b1d20', { roughness: 0.95, metalness: 0 });
  const h = TYRE.w / 2, r0 = TYRE.rim + 0.008, r1 = TYRE.r;
  const prof = [[r0, -h + 0.012], [r0 + 0.04, -h], [r1 - 0.03, -h + 0.006], [r1 - 0.006, -h + 0.03], [r1, -h + 0.05],
    [r1, h - 0.05], [r1 - 0.006, h - 0.03], [r1 - 0.03, h - 0.006], [r0 + 0.04, h], [r0, h - 0.012]];
  for (const [xc] of SIDES) mesh(latheX(prof, 64).translate(xc, WY, WZ), t, g);
  for (const [xc] of SIDES) for (const dx of [-0.055, -0.018, 0.018, 0.055])               // diş kanalları
    mesh(latheX([[r1 - 0.004, -0.004], [r1 + 0.0005, -0.004], [r1 + 0.0005, 0.004], [r1 - 0.004, 0.004]], 64).translate(xc + dx, WY, WZ),
      mat('#0d0e10', { roughness: 1 }), g);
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
BUILD.frendiski = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8d9196', { roughness: 0.5, metalness: 0.75 }), r = mat('#6a5a4c', { roughness: 0.8, metalness: 0.3 });
  for (const [xc, s] of SIDES) {
    const f = xc + s * TYRE.et, xd = f - s * 0.058, h = 0.013;               // sürtünme halkası (havalandırmalı, temsili Ø290)
    mesh(latheX([[0.085, -h], [0.145, -h], [0.145, h], [0.085, h]], 64).translate(xd, WY, WZ), m, g);
    mesh(latheX([[0.034, 0], [0.085, 0], [0.085, 0.004], [0.034, 0.004]], 40).translate(Math.min(f, f - s * 0.004), WY, WZ), r, g);  // şapka yüzü
    mesh(latheX([[0.082, 0], [0.086, 0], [0.086, 0.045], [0.082, 0.045]], 40).translate(Math.min(f, xd + s * h) , WY, WZ), r, g);   // şapka duvarı
  }
  return g;
};
BUILD.kaliper = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#3c4248', { roughness: 0.6, metalness: 0.5 }), p = mat('#8a6d4a', { roughness: 0.8 });
  for (const [xc, s] of SIDES) {
    const xd = xc + s * TYRE.et - s * 0.058;                                 // disk ortası
    const a = 0.9;                                                            // arka-üst (açı, +Y'den -Z'ye)
    const k = new THREE.Group(); g.add(k);
    mesh(rbox(0.07, 0.05, 0.11, 0.01, xd - s * 0.03, 0, 0), m, k);           // piston gövdesi (iç)
    mesh(rbox(0.022, 0.035, 0.1, 0.006, xd + s * 0.022, 0, 0), m, k);        // dış pabuç
    mesh(box(0.06, 0.012, 0.1, xd - s * 0.004, 0.032, 0), m, k);            // köprü
    for (const dx of [-0.017, 0.017]) mesh(box(0.008, 0.032, 0.09, xd + s * dx, 0.004, 0), p, k);  // balatalar
    k.position.set(0, WY + 0.12 * Math.cos(a), WZ - 0.12 * Math.sin(a)); k.rotation.x = -a;
  }
  return g;
};
BUILD.gobek = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#7f858b', { roughness: 0.45, metalness: 0.7 }), d = mat('#4d5258', { roughness: 0.6, metalness: 0.6 });
  for (const [xc, s] of SIDES) {
    const f = xc + s * TYRE.et;
    mesh(cylX(0.068, Math.min(f, f - s * 0.012), Math.max(f, f - s * 0.012), 40).translate(0, WY, WZ), m, g);  // göbek flanşı
    mesh(cylX(0.0415, Math.min(f - s * 0.012, f - s * 0.075), Math.max(f - s * 0.012, f - s * 0.075), 32).translate(0, WY, WZ), d, g); // rulman (Ø83)
    mesh(cylX(0.016, Math.min(f, f + s * 0.012), Math.max(f, f + s * 0.012), 6).translate(0, WY, WZ), d, g);    // göbek somunu
  }
  return g;
};
BUILD.porya = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#6c7278', { roughness: 0.7, metalness: 0.45 });
  for (const [xc, s] of SIDES) {
    const xk = xc + s * TYRE.et - s * SUS.kx;                                 // aks taşıyıcı (pivot support)
    mesh(rbox(0.05, 0.2, 0.12, 0.015, xk, WY - 0.01, WZ), m, g);
    mesh(rbox(0.035, 0.05, 0.13, 0.01, xk - s * 0.02, WY + 0.02, WZ - 0.12), m, g);          // rot kolu (arkaya)
    mesh(rbox(0.04, 0.06, 0.05, 0.01, xk - s * 0.01, WY - 0.06, WZ + 0.07), m, g);           // kaliper kulağı
    // salıncak pimi (swivel pin): taşıyıcının üstünden dikmeye yükselen kol
    mesh(tube([[xk, WY + 0.09, WZ], [xk - s * 0.06, WY + 0.2, (WZ + SZ) / 2], [xc - s * SUS.sx, WY + 0.22, SZ]], 0.02, 10), m, g);
    mesh(cylY(0.04, WY + 0.20, WY + 0.27, 24).translate(xc - s * SUS.sx, 0, SZ), m, g);      // amortisör kelepçesi
  }
  return g;
};
const SPR = { y0: WY + 0.30, y1: SUS.top - 0.03 };
BUILD.amortisor = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2c3035', { roughness: 0.55, metalness: 0.5 }), c = mat('#c7ccd2', { roughness: 0.2, metalness: 0.95 }),
    r = mat('#25282c', { roughness: 0.85 });
  for (const [xc, s] of SIDES) {
    const x = xc - s * SUS.sx;
    mesh(cylY(0.026, WY + 0.20, SPR.y0 + 0.08, 24).translate(x, 0, SZ), m, g);              // gövde
    mesh(cylY(0.011, SPR.y0 + 0.08, SUS.top, 16).translate(x, 0, SZ), c, g);                // mil
    mesh(cylY(0.05, SPR.y0 - 0.004, SPR.y0 + 0.006, 32).translate(x, 0, SZ), m, g);         // alt tabla
    mesh(latheY([[0.012, SUS.top - 0.11], [0.03, SUS.top - 0.1], [0.03, SUS.top - 0.03], [0.012, SUS.top - 0.02]], 24).translate(x, 0, SZ), r, g); // körük/takoz
    mesh(cylY(0.06, SUS.top - 0.012, SUS.top + 0.012, 32).translate(x, 0, SZ), r, g);       // üst takoz (kule)
  }
  return g;
};
BUILD.yay = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#3a6f3e', { roughness: 0.5, metalness: 0.4 });
  for (const [xc, s] of SIDES) {
    const x = xc - s * SUS.sx, n = 6.5, R = 0.072, pts = [];
    for (let i = 0; i <= 160; i++) {
      const t = i / 160, a = t * n * TAU;
      pts.push([x + R * Math.cos(a), SPR.y0 + 0.012 + t * (SPR.y1 - SPR.y0 - 0.02), SZ + R * Math.sin(a)]);
    }
    mesh(tube(pts, 0.0065, 8), m, g);
    mesh(cylY(0.08, SPR.y1 - 0.008, SPR.y1 + 0.004, 32).translate(x, 0, SZ), m, g);         // üst yay tablası
  }
  return g;
};
BUILD.altsalincak = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#5d636a', { roughness: 0.7, metalness: 0.45 }), r = mat('#25282c', { roughness: 0.85 });
  for (const [xc, s] of SIDES) {
    const bj = [xc + s * TYRE.et - s * SUS.kx, WY - 0.125, WZ];               // rotil (taşıyıcının altı)
    const pf = [xc - s * 0.40, WY - 0.14, WZ + 0.16], pr = [xc - s * 0.36, WY - 0.135, WZ - 0.20];   // iç uçlar şanzımanın altında
    mesh(tube([bj, [(bj[0] + pf[0]) / 2, bj[1] + 0.008, (bj[2] + pf[2]) / 2], pf], 0.016, 8), m, g);     // ön kol (07)
    mesh(tube([bj, [(bj[0] + pr[0]) / 2, bj[1] + 0.01, (bj[2] + pr[2]) / 2], pr], 0.02, 8), m, g);       // salıncak (06)
    mesh(tube([[bj[0] - s * 0.06, bj[1] + 0.004, bj[2] + 0.02], [pf[0] + s * 0.06, pf[1], pf[2] - 0.06], [pr[0] + s * 0.05, pr[1], pr[2] + 0.08]], 0.008, 6), m, g);
    mesh(cylZ(0.024, pf[2] - 0.03, pf[2] + 0.03).translate(pf[0], pf[1], 0), r, g);                       // burç (08)
    mesh(cylY(0.028, pr[1] - 0.02, pr[1] + 0.025).translate(pr[0], 0, pr[2]), r, g);                       // burç (13)
  }
  return g;
};
BUILD.rotiller = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8a9096', { roughness: 0.4, metalness: 0.7 }), r = mat('#25282c', { roughness: 0.85 });
  for (const [xc, s] of SIDES) {
    const x = xc + s * TYRE.et - s * SUS.kx;
    mesh(new THREE.SphereGeometry(0.018, 16, 12).translate(x, WY - 0.115, WZ), m, g);        // alt rotil (14)
    mesh(latheY([[0.004, 0], [0.024, 0.004], [0.02, 0.022], [0.012, 0.026]], 16).translate(x, WY - 0.12, WZ), r, g);  // toz körüğü (27)
    mesh(new THREE.SphereGeometry(0.016, 16, 12).translate(x - s * 0.02, WY + 0.09, WZ), m, g);  // pim mafsalı (12)
  }
  return g;
};
const ARB = { y: WY - 0.06, z: WZ - 0.20 };   // egzoz iniş borusunun üstünden geçer
BUILD.virajdemiri = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#383d42', { roughness: 0.55, metalness: 0.55 }), r = mat('#25282c', { roughness: 0.85 });
  const xl = HUB.L - 0.24, xr = HUB.R + 0.24;
  mesh(tube([[xr, ARB.y + 0.02, WZ - 0.07], [xr + 0.02, ARB.y, ARB.z + 0.04], [xr + 0.12, ARB.y, ARB.z], [xl - 0.12, ARB.y, ARB.z],
    [xl - 0.02, ARB.y, ARB.z + 0.04], [xl, ARB.y + 0.02, WZ - 0.07]], 0.012, 10), m, g);                     // Ø24
  for (const x of [xr + 0.2, xl - 0.2]) mesh(rbox(0.04, 0.04, 0.04, 0.008, x, ARB.y, ARB.z), r, g);           // yataklar (02)
  for (const [xc, s] of SIDES) {                                                                               // bağlantı çubukları (04)
    const xe = s > 0 ? xl : xr, top = [xc - s * SUS.sx + s * 0.035, WY + 0.24, SZ - 0.035];
    mesh(tube([[xe, ARB.y + 0.02, WZ - 0.07], [(xe + top[0]) / 2, (ARB.y + top[1]) / 2, WZ - 0.05], top], 0.007, 6), m, g);
    for (const p of [[xe, ARB.y + 0.02, WZ - 0.07], top]) mesh(new THREE.SphereGeometry(0.013, 12, 10).translate(...p), r, g);
  }
  return g;
};
