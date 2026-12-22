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
  const g = new THREE.Group(), m = mat('#7a8087', { roughness: 0.7, metalness: 0.4 }), dk = mat('#5e646b', { roughness: 0.8, metalness: 0.3 });
  const s = new THREE.Shape(); const r = 0.031;
  s.moveTo(-0.06, 0); s.lineTo(-r, 0); s.absarc(0, 0, r, PI, TAU, false); s.lineTo(0.06, 0);
  s.lineTo(0.06, -0.032); s.lineTo(0.05, -0.042); s.lineTo(-0.05, -0.042); s.lineTo(-0.06, -0.032); s.lineTo(-0.06, 0);
  // yatak kabuğu (ince açık renk yarım halka) — katalogda 3/4
  const brg = mat('#c8b27a', { roughness: 0.35, metalness: 0.8 });
  const shell = new THREE.Shape(); shell.moveTo(-0.031, 0); shell.absarc(0, 0, 0.031, PI, TAU, false); shell.lineTo(0.0295, 0);
  shell.absarc(0, 0, 0.0295, TAU, PI, true); shell.lineTo(-0.031, 0);
  C.mainX.forEach((x, i) => {
    mesh(extX(s, x - 0.011, 0.022, 0.001), m, g);
    mesh(extX(shell, x - 0.0105, 0.021), brg, g);
    for (const z of [0.045, -0.045]) mesh(cylY(0.0115, -0.0425, -0.03, 20).translate(x, 0, z), m, g);   // cıvata göbekleri
    mesh(box(0.008, 0.004, 0.05, x, -0.0435, 0), m, g);                                                 // alt kaburga
    for (let k = 0; k <= i; k++) mesh(box(0.0012, 0.0008, 0.004, x - 0.006 + k * 0.003, -0.0456, -0.03), dk, g); // sıra işaretleri (1–5)
  });
  return g;
};

// Flanşlı altı köşe başlı cıvata (baş +Y, gövde aşağı): pullu flanş, pahlı baş, gövdenin alt %40'ında diş (zikzak profil).
function a_boltGeo(rHead, rShank, len, threadFrac = 0.4) {
  const hh = rHead * 0.85;
  const head = new THREE.CylinderGeometry(rHead * 0.93, rHead, hh, 6); head.translate(0, 0.0012 + hh / 2, 0);
  const fl = new THREE.CylinderGeometry(rHead * 1.3, rHead * 1.3, 0.0012, 20); fl.translate(0, 0.0006, 0);
  const tl = len * threadFrac, p = Math.max(0.0012, rShank * 0.25), prof = [[0, -len], [rShank * 0.8, -len]];
  for (let y = -len + p / 2, k = 0; y < -len + tl; y += p / 2, k++) prof.push([k % 2 ? rShank * 0.86 : rShank, y]);
  prof.push([rShank, -len + tl], [rShank, 0], [0, 0]);
  const sh = latheY(prof, 10);
  return mergeGeos([head, fl, sh]);
}
BUILD.kepcivata = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b9ad86', { roughness: 0.45, metalness: 0.7 });
  const geo = a_boltGeo(0.0095, 0.006, 0.081);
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
  const g = new THREE.Group(), m = mat('#8f969e', { roughness: 0.6, metalness: 0.5 }), st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 }),
    dk = mat('#2c2f33', { roughness: 0.7, metalness: 0.2 });
  const prof = [[-0.212, -0.081], [0.212, -0.081], [0.212, -0.205], [0.2, -0.218], [-0.008, -0.218], [-0.05, -0.135],
    [-0.2, -0.135], [-0.212, -0.123]];
  mesh(extZ(prof, -0.118, 0.236, 0.008), m, g);
  mesh(box(0.432, 0.006, 0.27, 0, -0.078, 0), m, g);                       // flanş
  // flanş cıvataları (alttan, başlar aşağıda) — katalogda 71
  const bg = a_boltGeo(0.0055, 0.0035, 0.02);
  for (const z of [0.127, -0.127]) for (let i = 0; i < 7; i++) { const b = mesh(bg, st, g); b.rotation.x = PI; b.position.set(-0.19 + i * 0.0633, -0.081, z); }
  // yan yüz kaburgaları: derin hazne ve sığ bölüm
  for (const z of [0.1275, -0.1275]) {                                                         // pahlı dış yüz z ±0,126
    for (const x of [0.03, 0.09, 0.15]) mesh(rbox(0.005, 0.12, 0.004, 0.0015, x, -0.146, z), m, g);
    for (const x of [-0.17, -0.11]) mesh(rbox(0.005, 0.044, 0.004, 0.0015, x, -0.105, z), m, g);
    mesh(rbox(0.41, 0.006, 0.004, 0.002, 0, -0.094, z), m, g);                                 // flanş altı yatay kaburga
  }
  // alt yüz kaburgaları (derin hazne)
  for (const x of [0.05, 0.12, 0.18]) mesh(rbox(0.005, 0.004, 0.2, 0.0015, x, -0.2275, 0), m, g);   // alt yüz −0,226
  // boşaltma tapası (M14×1,25): pul + altı köşe
  mesh(cylY(0.0105, -0.2285, -0.2255, 20).translate(0.12, 0, 0.04), mat('#b07a4a', { roughness: 0.4, metalness: 0.8 }), g);
  mesh(cylY(0.0085, -0.2365, -0.2285, 6).translate(0.12, 0, 0.04), st, g);
  // yağ seviye sensörü (katalog 9) ve konnektörü
  mesh(cylY(0.013, -0.233, -0.2255, 24).translate(0.06, 0, -0.05), dk, g);
  mesh(rbox(0.014, 0.01, 0.018, 0.002, 0.06, -0.238, -0.05), dk, g);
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
  const g = new THREE.Group(), m = mat('#3b3f45', { roughness: 0.4, metalness: 0.6 }), fr = mat('#c9cdd2', { roughness: 0.3, metalness: 0.9 });
  const holes = C.cylX.map(x => holeXZ(x, 0, C.bore / 2 + 0.001));
  for (const x of C.mainX) for (const z of [0.075, -0.075]) holes.push(holeXZ(x, z, 0.007));
  for (const [x, z] of [[-0.2, 0.06], [-0.2, -0.06], [0.2, 0.06], [0.2, -0.06], [-0.14, 0.09], [0.0, -0.095], [0.14, 0.09]]) holes.push(holeXZ(x, z, 0.004)); // su/yağ geçişleri
  mesh(extY(shapeXZ([[-C.bx, -0.106], [C.bx, -0.106], [C.bx, 0.106], [-C.bx, 0.106]], holes), C.deck, 0.0013), m, g);
  // ateş halkaları ve kabartma (bead) çizgileri — çok katmanlı çelik conta
  for (const x of C.cylX) {
    mesh(latheY([[C.bore / 2 + 0.001, C.deck], [C.bore / 2 + 0.0035, C.deck], [C.bore / 2 + 0.0035, C.deck + 0.0014], [C.bore / 2 + 0.001, C.deck + 0.0014]], 48).translate(x, 0, 0), fr, g);
    const bead = new THREE.TorusGeometry(C.bore / 2 + 0.0065, 0.0007, 4, 48); bead.rotateX(PI / 2); bead.translate(x, C.deck + 0.0013, 0); mesh(bead, m, g);
  }
  // kalınlık sınıfı dili: öndeki çentik sayısı contanın kalınlığını gösterir (1,25 / 1,30 / 1,35 / 1,40)
  mesh(box(0.03, 0.0013, 0.012, 0.15, C.deck + 0.00065, 0.112), m, g);
  for (let k = 0; k < 3; k++) mesh(box(0.003, 0.0016, 0.004, 0.142 + k * 0.006, C.deck + 0.00065, 0.1165), fr, g);
  return g;
};

BUILD.kamyatagi = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#aeb4bb', { roughness: 0.55, metalness: 0.45 }), dk = mat('#6d737a', { roughness: 0.6, metalness: 0.5 });
  const ht = C.headTop, t = C.carTop;
  // çerçeve + yatak köprüleri (içindeki eksantrikler görünsün)
  const r = 0.0145, dy = C.camY - ht, dx = Math.sqrt(r * r - dy * dy), e = Math.asin(dy / r);
  const s = new THREE.Shape(); s.moveTo(-0.098, ht);
  for (const c of [-C.camZin, -C.camZex].sort((a, b) => a - b)) { s.lineTo(c - dx, ht); s.absarc(c, C.camY, r, PI + e, -e, true); }
  s.lineTo(0.098, ht); s.lineTo(0.098, t - 0.01); s.lineTo(0.09, t); s.lineTo(-0.09, t); s.lineTo(-0.098, t - 0.01); s.lineTo(-0.098, ht);
  for (const x of [...C.mainX, -0.209, 0.207]) mesh(extX(s, x - 0.008, 0.016), m, g);
  for (const sd of [1, -1]) {
    mesh(box(0.43, t - ht, 0.01, 0, (t + ht) / 2, sd * 0.093), m, g);
    for (const x of C.mainX) mesh(rbox(0.007, t - ht - 0.006, 0.004, 0.0015, x, (t + ht) / 2, sd * 0.1), m, g);            // dış kaburgalar
    mesh(rbox(0.41, 0.004, 0.004, 0.0015, 0, t - 0.006, sd * 0.1), m, g);                                                  // üst kenar dudağı
  }
  // uç tapaları (eksantrik delikleri) ve köprü numaraları
  for (const [x0, x1] of [[0.215, 0.2165]]) for (const z of [C.camZin, C.camZex]) mesh(cylX(0.0135, x0, x1, 24).translate(0, C.camY, z), dk, g);
  mesh(cylX(0.0135, -0.2185, -0.217, 24).translate(0, C.camY, C.camZin), dk, g);
  return g;
};

BUILD.kapak = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#33373c', { roughness: 0.7, metalness: 0.15 });   // videoda siyah plastik
  const st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 }), rb = mat('#1b1d20', { roughness: 0.95, metalness: 0 });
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
  // emme odası üstünde boylamasına kaburgalar ve kelepçe boncuğu
  for (const dy of [0.018, 0.026]) mesh(rbox(0.3, 0.003, 0.004, 0.0012, 0, b + 0.028 + dy, 0.098 + (dy > 0.02 ? 0.012 : 0.02)), m, g);
  { const bd = new THREE.TorusGeometry(0.0285, 0.0022, 8, 28); bd.lookAt(new THREE.Vector3(0.005, 0.005, 0.045)); bd.translate(0.233, b + 0.049, 0.205); mesh(bd, m, g); }
  // üst yüzde arka kaburga (enjektörlerin arkasında) ve enine kaburgalar
  mesh(rbox(0.38, 0.004, 0.004, 0.0015, 0, t + 0.0015, -0.038), m, g);
  for (const x of [-0.186, -0.093, 0.093, 0.186]) mesh(rbox(0.004, 0.004, 0.06, 0.0015, x, t - 0.006, -0.06), m, g);
  // arka kenarda ve uçlarda titreşim burçlu cıvatalar
  const bg = a_boltGeo(0.005, 0.003, 0.02);
  for (const x of [-0.17, -0.06, 0.06, 0.17]) { mesh(cylY(0.0075, b, b + 0.02, 18).translate(x, 0, -0.098), m, g);
    mesh(cylY(0.0065, b + 0.02, b + 0.023, 18).translate(x, 0, -0.098), rb, g); mesh(bg, st, g).position.set(x, b + 0.023, -0.098); }
  for (const x of [-0.211, 0.211]) { mesh(cylY(0.0075, b, b + 0.02, 18).translate(x, 0, -0.04), m, g); mesh(bg, st, g).position.set(x, b + 0.02, -0.04); }
  // karter gazı (PCV) çıkışı, arka eğimde
  mesh(tube([[0.05, t - 0.012, -0.062], [0.05, t + 0.004, -0.085], [0.05, t - 0.004, -0.12]], 0.0075, 14), m, g);
  mesh(latheY([[0.0075, 0], [0.0095, 0], [0.0095, 0.004], [0.0075, 0.004]], 18).translate(0.05, t - 0.016, -0.06), m, g);
  // yağ doldurma (videodan: ön, şanzıman tarafı) — boyun + kanatlı kapak
  mesh(cylY(0.02, t - 0.012, t + 0.022, 24).translate(0.19, 0, 0.045), m, g);
  const cap = mat('#25282c');
  mesh(cylY(0.026, t + 0.022, t + 0.034, 24).translate(0.19, 0, 0.045), cap, g);
  mesh(rbox(0.046, 0.01, 0.008, 0.003, 0.19, t + 0.039, 0.045), cap, g);                     // tutma kanadı
  for (let i = 0; i < 16; i++) { const a = i * TAU / 16; mesh(box(0.002, 0.01, 0.003, 0.19 + 0.0262 * Math.cos(a), t + 0.028, 0.045 + 0.0262 * Math.sin(a)), cap, g); } // tırtıl
  return g;
};

BUILD.motorkapagi = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2b2e33', { roughness: 0.75, metalness: 0.1 }), rb = mat('#141618', { roughness: 0.95 });
  const y0 = C.covTop + 0.022;
  const top = [[-0.2, -0.085], [-0.15, -0.115], [0.17, -0.115], [0.225, -0.07], [0.225, 0.12], [0.18, 0.15], [-0.15, 0.15], [-0.2, 0.1]];
  mesh(extY(shapeXZ(top), y0, 0.022, 0.012), m, g);
  for (let i = 0; i < 4; i++) {
    const r = mesh(new THREE.BoxGeometry(0.035, 0.014, 0.2), m, g);
    r.position.set(-0.11 + i * 0.075, y0 + 0.038, 0.02); r.rotation.y = 0.35;
  }
  mesh(box(0.11, 0.008, 0.045, 0.1, y0 + 0.036, -0.075), mat('#6d737a', { roughness: 0.4, metalness: 0.7 }), g); // HDi plakası
  for (let k = 0; k < 4; k++) mesh(box(0.012, 0.002, 0.026, 0.066 + k * 0.022, y0 + 0.041, -0.075), m, g);   // plakada harf kabartmaları (temsili)
  for (const [x, z] of [[-0.17, 0.1], [0.19, 0.1], [0.05, -0.1]]) mesh(cylY(0.012, y0 - 0.014, y0, 18).translate(x, 0, z), rb, g); // bağlantı lastikleri (katalog 2)
  mesh(box(0.03, 0.003, 0.02, 0.165, y0 + 0.0345, 0.11), rb, g);                                             // yağ kapağı penceresi çevresi
  return g;
};

// ---- krank mekanizması (hareketli) ----
BUILD.krank = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#c4bfb5', { roughness: 0.35, metalness: 0.8 }), ms = mat('#e0ddd6', { roughness: 0.18, metalness: 0.95 }),
    dk = mat('#3c3f43', { roughness: 0.6, metalness: 0.4 });
  // muylular taşlanmış (parlak); kenarlarda radyüs halkaları
  const fil = (x, y, r) => { const t = new THREE.TorusGeometry(r, 0.0016, 6, 32); t.rotateY(PI / 2); t.translate(x, y, 0); mesh(t, m, g); };
  for (const x of C.mainX) { mesh(cylX(0.030, x - 0.012, x + 0.012, 32), ms, g); fil(x - 0.0115, 0, 0.0295); fil(x + 0.0115, 0, 0.0295);
    mesh(cylZ(0.0028, -0.0306, -0.0296, 10).translate(x, 0, 0), dk, g); }                       // ana muylu yağ deliği
  const pinUp = [1, -1, -1, 1];          // 1 ve 4 yukarı, 2 ve 3 aşağı
  C.cylX.forEach((x, i) => {
    const py = pinUp[i] * C.R;
    mesh(cylX(0.025, x - 0.013, x + 0.013, 32).translate(0, py, 0), ms, g);
    fil(x - 0.0125, py, 0.0245); fil(x + 0.0125, py, 0.0245);
    mesh(cylZ(0.0026, 0.0244, 0.0254, 10).translate(x, py, 0), dk, g);                            // muylu yağ deliği
    for (const side of [-1, 1]) {
      const mx = x + side * 0.0465;
      const a = side < 0 ? mx + 0.012 : x + 0.013, b = side < 0 ? x - 0.013 : mx - 0.012;
      const cw = py > 0 ? -PI / 2 : PI / 2;
      // kol: pim ve ana muylu çevresi + karşı ağırlık (geniş yelpaze, katalogdaki gibi yuvarlak)
      const pts = [...circlePts(0, py, 0.034, 24), ...circlePts(0, 0, 0.038, 24), ...circlePts(0, 0, 0.074, 28, cw - 1.25, cw + 1.25),
        ...circlePts(0, 0, 0.066, 4, cw - 1.42, cw + 1.42)];
      mesh(extX(shapeZY(hull(pts)), a + 0.002, b - a - 0.004, 0.002), m, g);
      // karşı ağırlık dış yüzünde işleme izi (balans delikleri) — bazı kollarda
      if ((i + (side > 0 ? 1 : 0)) % 2 === 0) mesh(cylX(0.006, side < 0 ? b - 0.0005 : a - 0.0005, side < 0 ? b + 0.0005 : a + 0.0005, 14)
        .translate(0, 0.062 * Math.sin(cw), 0.062 * Math.cos(cw)), dk, g);
    }
  });
  // ön uç: kademeli uç + kama yuvası (kasnak/triger dişlisi), uçta cıvata deliği
  mesh(cylX(0.021, -0.30, -0.198, 28), m, g);
  mesh(box(0.03, 0.0012, 0.006, -0.25, 0.0207, 0), dk, g);
  mesh(cylX(0.009, -0.3008, -0.2998, 16), dk, g);
  mesh(cylX(0.047, 0.198, 0.233, 40), m, g);                  // arka flanş
  mesh(cylX(0.015, 0.233, 0.2334, 20), dk, g);                 // pilot yuvası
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
  const g = new THREE.Group(), m = mat('#d3d6da', { roughness: 0.4, metalness: 0.6 }), gr = mat('#787c81', { roughness: 0.85, metalness: 0.2 }),
    rel = mat('#bfc3c8', { roughness: 0.5, metalness: 0.6 }), st = mat('#9aa0a6', { roughness: 0.3, metalness: 0.9 });
  const pg = pistonGeo(), pin = cylX(0.014, -0.031, 0.031, 20), R = C.bore / 2 - 0.0002, h = C.compH;
  // etek grafit kaplaması (itki yüzleri ±z), pim uçları ve segmanları (pim ekseni x)
  const coat = new THREE.CylinderGeometry(R + 0.0002, R + 0.0002, 0.026, 16, 1, true, -0.42, 0.84); coat.translate(0, -0.017, 0);
  const coat2 = coat.clone().rotateY(PI);
  const pinEnd = cylX(0.012, R - 0.0004, R + 0.0003, 20), pinEnd2 = pinEnd.clone().translate(-2 * R + 0.0001, 0, 0);
  const clip = new THREE.TorusGeometry(0.0128, 0.0006, 4, 24); clip.rotateY(PI / 2);
  // tepe: supap cepleri (4) — emme önde, egzoz arkada
  const reliefs = [];
  for (const dx of [-0.0165, 0.0165]) for (const z of [VZ, -VZ]) {
    const d = new THREE.CylinderGeometry(z > 0 ? 0.0135 : 0.0115, z > 0 ? 0.0135 : 0.0115, 0.0003, 20); d.translate(dx, h + 0.00015, z); reliefs.push(d);
  }
  const relGeo = mergeGeos(reliefs);
  const ps = C.cylX.map(x => { const p = new THREE.Group(); mesh(pg, m, p); mesh(pin, st, p);
    mesh(coat, gr, p); mesh(coat2, gr, p); mesh(pinEnd, m, p); mesh(pinEnd2, m, p); mesh(relGeo, rel, p);
    for (const sx of [-1, 1]) mesh(clip.clone().translate(sx * 0.0305, 0, 0), st, p);
    p.position.x = x; g.add(p); return p; });
  g.userData.anim = th => ps.forEach((p, i) => { p.position.y = slider(cylTheta(th, i)).yp; });
  return g;
};

BUILD.segmanlar = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#55595e', { roughness: 0.35, metalness: 0.85 }), ex = mat('#8a6d3b', { roughness: 0.5, metalness: 0.6 });
  const R = C.bore / 2;
  // halka (uç boşluklu): dikdörtgen kesit [r0, r1] × [y0, y1]
  const ringG = (r0, r1, y0, y1, a0) => new THREE.LatheGeometry([v2(r0, y0), v2(r1, y0), v2(r1, y1), v2(r0, y1), v2(r0, y0)], 40, a0, TAU - 0.05);
  const top = ringG(R - 0.0032, R - 0.0003, -0.001, 0.001, 0.3);                                  // 1. kompresyon
  const sec = new THREE.LatheGeometry([v2(R - 0.0032, -0.001), v2(R - 0.0003, -0.001), v2(R - 0.0006, 0.001), v2(R - 0.0032, 0.001), v2(R - 0.0032, -0.001)], 40, 2.4, TAU - 0.05); // 2. (konik yüz)
  const rail = (y) => ringG(R - 0.0026, R - 0.0003, y - 0.0003, y + 0.0003, 4.5);
  const oil = mergeGeos([rail(-0.00085), rail(0.00085)]), expd = ringG(R - 0.0032, R - 0.0024, -0.0011, 0.0011, 4.6);   // yağ segmanı: 2 ray + yaylı ayırıcı
  const ps = C.cylX.map(x => {
    const p = new THREE.Group(); p.position.x = x;
    const ys = [0.02225, 0.02925, 0.03625];
    mesh(top, m, p).position.y = ys[0]; mesh(sec, m, p).position.y = ys[1];
    mesh(oil, m, p).position.y = ys[2]; mesh(expd, ex, p).position.y = ys[2];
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
// Biyel: I kesitli gövde (ince gövde + kalın çerçeve), kep ayrım çizgisi, kabuklar, küçük uç burcu ve yağ deliği (D2F006A72A).
function a_rodRim() {
  const s = rodShape(), L = C.L, p = new THREE.Path();
  const pts = [[-0.0072, 0.06], [-0.0055, L - 0.032], [0.0055, L - 0.032], [0.0072, 0.06]];
  p.moveTo(...pts[0]); for (const q of pts.slice(1)) p.lineTo(...q); p.lineTo(...pts[0]);
  s.holes.push(p); return s;
}
BUILD.biyeller = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#99a0a7', { roughness: 0.45, metalness: 0.75 }), dk = mat('#3c4045', { roughness: 0.6, metalness: 0.4 }),
    brg = mat('#c8b27a', { roughness: 0.35, metalness: 0.8 }), brz = mat('#b5884a', { roughness: 0.4, metalness: 0.8 });
  const ext = (sh, d) => { const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: 0.0008, bevelSize: 0.0008, bevelSegments: 1, curveSegments: 18 });
    geo.translate(0, 0, -d / 2); geo.rotateY(PI / 2); return geo; };
  const rim = ext(a_rodRim(), 0.0204), web = ext(rodShape(), 0.011);
  const split = mergeGeos([box(0.0232, 0.0007, 0.02, 0, 0, 0.037), box(0.0232, 0.0007, 0.02, 0, 0, -0.037)]);
  const shells = latheX([[0.0252, -0.0105], [0.0268, -0.0105], [0.0268, 0.0105], [0.0252, 0.0105], [0.0252, -0.0105]], 32);
  const bush = latheX([[0.014, -0.0105], [0.0146, -0.0105], [0.0146, 0.0105], [0.014, 0.0105], [0.014, -0.0105]], 24).translate(0, C.L, 0);
  const oilH = cylY(0.0022, C.L + 0.0212, C.L + 0.0222, 10);
  const rods = C.cylX.map(x => { const r = new THREE.Group(); r.userData.x = x;
    mesh(rim, m, r); mesh(web, m, r); mesh(split, dk, r); mesh(shells, brg, r); mesh(bush, brz, r); mesh(oilH, dk, r);
    g.add(r); return r; });
  g.userData.anim = th => rods.forEach((r, i) => placeRod(r, cylTheta(th, i), r.userData.x));
  return g;
};
BUILD.biyelcivata = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b9ad86', { roughness: 0.45, metalness: 0.7 });
  const geo = a_boltGeo(0.0072, 0.0045, 0.05, 0.45);
  const sets = C.cylX.map(x => {
    const s = new THREE.Group(); s.userData.x = x;
    for (const z of [0.033, -0.033]) { const b = mesh(geo, m, s); b.rotation.x = PI; b.position.set(0, -0.028, z); }
    g.add(s); return s;
  });
  g.userData.anim = th => sets.forEach((s, i) => placeRod(s, cylTheta(th, i), s.userData.x));
  return g;
};

BUILD.krankdisli = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#9aa0a6', { roughness: 0.4, metalness: 0.8 }), r = PULLEYS.krankdisli.r;
  mesh(gearX(21, r - 0.0032, r - 0.0006, C.tX, 0.0285, [circHole(0, 0, 0.021)]), m, g);
  for (const dx of [-0.0148, 0.0148]) mesh(latheX([[0.021, -0.0007], [r + 0.0042, -0.0007], [r + 0.0042, 0.0007], [0.021, 0.0007], [0.021, -0.0007]], 40).translate(C.tX + dx, 0, 0), m, g); // kayış kılavuz flanşları
  mesh(box(0.0285, 0.0015, 0.0028, C.tX, 0.0215, 0), mat('#2f3236'), g);                     // kama
  mesh(box(0.0012, 0.004, 0.0016, C.tX - 0.0158, r + 0.001, 0), mat('#e8e4d0', { roughness: 0.6 }), g); // ayar işareti
  g.userData.anim = th => { g.rotation.x = th; }; return g;
};
BUILD.hedef = ({ mat }) => {
  const m = mat('#8b9096', { roughness: 0.4, metalness: 0.8 });
  const o = mesh(gearX(60, 0.046, 0.05, -0.2575, 0.0098, [circHole(0, 0, 0.021)], 2), m);
  o.userData.anim = th => { o.rotation.x = th; }; return o;
};
BUILD.kasnak = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#5d6268', { roughness: 0.6, metalness: 0.5 }), rb = mat('#17191b', { roughness: 0.95, metalness: 0 }),
    dk = mat('#2c3034', { roughness: 0.7, metalness: 0.3 });
  const pts = [[0.021, -0.016], [0.034, -0.016], [0.034, -0.004], [0.054, -0.004], [0.054, -0.0125]];
  const n = 12;
  pts.push([0.0605, -0.0125]);
  for (let i = 0; i <= n; i++) pts.push([i % 2 ? 0.0685 : 0.072, -0.0125 + 0.025 * i / n]);
  pts.push([0.0605, 0.0125], [0.054, 0.0125], [0.054, 0.004], [0.034, 0.004], [0.034, 0.012], [0.021, 0.012], [0.021, -0.016]);
  mesh(latheX(pts, 56).translate(-0.282, 0, 0), m, g);
  // sönümleyici kauçuk halka (göbek ile dış çember arası) — katalog 15
  mesh(latheX([[0.054, -0.012], [0.0605, -0.012], [0.0605, 0.012], [0.054, 0.012], [0.054, -0.012]], 56).translate(-0.282, 0, 0), rb, g);
  // göbek tarafında 4 hafifletme deliği, ön yüzde
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + PI / 4; mesh(cylX(0.0065, -0.2865, -0.2855, 16).translate(0, 0.044 * Math.cos(a), 0.044 * Math.sin(a)), dk, g); }
  mesh(box(0.003, 0.003, 0.0015, -0.2945, 0.0715, 0), mat('#e8e4d0', { roughness: 0.6 }), g);                  // ayar (ÜÖN) işareti
  mesh(a_boltGeo(0.011, 0.007, 0.07, 0.3).rotateZ(PI / 2).translate(-0.299, 0, 0), mat('#b9ad86', { metalness: 0.7, roughness: 0.4 }), g);
  g.userData.anim = th => { g.rotation.x = th; }; return g;
};
BUILD.flexplate = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#7c8288', { roughness: 0.55, metalness: 0.6 }), st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 });
  // sac plaka: merkez delik, 6 hafifletme deliği, 4 tork konvertörü cıvata deliği (katalog 11)
  const holes = [holeZY(0, 0, 0.03)];
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.26; holes.push(holeZY(0.088 * Math.cos(a), 0.088 * Math.sin(a), 0.0115)); }
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4; holes.push(holeZY(0.122 * Math.cos(a), 0.122 * Math.sin(a), 0.0045)); }
  mesh(extX(shapeZY(circlePts(0, 0, 0.138, 96).slice(0, -1), holes), 0.2328, 0.0024, 0, 16), m, g);
  // preslenmiş basamak halkası
  mesh(latheX([[0.052, 0], [0.06, 0], [0.06, 0.0016], [0.052, 0.0016], [0.052, 0]], 64).translate(0.2352, 0, 0), m, g);
  mesh(gearX(135, 0.141, 0.1455, 0.238, 0.011, [circHole(0, 0, 0.136)]), m, g);
  mesh(latheX([[0.136, -0.0055], [0.141, -0.0055], [0.141, 0.0055], [0.136, 0.0055], [0.136, -0.0055]], 96).translate(0.238, 0, 0), m, g);   // çember gövdesi
  // takviye pulu + 8 krank cıvatası (flanşlı baş)
  mesh(latheX([[0.03, 0], [0.047, 0], [0.047, 0.002], [0.03, 0.002], [0.03, 0]], 48).translate(0.2352, 0, 0), st, g);
  const bg = a_boltGeo(0.0062, 0.004, 0.02); bg.rotateZ(-PI / 2);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8; mesh(bg.clone().translate(0.2372, 0.037 * Math.cos(a), 0.037 * Math.sin(a)), st, g); }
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
  const g = new THREE.Group(), m = mat('#4f8fbf', { roughness: 0.4, metalness: 0.6 }), st = mat('#a9aeb3', { roughness: 0.35, metalness: 0.85 }),
    rb = mat('#3a2f2a', { roughness: 0.9, metalness: 0 });
  const H = 0.038, turns = 6.5, rr = 0.0098;
  // uçlarda kapalı (sık) sarımlı yay: yükseklik fonksiyonu kenarlarda yavaş
  const pts = Array.from({ length: 141 }, (_, i) => { const t = i / 140, y = (t - Math.sin(t * TAU) * 0.06) * H; return new THREE.Vector3(rr * Math.cos(t * turns * TAU), y, rr * Math.sin(t * turns * TAU)); });
  const spring = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.0016, 6);
  const ret = mergeGeos([latheY([[0.003, 0], [0.0105, 0], [0.0105, 0.002], [0.006, 0.006], [0.003, 0.006], [0.003, 0]], 20),
    latheY([[0.0026, -0.001], [0.0034, -0.001], [0.0048, 0.005], [0.0026, 0.005]], 12)]);                          // üst tabla + tırnaklar
  const seat = latheY([[0.0045, 0], [0.012, 0], [0.012, 0.0012], [0.0045, 0.0012], [0.0045, 0]], 20);                // alt oturma pulu (9)
  const seal = latheY([[0.003, 0], [0.0058, 0], [0.0058, 0.006], [0.0045, 0.0085], [0.003, 0.0085]], 14);             // supap gövde keçesi (11)
  const items = VALVES.map(v => {
    mesh(seat, st, g).position.set(v.x, 0.2988, v.z); mesh(seal, rb, g).position.set(v.x, 0.3, v.z);
    const s = mesh(spring, m, g); s.position.set(v.x, 0.300, v.z);
    const r = mesh(ret, st, g); r.position.set(v.x, 0.300 + H, v.z);
    return { s, r, v };
  });
  g.userData.anim = th => items.forEach(({ s, r, v }) => {
    const l = valveLift(v, th); s.scale.y = (H - l) / H; r.position.y = 0.300 + H - l;
  });
  return g;
};

const ADJ_Z = 0.055;
BUILD.itici = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b5b9bd', { roughness: 0.35, metalness: 0.8 }), dk = mat('#55595e', { roughness: 0.5, metalness: 0.7 });
  // hidrolik itici (katalog 1): gövde, yağ kanalı yivi + deliği, piston başı ve küre
  const geo = latheY([[0, 0], [0.006, 0], [0.006, 0.014], [0.0055, 0.0145], [0.0055, 0.0175], [0.006, 0.018], [0.006, 0.03], [0.0045, 0.0305],
    [0.0045, 0.031], [0.004, 0.0315], [0.0035, 0.0329], [0, 0.0329]], 20);
  const hole = cylZ(0.0011, 0.0054, 0.0062, 8).translate(0, 0.016, 0);
  for (const v of VALVES) { const y = vTip - 0.0329 + 0.001, z = Math.sign(v.z) * ADJ_Z;
    mesh(geo, m, g).position.set(v.x, y, z); mesh(hole, dk, g).position.set(v.x, y, z); }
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
    for (const x of [-0.217, -0.201]) mesh(cylX(0.0152, x - 0.0015, x + 0.0015, 24), m, c);              // eksenel baskı yakaları
    mesh(cylX(0.0095, 0.205, 0.207, 6), m, c);                                                           // uçta altıgen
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
  const g = new THREE.Group(), m = mat('#4a4f55', { roughness: 0.5, metalness: 0.8 }), pn = mat('#a7adb3', { roughness: 0.3, metalness: 0.9 });
  const x = -0.195;
  const path = beltPath([[C.camZex, C.camY, 0.022], [C.camZin, C.camY, 0.022]], 0.003);
  mesh(ribbon(path, x - 0.0035, 0.002, -0.002, 0.004), m, g);                                     // iç ve dış bakla plakaları
  mesh(ribbon(path, x + 0.0035, 0.002, -0.002, 0.004), m, g);
  // bakla pimleri (8 mm adım)
  const pins = []; let acc = 0;
  for (let i = 0; i < path.length; i++) {
    const a = path[i], b = path[(i + 1) % path.length]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    acc += d; if (acc >= 0.008) { acc -= 0.008; pins.push(cylX(0.0016, x - 0.0048, x + 0.0048, 8).translate(0, a[1], a[0])); }
  }
  mesh(mergeGeos(pins), pn, g);
  const sprockets = [C.camZin, C.camZex].map(z => {
    const s = mesh(gearX(22, 0.0195, 0.0225, x, 0.007), m, g); s.position.set(0, C.camY, z); return s;
  });
  mesh(box(0.008, 0.006, 0.05, x, C.camY + 0.027, 0), mat('#2f3236'), g);   // kızak
  g.userData.anim = th => sprockets.forEach(s => { s.rotation.x = th / 2; });
  return g;
};

// ---- triger ----
BUILD.kayis = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#1e2023', { roughness: 0.85, metalness: 0.05 }), tx = mat('#3a3d41', { roughness: 0.9 });
  const path = beltPath(beltCircles(), 0.003);
  mesh(ribbon(path, C.tX, 0.0254, -0.0018, 0.0032), m, g);
  // iç yüzde dişler (hatve 9,525 mm) — katalogda 116 diş
  const n = path.length, teeth = []; let acc = 0;
  for (let i = 0; i < n; i++) {
    const a = path[(i - 1 + n) % n], c = path[i], b = path[(i + 1) % n];
    const tu = b[0] - a[0], tv = b[1] - a[1], l = Math.hypot(tu, tv), nu = tv / l, nv = -tu / l;
    acc += Math.hypot(c[0] - a[0], c[1] - a[1]) / 2 + Math.hypot(b[0] - c[0], b[1] - c[1]) / 2;
    if (acc < C.belt) continue; acc -= C.belt;
    const t = new THREE.BoxGeometry(0.0244, 0.0016, 0.0042); t.rotateX(Math.atan2(nu, nv)); t.translate(C.tX, c[1] + nv * -0.0026, c[0] + nu * -0.0026);
    teeth.push(t);
  }
  mesh(mergeGeos(teeth), m, g);
  // dış yüzde yazı bandı (temsili)
  mesh(ribbon(path, C.tX, 0.006, 0.0031, 0.0035), tx, g);
  return g;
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
// dişli kasnağa ön yüz ayrıntısı ekler (çocuk olarak, kasnakla birlikte döner): göbek, orta somun/cıvata, ayar cıvataları, işaret
function a_pulleyDetail(build, opts) {
  return (ctx) => {
    const o = build(ctx), st = ctx.mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 }), P = PULLEYS[opts.key];
    const xf = C.tX - 0.0135;                                                                 // ön yüz
    mesh(latheX([[0.0, 0], [opts.hub, 0], [opts.hub, 0.004], [0.0, 0.004]], 32).translate(xf - 0.004, 0, 0), o.material, o);
    const nut = cylX(opts.nut, xf - 0.0105, xf - 0.004, 6); mesh(nut, st, o);
    for (let i = 0; i < (opts.bolts || 0); i++) { const a = i * TAU / opts.bolts + 0.5;
      mesh(cylX(0.0045, xf - 0.003, xf, 6).translate(0, opts.br * Math.cos(a), opts.br * Math.sin(a)), st, o); }
    mesh(box(0.0015, 0.004, 0.0018, xf - 0.0006, P.r - 0.0045, 0), ctx.mat('#e8e4d0', { roughness: 0.6 }), o);   // ayar işareti
    return o;
  };
}
BUILD.kamdisli = a_pulleyDetail(toothedPulley('kamdisli', 42, 0.027,
  [...Array(5)].map((_, i) => circHole(0.037 * Math.cos(i * TAU / 5), 0.037 * Math.sin(i * TAU / 5), 0.012)).concat([circHole(0, 0, 0.012)])),
  { key: 'kamdisli', hub: 0.021, nut: 0.009, bolts: 3, br: 0.016 });
BUILD.pompadisli = a_pulleyDetail(toothedPulley('pompadisli', 22, 0.027, [circHole(0, 0, 0.01)]), { key: 'pompadisli', hub: 0.014, nut: 0.0085 });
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
// makara: dönen dış bilezik (children[0]) + sabit orta cıvata; gergide eksantrik plaka, ibre ve sabit işaret
function a_roller(key, color) {
  return (ctx) => {
    const g = roller(key, color)(ctx), st = ctx.mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 }), P = PULLEYS[key];
    const xf = C.tX - 0.0135;
    if (key === 'gergi') {
      g.remove(g.children[1]);                                                                  // eski kol
      const pl = ctx.mat('#3a3e43', { roughness: 0.6, metalness: 0.5 });
      mesh(latheX([[0, 0], [0.0175, 0], [0.0175, 0.0025], [0, 0.0025]], 28).translate(xf - 0.0028, 0.004, -0.003), pl, g);     // eksantrik plaka
      mesh(rbox(0.0025, 0.024, 0.005, 0.001, xf - 0.0016, 0.022, -0.003), pl, g);                                       // ibre
      mesh(rbox(0.004, 0.012, 0.012, 0.002, C.tX + 0.019, P.r + 0.008, -0.003), pl, g);                                // sabit braket
      mesh(box(0.0012, 0.006, 0.0016, xf - 0.0032, 0.033, -0.003), ctx.mat('#e8e4d0', { roughness: 0.6 }), g);         // ayar işareti
      mesh(cylX(0.0028, xf - 0.0045, xf - 0.0028, 6).translate(0, 0.004, 0.009), st, g);                                // ayar altıgeni
    }
    mesh(latheX([[0.006, 0], [0.012, 0], [0.012, 0.0015], [0.006, 0.0015]], 20).translate(xf - 0.006, 0, 0), st, g);      // pul
    mesh(cylX(0.0085, xf - 0.0125, xf - 0.006, 6), st, g);                                                              // orta cıvata başı
    return g;
  };
}
BUILD.gergi = a_roller('gergi', '#c9ccd0');
BUILD.avara = a_roller('avara', '#c9ccd0');

BUILD.kapaklar = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#3a3f46', { roughness: 0.8, metalness: 0.05, kabuk: 0.22 }), st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85, kabuk: 0.22 });
  const pts = hull(beltCircles().flatMap(([u, v, r]) => circlePts(u, v, r + 0.022, 20)));
  const xf = C.tX - 0.03;
  mesh(extX(shapeZY(pts, [holeZY(0, 0, 0.026)]), xf, 0.003), m, g);       // ön yüz
  const inner = hull(beltCircles().flatMap(([u, v, r]) => circlePts(u, v, r + 0.019, 20)));
  const ring = shapeZY(pts, [new THREE.Path(inner.map(([z, y]) => v2(-z, y)).reverse())]);
  mesh(extX(ring, xf, 0.048), m, g);                                         // yan duvar
  mesh(box(0.046, 0.004, 0.24, C.tX - 0.004, 0.205, 0.0), mat('#15171a', { kabuk: 0.5 }), g); // üst/alt kapak birleşimi
  // ön yüzde kasnak çıkıntıları (eksantrik ve pompa kasnağı üstü kabartma halka) ve kaburgalar
  for (const k of ['kamdisli', 'pompadisli']) { const P = PULLEYS[k], t = new THREE.TorusGeometry(P.r + 0.008, 0.0018, 6, 48); t.rotateY(PI / 2); t.translate(xf - 0.0002, P.v, P.u); mesh(t, m, g); }
  for (const [u0, v0, u1, v1] of [[-0.12, 0.26, -0.05, 0.33], [0.1, 0.24, 0.17, 0.3], [-0.11, 0.06, -0.05, 0.16], [0.09, 0.05, 0.16, 0.13]]) {
    const L = Math.hypot(u1 - u0, v1 - v0), r = new THREE.BoxGeometry(0.003, 0.003, L); r.rotateX(-Math.atan2(v1 - v0, u1 - u0)); r.translate(xf - 0.0012, (v0 + v1) / 2, (u0 + u1) / 2); mesh(r, m, g);
  }
  // kenar boyunca alçak başlı flanşlı cıvatalar (katalog 71) ve klipsler
  const per = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; per.push([a, b, Math.hypot(b[0] - a[0], b[1] - a[1])]); }
  const total = per.reduce((q, e) => q + e[2], 0), cu = pts.reduce((q, p) => q + p[0], 0) / pts.length, cv = pts.reduce((q, p) => q + p[1], 0) / pts.length;
  const at = d => { for (const [a, b, l] of per) { if (d <= l) return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; d -= l; } return pts[0]; };
  const head = mergeGeos([new THREE.CylinderGeometry(0.0042, 0.0042, 0.0022, 6).translate(0, 0.0017, 0), new THREE.CylinderGeometry(0.0058, 0.0058, 0.0006, 18).translate(0, 0.0003, 0)]);
  head.rotateZ(PI / 2);                                                       // baş −X'e bakar
  for (let k = 0; k < 11; k++) {
    const [u, v] = at(total * (k + 0.5) / 11), du = cu - u, dv = cv - v, dl = Math.hypot(du, dv);
    const pu = u + du / dl * 0.011, pv = v + dv / dl * 0.011;
    if (Math.hypot(pu, pv) < 0.085) continue;                                 // kasnak bölgesi
    mesh(head.clone().translate(xf, pv, pu), st, g);
    if (k % 3 === 1) mesh(rbox(0.012, 0.008, 0.008, 0.002, xf + 0.03, v - dv / dl * 0.002, u - du / dl * 0.002), m, g);   // klips
  }
  return g;
};

// ---- grup B ortak yardımcılar (katalogdan detaylandırma, v3.5) ----
const b_Y = new THREE.Vector3(0, 1, 0), b_Z = new THREE.Vector3(0, 0, 1);
function b_merge(list) {                                   // büyük dizilerde güvenli birleştirme (yalnız konum + normal)
  const geos = list.map(g => g.index ? g.toNonIndexed() : g);
  let n = 0; for (const g of geos) n += g.attributes.position.array.length;
  const pos = new Float32Array(n), nor = new Float32Array(n); let o = 0;
  for (const g of geos) { pos.set(g.attributes.position.array, o); nor.set(g.attributes.normal.array, o); o += g.attributes.position.array.length; }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return out;
}
function b_at(geo, p, dir, from = b_Y) {                   // geometriyi 'from' ekseni 'dir' yönüne bakacak şekilde p'ye koy
  geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(from, V(...dir).normalize())); geo.translate(p[0], p[1], p[2]); return geo;
}
const b_curve = pts => new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal');   // tube() ile aynı eğri
function b_ringsOn(pts, ts, r, rr) {                       // eğri üzerinde t konumlarında halka (kelepçe/körük)
  const c = b_curve(pts), out = [];
  for (const t of ts) { const p = c.getPointAt(t), d = c.getTangentAt(t); out.push(b_at(new THREE.TorusGeometry(r, rr, 6, 28), [p.x, p.y, p.z], [d.x, d.y, d.z], b_Z)); }
  return b_merge(out);
}
function b_clampsOn(pts, ts, r, w = 0.009) {               // hortum kelepçesi: bant + vida yuvası
  const c = b_curve(pts), out = [];
  for (const t of ts) {
    const p = c.getPointAt(t), d = c.getTangentAt(t);
    out.push(b_at(latheY([[r, -w / 2], [r + 0.0015, -w / 2], [r + 0.0015, w / 2], [r, w / 2]], 28), [p.x, p.y, p.z], [d.x, d.y, d.z]));
    const side = new THREE.Vector3().crossVectors(d, Math.abs(d.y) < 0.9 ? b_Y : new THREE.Vector3(1, 0, 0)).normalize();
    const q = p.clone().addScaledVector(side, r + 0.004);
    out.push(b_at(new THREE.BoxGeometry(0.008, w, 0.008), [q.x, q.y, q.z], [d.x, d.y, d.z]));
  }
  return b_merge(out);
}
function b_hexAt(p, dir, r, h) { return b_at(new THREE.CylinderGeometry(r, r, h, 6), p, dir); }
// Su pompası (D2F112A72A): 3 kulaklı gövde flanşı, salyangoz şişkinliği, cıvatalar, dişli kasnak (dönüyor)
BUILD.supompasi = ({ mat }) => {
  const g = new THREE.Group(), P = PULLEYS.supompasi, m = mat('#a3a9af', { roughness: 0.5, metalness: 0.6 }), st = mat('#8d9399', { roughness: 0.4, metalness: 0.8 });
  mesh(latheX([[0, -0.008], [0.045, -0.008], [0.045, 0.004], [0, 0.004]], 36).translate(-0.211, P.v, P.u), m, g);
  mesh(earsX(0.047, 3, 0.012, -0.2155, -0.2115, 0.6).translate(0, P.v, P.u), m, g);                         // gövde flanşı (kulaklar)
  mesh(latheX([[0.012, 0], [0.03, 0], [0.034, 0.006], [0.02, 0.012], [0.012, 0.012]], 28).translate(-0.226, P.v, P.u), m, g); // mil yatağı göbeği
  mesh(new THREE.SphereGeometry(0.028, 18, 12, 0, PI).scale(0.35, 1, 1).rotateY(-PI / 2).translate(-0.207, P.v - 0.012, P.u + 0.02), m, g); // salyangoz şişkinliği
  for (let k = 0; k < 3; k++) { const a = 0.6 + k * TAU / 3; mesh(cylX(0.0045, -0.2195, -0.2155, 6).translate(0, P.v + 0.053 * Math.sin(a), P.u - 0.053 * Math.cos(a)), st, g); }
  const pul = mesh(gearX(19, P.r - 0.0034, P.r - 0.0006, C.tX, 0.027, [circHole(0, 0, 0.008)]), mat('#9ba1a7', { roughness: 0.4, metalness: 0.8 }), g);
  pul.position.set(0, P.v, P.u);
  const ratio = PULLEYS.krankdisli.r / P.r;
  g.userData.anim = th => { pul.rotation.x = th * ratio; };
  return g;
};

BUILD.kafacivata = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b9ad86', { roughness: 0.45, metalness: 0.7 });
  const geo = a_boltGeo(0.0095, 0.006, 0.126, 0.3);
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
// Turbo yağ boruları (D2F003L16A, 3 ve 4–5): banjo rakoru ve cıvatası, ara bağlantı somunu, dönüş flanşı ve kelepçeler
BUILD.turboyag = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#9ea3a8', { roughness: 0.35, metalness: 0.8 }), h = mat('#24272b', { roughness: 0.8, metalness: 0.1 });
  const P1 = [[0.12, 0.12, -0.13], [0.12, 0.2, -0.16], [0.09, 0.235, -0.22], [0.067, 0.22, -0.245]];
  const P2 = [[0.067, 0.15, -0.245], [0.07, 0.09, -0.22], [0.08, 0.02, -0.16], [0.085, -0.03, -0.135]];
  mesh(tube(P1, 0.004), m, g); mesh(tube(P2, 0.008), h, g);
  mesh(b_hexAt([0.12, 0.115, -0.13], [0, 1, 0], 0.008, 0.01), m, g);                                       // bloğa rakor
  mesh(b_ringsOn(P1, [0.45], 0.0055, 0.0018), m, g);                                                        // ara kelepçe
  mesh(b_clampsOn(P2, [0.06, 0.94], 0.0085), m, g);                                                         // hortum kelepçeleri
  mesh(rbox(0.028, 0.006, 0.022, 0.002, 0.085, -0.033, -0.135), m, g);                                      // bloğa dönüş flanşı
  return g;
};

// Hava filtresi kutusu (D2F114G75A): alt gövde kaburgaları, kapak kaburgaları, klipsler, emiş ağzı
BUILD.havakutusu = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2c2f34', { roughness: 0.8, metalness: 0.05 }), k = mat('#3a3e44', { roughness: 0.6, metalness: 0.2 });
  mesh(rbox(0.38, 0.06, 0.24, 0.015, AB.x, AB.y - 0.04, AB.z), m, g);                  // alt gövde
  mesh(rbox(0.38, 0.06, 0.24, 0.015, AB.x, AB.y + 0.035, AB.z), m, g);                 // kapak
  mesh(box(0.325, 0.074, 0.153, AB.x, AB.y, AB.z), mat('#d9c58c', { roughness: 0.9, metalness: 0 }), g); // filtre elemanı
  const EM = [[AB.x - 0.05, AB.y - 0.06, AB.z + 0.12], [AB.x - 0.06, AB.y - 0.1, AB.z + 0.25], [AB.x - 0.08, AB.y - 0.16, AB.z + 0.45], [AB.x - 0.09, AB.y - 0.18, AB.z + 0.56]];
  mesh(tube(EM, 0.035), m, g);                                                                              // emiş borusu
  const rib = [];
  for (let i = 0; i < 5; i++) { const x = AB.x - 0.14 + i * 0.07;
    for (const s of [-1, 1]) rib.push(box(0.006, 0.05, 0.008, x, AB.y - 0.045, AB.z + s * 0.122)); }      // alt gövde yan kaburgaları
  for (let i = 0; i < 6; i++) rib.push(box(0.004, 0.006, 0.2, AB.x - 0.15 + i * 0.06, AB.y + 0.067, AB.z)); // kapak üst kaburgaları
  rib.push(box(0.34, 0.006, 0.004, AB.x, AB.y + 0.067, AB.z));
  mesh(b_merge(rib), m, g);
  mesh(rbox(0.392, 0.008, 0.252, 0.004, AB.x, AB.y - 0.005, AB.z), k, g);                                   // birleşim dudağı
  const cl = [];
  for (const [x, z] of [[-0.13, 1], [0.0, 1], [0.13, 1], [-0.13, -1], [0.0, -1], [0.13, -1], [0.195, 0]]) {   // yaylı klipsler
    if (z) { cl.push(box(0.022, 0.03, 0.006, AB.x + x, AB.y + 0.004, AB.z + z * 0.128)); cl.push(box(0.012, 0.006, 0.012, AB.x + x, AB.y + 0.02, AB.z + z * 0.123)); }
    else { cl.push(box(0.006, 0.03, 0.022, AB.x + x, AB.y + 0.004, AB.z)); }
  }
  mesh(b_merge(cl), mat('#8a9096', { roughness: 0.4, metalness: 0.8 }), g);
  mesh(latheY([[0.035, 0], [0.045, -0.02], [0.047, -0.026], [0.036, -0.026]], 28).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(b_Y, V(-0.01, -0.02, 0.11).normalize()))
    .translate(EM[3][0], EM[3][1], EM[3][2]), m, g);                                                        // emiş ağzı (genişleyen)
  return g;
};
// Debimetre (D2F119G73A, 11): gövde boğazı ve flanşları, sensör başı, konnektör ve kilidi, kelepçeler
BUILD.debimetre = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#3d4146', { roughness: 0.6, metalness: 0.2 }), c = mat('#1e2125', { roughness: 0.7 });
  const x0 = AB.x - 0.19, y = AB.y - 0.03, z = AB.z - 0.09;
  mesh(latheX([[0.03, 0], [0.04, 0], [0.04, 0.008], [0.036, 0.012], [0.036, 0.078], [0.04, 0.082], [0.04, 0.09], [0.03, 0.09]], 32).translate(x0 - 0.09, y, z), m, g);
  mesh(rbox(0.05, 0.026, 0.034, 0.005, x0 - 0.045, y + 0.044, z), c, g);                                   // sensör başı
  mesh(rbox(0.022, 0.018, 0.024, 0.003, x0 - 0.045, y + 0.064, z + 0.016), c, g);                          // konnektör
  mesh(box(0.012, 0.004, 0.01, x0 - 0.045, y + 0.075, z + 0.022), mat('#6e7378'), g);                       // kilit dili
  for (const xx of [x0 - 0.072, x0 - 0.018]) mesh(cylX(0.0055, xx - 0.004, xx + 0.004, 6).translate(0, y + 0.036, z - 0.02), mat('#9aa0a6', { metalness: 0.8, roughness: 0.4 }), g);
  for (const xx of [x0 - 0.086, x0 - 0.004]) mesh(latheX([[0.0405, 0], [0.042, 0], [0.042, 0.007], [0.0405, 0.007]], 28).translate(xx - 0.0035, y, z), mat('#9aa0a6', { metalness: 0.8, roughness: 0.4 }), g);
  return g;
};
// Turbo emiş hortumu (D2F114G75A, 3–A–B): körüklü bölüm, uç kelepçeleri, rezonatör halkaları
BUILD.turbogiris = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#25282c', { roughness: 0.85, metalness: 0.05 });
  const x0 = AB.x - 0.28, y = AB.y - 0.03, z = AB.z - 0.09;
  const P = [[x0, y, z], [x0 - 0.03, y, z - 0.05], [0.24, 0.28, -0.2], [0.24, 0.2, -0.245], COMP_IN.map((v, i) => i ? v : v - 0.006)];
  mesh(tube(P, 0.03), m, g);
  const ts = []; for (let i = 0; i < 9; i++) ts.push(0.38 + i * 0.028);
  mesh(b_ringsOn(P, ts, 0.031, 0.0035), m, g);                                                              // körük
  mesh(b_ringsOn(P, [0.18, 0.21], 0.0315, 0.003), m, g);                                                    // rezonatör halkaları
  mesh(b_clampsOn(P, [0.02, 0.975], 0.031, 0.011), mat('#9aa0a6', { roughness: 0.4, metalness: 0.8 }), g);
  return g;
};
// Intercooler (D2F003L36A): sık kanatlı petek ve borular, nervürlü üst/alt hava depoları, kauçuk takozlar, boncuklu ağızlar
BUILD.intercooler = ({ mat }) => {
  const g = new THREE.Group(), alu = mat('#a7adb3', { roughness: 0.5, metalness: 0.6 }), core = mat('#4b5056', { roughness: 0.7, metalness: 0.5 });
  const W = 0.147, H = 0.24, D = 0.076;
  mesh(box(W, H, D, ICP.x, ICP.y, ICP.z), core, g);                                                         // petek
  const fins = [];
  for (let i = 0; i < 30; i++) fins.push(box(W + 0.002, 0.0024, D + 0.001, ICP.x, ICP.y - H / 2 + 0.006 + i * (H - 0.012) / 29, ICP.z));   // hava boruları
  for (let i = 0; i < 26; i++) for (const s of [-1, 1]) fins.push(box(0.0008, H - 0.004, 0.003, ICP.x - W / 2 + 0.004 + i * (W - 0.008) / 25, ICP.y, ICP.z + s * (D / 2 + 0.0006))); // kanat çizgileri
  mesh(b_merge(fins), alu, g);
  for (const s of [-1, 1]) mesh(box(0.004, H, D + 0.004, ICP.x + s * (W / 2 + 0.002), ICP.y, ICP.z), alu, g);    // yan sac
  for (const s of [1, -1]) {
    mesh(rbox(0.16, 0.04, 0.085, 0.012, ICP.x, ICP.y + s * 0.14, ICP.z), alu, g);                           // hava depoları
    const r = []; for (let i = 0; i < 4; i++) r.push(box(0.004, 0.03, 0.09, ICP.x - 0.06 + i * 0.04, ICP.y + s * 0.142, ICP.z));
    mesh(b_merge(r), alu, g);
  }
  mesh(cylY(0.012, ICP.y + 0.16, ICP.y + 0.178).translate(ICP.x + 0.03, 0, ICP.z), mat('#1f2226', { roughness: 0.9 }), g);
  mesh(cylY(0.012, ICP.y - 0.178, ICP.y - 0.16).translate(ICP.x + 0.03, 0, ICP.z), mat('#1f2226', { roughness: 0.9 }), g);
  mesh(cylX(0.026, ICP.x - 0.12, ICP.x - 0.07).translate(0, ICP.y - 0.14, ICP.z), alu, g);
  mesh(cylX(0.028, ICP.x - 0.12, ICP.x - 0.07).translate(0, ICP.y + 0.14, ICP.z), alu, g);
  for (const [r, yy] of [[0.026, -0.14], [0.028, 0.14]]) mesh(new THREE.TorusGeometry(r + 0.001, 0.0025, 6, 28).rotateY(PI / 2).translate(ICP.x - 0.112, ICP.y + yy, ICP.z), alu, g); // boncuklar
  return g;
};
// Intercooler hortumları (D2F003L64A): kelepçeler (8, 9), sert ara boru bölümü ve bağlantı halkaları
BUILD.ichortum = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#25282c', { roughness: 0.85, metalness: 0.05 }), st = mat('#9aa0a6', { roughness: 0.4, metalness: 0.8 });
  const A = [COMP_OUT, [0.125, 0.0, -0.22], [0.2, -0.2, -0.24], [0.36, -0.27, -0.04], [0.45, -0.25, 0.3], [ICP.x - 0.12, ICP.y - 0.14, ICP.z]];
  const B = [[ICP.x - 0.12, ICP.y + 0.14, ICP.z], [0.42, 0.3, 0.45], [0.3, 0.44, 0.33], [DOSER[0], DOSER[1], DOSER[2] + 0.03]];
  mesh(tube(A, 0.025), m, g); mesh(tube(B, 0.028), m, g);
  mesh(b_ringsOn(A, [0.42, 0.62], 0.0265, 0.004), mat('#3c4046', { roughness: 0.5, metalness: 0.5 }), g); // sert boru birleşim halkaları
  mesh(b_clampsOn(A, [0.015, 0.4, 0.64, 0.985], 0.0255, 0.01), st, g);
  mesh(b_clampsOn(B, [0.02, 0.975], 0.0285, 0.011), st, g);
  return g;
};
// Hava kelebeği / dozaj gövdesi (D2F003L64A, 7): gövde ve flanş, elektrik motoru yuvası, konnektör, cıvatalar
BUILD.dozaj = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#9da3a9', { roughness: 0.45, metalness: 0.6 }), k = mat('#2a2d31', { roughness: 0.7 });
  const [x, y, z] = DOSER;
  const body = new THREE.CylinderGeometry(0.032, 0.032, 0.05, 28); body.rotateX(PI / 2); body.translate(x, y, z); mesh(body, m, g);
  mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.006, 28).rotateX(PI / 2).translate(x, y, z - 0.026), m, g);  // giriş flanşı
  mesh(new THREE.CylinderGeometry(0.041, 0.041, 0.008, 4).rotateX(PI / 2).rotateZ(PI / 4).translate(x, y, z + 0.027), m, g); // çıkış flanşı (kare)
  mesh(rbox(0.04, 0.05, 0.045, 0.008, x + 0.04, y + 0.005, z), k, g);                                       // motor yuvası
  mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.04, 20).translate(x + 0.04, y - 0.012, z), k, g);       // motor gövdesi
  mesh(rbox(0.02, 0.016, 0.022, 0.003, x + 0.068, y + 0.02, z), k, g);                                      // konnektör
  for (const [a, b] of [[0.026, 0.026], [-0.026, 0.026], [0.026, -0.026], [-0.026, -0.026]])
    mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.012, 6).rotateX(PI / 2).translate(x + a, y + b, z + 0.034), mat('#8f959b', { metalness: 0.8, roughness: 0.4 }), g);
  return g;
};

// ---- egzoz ----
const PORT_Y = C.headBot + 0.055, COLL = [0.025, 0.255, -0.195];
// Egzoz manifoldu (D2F117A70B, 1): port başına flanş göbekleri, runner'lar arası döküm köprüleri, toplayıcı ve turbo flanşı
BUILD.egzozman = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#4c4f54', { roughness: 0.85, metalness: 0.4 });
  mesh(extZ([[-0.197, PORT_Y - 0.0395], [0.197, PORT_Y - 0.0395], [0.197, PORT_Y + 0.0395], [-0.197, PORT_Y + 0.0395]], -0.134, 0.01, 0.002), m, g);
  const R = [];
  for (const x of C.cylX) {
    const P = [[x, PORT_Y, -0.13], [x * 0.75 + 0.006, PORT_Y - 0.004, -0.158], [COLL[0] + (x - COLL[0]) * 0.3, 0.27, -0.185], [COLL[0], COLL[1], COLL[2]]];
    mesh(tube(P, 0.017, 14), m, g); R.push(P);
    mesh(rbox(0.05, 0.05, 0.012, 0.006, x, PORT_Y, -0.139), m, g);                                         // port göbeği
  }
  const web = [];
  for (let i = 0; i < 3; i++) {                                                                             // runner'lar arası köprüler
    const a = b_curve(R[i]).getPointAt(0.35), b = b_curve(R[i + 1]).getPointAt(0.35), L = a.distanceTo(b);
    web.push(b_at(new THREE.BoxGeometry(0.006, L, 0.014), [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2], [b.x - a.x, b.y - a.y, b.z - a.z]));
  }
  mesh(b_merge(web), m, g);
  mesh(new THREE.SphereGeometry(0.033, 20, 14).scale(1.4, 1, 1).translate(...COLL), m, g);
  mesh(box(0.075, 0.01, 0.05, COLL[0], 0.24, -0.195), m, g);
  for (const [dx, dz] of [[-0.03, -0.018], [0.03, -0.018], [-0.03, 0.018], [0.03, 0.018]]) mesh(rbox(0.012, 0.012, 0.012, 0.003, COLL[0] + dx, 0.24, -0.195 + dz), m, g); // flanş kulakları
  mesh(cylY(0.006, 0.28, 0.3).rotateX(0.5).translate(COLL[0] + 0.03, 0, -0.2), m, g);                      // EGR alma ağzı
  return g;
};
// Isı kalkanı (D2F117H60A, 3): kabartma çizgileri, delikli kenar, bağlantı cıvataları
BUILD.isikalkani = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#c9cdd1', { roughness: 0.35, metalness: 0.8, kabuk: 0.55 });
  const arc = [[-0.125, 0.345], [-0.16, 0.34], [-0.195, 0.32], [-0.22, 0.285], [-0.228, 0.24]];
  const band = arc.concat(arc.slice().reverse().map(([z, y]) => [z + 0.003, y - 0.003]));
  mesh(extX(shapeZY(band), -0.2, 0.4), m, g);
  const em = arc.map(([z, y]) => [z - 0.0025, y + 0.002]);
  const embo = arc.concat(em.slice().reverse());
  const ribs = []; for (let i = 0; i < 9; i++) ribs.push(extX(shapeZY(embo), -0.18 + i * 0.045, 0.012));  // kabartmalar
  mesh(b_merge(ribs), m, g);
  for (const x of [-0.17, 0.0, 0.17]) mesh(cylY(0.006, 0.345, 0.351, 6).translate(x, 0, -0.13), mat('#8c9196', { metalness: 0.8, roughness: 0.4 }), g);
  return g;
};
const TOUT = [TB.x - 0.09, TB.y, TB.z];
const PC0 = [-0.06, 0.12, -0.27], PC1 = [-0.075, -0.05, -0.33];
// Ön katalizör (D2F117A70B, 10–15): giriş/çıkış flanşları ve cıvataları, kaynak dikişleri, yarım ısı kalkanı
BUILD.oncat = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8e9398', { roughness: 0.45, metalness: 0.75 }), st = mat('#6f747a', { roughness: 0.5, metalness: 0.8 });
  mesh(tube([TOUT, [-0.045, 0.18, -0.25], PC0], 0.03), m, g);
  mesh(canBetween(PC0, PC1, 0.05, 0.03), m, g);
  const d = [PC1[0] - PC0[0], PC1[1] - PC0[1], PC1[2] - PC0[2]], L = Math.hypot(...d), u = d.map(v => v / L);
  const at = t => PC0.map((v, i) => v + d[i] * t);
  mesh(b_at(new THREE.CylinderGeometry(0.044, 0.044, 0.008, 28), TOUT.map((v, i) => i ? v : v - 0.004), [1, 0, 0]), st, g);   // turbo çıkış flanşı
  for (const t of [0.22, 0.78]) mesh(b_at(new THREE.TorusGeometry(0.0505, 0.0022, 6, 36), at(t), u, b_Z), st, g);          // kaynak dikişleri
  mesh(b_at(new THREE.CylinderGeometry(0.058, 0.058, L * 0.56, 28, 1, true, 0, PI), at(0.5), u), mat('#c9cdd1', { roughness: 0.35, metalness: 0.8, kabuk: 0.5 }), g); // ısı kalkanı
  mesh(b_at(new THREE.CylinderGeometry(0.046, 0.046, 0.01, 3), at(1.02), u), st, g);                     // çıkış flanşı (3 kulak)
  return g;
};
const FAP_Z0 = -0.70, FAP_Z1 = -1.06, FX = -0.03;
// Katalizör + FAP (D2F117A70B, 16; D2F117H60A): bölüm flanşları ve cıvataları, kaynak dikişleri, basınç alma memeleri, askı
BUILD.fap = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#9a9fa4', { roughness: 0.45, metalness: 0.75 }), st = mat('#6f747a', { roughness: 0.5, metalness: 0.8 });
  mesh(tube([PC1, [-0.07, -0.12, -0.38], [-0.045, FLOOR + 0.03, -0.45], [FX, FLOOR + 0.02, -0.5]], 0.032), m, g);
  mesh(canBetween([FX, FLOOR + 0.02, -0.5], [FX, FLOOR + 0.02, FAP_Z0 + 0.01], 0.066, 0.032, 2), m, g);   // katalizör
  const oct = [], R = 0.082;
  for (let i = 0; i < 8; i++) { const a = PI / 8 + i * PI / 4; oct.push([FX + R * Math.cos(a), FLOOR + 0.02 + R * Math.sin(a)]); }
  mesh(extZ(oct, FAP_Z1, FAP_Z0 - FAP_Z1 - 0.01, 0.006), m, g);                                            // FAP
  mesh(canBetween([FX, FLOOR + 0.02, FAP_Z1], [FX, FLOOR + 0.02, FAP_Z1 - 0.06], 0.07, 0.026), m, g);
  const yc = FLOOR + 0.02;
  for (const z of [FAP_Z0 + 0.012, FAP_Z1 - 0.004]) {                                                      // FAP uç flanşları (3 cıvata)
    mesh(cylZ(0.09, z - 0.004, z + 0.004, 8).rotateZ(PI / 8).translate(FX, yc, 0), st, g);
    for (let k = 0; k < 3; k++) { const a = PI / 2 + k * TAU / 3; mesh(cylZ(0.006, z - 0.01, z + 0.01, 6).translate(FX + 0.095 * Math.cos(a), yc + 0.095 * Math.sin(a), 0), st, g); }
  }
  for (const z of [FAP_Z1 + 0.06, (FAP_Z0 + FAP_Z1) / 2, FAP_Z0 - 0.06]) mesh(cylZ(0.0845, z - 0.0015, z + 0.0015, 8).rotateZ(PI / 8).translate(FX, yc, 0), st, g); // sarma bantları
  for (const z of [FAP_Z0 + 0.03, FAP_Z1 - 0.02]) mesh(cylY(0.005, FLOOR + 0.05, FLOOR + 0.075).translate(FX + 0.05, 0, z), st, g);  // fark basınç memeleri
  mesh(cylY(0.006, yc + 0.07, yc + 0.09).translate(FX - 0.03, 0, -0.56), st, g);                          // sıcaklık sondası yuvası
  mesh(box(0.008, 0.05, 0.02, FX + 0.06, yc + 0.07, FAP_Z1 + 0.03), st, g);                               // askı
  mesh(cylX(0.014, FX + 0.055, FX + 0.08).translate(0, yc + 0.1, FAP_Z1 + 0.03), mat('#1f2226', { roughness: 0.9 }), g);
  return g;
};
// Fark basınç sensörü (D2F116J55B, 1–6): gövde, konnektör, braket, boru uçlarında kauçuk hortumlar
BUILD.fapsensor = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2d3035', { roughness: 0.6, metalness: 0.2 }), p = mat('#a8adb2', { roughness: 0.4, metalness: 0.7 }), r = mat('#1d1f22', { roughness: 0.9 });
  const S = [0.17, 0.33, -0.17];
  mesh(rbox(0.045, 0.03, 0.03, 0.006, ...S), m, g);
  mesh(rbox(0.018, 0.016, 0.022, 0.003, S[0], S[1] + 0.022, S[2] + 0.004), m, g);                         // konnektör
  mesh(box(0.05, 0.004, 0.04, S[0], S[1] - 0.017, S[2] - 0.01), p, g);                                    // braket
  for (const dx of [-0.01, 0.01]) mesh(cylY(0.004, S[1] - 0.035, S[1] - 0.014).translate(S[0] + dx, 0, S[2]), p, g); // memeler
  const T1 = [[S[0] - 0.01, S[1] - 0.02, S[2]], [0.1, 0.1, -0.3], [0.02, -0.1, -0.5], [FX + 0.05, FLOOR + 0.07, FAP_Z0 + 0.03]];
  const T2 = [[S[0] + 0.01, S[1] - 0.02, S[2]], [0.13, 0.08, -0.32], [0.06, -0.12, -0.8], [FX + 0.05, FLOOR + 0.07, FAP_Z1 - 0.02]];
  mesh(tube(T1, 0.003, 6), p, g); mesh(tube(T2, 0.003, 6), p, g);
  for (const T of [T1, T2]) { const c = b_curve(T); for (const [t0, t1] of [[0, 0.06], [0.96, 1]]) {
    const pts = []; for (let i = 0; i <= 4; i++) { const q = c.getPointAt(t0 + (t1 - t0) * i / 4); pts.push([q.x, q.y, q.z]); }
    mesh(tube(pts, 0.0055, 8), r, g); } }                                                                   // kauçuk uç hortumları
  mesh(tube([[-0.02, 0.06, -0.31], [-0.03, 0.08, -0.36], [-0.05, 0.12, -0.38]], 0.004, 6), p, g);         // sıcaklık sondası
  mesh(b_hexAt([-0.02, 0.06, -0.31], [0.1, -1, 0.5], 0.007, 0.008), p, g);
  return g;
};
// Arka susturucu ve ara boru (D2F117E70A): oval susturucu, kıvrık kenar dikişleri, kelepçe (2), kauçuk askılar (7), çıkış ucu
BUILD.arkaegzoz = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8d9297', { roughness: 0.5, metalness: 0.7 }), st = mat('#6f747a', { roughness: 0.5, metalness: 0.8 }), r = mat('#1f2226', { roughness: 0.9 });
  const zr = -2.885;   // arka aks (araç: -2,725; motor aksın 16 cm önünde)
  const P = [[FX, FLOOR + 0.02, FAP_Z1 - 0.06], [-0.12, FLOOR - 0.02, -1.4], [-0.42, FLOOR - 0.03, -2.0], [-0.44, FLOOR + 0.02, zr + 0.25],
    [-0.44, FLOOR + 0.12, zr], [-0.36, FLOOR + 0.03, zr - 0.3], [-0.22, FLOOR - 0.01, -3.13]];
  mesh(tube(P, 0.025), m, g);
  const ov = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; ov.push([-0.12 + 0.25 * Math.cos(a), FLOOR - 0.01 + 0.085 * Math.sin(a)]); }  // oval kesit (x, y)
  const sh = extZ(ov.map(([x, y]) => [x, y]), -3.44, 0.28, 0.012);   // z boyunca uzat: x–y oval, 0,28 m
  mesh(sh, m, g);
  for (const z of [-3.44, -3.16]) mesh(extZ(ov.map(([x, y]) => [-0.12 + (x + 0.12) * 1.03, FLOOR - 0.01 + (y - FLOOR + 0.01) * 1.08]), z - 0.004, 0.008), st, g); // kenar dikişleri
  mesh(tube([[-0.36, FLOOR - 0.03, -3.4], [-0.4, FLOOR - 0.04, -3.55], [-0.42, FLOOR - 0.05, -3.64]], 0.024), m, g);
  mesh(latheY([[0.024, 0], [0.03, 0], [0.03, 0.05], [0.027, 0.05]], 24).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(b_Y, V(-0.02, -0.01, -0.09).normalize())).translate(-0.42, FLOOR - 0.05, -3.64), m, g); // çıkış ucu
  mesh(b_clampsOn(P, [0.5], 0.026, 0.02), st, g);                                                           // ara kelepçe
  for (const [x, y, z] of [[-0.12, FLOOR + 0.02, -1.4], [-0.44, FLOOR + 0.06, zr + 0.25], [-0.3, FLOOR + 0.075, -3.3], [0.05, FLOOR + 0.075, -3.3]]) {   // askılar
    mesh(cylX(0.016, x - 0.006, x + 0.006).translate(0, y + 0.045, z), r, g);
    mesh(cylY(0.0035, y, y + 0.04).translate(x, 0, z), st, g);
  }
  return g;
};

// ---- EGR ----
const EGR = { x: 0.272, y: 0.35 };
// EGR valfi (D2F116J87A, 1): gövde kaburgaları ve flanşları, vakum kapsülü memesi, cıvatalar, conta flanşı
BUILD.egrvalf = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b1b6bb', { roughness: 0.45, metalness: 0.6 }), st = mat('#8f959b', { roughness: 0.4, metalness: 0.8 }), k = mat('#2c2f33');
  mesh(rbox(0.055, 0.055, 0.06, 0.01, EGR.x, EGR.y + 0.02, 0.14), m, g);
  mesh(latheY([[0, 0], [0.03, 0], [0.033, 0.01], [0.034, 0.011], [0.034, 0.013], [0.03, 0.022], [0, 0.022]], 28).translate(EGR.x, EGR.y + 0.047, 0.14), k, g);
  mesh(b_at(new THREE.CylinderGeometry(0.0035, 0.0035, 0.014, 8), [EGR.x + 0.016, EGR.y + 0.072, 0.145], [0.6, 1, 0]), k, g);   // vakum memesi
  mesh(tube([[EGR.x, EGR.y + 0.03, 0.17], [0.26, 0.42, 0.21], [DOSER[0] + 0.01, DOSER[1] - 0.01, DOSER[2] - 0.01]], 0.013), m, g);
  mesh(rbox(0.06, 0.06, 0.008, 0.006, EGR.x, EGR.y + 0.02, 0.106), m, g);                                    // giriş flanşı (soğutucu)
  const r = []; for (const dx of [-0.018, 0, 0.018]) r.push(box(0.004, 0.05, 0.062, EGR.x + dx, EGR.y + 0.02, 0.14));
  mesh(b_merge(r), m, g);                                                                                     // gövde kaburgaları
  for (const [dx, dy] of [[-0.022, -0.004], [0.022, -0.004], [-0.022, 0.044], [0.022, 0.044]]) mesh(cylZ(0.004, 0.098, 0.104, 6).translate(EGR.x + dx, EGR.y + dy, 0), st, g);
  mesh(b_at(new THREE.CylinderGeometry(0.019, 0.019, 0.006, 20), [EGR.x, EGR.y + 0.035, 0.18], [0.0, 0.4, 0.9]), m, g);  // çıkış borusu flanşı
  return g;
};
// EGR soğutucusu (D2F116J87A, 2–4): kaburgalı gövde, uç flanşları ve cıvataları, boncuklu su memeleri, braket
BUILD.egrsogutucu = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#9ca1a6', { roughness: 0.5, metalness: 0.65 }), st = mat('#80868c', { roughness: 0.45, metalness: 0.8 }), k = mat('#2a2d31');
  mesh(tube([[0.19, PORT_Y + 0.01, -0.14], [0.235, 0.36, -0.11], [EGR.x, EGR.y, -0.07]], 0.012), m, g);
  mesh(canBetween([EGR.x, EGR.y, -0.07], [EGR.x, EGR.y, 0.1], 0.028, 0.013, 4), m, g);
  mesh(tube([[EGR.x, EGR.y, 0.1], [EGR.x, EGR.y + 0.01, 0.115]], 0.013), m, g);
  for (const z of [-0.075, 0.098]) {                                                                          // uç flanşları
    mesh(cylZ(0.022, z - 0.003, z + 0.003, 3).rotateZ(PI / 2).translate(EGR.x, EGR.y, 0), st, g);
    for (let k2 = 0; k2 < 3; k2++) { const a = PI / 2 + PI + k2 * TAU / 3; mesh(cylZ(0.004, z - 0.006, z + 0.006, 6).translate(EGR.x + 0.019 * Math.cos(a), EGR.y + 0.019 * Math.sin(a), 0), st, g); }
  }
  for (const z of [-0.04, 0.07]) {                                                                            // su memeleri
    mesh(cylY(0.007, EGR.y + 0.02, EGR.y + 0.045).translate(EGR.x, 0, z), k, g);
    mesh(new THREE.TorusGeometry(0.0072, 0.0015, 6, 18).rotateX(PI / 2).translate(EGR.x, EGR.y + 0.04, z), k, g);
  }
  mesh(box(0.004, 0.05, 0.03, EGR.x - 0.03, EGR.y - 0.01, 0.01), st, g);                                      // braket
  return g;
};
// EGR/turbo vakum elektrovalfleri (D2F116J87A, 16–18): konnektörlü gövdeler, memeler, vakum deposu, hortum kelepçeleri
BUILD.egrvakum = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2b2e33', { roughness: 0.6, metalness: 0.2 }), l = mat('#1c1e21', { roughness: 0.8 }), c = mat('#47637d', { roughness: 0.6 });
  for (const z of [0.1, 0.15]) {
    mesh(rbox(0.035, 0.04, 0.03, 0.005, 0.275, 0.22, z), m, g);
    mesh(rbox(0.016, 0.014, 0.02, 0.003, 0.275 + 0.024, 0.232, z), c, g);                                    // konnektör
    mesh(cylY(0.0035, 0.24, 0.252).translate(0.275 - 0.008, 0, z), m, g);                                     // memeler
    mesh(cylY(0.0035, 0.188, 0.2).translate(0.275 + 0.008, 0, z), m, g);
    mesh(box(0.006, 0.05, 0.03, 0.255, 0.21, z), mat('#6f747a', { metalness: 0.8, roughness: 0.4 }), g);     // braket
  }
  mesh(rbox(0.05, 0.08, 0.06, 0.01, -0.02, -0.04, 0.17), m, g);                                            // vakum deposu
  mesh(cylY(0.004, 0.0, 0.012).translate(-0.02, 0, 0.17), m, g);
  const H = [[[-0.02, 0.0, 0.17], [0.05, 0.12, 0.2], [0.2, 0.2, 0.17], [0.275, 0.2, 0.12]], [[0.275, 0.245, 0.1], [0.28, 0.32, 0.12], [EGR.x, EGR.y + 0.06, 0.14]],
    [[0.275, 0.245, 0.15], [0.25, 0.3, 0.0], [0.17, 0.25, -0.2], [TB.x + 0.02, TB.y - 0.06, TB.z - 0.05]]];
  for (const h of H) { mesh(tube(h, 0.0025, 6), l, g); mesh(b_ringsOn(h, [0.5], 0.0032, 0.0012), mat('#c7a63a', { roughness: 0.5 }), g); } // renk bantlı klips
  return g;
};

// ---- yakıt ----
// Yüksek basınç pompası (D2F114N32N, 1): 3 kulaklı bağlantı flanşı, kaburgalı gövde, regülatör + konnektör, giriş/dönüş rakorları, çıkış somunu
BUILD.ybpompa = ({ mat }) => {
  const g = new THREE.Group(), P = PULLEYS.pompadisli, m = mat('#9aa0a6', { roughness: 0.5, metalness: 0.65 }), k = mat('#2b2e33'), st = mat('#b7bcc1', { roughness: 0.3, metalness: 0.85 });
  mesh(cylX(0.042, -0.222, -0.165, 32).translate(0, P.v, P.u), m, g);
  mesh(earsX(0.044, 3, 0.014, -0.2, -0.192, 0.3).translate(0, P.v, P.u), m, g);                           // bağlantı flanşı
  for (let i = 0; i < 3; i++) { const a = 0.3 + i * TAU / 3; mesh(cylX(0.0055, -0.192, -0.186, 6).translate(0, P.v + 0.052 * Math.sin(a), P.u - 0.052 * Math.cos(a)), st, g); }
  mesh(rbox(0.05, 0.075, 0.075, 0.012, -0.14, P.v, P.u), m, g);
  const r = []; for (const dy of [-0.025, 0, 0.025]) r.push(box(0.05, 0.004, 0.079, -0.14, P.v + dy, P.u)); mesh(b_merge(r), m, g); // kaburgalar
  mesh(cylY(0.011, P.v + 0.03, P.v + 0.062).translate(-0.14, 0, P.u), k, g);                              // basınç regülatörü
  mesh(rbox(0.018, 0.014, 0.022, 0.003, -0.14, P.v + 0.07, P.u + 0.008), k, g);                            // konnektör
  mesh(cylY(0.006, P.v + 0.03, P.v + 0.045).translate(-0.155, 0, P.u - 0.02), m, g);                    // çıkış
  mesh(b_hexAt([-0.155, P.v + 0.046, P.u - 0.02], [0, 1, 0], 0.0085, 0.008), st, g);                      // çıkış rakor somunu
  for (const [dz, c] of [[0.03, '#d8c48c'], [0.045, '#2b2e33']]) {                                          // giriş (bej) ve dönüş rakorları
    mesh(cylZ(0.005, P.u + dz - 0.005, P.u + dz + 0.012).translate(-0.12, P.v - 0.02, 0), st, g);
    mesh(cylZ(0.008, P.u + dz + 0.01, P.u + dz + 0.022).translate(-0.12, P.v - 0.02, 0), mat(c, { roughness: 0.6 }), g);
  }
  return g;
};
const RAIL = { y: 0.345, z: 0.128 };
// Common rail (D2F114N87K, 2): bağlantı kulakları ve cıvataları, çıkış rakorları, uç tapası, basınç sensörü + konnektör
BUILD.rail = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#a3a9af', { roughness: 0.35, metalness: 0.8 }), k = mat('#2b2e33');
  mesh(cylX(0.011, -0.19, 0.19, 24).translate(0, RAIL.y, RAIL.z), m, g);
  for (const x of C.cylX) { mesh(cylY(0.006, RAIL.y, RAIL.y + 0.017).translate(x, 0, RAIL.z), m, g); mesh(b_hexAt([x, RAIL.y + 0.012, RAIL.z], [0, 1, 0], 0.0085, 0.007), m, g); }
  mesh(cylX(0.006, -0.212, -0.19).translate(0, RAIL.y, RAIL.z), m, g); mesh(b_hexAt([-0.2, RAIL.y, RAIL.z], [1, 0, 0], 0.0095, 0.008), m, g);   // giriş rakoru (pompadan)
  mesh(cylX(0.009, 0.19, 0.225).translate(0, RAIL.y, RAIL.z), k, g);                                     // basınç sensörü
  mesh(b_hexAt([0.196, RAIL.y, RAIL.z], [1, 0, 0], 0.012, 0.01), m, g);
  mesh(rbox(0.016, 0.014, 0.02, 0.003, 0.232, RAIL.y + 0.004, RAIL.z), k, g);                              // konnektör
  for (const x of [-0.095, 0.095]) {                                                                         // bağlantı kulakları
    mesh(rbox(0.02, 0.028, 0.022, 0.004, x, RAIL.y - 0.006, RAIL.z - 0.014), m, g);
    mesh(cylY(0.0065, RAIL.y + 0.006, RAIL.y + 0.012).translate(x, 0, RAIL.z - 0.018), mat('#8f959b', { metalness: 0.8, roughness: 0.4 }), g);
  }
  return g;
};
// Enjektörler (D2F114N87K, 5): gövde, konnektör kilidi, yüksek basınç rakoru somunu, dönüş bağlantısı, bağlama çatalı (4)
BUILD.enjektorler = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#c3c7cb', { roughness: 0.35, metalness: 0.75 }), k = mat('#26292d'), st = mat('#8f959b', { metalness: 0.8, roughness: 0.4 });
  const geo = latheY([[0, 0.2425], [0.0035, 0.2425], [0.0035, 0.262], [0.0085, 0.266], [0.0085, 0.4], [0.011, 0.405], [0.011, 0.45],
    [0.009, 0.455], [0.009, 0.468], [0, 0.468]], 24);
  for (const x of C.cylX) {
    mesh(geo.clone().translate(x, 0, 0), m, g);
    mesh(box(0.018, 0.012, 0.03, x, 0.474, -0.006), k, g);
    mesh(box(0.02, 0.004, 0.012, x, 0.481, -0.016), mat('#5a6066'), g);                                    // kilit
    mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.012, 10).rotateX(PI / 2).translate(x, 0.462, 0.014), m, g);
    mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.006, 6).rotateX(PI / 2).translate(x, 0.462, 0.02), m, g); // YB rakor somunu
    mesh(new THREE.CylinderGeometry(0.0115, 0.0115, 0.004, 6).translate(x, 0.405, 0), m, g);               // gövde altıgeni
    mesh(box(0.026, 0.004, 0.012, x, 0.402, 0.016), st, g);                                                 // bağlama çatalı
    mesh(cylY(0.005, 0.398, 0.415).translate(x, 0, 0.026), st, g);                                         // çatal cıvatası
  }
  return g;
};
// Yüksek basınç boruları (D2F114N87K, 1–4): uç rakor somunları, titreşim klipsleri (15)
BUILD.ybborular = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b3b8bd', { roughness: 0.3, metalness: 0.85 }), P = PULLEYS.pompadisli, k = mat('#2b2e33', { roughness: 0.7 });
  const A = [[-0.155, P.v + 0.045, P.u - 0.02], [-0.17, 0.25, 0.15], [-0.2, 0.31, 0.14], [-0.2, RAIL.y, RAIL.z], [-0.19, RAIL.y, RAIL.z]];
  mesh(tube(A, 0.003, 8), m, g);
  const nut = [];
  for (const x of C.cylX) {
    const T = [[x, RAIL.y + 0.017, RAIL.z], [x, 0.40, 0.145], [x, 0.455, 0.142], [x + 0.008, 0.478, 0.08], [x + 0.004, 0.468, 0.03], [x, 0.462, 0.02]];
    mesh(tube(T, 0.003, 8), m, g);
    const c = b_curve(T); for (const t of [0.04, 0.97]) { const p = c.getPointAt(t), d = c.getTangentAt(t); nut.push(b_hexAt([p.x, p.y, p.z], [d.x, d.y, d.z], 0.0068, 0.009)); }
  }
  { const c = b_curve(A); for (const t of [0.03, 0.97]) { const p = c.getPointAt(t), d = c.getTangentAt(t); nut.push(b_hexAt([p.x, p.y, p.z], [d.x, d.y, d.z], 0.0068, 0.009)); } }
  mesh(b_merge(nut), m, g);
  mesh(rbox(0.024, 0.01, 0.012, 0.003, C.cylX[0] - 0.046, 0.43, 0.144), k, g); mesh(rbox(0.024, 0.01, 0.012, 0.003, C.cylX[2] - 0.046, 0.43, 0.144), k, g); // klipsler
  return g;
};
// Enjektör dönüş hattı (D2F114N87K, 8): her enjektörde T-bağlantı ve kilit, ara klipsler
BUILD.donus = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#1d1f22', { roughness: 0.8, metalness: 0.05 });
  const pts = [...C.cylX].sort((a, b) => b - a).map(x => [x, 0.481, -0.006]);
  mesh(tube([...pts, [-0.2, 0.47, -0.02], [-0.25, 0.4, -0.02], [-0.27, 0.2, 0.0]], 0.003, 6), m, g);
  for (const x of C.cylX) {
    mesh(cylX(0.0055, x - 0.009, x + 0.009, 12).translate(0, 0.481, -0.006), m, g);                         // T-gövde
    mesh(box(0.008, 0.004, 0.012, x, 0.4865, -0.006), mat('#8a6e3a', { roughness: 0.6 }), g);              // kilit
  }
  return g;
};
const FF = [-0.17, 0.28, 0.21];                  // videodan: ön, triger tarafı (el pompalı)
// Yakıt filtresi (D2F119A60A): nervürlü kapak (A), giriş/çıkış rakorları, braket (2), su sensörü konnektörü, el pompası hortumları
BUILD.yakitfiltre = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8c9298', { roughness: 0.55, metalness: 0.5 }), k = mat('#2b2e33'), r = mat('#1c1e21', { roughness: 0.9 });
  mesh(latheY([[0, 0], [0.04, 0], [0.042, 0.01], [0.042, 0.1], [0, 0.1]], 32).translate(FF[0], FF[1] - 0.06, FF[2]), m, g);
  const ring = []; for (const y of [0.0, 0.03, 0.06]) ring.push(latheY([[0.042, 0], [0.0445, 0.002], [0.0445, 0.006], [0.042, 0.008]], 32).translate(FF[0], FF[1] - 0.05 + y, FF[2]));
  mesh(b_merge(ring), m, g);                                                                                 // gövde bantları
  mesh(latheY([[0, 0], [0.046, 0], [0.046, 0.02], [0.03, 0.034], [0, 0.034]], 32).translate(FF[0], FF[1] + 0.04, FF[2]), k, g);
  const kn = []; for (let i = 0; i < 12; i++) { const a = i * TAU / 12; kn.push(box(0.006, 0.018, 0.004, FF[0] + 0.047 * Math.cos(a), FF[1] + 0.05, FF[2] + 0.047 * Math.sin(a)).rotateY(0)); }
  mesh(b_merge(kn), k, g);                                                                                   // kapak tırtılları
  for (const [dx, dz] of [[0.02, -0.02], [-0.02, -0.02]]) mesh(cylY(0.006, FF[1] + 0.074, FF[1] + 0.09).translate(FF[0] + dx, 0, FF[2] + dz), k, g); // rakorlar
  mesh(cylY(0.007, FF[1] - 0.085, FF[1] - 0.06).translate(FF[0], 0, FF[2]), k, g);                       // su sensörü
  mesh(rbox(0.014, 0.012, 0.016, 0.002, FF[0] + 0.008, FF[1] - 0.09, FF[2]), k, g);
  mesh(new THREE.SphereGeometry(0.02, 18, 12).scale(1, 1.4, 1).translate(FF[0] + 0.01, FF[1] + 0.02, FF[2] + 0.06), r, g); // el pompası
  const pr = []; for (let i = 0; i < 5; i++) pr.push(new THREE.TorusGeometry(0.0195 - Math.abs(i - 2) * 0.002, 0.0012, 6, 20).rotateX(PI / 2).translate(FF[0] + 0.01, FF[1] + 0.006 + i * 0.007, FF[2] + 0.06));
  mesh(b_merge(pr), r, g);                                                                                   // körük kıvrımları
  for (const s of [-1, 1]) mesh(tube([[FF[0] + 0.01, FF[1] + 0.02 + s * 0.028, FF[2] + 0.06], [FF[0] + 0.015, FF[1] + 0.03 + s * 0.04, FF[2] + 0.035], [FF[0] + 0.02 * (s > 0 ? 1 : -1), FF[1] + 0.085, FF[2] - 0.02]], 0.004, 8), r, g);
  mesh(box(0.02, 0.012, 0.03, FF[0] + 0.035, FF[1] + 0.05, FF[2] + 0.02), mat('#d8c48c', { roughness: 0.7 }), g);   // hızlı bağlantı
  mesh(box(0.006, 0.08, 0.05, FF[0] - 0.048, FF[1] - 0.02, FF[2]), mat('#5f656b', { metalness: 0.6, roughness: 0.5 }), g); // braket
  return g;
};
const TANK = { x: 0.08, z: -2.28 };
// Yakıt hatları (D2F115E70A): taban klipsleri (10, 12), kanatlı yakıt soğutucusu (11)
BUILD.yakithatti = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#3b3f44', { roughness: 0.6, metalness: 0.3 }), al = mat('#9aa0a6', { metalness: 0.7, roughness: 0.4 });
  const L0 = dx => [[FF[0] + dx, FF[1] - 0.085, FF[2]], [-0.1 + dx, 0.05, 0.24], [-0.06 + dx, -0.1, 0.2], [0.0 + dx, FLOOR - 0.06, 0.1], [0.05 + dx, FLOOR - 0.06, -0.3],
    [0.13 + dx, FLOOR - 0.07, -1.2], [0.13 + dx, FLOOR - 0.07, -1.9], [TANK.x + 0.05 + dx, FLOOR, TANK.z + 0.23]];
  for (const dx of [0, 0.02]) mesh(tube(L0(dx), 0.004, 6), m, g);
  mesh(box(0.06, 0.014, 0.2, 0.14, FLOOR - 0.085, -1.0), al, g);                                        // yakıt soğutucu
  const f = []; for (let i = 0; i < 18; i++) f.push(box(0.064, 0.004, 0.003, 0.14, FLOOR - 0.094, -1.09 + i * 0.0105)); mesh(b_merge(f), al, g); // kanatlar
  const c = b_curve(L0(0.01)), cl = [];
  for (const t of [0.42, 0.52, 0.62, 0.72, 0.82, 0.9]) { const p = c.getPointAt(t); cl.push(box(0.036, 0.01, 0.014, p.x, p.y + 0.004, p.z)); }
  mesh(b_merge(cl), mat('#1d1f22', { roughness: 0.8 }), g);                                               // taban klipsleri
  return g;
};
// Yakıt deposu (D2F115A25A): presli kaburgalar, pompa flanşı + kilit halkası (3) + konnektör, dolum boynu kapağı, havalandırma, bağlama kayışları
BUILD.depo = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#26292d', { roughness: 0.85, metalness: 0.05 }), st = mat('#5f656b', { metalness: 0.6, roughness: 0.5 });
  const x = TANK.x, y0 = FLOOR;
  const prof = [[-0.38, -0.02], [0.38, -0.02], [0.4, 0.14], [0.17, 0.2], [0.13, 0.12], [-0.13, 0.12], [-0.17, 0.2], [-0.4, 0.14]]
    .map(([a, b]) => [x + a, y0 + b]);
  mesh(extZ(prof, TANK.z - 0.22, 0.44, 0.02), m, g);
  const rib = [];
  for (const z of [-0.15, -0.05, 0.05, 0.15]) { rib.push(box(0.2, 0.008, 0.012, x + 0.28, y0 + 0.165, TANK.z + z)); rib.push(box(0.2, 0.008, 0.012, x - 0.28, y0 + 0.165, TANK.z + z)); }
  for (const z of [-0.12, 0.12]) rib.push(box(0.24, 0.006, 0.012, x, y0 + 0.125, TANK.z + z));
  mesh(b_merge(rib), m, g);                                                                                  // presli kaburgalar
  mesh(latheY([[0, 0], [0.06, 0], [0.06, 0.025], [0, 0.025]], 28).translate(x + 0.25, y0 + 0.2, TANK.z), mat('#4a4e53'), g);
  mesh(latheY([[0.058, 0], [0.072, 0], [0.072, 0.008], [0.058, 0.008]], 32).translate(x + 0.25, y0 + 0.215, TANK.z), st, g);   // kilit halkası
  const tab = []; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; tab.push(box(0.01, 0.01, 0.006, x + 0.25 + 0.074 * Math.cos(a), y0 + 0.22, TANK.z + 0.074 * Math.sin(a))); }
  mesh(b_merge(tab), st, g);
  mesh(rbox(0.024, 0.016, 0.02, 0.003, x + 0.25, y0 + 0.233, TANK.z - 0.02), mat('#1d1f22'), g);           // konnektör
  for (const dz of [0.015, 0.03]) mesh(cylY(0.004, y0 + 0.225, y0 + 0.24).translate(x + 0.27, 0, TANK.z + dz), mat('#8a6e3a'), g);  // gidiş/dönüş
  const FN = [[x - 0.35, y0 + 0.15, TANK.z - 0.12], [x - 0.48, y0 + 0.42, TANK.z - 0.4], [x - 0.8, y0 + 0.64, TANK.z - 0.75]];   // arka sağ çamurluğun üstünden
  mesh(tube(FN, 0.022), m, g);                                                                               // dolum borusu
  mesh(latheY([[0.022, 0], [0.034, 0.004], [0.034, 0.03], [0.028, 0.034], [0, 0.034]], 24).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(b_Y, V(-0.28, 0.2, -0.3).normalize())).translate(...FN[2]), m, g); // kapak boynu
  mesh(tube([[x - 0.3, y0 + 0.17, TANK.z - 0.1], [x - 0.44, y0 + 0.44, TANK.z - 0.36], [x - 0.76, y0 + 0.66, TANK.z - 0.72]], 0.005, 6), m, g); // havalandırma
  for (const z of [-0.16, 0.16]) mesh(tube([[x - 0.42, y0 + 0.16, TANK.z + z], [x - 0.41, y0 - 0.035, TANK.z + z], [x + 0.41, y0 - 0.035, TANK.z + z], [x + 0.42, y0 + 0.16, TANK.z + z]].map(p => p), 0.004, 4), st, g); // kayışlar
  mesh(rbox(0.13, 0.15, 0.2, 0.02, x + 0.5, y0 + 0.1, TANK.z + 0.05), mat('#3b5f8a', { roughness: 0.7, metalness: 0.05 }), g); // katkı deposu
  return g;
};
// Motor beyni (D2F119G73A, 1–23): kanatlı alüminyum kapak, iki konnektör ve kilit kolları, bağlama kulakları
BUILD.beyin = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#33363b', { roughness: 0.7, metalness: 0.15 }), al = mat('#9aa0a6', { roughness: 0.5, metalness: 0.6 }), k = mat('#1d1f22', { roughness: 0.8 });
  mesh(rbox(0.2, 0.08, 0.15, 0.012, 0.52, 0.42, 0.28), m, g);
  mesh(rbox(0.16, 0.035, 0.11, 0.006, 0.52, 0.48, 0.28), al, g);
  const f = []; for (let i = 0; i < 11; i++) f.push(box(0.15, 0.012, 0.003, 0.52, 0.503, 0.235 + i * 0.009)); mesh(b_merge(f), al, g);   // soğutma kanatları
  for (const [x, w, c] of [[0.475, 0.07, '#2a2d31'], [0.565, 0.06, '#5a3b2a']]) {                           // konnektörler (siyah / kahve)
    mesh(rbox(w, 0.045, 0.03, 0.005, x, 0.425, 0.37), mat(c, { roughness: 0.7 }), g);
    mesh(box(w - 0.006, 0.006, 0.034, x, 0.452, 0.37), mat('#6e7378'), g);                                 // kilit kolu
    mesh(tube([[x, 0.425, 0.385], [x, 0.43, 0.42], [x - 0.02, 0.41, 0.46]], 0.012, 10), k, g);             // kablo demeti
  }
  for (const [x, z] of [[0.43, 0.215], [0.61, 0.215], [0.43, 0.345], [0.61, 0.345]]) mesh(box(0.02, 0.006, 0.016, x + (x > 0.5 ? 0.012 : -0.012), 0.385, z), m, g); // kulaklar
  return g;
};


// =====================================================================
// Üçüncü dalga: soğutma, yağlama, aksesuar kayışı, elektrik, şanzıman ve aktarma (konumlar temsili)
// =====================================================================
const AXLE = { y: 0.326 - 0.42, z: -0.16 };   // 205/60 R16 yarıçapı 326 mm       // ön aks (tekerlek merkezi) motor çerçevesinde
const DIFF = { y: -0.10, z: -0.16 };
const HUB = { L: 0.86, R: -0.70 };
const RAD = { x: -0.05, y: -0.02, z: 0.56 };

// Radyatör (D2F113A73A, 1): yassı borular + dalgalı kanat dokusu (tek birleşik geometri), kaburgalı yan depolar, boncuklu ağızlar, kauçuk takozlar (2), tahliye tapası
BUILD.radyator = ({ mat }) => {
  const g = new THREE.Group(), core = mat('#5a6168', { roughness: 0.7, metalness: 0.5 }), tank = mat('#2c2f34', { roughness: 0.8, metalness: 0.05 }), al = mat('#9aa0a6', { metalness: 0.7, roughness: 0.4 });
  const W = 0.557, H = 0.38, D = 0.027;
  mesh(box(W, H, D, RAD.x, RAD.y, RAD.z), core, g);
  const t = [];
  for (let i = 0; i < 38; i++) { const y = RAD.y - H / 2 + 0.005 + i * (H - 0.01) / 37; for (const s of [-1, 1]) t.push(box(W, 0.0022, 0.0012, RAD.x, y, RAD.z + s * (D / 2 + 0.0006))); }   // yassı borular
  for (let i = 0; i < 110; i++) for (const s of [-1, 1]) t.push(box(0.0007, H - 0.006, 0.0008, RAD.x - W / 2 + 0.003 + i * (W - 0.006) / 109, RAD.y, RAD.z + s * (D / 2 + 0.0004)));         // kanat çizgileri
  mesh(b_merge(t), al, g);
  for (const s of [-1, 1]) {
    mesh(rbox(0.04, 0.4, 0.05, 0.01, RAD.x + s * 0.2985, RAD.y, RAD.z), tank, g);
    const r = []; for (let i = 0; i < 7; i++) r.push(box(0.044, 0.004, 0.052, RAD.x + s * 0.2985, RAD.y - 0.17 + i * 0.057, RAD.z)); mesh(b_merge(r), tank, g);
    mesh(box(0.008, 0.4, 0.004, RAD.x + s * 0.2985 + s * 0.02, RAD.y, RAD.z - 0.028), tank, g);              // sıkma dudağı
    for (const sy of [-1, 1]) mesh(cylY(0.007, 0, 0.022).translate(RAD.x + s * 0.27, RAD.y + sy * (0.2 + 0.011) - 0.011, RAD.z), mat('#1f2226', { roughness: 0.9 }), g); // takozlar
  }
  mesh(cylY(0.02, 0, 0.03).rotateX(PI / 2).translate(0.249, 0.14, RAD.z - 0.04), tank, g);           // giriş
  mesh(cylY(0.02, 0, 0.03).rotateX(PI / 2).translate(-0.349, -0.17, RAD.z - 0.04), tank, g);          // çıkış
  for (const [x, y] of [[0.249, 0.14], [-0.349, -0.17]]) mesh(new THREE.TorusGeometry(0.0205, 0.0025, 6, 24).translate(x, y, RAD.z - 0.036), tank, g);   // boncuklar
  mesh(cylX(0.006, 0.0, 0.012).translate(RAD.x + 0.3185, RAD.y - 0.18, RAD.z + 0.015), mat('#c7a63a', { roughness: 0.6 }), g); // tahliye tapası
  return g;
};
// Fan ve davlumbaz (D2F112C75A, 1): radyatöre oturan davlumbaz plakası, kavisli kanatlar + uç halkası, kanatlı motor gövdesi, rezistans ve konnektör (4)
BUILD.fan = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#26292d', { roughness: 0.75, metalness: 0.1 }), mo = mat('#3a3e44', { roughness: 0.5, metalness: 0.6 });
  const z = RAD.z - 0.045;
  const sh = new THREE.Shape(); const w = 0.27, h = 0.185, cx = RAD.x, cy = RAD.y;
  sh.moveTo(cx - w, cy - h); sh.lineTo(cx + w, cy - h); sh.lineTo(cx + w, cy + h); sh.lineTo(cx - w, cy + h); sh.lineTo(cx - w, cy - h);
  const hole = new THREE.Path(); hole.absarc(cx, cy, 0.182, 0, TAU, true); sh.holes.push(hole);
  const pl = new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: false, curveSegments: 48 }); pl.translate(0, 0, RAD.z - 0.024); mesh(pl, m, g); // davlumbaz plakası
  mesh(latheY([[0.182, 0], [0.188, 0], [0.19, -0.018], [0.184, -0.018]], 64).rotateX(PI / 2).translate(cx, cy, RAD.z - 0.024), m, g);   // ağız halkası
  const ring = new THREE.TorusGeometry(0.19, 0.012, 8, 64); ring.translate(RAD.x, RAD.y, z); mesh(ring, m, g);
  for (let i = 0; i < 4; i++) {
    const a = i * PI / 2 + PI / 4, st = mesh(new THREE.BoxGeometry(0.008, 0.18, 0.008), m, g);
    st.position.set(RAD.x + 0.1 * Math.cos(a), RAD.y + 0.1 * Math.sin(a), z); st.rotation.z = a - PI / 2;
  }
  const rotor = new THREE.Group(); rotor.position.set(RAD.x, RAD.y, z - 0.01); g.add(rotor);
  mesh(cylY(0.05, -0.03, 0.03, 28).rotateX(PI / 2), m, rotor);
  const bl = new THREE.Shape();                                                                              // kavisli kanat (orak biçimli)
  bl.moveTo(0.05, -0.018); bl.quadraticCurveTo(0.11, -0.04, 0.172, -0.012); bl.lineTo(0.172, 0.03); bl.quadraticCurveTo(0.11, 0.02, 0.05, 0.022); bl.lineTo(0.05, -0.018);
  const bg = new THREE.ExtrudeGeometry(bl, { depth: 0.003, bevelEnabled: false, curveSegments: 10 }); bg.translate(0, 0, -0.0015); bg.rotateX(0.38);
  for (let i = 0; i < 7; i++) { const b = mesh(bg, m, rotor); b.rotation.z = i * TAU / 7; }
  mesh(new THREE.TorusGeometry(0.173, 0.004, 6, 64), m, rotor);                                              // kanat uç halkası
  mesh(cylY(0.038, 0.0, 0.05, 28).rotateX(PI / 2).translate(RAD.x, RAD.y, z - 0.072), mo, g);              // motor
  const fins = []; for (let i = 0; i < 12; i++) { const a = i * TAU / 12; fins.push(box(0.003, 0.012, 0.04, RAD.x + 0.04 * Math.cos(a), RAD.y + 0.04 * Math.sin(a), z - 0.047).rotateZ(0)); }
  mesh(b_merge(fins), mo, g);
  mesh(rbox(0.05, 0.03, 0.02, 0.004, RAD.x + 0.2, RAD.y - 0.15, RAD.z - 0.032), m, g);                      // rezistans + konnektör
  mesh(tube([[RAD.x + 0.03, RAD.y - 0.03, z - 0.07], [RAD.x + 0.12, RAD.y - 0.12, z - 0.03], [RAD.x + 0.18, RAD.y - 0.15, RAD.z - 0.032]], 0.004, 6), m, g);
  g.userData.anim = th => { rotor.rotation.z = -th * 1.3; };
  return g;
};
// Genleşme kabı (D2F113G72A, 1): iki kademeli gövde, alt kısımda dikey kaburgalar, MIN/MAX işaretleri, tırtıllı kapak (2), çıkış memesi, seviye sensörü (3)
BUILD.genlesme = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#d9d4c4', { roughness: 0.6, metalness: 0.0, kabuk: 0.7 }), k = mat('#2b2e33'), C0 = [-0.40, 0.33, 0.25];
  mesh(rbox(0.17, 0.075, 0.12, 0.02, C0[0], C0[1] + 0.025, C0[2]), m, g);                                  // üst geniş kısım
  mesh(rbox(0.13, 0.07, 0.1, 0.018, C0[0] + 0.01, C0[1] - 0.03, C0[2]), m, g);                              // alt dar kısım
  const r = []; for (let i = 0; i < 4; i++) for (const s of [-1, 1]) r.push(box(0.008, 0.06, 0.006, C0[0] - 0.04 + i * 0.03, C0[1] - 0.03, C0[2] + s * 0.051));
  mesh(b_merge(r), m, g);                                                                                    // kaburgalar
  for (const dy of [-0.05, -0.012]) mesh(box(0.03, 0.002, 0.0015, C0[0] + 0.03, C0[1] + dy, C0[2] + 0.0505), mat('#6b6a63'), g);   // MIN / MAX
  mesh(latheY([[0, 0], [0.03, 0], [0.032, 0.004], [0.032, 0.022], [0.026, 0.028], [0, 0.028]], 24).translate(-0.44, 0.39, 0.25), k, g);  // kapak
  const kn = []; for (let i = 0; i < 14; i++) { const a = i * TAU / 14; kn.push(box(0.004, 0.016, 0.004, -0.44 + 0.033 * Math.cos(a), 0.402, 0.25 + 0.033 * Math.sin(a))); }
  mesh(b_merge(kn), k, g);
  mesh(b_at(new THREE.CylinderGeometry(0.007, 0.007, 0.028, 12), [C0[0] + 0.05, C0[1] - 0.075, C0[2]], [0.4, -1, 0]), m, g);   // alt çıkış memesi
  mesh(rbox(0.02, 0.016, 0.018, 0.003, C0[0] + 0.07, C0[1] + 0.07, C0[2] - 0.03), k, g);                    // seviye sensörü
  mesh(tube([[-0.349, 0.16, RAD.z - 0.03], [-0.37, 0.24, 0.45], [-0.40, 0.27, 0.32]], 0.006, 8), mat('#1f2226', { roughness: 0.8 }), g);
  return g;
};
// Su çıkış gövdesi + termostat (D2F113E95B): bağlantı flanşı ve saplamaları (9, 70), boncuklu çıkışlar, ikinci sensör, hava alma vidası (4)
BUILD.sucikis = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8f969d', { roughness: 0.6, metalness: 0.4 }), st = mat('#b0b5ba', { roughness: 0.35, metalness: 0.85 });
  mesh(rbox(0.06, 0.07, 0.08, 0.012, 0.245, 0.255, 0.0), m, g);
  mesh(rbox(0.008, 0.085, 0.095, 0.004, 0.219, 0.255, 0.0), m, g);                                          // kafaya oturan flanş
  for (const [y, z] of [[0.215, -0.04], [0.295, -0.04], [0.215, 0.04], [0.295, 0.04]]) mesh(b_hexAt([0.226, y, z], [1, 0, 0], 0.0055, 0.006), st, g);  // somunlar
  mesh(cylY(0.018, 0, 0.04).rotateX(PI / 2).translate(0.25, 0.255, 0.04), m, g);
  mesh(new THREE.TorusGeometry(0.0185, 0.0022, 6, 22).translate(0.25, 0.255, 0.074), m, g);                 // boncuk
  mesh(cylY(0.012, 0, 0.035).rotateZ(-PI / 2).translate(0.275, 0.24, -0.02), m, g);
  mesh(new THREE.TorusGeometry(0.0125, 0.0018, 6, 20).rotateY(PI / 2).translate(0.305, 0.24, -0.02), m, g);
  mesh(cylY(0.009, 0, 0.03).rotateX(-PI / 2).translate(0.255, 0.225, -0.035), m, g);                       // kalorifer çıkışı
  mesh(cylY(0.007, 0.29, 0.31).translate(0.235, 0, -0.025), mat('#3c9a4b', { roughness: 0.6 }), g);     // yeşil sıcaklık sensörü
  mesh(cylY(0.006, 0.29, 0.305).translate(0.258, 0, 0.02), mat('#5f7fa8', { roughness: 0.6 }), g);       // ikinci sensör (gösterge)
  mesh(cylY(0.004, 0.29, 0.298).translate(0.25, 0, -0.005), st, g);                                         // hava alma vidası
  return g;
};
// Soğutma hortumları (D2F113E67B): uç kelepçeleri (73–81), ara bağlantı klipsleri
BUILD.hortumlar = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#1f2226', { roughness: 0.85, metalness: 0.05 }), st = mat('#9aa0a6', { roughness: 0.4, metalness: 0.8 });
  const U = [[0.25, 0.255, 0.075], [0.32, 0.3, 0.22], [0.3, 0.22, 0.42], [0.249, 0.14, RAD.z - 0.045]];
  const A = [[-0.349, -0.17, RAD.z - 0.045], [-0.33, -0.15, 0.35], [-0.33, -0.06, 0.2], [-0.25, -0.03, 0.12]];
  mesh(tube(U, 0.018), m, g); mesh(tube(A, 0.018), m, g);
  mesh(b_clampsOn(U, [0.025, 0.975], 0.019, 0.009), st, g); mesh(b_clampsOn(A, [0.025, 0.975], 0.019, 0.009), st, g);
  mesh(b_ringsOn(U, [0.5], 0.0195, 0.003), mat('#3a3e44', { roughness: 0.6 }), g); mesh(b_ringsOn(A, [0.55], 0.0195, 0.003), mat('#3a3e44', { roughness: 0.6 }), g);  // yazı/işaret bantları
  return g;
};

// ---- yağlama ----
BUILD.yagpompasi = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8e949a', { roughness: 0.55, metalness: 0.55 }), c = mat('#4a4f55', { roughness: 0.5, metalness: 0.8 }),
    d = mat('#2c3035', { roughness: 0.7, metalness: 0.4 });
  const x = -0.207, py = -0.11;
  mesh(rbox(0.065, 0.05, 0.1, 0.008, -0.18, py, 0.0), m, g);
  for (const [dx, dz] of [[-0.022, -0.038], [0.022, -0.038], [-0.022, 0.038], [0.022, 0.038]])            // gövde cıvataları
    mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.005, 6).translate(-0.18 + dx, py - 0.0275, dz), c, g);
  mesh(rbox(0.05, 0.004, 0.08, 0.002, -0.18, py - 0.026, 0), m, g);                                       // kapak plakası
  const sp = mesh(gearX(22, 0.0195, 0.0225, x, 0.007), c, g); sp.position.set(0, py, 0);
  mesh(ribbon(beltPath([[0, 0, 0.0185], [0, py, 0.0215]], 0.003), x, 0.007, -0.002, 0.004), c, g);
  mesh(tube([[-0.16, py - 0.02, 0.0], [-0.06, -0.165, 0.0], [0.04, -0.195, 0.0]], 0.009), m, g);
  mesh(rbox(0.022, 0.006, 0.03, 0.002, -0.15, py - 0.022, 0), m, g);                                      // emiş borusu flanşı
  mesh(latheY([[0.008, 0], [0.036, 0], [0.038, 0.003], [0.034, 0.008], [0.012, 0.014], [0.008, 0.014]], 32).translate(0.06, -0.213, 0), m, g); // süzgeç kabı
  mesh(cylY(0.03, -0.2135, -0.2125, 32).translate(0.06, 0, 0), d, g);                                    // süzgeç teli
  g.userData.anim = th => { sp.rotation.x = th * (0.0175 / 0.0215); };
  return g;
};
BUILD.yagfiltresi = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#9aa0a6', { roughness: 0.55, metalness: 0.5 }), k = mat('#2b2e33', { roughness: 0.6, metalness: 0.2 }),
    st = mat('#7d8288', { roughness: 0.4, metalness: 0.8 });
  const x = -0.08, z = 0.158;
  mesh(latheY([[0, 0], [0.04, 0], [0.042, 0.006], [0.042, 0.088], [0.045, 0.092], [0.045, 0.1], [0, 0.1]], 36).translate(x, -0.005, z), m, g); // gövde + ağız
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; mesh(box(0.006, 0.07, 0.006, x + 0.042 * Math.cos(a), 0.035, z + 0.042 * Math.sin(a)), m, g); } // döküm kaburgaları
  // kartuş kapağı (17): kaburgalı plastik + altıgen
  mesh(latheY([[0, 0], [0.04, 0], [0.04, 0.008], [0.036, 0.01], [0.036, 0.03], [0.03, 0.042], [0, 0.042]], 36).translate(x, 0.095, z), k, g);
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; mesh(box(0.004, 0.022, 0.006, x + 0.037 * Math.cos(a), 0.115, z + 0.037 * Math.sin(a)).rotateY(0), k, g); }
  mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 6).translate(x, 0.142, z), k, g);
  mesh(rbox(0.05, 0.06, 0.04, 0.006, x, 0.02, 0.122), m, g);
  for (const dy of [-0.02, 0.05]) mesh(cylZ(0.0055, 0.098, 0.104, 6).translate(x + 0.018, dy, 0), st, g);              // bağlantı cıvataları
  mesh(cylY(0.006, 0, 0.025).rotateZ(PI / 2).translate(x - 0.042, 0.02, z), k, g);                       // basınç müşürü
  mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.006, 6).rotateZ(PI / 2).translate(x - 0.06, 0.02, z), st, g);
  return g;
};
BUILD.yagcubugu = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#c9b16a', { roughness: 0.5, metalness: 0.4 }), t = mat('#3a3e43', { roughness: 0.6, metalness: 0.5 }),
    y = mat('#f2d21b', { roughness: 0.55 }), st = mat('#8a9096', { roughness: 0.4, metalness: 0.8 });
  mesh(tube([[0.155, -0.03, 0.14], [0.156, 0.15, 0.149], [0.155, 0.40, 0.15]], 0.0075, 10), t, g);       // kılavuz boru
  mesh(latheY([[0.0075, 0], [0.011, 0], [0.011, 0.012], [0.0075, 0.016]], 16).translate(0.155, 0.40, 0.15), t, g); // ağız
  mesh(tube([[0.155, 0.41, 0.15], [0.155, 0.445, 0.15]], 0.0035, 6), m, g);                              // çubuk
  // kılavuz boru kelepçesi (72) — silindir kapağına
  mesh(rbox(0.012, 0.016, 0.04, 0.003, 0.155, 0.36, 0.132), st, g);
  mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.005, 6).rotateX(PI / 2).translate(0.155, 0.36, 0.114), st, g);
  // sarı halka sap (videodan)
  mesh(latheY([[0.004, 0], [0.012, 0], [0.012, 0.012], [0.006, 0.016]], 16).translate(0.155, 0.445, 0.15), y, g);
  const ring = new THREE.TorusGeometry(0.014, 0.0045, 10, 28); ring.rotateY(PI / 2); ring.translate(0.155, 0.474, 0.15); mesh(ring, y, g);
  return g;
};
BUILD.fiskiyeler = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b0b5ba', { roughness: 0.4, metalness: 0.7 }), st = mat('#7d8288', { roughness: 0.4, metalness: 0.8 });
  for (const x of C.cylX) {
    mesh(box(0.012, 0.012, 0.012, x, 0.052, -0.05), m, g);
    mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.004, 6).translate(x, 0.045, -0.05), st, g);       // bilyalı valf cıvatası
    mesh(tube([[x, 0.055, -0.048], [x, 0.07, -0.038], [x, 0.082, -0.022]], 0.0028, 6), m, g);
    mesh(latheY([[0.0028, 0], [0.0042, 0.002], [0.0028, 0.006]], 8).translate(x, 0.082, -0.022), m, g);  // meme ucu
  }
  return g;
};

// ---- aksesuar kayışı ----
const AX0 = -0.282;
const ACC = { krank: [0, 0, 0.072], komp: [0.22, -0.15, 0.055], alt: [0.27, 0.12, 0.028], gergi: [0.10, 0.13, 0.035] };
const accRatio = r => 0.072 / r;
// birleşik geometri (büyük diziler için döngüyle)
function c_merge(list) {
  if (list.every(g => g.index && g.attributes.normal)) {                                   // indeksli: köşeleri paylaşarak birleştir
    let n = 0, m = 0; for (const q of list) { n += q.attributes.position.count; m += q.index.count; }
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), idx = new Uint32Array(m); let o = 0, oi = 0;
    for (const q of list) { pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3);
      const ia = q.index.array; for (let i = 0; i < ia.length; i++) idx[oi + i] = ia[i] + o; o += q.attributes.position.count; oi += ia.length; }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setIndex(new THREE.BufferAttribute(idx, 1));
    return out;
  }
  const geos = list.map(g => { const q = g.index ? g.toNonIndexed() : g; if (!q.attributes.normal) q.computeVertexNormals(); return q; });
  let n = 0; for (const q of geos) n += q.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
  for (const q of geos) { pos.set(q.attributes.position.array, o); nor.set(q.attributes.normal.array, o); o += q.attributes.position.array.length; }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return out;
}
// 6PK kayış: sırt + iç yüzde 6 V kanal
BUILD.akskayis = ({ mat }) => {
  const path = beltPath([ACC.krank, ACC.komp, ACC.alt, ACC.gergi], 0.003), parts = [ribbon(path, AX0, 0.0214, -0.0012, 0.0035)];
  for (let i = 0; i < 6; i++) parts.push(ribbon(path, AX0 - 0.0089 + i * 0.00356, 0.0022, -0.0032, -0.0011));
  return mesh(c_merge(parts), mat('#1e2023', { roughness: 0.85, metalness: 0.05 }));
};
function vPulley(r, w) {
  const pts = [[0.008, -w / 2]], n = 10;
  for (let i = 0; i <= n; i++) pts.push([i % 2 ? r - 0.003 : r, -w / 2 + w * i / n]);
  pts.push([0.008, w / 2], [0.008, -w / 2]);
  return latheX(pts, 40);
}
// Valeo tipi alternatör (D2F557A55A, 1): havalandırma pencereli ön ve arka gövde, 4 bağlantı saplaması,
// bağlama kulakları, arka plastik kapak, B+ terminali ve konnektör, 6 kanallı kasnak.
BUILD.alternator = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b5bac0', { roughness: 0.5, metalness: 0.6 }), k = mat('#3a3e43', { roughness: 0.6, metalness: 0.4 }),
    dk = mat('#1d2024', { roughness: 0.8, metalness: 0.2 }), st = mat('#8a9096', { roughness: 0.35, metalness: 0.85 }), cu = mat('#b87333', { roughness: 0.4, metalness: 0.8 });
  const [u, v, r] = ACC.alt, at = (x, a, rr) => [x, v + rr * Math.sin(a), u + rr * Math.cos(a)];
  const body = mesh(latheX([[0.02, 0], [0.066, 0], [0.074, 0.008], [0.075, 0.058], [0.078, 0.06], [0.078, 0.066], [0.075, 0.068], [0.075, 0.1], [0.066, 0.118], [0.06, 0.13], [0.02, 0.13]], 40), m, g);
  body.position.set(-0.27, v, u);
  for (let i = 0; i < 14; i++) {                                                                         // ön ve arka havalandırma pencereleri
    const a = i * TAU / 14 + 0.1;
    for (const [xc, L] of [[-0.245, 0.03], [-0.172, 0.036]]) { const b = box(L, 0.004, 0.011, 0, 0, 0); b.rotateX(-a); b.translate(...at(xc, a, 0.0745)); mesh(b, dk, g); }
  }
  for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; const s = mesh(cylX(0.0045, -0.268, -0.146, 10), st, g); s.position.set(0, ...at(0, a, 0.073).slice(1)); } // saplamalar
  for (const a of [PI + 0.65, PI - 0.65]) for (const x0 of [-0.21, -0.165]) {                           // bağlama kulakları (motora doğru; triger kapağının arkasında)
    const p = at(0, a, 0.088); const e = new THREE.Group(); g.add(e);
    mesh(rbox(0.02, 0.03, 0.03, 0.006, x0 + 0.01, p[1], p[2]), m, e);
    mesh(cylX(0.0055, x0 - 0.002, x0 + 0.022, 10).translate(0, p[1], p[2]), dk, e);
  }
  mesh(latheX([[0, 0], [0.06, 0], [0.062, 0.006], [0.055, 0.02], [0.03, 0.026], [0, 0.026]], 36).translate(-0.142, v, u), dk, g); // arka kapak
  mesh(cylX(0.004, -0.12, -0.1, 8).translate(0, v + 0.03, u - 0.025), cu, g);                           // B+ saplaması
  mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.006, 6).rotateZ(PI / 2).translate(-0.113, v + 0.03, u - 0.025), st, g);
  mesh(latheX([[0, 0], [0.011, 0], [0.011, 0.012], [0.005, 0.02], [0, 0.02]], 16).translate(-0.124, v + 0.03, u - 0.025), mat('#a83228', { roughness: 0.7 }), g); // kırmızı kapak
  mesh(rbox(0.018, 0.02, 0.028, 0.003, -0.122, v - 0.03, u - 0.018), dk, g);                              // regülatör konnektörü
  const pul = mesh(vPulley(r, 0.024), k, g); pul.position.set(AX0, v, u);
  mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.008, 6).rotateZ(PI / 2).translate(AX0 - 0.016, v, u), st, g); // kasnak somunu
  g.userData.anim = th => { pul.rotation.x = th * accRatio(r); };
  return g;
};
// Klima kompresörü (D2F667N10A): kaburgalı gövde, arka kafa ve 4 cıvata, emiş/basma rakorları (flanşlı),
// bağlama kulakları, elektromanyetik kavrama (bobin gövdesi, perçinli disk, göbek somunu) ve konnektör kablosu.
BUILD.kompresor = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#a3a9af', { roughness: 0.5, metalness: 0.55 }), k = mat('#2f3236', { roughness: 0.6, metalness: 0.4 }),
    dk = mat('#1d2024', { roughness: 0.8, metalness: 0.2 }), st = mat('#8a9096', { roughness: 0.35, metalness: 0.85 });
  const [u, v, r] = ACC.komp, at = (x, a, rr) => [x, v + rr * Math.sin(a), u + rr * Math.cos(a)];
  mesh(latheX([[0.0, 0], [0.056, 0], [0.06, 0.006], [0.06, 0.118], [0.063, 0.122], [0.063, 0.128], [0.057, 0.13], [0.057, 0.145], [0.0, 0.145]], 40).translate(-0.265, v, u), m, g);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2, b = box(0.1, 0.006, 0.006, 0, 0, 0); b.rotateX(-a); b.translate(...at(-0.195, a, 0.061)); mesh(b, m, g); } // boyuna kaburgalar
  for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; mesh(cylX(0.0055, -0.122, -0.114, 6).translate(0, ...at(0, a, 0.05).slice(1)), st, g); } // arka kafa cıvataları
  // rakor bloğu ve borular
  mesh(rbox(0.07, 0.03, 0.045, 0.008, -0.17, v + 0.067, u), m, g);
  for (const [x, rr] of [[-0.19, 0.009], [-0.15, 0.007]]) {
    mesh(rbox(0.026, 0.008, 0.03, 0.002, x, v + 0.086, u), m, g);
    mesh(cylY(rr, v + 0.09, v + 0.115, 14).translate(x, 0, u), st, g);
    mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.006, 6).translate(x, v + 0.093, u + 0.011), st, g);
  }
  for (const a of [PI - 0.6, PI + 0.6]) for (const x0 of [-0.262, -0.14]) {                              // bağlama kulakları
    const p = at(0, a, 0.07); mesh(rbox(0.022, 0.024, 0.024, 0.005, x0 + 0.011, p[1], p[2]), m, g);
    mesh(cylX(0.005, x0 - 0.003, x0 + 0.025, 10).translate(0, p[1], p[2]), dk, g);
  }
  mesh(latheX([[0.03, 0], [0.052, 0], [0.052, 0.008], [0.03, 0.008]], 36).translate(-0.27, v, u), dk, g);          // bobin gövdesi
  const pul = mesh(vPulley(r, 0.024), k, g); pul.position.set(AX0, v, u);
  const cl = new THREE.Group(); g.add(cl); cl.position.set(0, v, u);                                     // kavrama diski
  mesh(cylX(0.045, AX0 - 0.018, AX0 - 0.012, 28), k, cl);
  mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.007, 6).rotateZ(PI / 2).translate(AX0 - 0.021, 0, 0), st, cl);
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3; mesh(cylX(0.004, AX0 - 0.0205, AX0 - 0.0175, 8).translate(0, 0.028 * Math.sin(a), 0.028 * Math.cos(a)), st, cl); }
  mesh(tube([at(-0.266, 0.4, 0.052), at(-0.25, 0.5, 0.072), at(-0.22, 0.7, 0.078)], 0.003, 6), dk, g);   // bobin kablosu
  mesh(rbox(0.016, 0.012, 0.022, 0.003, ...at(-0.215, 0.72, 0.078)), dk, g);
  g.userData.anim = th => { pul.rotation.x = th * accRatio(r); };
  return g;
};
// Otomatik gergi (D2F557A55A, 6): yaylı gövde, kol, makara (dış kapaklı) ve ayar işaretleri
BUILD.akgergi = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#c9ccd0', { roughness: 0.35, metalness: 0.7 }), b = mat('#3a3e43', { roughness: 0.6, metalness: 0.4 }),
    st = mat('#8a9096', { roughness: 0.35, metalness: 0.85 });
  const [u, v, r] = ACC.gergi, pv = [v - 0.07, u + 0.022];                                            // pivot (y, z)
  const rl = mesh(latheX([[0.008, -0.012], [r - 0.002, -0.012], [r, -0.01], [r, 0.01], [r - 0.002, 0.012], [0.008, 0.012], [0.008, -0.012]], 36), m, g); rl.position.set(AX0, v, u);
  mesh(latheX([[0, 0], [0.016, 0], [0.016, 0.004], [0, 0.006]], 20).translate(AX0 - 0.016, v, u), b, g);   // toz kapağı
  mesh(latheX([[0, 0], [0.03, 0], [0.032, 0.003], [0.032, 0.01], [0.03, 0.012], [0, 0.012]], 28).translate(AX0 + 0.002, pv[0], pv[1]), b, g); // yay gövdesi (yassı)
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6; mesh(box(0.01, 0.004, 0.005, AX0 + 0.008, pv[0] + 0.032 * Math.sin(a), pv[1] + 0.032 * Math.cos(a)), b, g); }
  const dy = v - pv[0], dz = u - pv[1], L = Math.hypot(dy, dz);                                        // kol
  const arm = new THREE.Group(); g.add(arm); arm.position.set(AX0 + 0.008, pv[0], pv[1]); arm.rotation.x = Math.atan2(dz, dy);
  mesh(rbox(0.008, L + 0.03, 0.03, 0.006, 0, L / 2, 0), b, arm);
  mesh(box(0.009, 0.009, 0.009, 0, L * 0.45, 0), mat('#111316'), arm);                                  // 3/8" kare yuva
  mesh(cylX(0.0085, AX0 - 0.006, AX0 + 0.002, 6).translate(0, pv[0], pv[1]), st, g);                   // pivot cıvatası
  mesh(box(0.004, 0.012, 0.003, AX0 - 0.001, pv[0] + 0.03, pv[1] - 0.02), mat('#d9b23c'), g);                 // işaret
  g.userData.anim = th => { rl.rotation.x = th * accRatio(r); };
  return g;
};

// ---- elektrik ----
// Marş motoru (D2F558A55A): 2 kulaklı bağlama flanşı, burun, gövde bandı, arka kapak ve 2 saplama,
// solenoid (uç kapağı, 2 terminal + somun), bakır köprü.
BUILD.mars = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#3d4146', { roughness: 0.55, metalness: 0.5 }), a = mat('#b5bac0', { roughness: 0.5, metalness: 0.6 }),
    st = mat('#8a9096', { roughness: 0.35, metalness: 0.85 }), cu = mat('#b87333', { roughness: 0.4, metalness: 0.8 }), dk = mat('#1d2024', { roughness: 0.8 });
  const y = 0.05, z = -0.19, ys = y + 0.06;
  mesh(cylX(0.045, 0.285, 0.40, 32).translate(0, y, z), m, g);
  mesh(latheX([[0.045, 0], [0.047, 0], [0.047, 0.006], [0.045, 0.006]], 32).translate(0.335, y, z), m, g);   // gövde bandı
  mesh(latheX([[0, 0], [0.045, 0], [0.03, 0.04], [0.015, 0.045], [0, 0.045]], 28).translate(0.225, y, z), a, g); // burun (döküm)
  mesh(latheX([[0, 0], [0.05, 0], [0.05, 0.015], [0, 0.015]], 32).translate(0.27, y, z), a, g);              // ön kapak
  mesh(earsX(0.05, 2, 0.02, 0.27, 0.28, PI / 2 + 0.3).translate(0, y, z), a, g);                            // bağlama flanşı (2 kulak)
  for (const k of [0, 1]) { const an = PI / 2 + 0.3 + k * PI; mesh(cylX(0.006, 0.28, 0.288, 6).translate(0, y + 0.062 * Math.sin(an), z - 0.062 * Math.cos(an)), st, g); }
  mesh(latheX([[0, 0], [0.043, 0], [0.04, 0.012], [0.02, 0.016], [0, 0.016]], 28).translate(0.40, y, z), m, g); // arka kapak
  for (const an of [0.9, 0.9 + PI]) { const s = mesh(cylX(0.003, 0.29, 0.418, 6), st, g); s.position.set(0, y + 0.046 * Math.sin(an), z + 0.046 * Math.cos(an)); }
  mesh(cylX(0.024, 0.285, 0.37, 24).translate(0, ys, z), m, g);                                              // solenoid
  mesh(latheX([[0, 0], [0.024, 0], [0.022, 0.012], [0, 0.012]], 24).translate(0.37, ys, z), dk, g);          // uç kapağı
  for (const dz of [-0.011, 0.011]) {
    mesh(cylX(0.003, 0.382, 0.396, 8).translate(0, ys, z + dz), cu, g);
    mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.005, 6).rotateZ(PI / 2).translate(0.39, ys, z + dz), st, g);
  }
  mesh(tube([[0.394, ys, z + 0.011], [0.41, ys - 0.02, z + 0.02], [0.406, y + 0.02, z + 0.03]], 0.003, 6), cu, g);  // bakır köprü
  return g;
};
// Akü (D2F556A01A, 1 ve tepsi 32): kutu, ayak kenarı, kapak + hücre kapakları, katlanır sap, kurşun kutup başları
// ve pabuçlar, kısa kablo çıkışları, etiket, tepsi.
BUILD.aku = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#1f2328', { roughness: 0.7, metalness: 0.05 }), lid = mat('#3b5f8a', { roughness: 0.6 }),
    pb = mat('#8f9296', { roughness: 0.6, metalness: 0.6 }), st = mat('#b9bec3', { roughness: 0.35, metalness: 0.85 }),
    red = mat('#c0392b', { roughness: 0.6 }), blk = mat('#2b2e33', { roughness: 0.7 }), lbl = mat('#d9dde2', { roughness: 0.8 });
  const X = 0.66, Y = 0.26, Z = 0.28;
  mesh(rbox(0.175, 0.19, 0.278, 0.01, X, Y, Z), m, g);
  mesh(rbox(0.183, 0.012, 0.286, 0.004, X, 0.171, Z), m, g);                                                // ayak kenarı
  for (const dz of [-0.07, 0, 0.07]) mesh(box(0.004, 0.15, 0.012, X - 0.0895, Y - 0.005, Z + dz), m, g);   // yan kaburgalar
  mesh(rbox(0.177, 0.02, 0.28, 0.006, X, 0.36, Z), lid, g);
  for (let i = 0; i < 6; i++) mesh(cylY(0.007, 0.37, 0.374, 12).translate(X + 0.03, 0, Z - 0.1 + i * 0.04), blk, g); // hücre kapakları
  mesh(rbox(0.012, 0.004, 0.16, 0.002, X - 0.02, 0.372, Z), blk, g);                                        // katlanır sap
  for (const [dz, cm] of [[-0.11, red], [0.11, blk]]) {
    const zt = Z + dz;
    mesh(latheY([[0, 0], [0.011, 0], [0.009, 0.018], [0, 0.018]], 16).translate(0.62, 0.37, zt), pb, g);   // kutup başı
    mesh(rbox(0.03, 0.014, 0.026, 0.003, 0.62, 0.383, zt), st, g);                                         // pabuç
    mesh(cylZ(0.004, zt - 0.02, zt + 0.02, 6).translate(0.62, 0.383, 0), st, g);                           // sıkma cıvatası
    mesh(tube([[0.62, 0.392, zt], [0.70, 0.40, zt], [0.765, 0.36, zt]], 0.008, 8), cm, g);
    mesh(latheY([[0, 0], [0.016, 0], [0.016, 0.014], [0.01, 0.02], [0, 0.02]], 16).translate(0.62, 0.378, zt), cm, g); // koruma kapağı
  }
  mesh(rbox(0.13, 0.11, 0.003, 0.002, X, Y + 0.01, Z + 0.1395), lbl, g);                                    // etiket
  mesh(rbox(0.1, 0.018, 0.0035, 0.001, X, Y + 0.04, Z + 0.1398), lid, g);
  // tepsi (32)
  const tm = mat('#25282c', { roughness: 0.85 });
  mesh(rbox(0.2, 0.008, 0.31, 0.003, X, 0.157, Z), tm, g);
  for (const dz of [-0.152, 0.152]) mesh(box(0.2, 0.03, 0.006, X, 0.17, Z + dz), tm, g);
  return g;
};
// Kızdırma bujileri ve kontrol kutusu (D2F559K70A): buji başlıkları, ortak kablo demeti, kutuda konnektör ve bağlama kulağı
BUILD.kizdirma = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#c7cbd0', { roughness: 0.4, metalness: 0.75 }), dk = mat('#2b2e33', { roughness: 0.7 }),
    st = mat('#8a9096', { roughness: 0.35, metalness: 0.85 });
  for (const x of C.cylX) {
    mesh(tube([[x, C.headBot + 0.008, 0.028], [x, 0.345, 0.083]], 0.0045, 8), m, g);
    mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.01, 6).translate(x, 0.35, 0.086), m, g);
    mesh(latheY([[0, 0], [0.0075, 0], [0.0075, 0.012], [0.004, 0.016], [0, 0.016]], 12).translate(x, 0.354, 0.088), dk, g); // başlık
  }
  mesh(tube([[C.cylX[0] + 0.01, 0.366, 0.088], [0, 0.37, 0.092], [C.cylX[3] - 0.01, 0.366, 0.088]], 0.0035, 6), dk, g);   // demet
  for (const x of C.cylX) mesh(tube([[x, 0.368, 0.089], [x, 0.369, 0.09]], 0.004, 6), dk, g);
  mesh(rbox(0.06, 0.075, 0.035, 0.006, -0.30, 0.33, -0.10), dk, g);
  for (let i = 0; i < 5; i++) mesh(box(0.05, 0.004, 0.004, -0.30, 0.3 + i * 0.014, -0.0825), dk, g);       // kasa kaburgaları
  mesh(rbox(0.03, 0.02, 0.022, 0.003, -0.30, 0.376, -0.10), mat('#1a1c1f'), g);                             // konnektör
  mesh(tube([[-0.30, 0.386, -0.1], [-0.30, 0.4, -0.09], [-0.28, 0.405, -0.07]], 0.004, 6), dk, g);
  mesh(rbox(0.006, 0.03, 0.03, 0.002, -0.269, 0.33, -0.10), st, g);                                        // bağlama kulağı (triger kapağına)
  mesh(cylX(0.0055, -0.272, -0.266, 6).translate(0, 0.345, -0.10), st, g);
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
// Şanzıman beyni: kanatlı alüminyum kasa, bağlama kulakları, konnektör ve kablo demeti
BUILD.sanzimanbeyni = ({ mat }) => {
  const g = new THREE.Group(), al = mat('#9ea4aa', { roughness: 0.45, metalness: 0.65 }), dk = mat('#1d2024', { roughness: 0.75 }),
    st = mat('#8a9096', { roughness: 0.35, metalness: 0.85 });
  mesh(rbox(0.12, 0.018, 0.09, 0.004, 0.45, 0.176, 0.07), mat('#33363b', { roughness: 0.7, metalness: 0.15 }), g);   // taban (plastik)
  mesh(rbox(0.112, 0.008, 0.082, 0.003, 0.45, 0.188, 0.07), al, g);                                                   // alüminyum kapak
  for (let i = 0; i < 9; i++) mesh(box(0.098, 0.008, 0.0025, 0.452, 0.196, 0.04 + i * 0.0075), al, g);               // soğutma kanatları
  for (const [x, z] of [[0.385, 0.035], [0.385, 0.105], [0.515, 0.07]]) {
    mesh(rbox(0.016, 0.006, 0.016, 0.002, x, 0.172, z), al, g); mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.005, 6).translate(x, 0.177, z), st, g);
  }
  mesh(rbox(0.024, 0.022, 0.05, 0.004, 0.40, 0.18, 0.07), dk, g);                                                    // konnektör
  mesh(tube([[0.388, 0.186, 0.07], [0.372, 0.2, 0.09], [0.356, 0.196, 0.124]], 0.006, 8), dk, g);
  return g;
};
// Şanzıman yağ soğutucusu (D2F222G01A): plakalı eşanjör, taban flanşı, merkez cıvatası, iki hortum rakoru
BUILD.sanzimansogutucu = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8d9399', { roughness: 0.5, metalness: 0.6 }), d = mat('#5c6268', { roughness: 0.5, metalness: 0.6 }),
    st = mat('#b9bec3', { roughness: 0.35, metalness: 0.85 }), hs = mat('#1f2226', { roughness: 0.85 });
  const X = 0.40, Y = 0.04, Z = 0.165;
  mesh(rbox(0.075, 0.008, 0.075, 0.004, X, Y - 0.036, Z), m, g);                                       // taban flanşı
  mesh(rbox(0.062, 0.064, 0.062, 0.006, X, Y, Z), d, g);                                               // çekirdek
  for (let i = 0; i < 9; i++) mesh(box(0.07, 0.0035, 0.07, X, Y - 0.03 + i * 0.0075, Z), m, g);  // plakalar
  mesh(rbox(0.07, 0.006, 0.07, 0.003, X, Y + 0.036, Z), m, g);                                         // üst kapak
  mesh(cylY(0.009, Y + 0.039, Y + 0.047, 6).translate(X, 0, Z), st, g);                                 // merkez cıvata
  for (const [dx, dz] of [[0.022, -0.022], [-0.022, 0.022]]) {                                          // rakorlar
    mesh(cylY(0.006, Y + 0.039, Y + 0.055, 10).translate(X + dx, 0, Z + dz), st, g);
    mesh(latheY([[0.006, 0], [0.008, 0.002], [0.008, 0.006], [0.006, 0.008]], 10).translate(X + dx, Y + 0.05, Z + dz), st, g);
  }
  mesh(tube([[0.42, 0.0, 0.14], [0.44, -0.05, 0.12], [0.46, -0.08, 0.13]], 0.005, 6), m, g);
  mesh(tube([[X + 0.022, Y + 0.055, Z - 0.022], [X + 0.03, Y + 0.08, Z], [X + 0.06, Y + 0.07, Z + 0.06]], 0.007, 8), hs, g);
  return g;
};
// körük (X ekseni): xa küçük ağız → xb büyük ağız, katlantılı
function c_bellowX(xa, xb, rS, rL, n, y, z) {
  const L = Math.abs(xb - xa), dir = Math.sign(xb - xa), pts = [[rS * 0.92, 0], [rS * 0.92, 0.008]];
  for (let i = 0; i <= 2 * n; i++) { const t = 0.008 + (L - 0.016) * i / (2 * n), base = rS + (rL - rS) * (t / L); pts.push([i % 2 ? base * 0.82 : base * 1.04, t]); }
  pts.push([rL * 0.95, L - 0.008], [rL * 0.95, L]);
  const g = latheY(pts.map(([r, t]) => [r, dir * t]), 32); g.rotateZ(-PI / 2); g.translate(xa, y, z); return g;
}
// Aks milleri (D2F332E36A): iç tripod gövdeleri, katlantılı körükler ve kelepçeleri, dış homokinetik çanlar (ABS dişlisi ile),
// yivli uçlar, sağda ara mil + ara yatak braketi
BUILD.akslar = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#7f858b', { roughness: 0.45, metalness: 0.7 }), b = mat('#25282c', { roughness: 0.85, metalness: 0.05 }),
    cv = mat('#9aa0a6', { roughness: 0.4, metalness: 0.75 }), cl = mat('#c3c7cc', { roughness: 0.3, metalness: 0.9 }), abs = mat('#5c6268', { roughness: 0.5, metalness: 0.7 });
  const y = DIFF.y, z = DIFF.z, ys = y + (AXLE.y - y) * 0.5;
  const clamp = (x, r) => mesh(cylX(r, x - 0.003, x + 0.003, 20).translate(0, ys, z), cl, g);
  const rev = (geo, s, x0, yy) => { geo.scale(s, 1, 1); geo.translate(x0, yy, z); return geo; };
  // [s, tripod başı, iç körük küçük ağzı, dış körük küçük ağzı, çan başı, göbek yüzeyi]
  for (const [s, h0, ibS, obS, c0, hf] of [[1, 0.60, 0.665, 0.685, 0.745, HUB.L + TYRE.et], [-1, -0.225, -0.31, -0.525, -0.585, HUB.R - TYRE.et]]) {
    const ib0 = h0 + s * 0.035;
    mesh(rev(latheX([[0.02, 0], [0.036, 0], [0.04, 0.005], [0.04, 0.03], [0.03, 0.035], [0.016, 0.035]], 24), s, h0, ys), cv, g); // tripod gövdesi
    mesh(c_bellowX(ibS, ib0, 0.016, 0.035, 3, ys, z), b, g); clamp(ib0, 0.037); clamp(ibS, 0.018);      // iç körük
    mesh(cylX(0.014, Math.min(ibS, obS), Math.max(ibS, obS), 16).translate(0, ys, z), m, g);           // mil
    mesh(c_bellowX(obS, c0, 0.016, 0.038, 5, ys, z), b, g); clamp(obS, 0.018); clamp(c0, 0.04);         // dış körük
    mesh(rev(latheX([[0.03, 0], [0.042, 0.004], [0.046, 0.014], [0.044, 0.028], [0.034, 0.04], [0.014, 0.04]], 28), s, c0, ys), cv, g); // homokinetik çan
    const ring = mesh(gearX(42, 0.043, 0.047, 0, 0.006), abs, g); ring.position.set(c0 + s * 0.031, ys, z);  // ABS dişlisi
    mesh(cylX(0.012, Math.min(c0 + s * 0.04, hf), Math.max(c0 + s * 0.04, hf), 12).translate(0, AXLE.y, AXLE.z), m, g); // yivli uç
  }
  mesh(cylX(0.016, -0.225, 0.25, 16).translate(0, ys, z), m, g);                                        // sağ ara mil
  mesh(cylX(0.031, -0.04, 0.0, 20).translate(0, ys, z), m, g);                                          // ara yatak
  mesh(rbox(0.05, 0.07, 0.03, 0.006, -0.02, ys + 0.035, z + 0.02), m, g);                              // ara yatak braketi
  for (const dx of [-0.015, 0.015]) mesh(cylZ(0.005, z + 0.035, z + 0.042, 6).translate(-0.02 + dx, ys + 0.055, 0), cl, g);
  mesh(latheX([[0.016, 0], [0.026, 0], [0.026, 0.02], [0.016, 0.02]], 20).translate(0.25, ys, z), cv, g);   // sağ çıkış keçe yuvası
  return g;
};
// Sağ hidrolik takoz (D2F118A66L, 10/14/1): kaburgalı motor kolu, metal kap + kauçuk kubbe, gövde tabanı ve cıvatalar, üst tork kolu
BUILD.takozsag = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#6f757b', { roughness: 0.6, metalness: 0.5 }), r = mat('#25282c', { roughness: 0.85 }),
    st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 });
  mesh(rbox(0.22, 0.02, 0.07, 0.006, -0.325, 0.47, 0.03), m, g);                                         // kol tabanı
  for (const dz of [-0.03, 0.03]) mesh(extX(shapeZY([[0.03 + dz - 0.004, 0.48], [0.03 + dz + 0.004, 0.48], [0.03 + dz + 0.004, 0.5], [0.03 + dz - 0.004, 0.492]]), -0.43, 0.2), m, g); // yan kaburgalar
  for (const x of [-0.26, -0.30]) mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.007, 6).translate(x, 0.484, 0.03), st, g);
  mesh(latheY([[0, 0], [0.0465, 0], [0.0465, 0.032], [0.05, 0.036], [0.042, 0.04], [0, 0.04]], 32).translate(-0.46, 0.41, 0.03), m, g);  // metal kap
  mesh(latheY([[0.012, 0], [0.04, 0], [0.026, 0.02], [0.012, 0.02]], 28).translate(-0.46, 0.45, 0.03), r, g);   // kauçuk kubbe
  mesh(cylY(0.007, 0.47, 0.49, 8).translate(-0.46, 0, 0.03), st, g); mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 6).translate(-0.46, 0.494, 0.03), st, g);
  mesh(rbox(0.13, 0.012, 0.13, 0.004, -0.47, 0.404, 0.03), m, g);                                       // gövde tabanı
  for (const [dx, dz] of [[-0.05, -0.05], [0.05, -0.05], [-0.05, 0.05], [0.05, 0.05]]) mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.006, 6).translate(-0.47 + dx, 0.413, 0.03 + dz), st, g);
  mesh(cylY(0.012, 0, 0.16).rotateX(PI / 2).translate(-0.40, 0.475, 0.07), m, g);                        // üst tork kolu
  for (const z of [0.07, 0.23]) { mesh(cylX(0.026, -0.41, -0.39, 20).translate(0, 0.475, z), r, g); mesh(cylX(0.009, -0.413, -0.387, 10).translate(0, 0.475, z), st, g); }
  return g;
};
// Sol takoz (şanzıman, D2F118A66L 21/18): kaburgalı döküm braket, kauçuk burç + iç kovan, bağlantı kolu, cıvatalar
BUILD.takozsol = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#6f757b', { roughness: 0.6, metalness: 0.5 }), r = mat('#25282c', { roughness: 0.85 }),
    st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 });
  mesh(rbox(0.08, 0.03, 0.12, 0.006, 0.58, 0.18, -0.03), m, g);
  for (const dx of [-0.03, 0, 0.03]) mesh(box(0.005, 0.02, 0.1, 0.58 + dx, 0.2, -0.03), m, g);            // kaburgalar
  mesh(latheY([[0.012, 0], [0.035, 0], [0.035, 0.06], [0.012, 0.06]], 28).rotateX(PI / 2).translate(0.58, 0.215, -0.06), r, g);   // kauçuk
  mesh(cylZ(0.012, -0.065, 0.005, 12).translate(0.58, 0.215, 0), st, g);                                 // iç kovan + cıvata
  mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.007, 6).rotateX(PI / 2).translate(0.58, 0.215, 0.009), st, g);
  mesh(rbox(0.2, 0.026, 0.05, 0.006, 0.68, 0.215, -0.03), m, g);
  for (const dx of [-0.06, 0.06]) mesh(box(0.004, 0.012, 0.04, 0.68 + dx, 0.232, -0.03), m, g);
  for (const [dx, dz] of [[-0.025, -0.075], [0.025, -0.075], [-0.025, 0.015], [0.025, 0.015]]) mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.006, 6).translate(0.58 + dx, 0.198, -0.03 + dz + 0.03), st, g);
  return g;
};
// Alt tork kolu (D2F118A66L, 17): kemik biçimli dövme kol, iki kauçuk burç ve kovanlar, şanzıman braketi, cıvatalar
BUILD.torkkolu = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#6f757b', { roughness: 0.6, metalness: 0.5 }), r = mat('#25282c', { roughness: 0.85 }),
    st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 });
  const a = [0.12, -0.19, -0.13], b = [0.12, -0.24, -0.36];
  const bone = hull([...circlePts(a[2], a[1], 0.03, 20), ...circlePts(b[2], b[1], 0.034, 20)]);
  mesh(extX(shapeZY(bone, [holeZY(a[2], a[1], 0.025), holeZY(b[2], b[1], 0.028), holeZY((a[2] + b[2]) / 2, (a[1] + b[1]) / 2, 0.012)]), 0.105, 0.03, 0.002), m, g);
  for (const [p, rr] of [[a, 0.025], [b, 0.028]]) {
    mesh(latheX([[0.009, 0], [rr, 0], [rr, 0.034], [0.009, 0.034]], 24).translate(p[0] - 0.017, p[1], p[2]), r, g);
    mesh(cylX(0.009, p[0] - 0.022, p[0] + 0.022, 12).translate(0, p[1], p[2]), st, g);
    mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.006, 6).rotateZ(PI / 2).translate(p[0] + 0.025, p[1], p[2]), st, g);
  }
  mesh(rbox(0.06, 0.04, 0.04, 0.006, 0.12, -0.165, -0.11), m, g);                                       // şanzıman braketi
  for (const dx of [-0.02, 0.02]) mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.006, 6).translate(0.12 + dx, -0.142, -0.11), st, g);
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
const c_KN = 0.06;   // porya gövdesi / rotil düzlemi: tekerlek merkezinin bu kadar içinde (diskin arkasında)
// ---- Direksiyon dönüşü (s_): kremayer stroku → iki tekerleğin açısı. Rot boyu sabit kalacak şekilde her taraf ayrı çözülür,
// böylece iç tekerlek daha çok döner (Ackermann geometriden kendiliğinden çıkar). Pim ekseni dikey kabul edildi: alt rotil ile
// üst mafsalın ortak ekseni (x = tekerlek merkezi − c_KN, z = aks). S.steer: −1…1, artı = sola.
const S_STROKE = 0.087;                                             // kremayer yarım stroku (174 mm / 2)
const s_kp = s => [(s > 0 ? HUB.L : HUB.R) - s * c_KN, WZ];         // pim ekseni (x, z)
function s_rotKP(p, s, a) {                                          // p'yi s tarafının pim ekseni etrafında a kadar döndür
  const [kx, kz] = s_kp(s), dx = p[0] - kx, dz = p[2] - kz, c = Math.cos(a), n = Math.sin(a);
  return [kx + dx * c + dz * n, p[1], kz - dx * n + dz * c];
}
function s_link(s) {                                                 // rot: iç bilya (kremayerde) ↔ rot başı (porya gözünde)
  const xc = s > 0 ? HUB.L : HUB.R, e = [xc - s * 0.065, WY - 0.03, WZ - 0.165];
  return { I: [s > 0 ? 0.47 : -0.31, -0.14, -0.296], E: [e[0], e[1] + 0.034, e[2]] };   // D_IN / D_RK ile aynı
}
const s_dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const s_cache = { v: NaN, d: 0, a: { 1: 0, '-1': 0 } };
function s_state(S) {
  const v = Math.max(-1, Math.min(1, (S && S.steer) || 0));
  if (v === s_cache.v) return s_cache;
  const d = -v * S_STROKE;                                           // sola dönüşte kremayer −X'e (rot kolları aksın arkasında)
  for (const s of [1, -1]) {
    const { I, E } = s_link(s), L0 = s_dist(I, E), I1 = [I[0] + d, I[1], I[2]];
    const f = a => s_dist(s_rotKP(E, s, a), I1) - L0;
    let lo = -0.95, hi = 0.95, flo = f(lo);
    for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2, fm = f(mid); if ((fm < 0) === (flo < 0)) { lo = mid; flo = fm; } else hi = mid; }
    s_cache.a[s] = (lo + hi) / 2;
  }
  s_cache.v = v; s_cache.d = d;
  return s_cache;
}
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

// ================= 5. dalga · DİREKSİYON (B2) =================
// Elektro-hidrolik direksiyon (sol direksiyon, OPR 10597 öncesi): kremayer kutusu D2F440A65A, bileşenler D2F440D01A,
// elektrikli pompa (GEP) D2F440G05A, yüksek/alçak basınç boruları + direksiyon yağı soğutucusu D2F440H51A,
// ara mil ve kardan D2F441C01A. Konumlar temsili: kremayer ön aksın arkasında, aks şasisi yüksekliğinde;
// pinyon sürücü (sol, +X) tarafında; GEP sol önde, akünün altında.
const D_RK = { y: -0.14, z: -0.296, x0: -0.22, x1: 0.38 };         // kremayer ekseni: önde şanzıman/intercooler hortumu, arkada viraj demiri yatakları arasında
const D_IN = { L: 0.47, R: -0.31 };                                 // iç rotiller (körük uçları)
const D_PIN = { x: 0.29, dir: new THREE.Vector3(0, 0.75, -0.66).normalize() };   // pinyon ekseni: yukarı-arkaya
const D_GEP = [0.66, -0.05, 0.33];                                  // pompa motoru merkezi
const d_eye = (xc, s) => [xc - s * 0.065, WY - 0.03, WZ - 0.165];   // poryadaki rot kolu gözü (BUILD.porya ile aynı)
function d_bellowX(x0, x1, rS, rL, n, y, z) {                       // X ekseninde katlantılı körük
  const L = x1 - x0, pts = [[rS, 0], [rS, 0.008]];
  for (let i = 0; i <= 2 * n; i++) { const t = 0.008 + (L - 0.016) * i / (2 * n); pts.push([i % 2 ? rL * 0.78 : rL, t]); }
  pts.push([rS, L - 0.008], [rS, L]);
  return latheX(pts, 24).translate(x0, y, z);
}
function d_along(p0, dir, t) { return [p0[0] + dir.x * t, p0[1] + dir.y * t, p0[2] + dir.z * t]; }
function d_cylAlong(r, p0, dir, len, seg = 20) {                    // p0'dan dir yönünde silindir
  const g = new THREE.CylinderGeometry(r, r, len, seg);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir));
  const c = d_along(p0, dir, len / 2); g.translate(c[0], c[1], c[2]); return g;
}
function d_hex(r, h, x, y, z) { const g = new THREE.CylinderGeometry(r, r, h, 6); g.translate(x, y, z); return g; }

BUILD.direksiyonkutusu = ({ mat }) => {
  const g = new THREE.Group(), alu = mat('#a9afb5', { roughness: 0.5, metalness: 0.6 }), st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 }),
    dk = mat('#2a2d31', { roughness: 0.7, metalness: 0.3 });
  const { y, z, x0, x1 } = D_RK, L = x1 - x0;
  // gövde: sol (pinyon/valf) tarafı döküm blok, sağ tarafı hidrolik silindir borusu
  mesh(latheX([[0.0, 0], [0.028, 0], [0.028, 0.012], [0.025, 0.016], [0.025, 0.03], [0.030, 0.034], [0.030, 0.315], [0.026, 0.32],
    [0.025, 0.325], [0.025, L - 0.016], [0.028, L - 0.012], [0.028, L], [0.0, L]], 40).translate(x0, y, z), alu, g);
  for (const x of [x0 + 0.04, x0 + 0.31]) mesh(latheX([[0.030, 0], [0.032, 0.003], [0.032, 0.009], [0.030, 0.012]], 40).translate(x - 0.006, y, z), alu, g); // silindir uç bilezikleri
  // pinyon / döner valf gövdesi
  const vb = [D_PIN.x, y + 0.035, z - 0.012];
  mesh(rbox(0.075, 0.06, 0.07, 0.012, vb[0], vb[1], vb[2]), alu, g);
  mesh(rbox(0.032, 0.04, 0.036, 0.008, vb[0] + 0.03, y - 0.022, z - 0.012), alu, g);                   // basma (ayar) gövdesi, altta
  mesh(cylY(0.015, y - 0.055, y - 0.04, 20).translate(vb[0] + 0.03, 0, z - 0.012), alu, g);              // ayar kapağı
  const p0 = [D_PIN.x, vb[1] + 0.02, vb[2] - 0.02];
  mesh(d_cylAlong(0.024, p0, D_PIN.dir, 0.055, 28), alu, g);                                              // valf kulesi
  mesh(d_cylAlong(0.027, d_along(p0, D_PIN.dir, 0.05), D_PIN.dir, 0.008, 28), dk, g);                     // toz keçesi
  mesh(d_cylAlong(0.011, d_along(p0, D_PIN.dir, 0.058), D_PIN.dir, 0.03, 16), st, g);                     // giriş mili
  const spP = new THREE.Group(), spQ = new THREE.Group(); spP.position.set(...p0); spQ.position.set(-p0[0], -p0[1], -p0[2]); spP.add(spQ); g.add(spP);
  for (let i = 0; i < 12; i++) {                                                                          // yiv (direksiyonla döner)
    const a = i * TAU / 12, ax = new THREE.Vector3(1, 0, 0), side = ax.clone().cross(D_PIN.dir).normalize();
    const q = d_along(d_along(p0, D_PIN.dir, 0.074), new THREE.Vector3().addScaledVector(ax, Math.cos(a) * 0.0115).addScaledVector(side, Math.sin(a) * 0.0115), 1);
    mesh(d_cylAlong(0.0018, d_along(q, D_PIN.dir, -0.012), D_PIN.dir, 0.024, 4), st, spQ);
  }
  // pinyon açısı: tam strok (174 mm) ≈ 2,8 tur → kremayer 1 mm ≈ 0,1 rad; döndürme dikey bileşeni küçük olduğundan basitçe eksen etrafında
  spP.userData.anim = (th, S) => spP.quaternion.setFromAxisAngle(D_PIN.dir, -s_state(S).d / 0.0099);
  // valfe giden basınç rakorları (HP / LP) ve silindir hatları
  for (const [dx, r] of [[-0.022, 0.008], [0.004, 0.009]]) {
    mesh(cylY(r, vb[1] + 0.03, vb[1] + 0.045, 6).translate(vb[0] + dx, 0, vb[2] - 0.02), st, g);
  }
  for (const [dz, xe] of [[0.012, x0 + 0.045], [0.02, x0 + 0.30]]) {                                    // valften silindirin iki ucuna
    mesh(tube([[vb[0] - 0.035, vb[1] + 0.012, vb[2] + 0.02], [vb[0] - 0.07, y + 0.045, z + dz], [xe + 0.06, y + 0.042, z + dz], [xe, y + 0.035, z + dz],
      [xe, y + 0.028, z + dz * 0.6]], 0.0035, 6), st, g);
    mesh(d_hex(0.007, 0.01, xe, y + 0.03, z + dz * 0.6), st, g);
  }
  // bağlantı kulakları + aşağı inen saplamalar, pul (03, 3 mm), kendinden kilitli somun (02)
  for (const x of [x0 + 0.07, x1 - 0.022]) {
    mesh(rbox(0.036, 0.03, 0.06, 0.008, x, y - 0.025, z), alu, g);
    mesh(cylY(0.007, y - 0.085, y - 0.03, 10).translate(x, 0, z), st, g);
    mesh(cylY(0.013, y - 0.046, y - 0.043, 20).translate(x, 0, z), st, g);
    mesh(d_hex(0.012, 0.012, x, y - 0.058, z), st, g);
  }
  return g;
};

// Rot kolları direksiyonla hareket eder: iç kısım (bilya + rot + rot başı gövdesi) kremayer ucu ile porya gözü arasında katı çubuk
// gibi konumlanır, göz tarafı (bilya yuvası, toz körüğü, saplama, somun) poryayla birlikte pim ekseni etrafında döner, körük uzar/kısalır.
BUILD.rotkollari = ({ mat }) => {
  const g = new THREE.Group(), st = mat('#8e949a', { roughness: 0.4, metalness: 0.8 }), fg = mat('#5b6067', { roughness: 0.6, metalness: 0.55 }),
    rb = mat('#1f2226', { roughness: 0.9 });
  const { y, z, x0, x1 } = D_RK, parts = [];
  for (const [xc, s] of SIDES) {
    const xa = s > 0 ? x1 : x0, xi = s > 0 ? D_IN.L : D_IN.R, e = d_eye(xc, s), L0 = Math.abs(xi - xa);
    // körük (04): uzunluğu kremayer konumuna göre ölçeklenir; sabit dış kelepçe, kremayerle kayan iç kelepçe
    const bel = mesh(d_bellowX(0, L0, 0.018, 0.022, 7, y, z), rb, g);
    mesh(new THREE.TorusGeometry(0.027, 0.0022, 6, 28).rotateY(PI / 2).translate(xa + s * 0.004, y, z), st, g);
    const slide = new THREE.Group(); g.add(slide);
    mesh(new THREE.TorusGeometry(0.019, 0.0022, 6, 28).rotateY(PI / 2).translate(xi - s * 0.004, y, z), st, slide);
    // katı rot: iç rot (03) + kontra somun + rot başı (05) gövdesi
    const top = e[1] + 0.034, Q = [e[0] - s * 0.085, top, e[2] + 0.004], link = new THREE.Group(); g.add(link);
    mesh(new THREE.SphereGeometry(0.017, 16, 12).translate(xi - s * 0.005, y, z), st, link);
    mesh(tube([[xi, y, z], [Q[0] - s * 0.04, (y + top) / 2 + 0.006, (z + Q[2]) / 2], [Q[0] - s * 0.012, top, Q[2]]], 0.0075, 10), st, link);
    mesh(d_hex(0.0115, 0.012, 0, 0, 0).rotateZ(PI / 2).translate(Q[0] - s * 0.014, top, Q[2]), st, link);
    mesh(tube([[Q[0] - s * 0.006, top, Q[2]], [Q[0] + s * 0.03, top + 0.003, Q[2] - 0.002], [e[0] - s * 0.028, top + 0.006, e[2] + 0.01], [e[0], top, e[2]]], 0.011, 10), fg, link);
    // göz tarafı: poryayla döner
    const [kx, kz] = s_kp(s), eyeP = new THREE.Group(), eyeQ = new THREE.Group(); eyeP.position.set(kx, 0, kz); eyeQ.position.set(-kx, 0, -kz); eyeP.add(eyeQ); g.add(eyeP);
    mesh(cylY(0.019, e[1] + 0.025, e[1] + 0.046, 24).translate(e[0], 0, e[2]), fg, eyeQ);
    mesh(latheY([[0.006, 0], [0.016, 0], [0.017, 0.003], [0.015, 0.007], [0.006, 0.008]], 20).translate(e[0], e[1] + 0.0175, e[2]), rb, eyeQ);
    mesh(cylY(0.0065, e[1] - 0.03, e[1] + 0.005, 10).translate(e[0], 0, e[2]), st, eyeQ);
    mesh(d_hex(0.011, 0.011, e[0], e[1] - 0.023, e[2]), st, eyeQ);
    const I0 = new THREE.Vector3(xi, y, z), E0 = new THREE.Vector3(e[0], top, e[2]), dir0 = E0.clone().sub(I0).normalize();
    parts.push({ s, xa, xi, L0, bel, slide, link, eyeP, I0, E0, dir0 });
  }
  const q = new THREE.Quaternion(), v = new THREE.Vector3();
  g.userData.anim = (th, S) => {
    const st = s_state(S);
    for (const P of parts) {
      const a = st.a[P.s], d = st.d, xi = P.xi + d;
      const lo = Math.min(P.xa, xi), hi = Math.max(P.xa, xi); P.bel.position.x = lo; P.bel.scale.x = (hi - lo) / P.L0;
      P.slide.position.x = d; P.eyeP.rotation.y = a;
      const I1 = new THREE.Vector3(xi, P.I0.y, P.I0.z), E1 = new THREE.Vector3(...s_rotKP(P.E0.toArray(), P.s, a));
      q.setFromUnitVectors(P.dir0, E1.clone().sub(I1).normalize());
      P.link.quaternion.copy(q); P.link.position.copy(I1).sub(v.copy(P.I0).applyQuaternion(q));
    }
  };
  return g;
};

BUILD.gep = ({ mat }) => {
  const g = new THREE.Group(), mt = mat('#8f959b', { roughness: 0.45, metalness: 0.6 }), dk = mat('#26292d', { roughness: 0.7, metalness: 0.2 }),
    pl = mat('#d9dccf', { roughness: 0.6, metalness: 0.0 }), st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 }), bk = mat('#3a3f45', { roughness: 0.6, metalness: 0.5 });
  const [cx, cy, cz] = D_GEP;
  // elektrik motoru (gövde, ön kapak, birleşim bandı, cıvatalar)
  mesh(latheX([[0.0, 0], [0.048, 0], [0.054, 0.006], [0.054, 0.11], [0.057, 0.112], [0.057, 0.118], [0.05, 0.12], [0.0, 0.12]], 44).translate(cx - 0.10, cy, cz), mt, g);
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.6; mesh(cylX(0.004, cx - 0.105, cx + 0.025, 6).translate(0, cy + 0.058 * Math.cos(a), cz + 0.058 * Math.sin(a)), st, g); }
  // pompa / dağıtım bloğu
  mesh(rbox(0.05, 0.11, 0.105, 0.01, cx + 0.045, cy, cz), mt, g);
  for (let i = 0; i < 4; i++) mesh(box(0.042, 0.004, 0.098, cx + 0.045, cy - 0.04 + i * 0.026, cz), mt, g);   // döküm kaburgaları
  // elektronik kutu + kanatlı kapak + konnektör
  mesh(rbox(0.05, 0.09, 0.09, 0.012, cx + 0.095, cy - 0.005, cz), dk, g);
  mesh(box(0.004, 0.08, 0.07, cx + 0.122, cy - 0.005, cz), dk, g);                                       // kapak tabanı
  for (let i = 0; i < 6; i++) mesh(box(0.012, 0.006, 0.07, cx + 0.126, cy - 0.04 + i * 0.014, cz), dk, g);
  mesh(rbox(0.03, 0.025, 0.035, 0.005, cx + 0.095, cy + 0.055, cz - 0.03), dk, g);
  mesh(tube([[cx + 0.095, cy + 0.068, cz - 0.03], [cx + 0.09, cy + 0.09, cz - 0.07], [cx + 0.05, cy + 0.1, cz - 0.12], [cx - 0.02, cy + 0.11, cz - 0.15]], 0.006, 8), dk, g);
  // depo (plastik, şeffaf beyaz) + kapak (02) + seviye çubuğu
  const rx = cx + 0.025, rz = cz + 0.035;
  mesh(latheY([[0.0, 0], [0.026, 0], [0.028, 0.01], [0.028, 0.085], [0.034, 0.092], [0.034, 0.12], [0.0, 0.12]], 32).translate(rx, cy + 0.04, rz), pl, g);
  mesh(latheY([[0.0, 0], [0.037, 0], [0.037, 0.022], [0.033, 0.026], [0.0, 0.026]], 32).translate(rx, cy + 0.16, rz), dk, g);
  for (let i = 0; i < 16; i++) { const a = i * TAU / 16; mesh(box(0.004, 0.02, 0.004, rx + 0.037 * Math.cos(a), cy + 0.171, rz + 0.037 * Math.sin(a)), dk, g); }
  mesh(cylY(0.0055, cy + 0.06, cy + 0.075, 10).rotateZ(PI / 2).translate(rx - 0.03, 0, rz), pl, g);        // dönüş memesi
  // çıkış rakoru (yüksek basınç)
  mesh(d_hex(0.009, 0.012, 0, 0, 0).rotateX(PI / 2).translate(cx + 0.04, cy - 0.005, cz - 0.06), st, g);
  // braket (05) + kauçuk takozlar + somunlar (70)
  mesh(tube([[cx - 0.07, cy - 0.055, cz - 0.03], [cx - 0.07, cy - 0.10, cz - 0.03], [cx - 0.02, cy - 0.12, cz + 0.0], [cx + 0.06, cy - 0.12, cz + 0.02]], 0.006, 6), bk, g);
  mesh(rbox(0.16, 0.006, 0.06, 0.003, cx, cy - 0.063, cz), bk, g);
  mesh(rbox(0.02, 0.07, 0.05, 0.004, cx + 0.07, cy - 0.10, cz + 0.02), bk, g);
  for (const x of [cx - 0.06, cx + 0.05]) { mesh(cylY(0.012, cy - 0.06, cy - 0.052, 16).translate(x, 0, cz - 0.02), dk, g); mesh(d_hex(0.007, 0.006, x, cy - 0.069, cz - 0.02), st, g); }
  return g;
};

BUILD.direksiyonboru = ({ mat }) => {
  const g = new THREE.Group(), st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 }), rb = mat('#202326', { roughness: 0.85 }),
    al = mat('#b3b8bd', { roughness: 0.45, metalness: 0.6 });
  const { y, z } = D_RK, vb = [D_PIN.x, y + 0.035, z - 0.012], [cx, cy, cz] = D_GEP;
  // yüksek basınç borusu (01): pompa çıkışından sol yandan arkaya, kremayer valfine
  const hp = [[cx + 0.04, cy - 0.005, cz - 0.068], [cx + 0.03, cy + 0.005, cz - 0.11], [0.69, 0.0, 0.16], [0.69, 0.0, -0.08], [0.69, -0.01, -0.28],
    [0.6, -0.04, -0.34], [0.48, -0.06, -0.345], [vb[0] - 0.022, vb[1] + 0.05, vb[2] - 0.02]];
  mesh(tube(hp, 0.0045, 8), st, g);
  mesh(canBetween([0.69, 0.0, 0.10], [0.69, 0.0, -0.02], 0.009, 0.0045), rb, g);                            // titreşim söndürücü hortum kısmı
  // alçak basınç dönüşü (02): valften soğutucuya, oradan depoya
  const lp = [[vb[0] + 0.004, vb[1] + 0.05, vb[2] - 0.02], [0.5, -0.05, -0.36], [0.62, -0.03, -0.35], [0.715, -0.02, -0.29], [0.715, -0.02, -0.06],
    [0.715, -0.04, 0.17], [0.70, -0.16, 0.30], [0.70, -0.225, 0.40]];
  mesh(tube(lp, 0.0065, 8), rb, g);
  // direksiyon yağı soğutucusu (04): ön altta kıvrımlı boru
  const pts = [], x0 = 0.70, x1 = 0.50;
  for (let i = 0; i <= 4; i++) { const zz = 0.40 + i * 0.015; pts.push([i % 2 ? x1 : x0, -0.225, zz]); pts.push([i % 2 ? x0 : x1, -0.225, zz + 0.0075]); }
  const coil = []; for (let i = 0; i < pts.length; i++) coil.push(pts[i]);
  mesh(tube(coil, 0.0055, 8), al, g);
  for (const x of [0.54, 0.66]) mesh(rbox(0.012, 0.016, 0.085, 0.003, x, -0.225, 0.43), al, g);           // kanat bağlantıları
  // soğutucudan depoya dönüş hortumu + kelepçe (80)
  const back = [[0.50, -0.225, 0.47], [0.53, -0.15, 0.45], [0.60, -0.03, 0.40], [D_GEP[0] + 0.025 - 0.035, D_GEP[1] + 0.105, D_GEP[2] + 0.035]];
  mesh(tube(back, 0.0075, 8), rb, g);
  for (const p of [back[0], back[3]]) mesh(new THREE.TorusGeometry(0.009, 0.0022, 6, 18).rotateY(PI / 2).translate(...p), st, g);
  // boru kelepçeleri (07) ve plastik tutucular (10)
  for (const zz of [0.08, -0.12]) mesh(rbox(0.04, 0.018, 0.014, 0.004, 0.702, -0.01, zz), rb, g);
  return g;
};

BUILD.direksiyonmili = ({ mat }) => {
  const g = new THREE.Group(), st = mat('#8e949a', { roughness: 0.4, metalness: 0.8 }), dk = mat('#2b2e32', { roughness: 0.6, metalness: 0.4 }),
    rb = mat('#1e2125', { roughness: 0.9 });
  const { y, z } = D_RK, p0 = [D_PIN.x, y + 0.055, z - 0.032];
  const U1 = d_along(p0, D_PIN.dir, 0.095), U2 = [0.43, 0.19, -0.60], W = [0.45, 0.33, -0.74];
  // alt kardan (çatallı, sıkma cıvatası 05 + emniyet klipsi 06)
  mesh(d_cylAlong(0.017, d_along(p0, D_PIN.dir, 0.062), D_PIN.dir, 0.028, 20), st, g);
  mesh(rbox(0.012, 0.016, 0.03, 0.003, U1[0] + 0.02, U1[1], U1[2]), st, g);
  mesh(cylX(0.0045, U1[0] - 0.02, U1[0] + 0.03, 8).translate(0, d_along(p0, D_PIN.dir, 0.076)[1], d_along(p0, D_PIN.dir, 0.076)[2]), st, g);
  mesh(new THREE.SphereGeometry(0.014, 14, 10).translate(...U1), st, g);
  for (const d of [-1, 1]) mesh(box(0.006, 0.03, 0.018, U1[0] + d * 0.014, U1[1], U1[2]), st, g);
  // ara mil: teleskopik iki boru
  const dir = new THREE.Vector3(U2[0] - U1[0], U2[1] - U1[1], U2[2] - U1[2]); const len = dir.length(); dir.normalize();
  mesh(d_cylAlong(0.011, U1, dir, len * 0.55, 16), st, g);
  mesh(d_cylAlong(0.0145, d_along(U1, dir, len * 0.45), dir, len * 0.55, 16), st, g);
  // üst kardan
  mesh(new THREE.SphereGeometry(0.016, 14, 10).translate(...U2), st, g);
  const dir2 = new THREE.Vector3(W[0] - U2[0], W[1] - U2[1], W[2] - U2[2]); const l2 = dir2.length(); dir2.normalize();
  mesh(d_cylAlong(0.017, U2, dir2, l2, 20), dk, g);                                                         // kolon alt borusu
  // torpido geçiş contası (04): kauçuk körüklü flanş
  const gp = d_along(U2, dir2, 0.06);
  const seal = latheY([[0.017, 0], [0.05, 0], [0.055, 0.006], [0.05, 0.012], [0.03, 0.02], [0.024, 0.035], [0.018, 0.04]], 28);
  seal.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir2)); seal.translate(...gp); mesh(seal, rb, g);
  return g;
};
// ================= /DİREKSİYON =================


// ================= 5. dalga · FREN HİDROLİĞİ (B5) =================
// Konumlar temsili (sol direksiyon: sürücü tarafı = +X). Torpido duvarı z = F_FW varsayıldı.
const F_FW = -0.56;                                        // torpido duvarı (motorun arkası)
const F_SV = { x: 0.45, y: 0.36, z0: -0.53, z1: -0.37 };   // servo ekseni, arka/ön yüz
const F_AB = { x: 0.40, y: 0.13, z: -0.39 };               // ABS hidrolik blok merkezi
const F_VP = { x: 0.2185, y: C.camY, z: C.camZex };        // vakum pompası (egzoz eksantriği ucu)
const f_latheZ = (pts, seg = 48) => latheY(pts, seg).rotateX(PI / 2);   // profil (r, z) → Z eksenli
function f_hex(r, h, axis = 'y') {                         // altıgen somun (eksen y / x / z)
  const g = new THREE.CylinderGeometry(r, r, h, 6);
  if (axis === 'x') g.rotateZ(PI / 2); else if (axis === 'z') g.rotateX(PI / 2);
  return g;
}
function f_hoseEnd(s) {                                    // ön kaliper hortumunun ucu (BUILD.kaliper ile aynı hesap)
  const xc = s > 0 ? HUB.L : HUB.R, a = 0.9, ca = Math.cos(-a), sa = Math.sin(-a);
  const ly = 0.07, lz = -0.03;
  return [xc + s * TYRE.et - s * 0.058 - s * 0.135, WY + 0.12 * Math.cos(a) + (ly * ca - lz * sa), WZ - 0.12 * Math.sin(a) + (ly * sa + lz * ca)];
}

// Fren servosu (D2F445C25H, 1: Ø250, sol direksiyon, OPR 11192 öncesi): iki sac kabuk + kıvrık kenar, çek valf
// ve dirsek meme, ön kabukta iki kabartma, arka döküm ara braket (2) ve 4 saplama, ön yüzde ana merkez saplamaları.
BUILD.frenservosu = ({ mat }) => {
  const g = new THREE.Group(), sh = mat('#2b2f33', { roughness: 0.45, metalness: 0.55 }), al = mat('#8f959b', { roughness: 0.55, metalness: 0.6 }),
    st = mat('#a2a8ae', { roughness: 0.35, metalness: 0.85 }), rb = mat('#1b1d20', { roughness: 0.85 });
  const { x, y, z0, z1 } = F_SV, L = z1 - z0, R = 0.125;
  const prof = [[0.0, 0], [0.06, 0], [0.095, 0.006], [0.115, 0.02], [0.123, 0.045], [R, 0.068], [R + 0.004, 0.072], [R + 0.004, 0.08],
    [R, 0.084], [0.123, 0.105], [0.115, 0.13], [0.1, 0.145], [0.075, 0.155], [0.055, L], [0.0, L]];
  mesh(f_latheZ(prof, 64).translate(x, y, z0), sh, g);
  mesh(f_latheZ([[0.096, 0.145], [0.1, 0.145], [0.1, 0.1485], [0.096, 0.1485]], 48).translate(x, y, z0), sh, g); // ön kabuk takviye halkası
  for (const a of [-0.5, PI - 0.5]) {                                                                           // ön kabuk kabartmaları
    const b = rbox(0.045, 0.014, 0.008, 0.004, 0, 0, 0); b.rotateZ(a);
    b.translate(x + 0.085 * Math.cos(a + PI / 2), y + 0.085 * Math.sin(a + PI / 2), z0 + 0.14); mesh(b, sh, g);
  }
  // çek valf lastiği + dirsek meme (üst-iç, motor tarafı)
  const va = 3 * PI / 4, vx = x + 0.09 * Math.cos(va), vy = y + 0.09 * Math.sin(va), vz = z0 + 0.128;
  mesh(cylZ(0.013, vz, vz + 0.012, 24).translate(vx, vy, 0), rb, g);
  mesh(cylZ(0.009, vz + 0.012, vz + 0.03, 16).translate(vx, vy, 0), mat('#3a3f45', { roughness: 0.6 }), g);
  mesh(tube([[vx, vy, vz + 0.028], [vx, vy + 0.004, vz + 0.04], [vx - 0.004, vy + 0.016, vz + 0.044]], 0.005, 10), mat('#3a3f45', { roughness: 0.6 }), g);
  // arka döküm ara braket (2) + torpidoya 4 saplama
  mesh(f_latheZ([[0, 0], [0.065, 0], [0.065, 0.006], [0.05, 0.03 - 0.0]], 6).translate(x, y, F_FW), al, g);
  mesh(rbox(0.14, 0.14, 0.01, 0.01, x, y, F_FW + 0.004), al, g);
  for (const [dx, dy] of [[-0.05, -0.05], [0.05, -0.05], [-0.05, 0.05], [0.05, 0.05]]) {
    mesh(cylZ(0.004, F_FW - 0.01, F_FW + 0.02, 8).translate(x + dx, y + dy, 0), st, g);
    mesh(f_hex(0.0075, 0.007, 'z').translate(x + dx, y + dy, F_FW + 0.012), st, g);
  }
  for (const k of [0, 1, 2, 3]) {                                                                                // braket kaburgaları
    const a = k * PI / 2 + PI / 4, b = box(0.006, 0.04, 0.026, 0, 0.065, 0); b.rotateZ(a); b.translate(x, y, F_FW + 0.018); mesh(b, al, g);
  }
  // ön yüz: ana merkez için 2 saplama
  for (const s of [-1, 1]) mesh(cylZ(0.004, z1 - 0.004, z1 + 0.018, 8).translate(x + s * 0.045, y, 0), st, g);
  return g;
};

// Ana merkez (D2F446A01A, A + 5 + 7): tandem silindir, 2 kulaklı flanş + somunlar (70), 2 çıkış rakoru (alt),
// depo oturma burçları (5), servo contası (7).
BUILD.anamerkez = ({ mat }) => {
  const g = new THREE.Group(), al = mat('#b4b9be', { roughness: 0.45, metalness: 0.6 }), st = mat('#a2a8ae', { roughness: 0.35, metalness: 0.85 }),
    rb = mat('#1b1d20', { roughness: 0.85 });
  const { x, y, z1 } = F_SV, zf = z1 + 0.004, ze = z1 + 0.17;
  mesh(cylZ(0.033, z1 - 0.002, z1 + 0.004, 32).translate(x, y, 0), rb, g);                                        // conta (7)
  const fl = new THREE.Shape(); fl.moveTo(-0.06, -0.012);
  fl.absarc(-0.045, 0, 0.014, -PI / 2, PI / 2, true); fl.lineTo(0.045, 0.014); fl.absarc(0.045, 0, 0.014, PI / 2, -PI / 2, true); fl.lineTo(-0.045, -0.014);
  const fg = new THREE.ExtrudeGeometry(fl, { depth: 0.01, bevelEnabled: false }); fg.translate(x, y, zf); mesh(fg, al, g);  // flanş
  for (const s of [-1, 1]) mesh(f_hex(0.0075, 0.008, 'z').translate(x + s * 0.045, y, zf + 0.014), st, g);       // somunlar (70)
  mesh(f_latheZ([[0, 0], [0.026, 0], [0.026, 0.02], [0.021, 0.026], [0.021, ze - zf - 0.012], [0.017, ze - zf], [0, ze - zf]], 36).translate(x, y, zf + 0.01), al, g); // gövde
  for (const z of [-0.33, -0.25]) {
    mesh(cylY(0.011, y + 0.012, y + 0.03, 20).translate(x, 0, z), al, g);                                         // depo bağlantı boynu
    mesh(cylY(0.012, y + 0.028, y + 0.036, 20).translate(x, 0, z), rb, g);                                        // burç (5)
    mesh(cylY(0.008, y - 0.03, y - 0.012, 16).translate(x, 0, z + 0.012), al, g);                                 // çıkış göbeği
    mesh(f_hex(0.0065, 0.009).translate(x, y - 0.034, z + 0.012), st, g);                                         // rakor somunu
  }
  mesh(cylX(0.003, x - 0.03, x + 0.03, 8).translate(0, y + 0.03, -0.29), st, g);                                  // depo pimi (6)
  return g;
};

// Hidrolik deposu (D2F446A01A, 2–4): yarı saydam basamaklı hazne, MIN/MAX çizgileri, dolum boynu, tırtıllı kapak (3),
// seviye anahtarı konnektörü, alt oturma memeleri.
BUILD.hidrolikdeposu = ({ mat }) => {
  const g = new THREE.Group(), p = mat('#e6e0cc', { roughness: 0.55, metalness: 0.0 }), c = mat('#1f2226', { roughness: 0.6 }),
    k = mat('#2c3036', { roughness: 0.6 }), ln = mat('#5d5a50', { roughness: 0.7 });
  const { x, y } = F_SV, yb = y + 0.036;
  for (const z of [-0.33, -0.25]) mesh(cylY(0.01, yb, yb + 0.012, 16).translate(x, 0, z), p, g);                  // memeler
  mesh(rbox(0.07, 0.05, 0.13, 0.012, x, yb + 0.037, -0.29), p, g);                                                // alt hazne
  mesh(rbox(0.1, 0.06, 0.11, 0.016, x + 0.012, yb + 0.085, -0.295), p, g);                                        // üst hazne
  for (const dy of [0.065, 0.095]) mesh(box(0.003, 0.0025, 0.08, x + 0.0635, yb + dy, -0.295), ln, g);            // MIN / MAX
  mesh(cylY(0.024, yb + 0.112, yb + 0.13, 32).translate(x + 0.01, 0, -0.27), p, g);                               // dolum boynu
  mesh(cylY(0.03, yb + 0.13, yb + 0.152, 40).translate(x + 0.01, 0, -0.27), c, g);                                // kapak (3)
  for (let i = 0; i < 18; i++) { const a = i * TAU / 18; mesh(box(0.004, 0.018, 0.006, x + 0.01 + 0.031 * Math.cos(a), yb + 0.141, -0.27 + 0.031 * Math.sin(a)).rotateY(0), c, g); }
  mesh(rbox(0.028, 0.022, 0.03, 0.004, x - 0.05, yb + 0.07, -0.33), k, g);                                        // seviye anahtarı konnektörü
  mesh(box(0.012, 0.008, 0.016, x - 0.066, yb + 0.07, -0.33), mat('#3d5f86', { roughness: 0.5 }), g);
  return g;
};

// Vakum pompası (D2F445E12A, 1–3, 70): silindir kapağının şanzıman ucunda, eksantrikten tahrikli; 3 kulak + cıvata,
// O-ringler (2), çıkış memesi; çek valf (3) hortumda.
BUILD.vakumpompasi = ({ mat }) => {
  const g = new THREE.Group(), al = mat('#a9aeb3', { roughness: 0.55, metalness: 0.55 }), st = mat('#a2a8ae', { roughness: 0.35, metalness: 0.85 }),
    rb = mat('#1b1d20', { roughness: 0.85 });
  const { x, y, z } = F_VP, x1 = x + 0.016;
  mesh(latheX([[0, 0], [0.028, 0], [0.031, 0.003], [0.031, 0.011], [0.026, 0.016], [0, 0.016]], 40).translate(x, y, z), al, g);   // gövde
  mesh(latheX([[0.0, 0.0], [0.016, 0.0], [0.016, 0.003], [0.0, 0.003]], 24).translate(x1, y, z), al, g);                         // dış kubbe
  for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4, b = box(0.005, 0.0035, 0.004, 0, 0, 0); b.rotateX(a); b.translate(x1 + 0.001, y + 0.022 * Math.sin(a), z + 0.022 * Math.cos(a)); mesh(b, al, g); }
  for (const a of [PI / 2 + 0.4, -PI / 2 + 0.2, PI + 0.3]) {                                                                         // 3 kulak + cıvata (70)
    const ey = y + 0.036 * Math.sin(a), ez = z + 0.036 * Math.cos(a);
    mesh(cylX(0.008, x, x + 0.008, 16).translate(0, ey, ez), al, g);
    mesh(f_hex(0.0055, 0.005, 'x').translate(x + 0.0105, ey, ez), st, g);
  }
  mesh(cylX(0.0315, x - 0.002, x, 40).translate(0, y, z), rb, g);                                                                    // O-ring (2)
  mesh(cylY(0.0055, y + 0.028, y + 0.05, 16).translate(x + 0.010, 0, z - 0.012), al, g);                                             // çıkış memesi
  mesh(cylY(0.0042, y + 0.05, y + 0.058, 12).translate(x + 0.010, 0, z - 0.012), al, g);
  mesh(cylY(0.0048, y + 0.026, y + 0.034, 12).translate(x + 0.010, 0, z + 0.016), al, g);                                            // yağ geri dönüş tapası
  return g;
};
const F_VAC_START = () => [F_VP.x + 0.010, F_VP.y + 0.056, F_VP.z - 0.012];

// Vakum hortumu (D2F445C25H, 3; OPR 11192 öncesi): pompadan servonun çek valfine; arada çek valf (D2F445E12A, 3), kelepçeler.
BUILD.vakumhortumu = ({ mat }) => {
  const g = new THREE.Group(), h = mat('#202326', { roughness: 0.85 }), v = mat('#3b4148', { roughness: 0.6 }), cl = mat('#9aa0a6', { roughness: 0.4, metalness: 0.8 });
  const s = F_VAC_START(), { x, y, z0 } = F_SV, va = 3 * PI / 4;
  const e = [x + 0.09 * Math.cos(va) - 0.004, y + 0.09 * Math.sin(va) + 0.016, z0 + 0.128 + 0.044];
  const pts = [s, [s[0], s[1] + 0.02, s[2] - 0.006], [s[0] + 0.02, s[1] + 0.04, s[2] - 0.05], [0.29, 0.452, -0.19], [0.34, 0.452, -0.28], [e[0] - 0.004, e[1] + 0.012, e[2] + 0.03], [e[0], e[1] + 0.002, e[2] + 0.004]];
  mesh(tube(pts, 0.0065, 10), h, g);
  const cur = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal');
  for (const t of [0.02, 0.98]) {                                                                                 // uç kelepçeleri
    const p = cur.getPointAt(t), d = cur.getTangentAt(t), r = new THREE.TorusGeometry(0.0072, 0.0016, 6, 18);
    r.lookAt(d); r.translate(p.x, p.y, p.z); mesh(r, cl, g);
  }
  { const p = cur.getPointAt(0.55), d = cur.getTangentAt(0.55);                                                  // çek valf gövdesi
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    const cg = new THREE.CylinderGeometry(0.0105, 0.0105, 0.03, 16); cg.applyQuaternion(q); cg.translate(p.x, p.y, p.z); mesh(cg, v, g);
    const ag = new THREE.ConeGeometry(0.004, 0.01, 3); ag.applyQuaternion(q); ag.translate(p.x, p.y + 0.012, p.z); mesh(ag, mat('#e0e3e6', { roughness: 0.5 }), g); }  // akış oku
  return g;
};

// ABS/ESP hidrolik bloğu (D2F445J30A'ya benzer; bu araç için katalog sayfası yok → numarasız): alüminyum blok, pompa motoru,
// plastik beyin kapağı + konnektör, üstte 2 giriş + 4 çıkış ağzı, elastik tampon (4), taşıyıcı braket (3) ve cıvatalar (70).
const F_ABS_PORTS = { in: [[0.37, -0.405], [0.43, -0.405]], out: { FL: [0.435, -0.375], RL: [0.385, -0.375], RR: [0.41, -0.375], FR: [0.36, -0.375] } };
BUILD.absblogu = ({ mat }) => {
  const g = new THREE.Group(), al = mat('#b9bec3', { roughness: 0.45, metalness: 0.6 }), mt = mat('#3a3f45', { roughness: 0.45, metalness: 0.6 }),
    pl = mat('#2a2d31', { roughness: 0.7 }), st = mat('#a2a8ae', { roughness: 0.35, metalness: 0.85 }), rb = mat('#1b1d20', { roughness: 0.85 }),
    br = mat('#4a4f55', { roughness: 0.6, metalness: 0.5 });
  const { x, y, z } = F_AB, top = y + 0.04;
  mesh(rbox(0.09, 0.08, 0.07, 0.006, x, y, z), al, g);                                                           // blok
  for (const [px, pz] of [...F_ABS_PORTS.in, ...Object.values(F_ABS_PORTS.out)]) {                               // ağızlar
    mesh(cylY(0.0075, top - 0.002, top + 0.003, 16).translate(px, 0, pz), al, g);
    mesh(f_hex(0.0062, 0.008).translate(px, top + 0.007, pz), st, g);
  }
  mesh(latheX([[0, 0], [0.03, 0], [0.032, 0.004], [0.032, 0.05], [0.026, 0.058], [0, 0.058]], 36).translate(x - 0.045 - 0.058, y - 0.006, z), mt, g); // pompa motoru
  mesh(rbox(0.035, 0.085, 0.078, 0.008, x + 0.062, y - 0.002, z), pl, g);                                         // beyin kapağı
  for (let i = 0; i < 4; i++) mesh(box(0.003, 0.06, 0.004, x + 0.0805, y, z - 0.024 + i * 0.016), pl, g);
  mesh(rbox(0.022, 0.03, 0.05, 0.004, x + 0.09, y - 0.018, z), pl, g);                                            // konnektör
  mesh(box(0.008, 0.012, 0.046, x + 0.103, y - 0.012, z), mat('#3d5f86', { roughness: 0.5 }), g);
  mesh(tube([[x + 0.1, y - 0.035, z], [x + 0.11, y - 0.07, z - 0.04], [x + 0.08, y - 0.06, z - 0.15]], 0.006, 8), rb, g);  // demet
  // braket (3): altında plaka + torpidoya giden ayak, elastik tamponlar (4)
  mesh(box(0.12, 0.006, 0.09, x, y - 0.052, z), br, g);
  for (const dx of [-0.05, 0.05]) mesh(box(0.012, 0.006, z - F_FW - 0.03, x + dx, y - 0.052, (z + F_FW) / 2 - 0.01), br, g);
  mesh(box(0.12, 0.08, 0.006, x, y - 0.02, F_FW + 0.003), br, g);
  for (const [dx, dz] of [[-0.035, -0.022], [0.035, -0.022], [0, 0.026]]) mesh(cylY(0.009, y - 0.049, y - 0.04, 14).translate(x + dx, 0, z + dz), rb, g);
  for (const dx of [-0.04, 0.04]) mesh(f_hex(0.006, 0.006, 'z').translate(x + dx, y - 0.04, F_FW + 0.009), st, g);   // cıvatalar (70)
  return g;
};

// Fren boruları (D2F448A75A: klipsler 01/06, kılıf 08): ana merkez → ABS (2), ABS → ön kaliper hortumları (2),
// ABS → arka aks hizası (2; arka kaliperler henüz yok). Güzergâh temsili; boru Ø4,75.
BUILD.frenborulari = ({ mat }) => {
  const g = new THREE.Group(), p = mat('#a89f74', { roughness: 0.35, metalness: 0.75 }), st = mat('#a2a8ae', { roughness: 0.35, metalness: 0.85 }),
    cl = mat('#24272b', { roughness: 0.8 }), sv = mat('#2e3135', { roughness: 0.9 });
  const r = 0.0024, top = F_AB.y + 0.04 + 0.012, { x, y } = F_SV, P = F_ABS_PORTS;
  const run = (pts) => { mesh(tube(pts, r, 6), p, g); return pts; };
  const nut = (q) => mesh(f_hex(0.0055, 0.008).translate(q[0], q[1], q[2]), st, g);
  // ana merkez → ABS girişleri
  [[-0.33, P.in[0]], [-0.25, P.in[1]]].forEach(([zm, [px, pz]], i) => {
    const s = [x, y - 0.04, zm + 0.012];
    run([s, [x, y - 0.07, zm + 0.01], [x - 0.012 + i * 0.012, 0.25, -0.33 - i * 0.01], [px, 0.205, pz + 0.01], [px, top + 0.004, pz]]);
  });
  const up = ([px, pz]) => [[px, top + 0.004, pz], [px, top + 0.03, pz]];
  // ön sol / ön sağ
  const fl = f_hoseEnd(1), fr = f_hoseEnd(-1);
  run([...up(P.out.FL), [0.52, 0.16, -0.37], [0.62, 0.06, -0.40], [0.68, 0.02, -0.37], fl]);
  run([...up(P.out.FR), [0.30, 0.15, -0.445], [0.20, 0.05, -0.47], [0.0, 0.035, -0.475], [-0.40, 0.03, -0.47], [-0.50, 0.02, -0.40], fr]);
  for (const e of [fl, fr]) { nut(e); mesh(rbox(0.02, 0.006, 0.03, 0.002, e[0], e[1] - 0.008, e[2] - 0.006), st, g); }  // hortum bağlantı braketi
  // arka sol / arka sağ (tabandan arkaya)
  const RZ = AXLE.z - 2.725, f = FLOOR - 0.02;
  const rl = run([...up(P.out.RL), [0.385, top + 0.03, -0.44], [0.50, 0.10, -0.50], [0.56, -0.10, -0.54], [0.56, f, -0.64], [0.56, f, -1.5], [0.56, f, -2.45],
    [0.62, -0.22, -2.70], [0.68, -0.16, RZ]]);
  const rr = run([...up(P.out.RR), [0.41, top + 0.03, -0.445], [0.52, 0.10, -0.505], [0.58, -0.10, -0.545], [0.58, f, -0.65], [0.58, f, -1.5], [0.58, f, -2.45],
    [0.50, -0.20, -2.58], [0.30, -0.15, -2.61], [-0.30, -0.14, -2.62], [-0.48, -0.14, -2.68], [-0.52, -0.14, RZ]]);
  for (const e of [rl.at(-1), rr.at(-1)]) { mesh(f_hex(0.006, 0.012, 'z').translate(e[0], e[1], e[2]), st, g); }   // arka uç rakorları
  // arka esnek hortumlar: boru rakorundan (gövdeye braketli) arka kaliperin banjo girişine (BUILD.arkakaliper ile aynı hesap)
  const hb = mat('#1d2024', { roughness: 0.85 });
  for (const [e, [xc, sd]] of [[rl.at(-1), R_SIDES[0]], [rr.at(-1), R_SIDES[1]]]) {
    const xi = r_xd(xc, sd) - sd * 0.036, B = r_cal([xi - sd * 0.03, 0.13, 0.03]), B1 = r_cal([xi - sd * 0.06, 0.13, 0.03]);
    mesh(rbox(0.026, 0.006, 0.034, 0.002, e[0], e[1] - 0.009, e[2]), st, g);                                 // hortum braketi
    mesh(tube([[e[0], e[1], e[2] - 0.006], [e[0], e[1], e[2] - 0.03], [e[0] + sd * 0.04, (e[1] + B[1]) / 2 + 0.03, (e[2] + B[2]) / 2], B1, B], 0.005, 8), hb, g);
    mesh(f_hex(0.0065, 0.01, 'x').translate(B1[0], B1[1], B1[2]), st, g);                                   // hortum ucu somunu
  }
  // taban klipsleri (01: çift boru), tek klipsler (06)
  for (const z of [-0.8, -1.2, -1.6, -2.0, -2.35]) {
    mesh(rbox(0.04, 0.012, 0.014, 0.003, 0.57, f + 0.002, z), cl, g);
    mesh(cylY(0.003, f + 0.008, FLOOR + 0.002, 6).translate(0.57, 0, z), st, g);
  }
  for (const [cx, cy, cz] of [[0.1, -0.142, -2.612], [-0.2, -0.14, -2.618], [0.06, 0.035, -0.475], [-0.25, 0.032, -0.472]])
    mesh(rbox(0.012, 0.014, 0.016, 0.003, cx, cy + 0.006, cz), cl, g);
  // koruma kılıfı (08) ön borularda tekerlek yakınında
  mesh(tube([[0.62, 0.06, -0.40], [0.68, 0.02, -0.37], [fl[0] - 0.012, fl[1] + 0.004, fl[2] - 0.012]], 0.0045, 8), sv, g);
  mesh(tube([[-0.40, 0.03, -0.47], [-0.50, 0.02, -0.40], [fr[0] + 0.012, fr[1] + 0.004, fr[2] - 0.012]], 0.0045, 8), sv, g);
  return g;
};
// ================= /FREN HİDROLİĞİ =================


// ================= 5. dalga · ARKA TAKIM =================
// Arka takım (çok kollu): travers + arka viraj demiri (D2F551A26A, OPR 10940 öncesi), kollar (D2F551A60A),
// arka porya ve göbek (D2F551G01A), helezon yay (D2F551A26A/12), amortisör (D2F552C01A), arka disk-kaliper (D2F442E01A),
// el freni (D2F447A01A). Arka aks: araçta z −2,725 → motor çerçevesinde −2,885; arka iz ≈ 1,51 m. Konum ve şekiller temsili.
const R_CX = 0.08, R_TR = 0.755;                                   // araç ekseni (motor çerçevesinde x), yarım iz
const RZ = AXLE.z - 2.725, RY = AXLE.y;
const R_SIDES = [[R_CX + R_TR, 1], [R_CX - R_TR, -1]];             // [tekerlek merkezi x, dışa doğru işaret]
const R_ET = TYRE.et;
const r_face = (xc, s) => xc + s * R_ET;                           // göbek (jant oturma) yüzeyi
const r_kf = (xc, s) => r_face(xc, s) - s * 0.068;                 // porya ön yüzü (rulman flanşının arkası)
const r_xd = (xc, s) => r_face(xc, s) - s * 0.03;                  // disk sürtünme halkası ortası
const R_RAIL = 0.28;                                                // travers yan kirişleri: x = R_CX ± R_RAIL
const r_xi = s => R_CX + s * (R_RAIL + 0.025);                      // kolların iç bağlantı ekseni
const R_SPR = 0.35;                                                 // yay ekseni: xc − s·0,35
const R_CAL = 0.95;                                                 // kaliper açısı (+Y'den arkaya, rad)
// kaliper yerel çerçevesi: (x, radyal, teğet) → motor çerçevesi
const r_cal = (p) => [p[0], RY + p[1] * Math.cos(R_CAL) + p[2] * Math.sin(R_CAL), RZ - p[1] * Math.sin(R_CAL) + p[2] * Math.cos(R_CAL)];
const r_merge = list => { const l = list.filter(Boolean); return l.length === 1 ? l[0] : c_merge(l); };
function r_ring(r0, r1, x0, x1, seg = 48) { return latheX([[r0, x0], [r1, x0], [r1, x1], [r0, x1]], seg); }   // X eksenli halka (x0 < x1)
const r_span = (a, b) => [Math.min(a, b), Math.max(a, b)];
function r_hex(r, x0, x1) { const [a, b] = r_span(x0, x1); return cylX(r, a, b, 6); }
// Ön lastik/jant üreticisinin çıktısını arka aksa taşı: sol/sağ tekerlek ayrı ayrı (iz farkı), z aks mesafesi kadar geri.
function r_fromFront(build, ctx) {
  const src = build(ctx); src.updateMatrixWorld(true);
  const g = new THREE.Group(), dxL = (R_CX + R_TR) - HUB.L, dxR = (R_CX - R_TR) - HUB.R, dz = RZ - AXLE.z, mid = (HUB.L + HUB.R) / 2;
  src.traverse(o => {
    if (!o.isMesh) return;
    const geo = o.geometry.clone().applyMatrix4(o.matrixWorld), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setXYZ(i, x + (x > mid ? dxL : dxR), p.getY(i), p.getZ(i) + dz); }
    p.needsUpdate = true; geo.computeBoundingBox(); geo.computeBoundingSphere();
    g.add(new THREE.Mesh(geo, o.material));
  });
  return g;
}
BUILD.arkalastik = (ctx) => r_fromFront(BUILD.lastik, ctx);
BUILD.arkajant = (ctx) => r_fromFront(BUILD.jant, ctx);

// Arka göbek rulmanı ünitesi (2), M30 somun (3), göbek tapası (4), ABS çarkı (5)
BUILD.arkagobek = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#7f858b', { roughness: 0.45, metalness: 0.7 }), d = mat('#4d5258', { roughness: 0.6, metalness: 0.6 }),
    k = mat('#2a2d31', { roughness: 0.7, metalness: 0.4 });
  const fl = [], br = [], dk = [];
  for (const [xc, s] of R_SIDES) {
    const f = r_face(xc, s), x = t => f + s * t;   // t>0 dışa
    fl.push(latheX([[0.0, 0], [0.066, 0], [0.066, 0.009], [0.05, 0.013], [0.0, 0.013]], 40).translate(0, 0, 0));
    fl[fl.length - 1].applyMatrix4(new THREE.Matrix4().makeScale(-s, 1, 1)).translate(x(-0.0052), RY, RZ);   // flanş: disk şapkasının arkasında
    fl.push(r_ring(0.028, 0.0335, ...r_span(x(0), x(0.008)), 32).translate(0, RY, RZ));              // merkezleme omzu
    br.push(latheX([[0.04, 0], [0.046, 0.004], [0.046, 0.045], [0.04, 0.05], [0.03, 0.05], [0.03, 0]], 36).applyMatrix4(new THREE.Matrix4().makeScale(-s, 1, 1)).translate(x(-0.0175), RY, RZ)); // rulman gövdesi
    dk.push(r_ring(0.047, 0.052, ...r_span(x(-0.058), x(-0.064)), 48).translate(0, RY, RZ));         // ABS çarkı (5)
    for (let i = 0; i < 48; i += 2) { const a = i * TAU / 48; const b = box(0.006, 0.006, 0.0045, 0, 0.054, 0); b.rotateX(a); b.translate(x(-0.061), RY, RZ); dk.push(b); }
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + 0.3; dk.push(cylX(0.0065, ...r_span(x(0.0005), x(0.0015)), 12).translate(0, RY + 0.054 * Math.cos(a), RZ + 0.054 * Math.sin(a))); } // bijon delikleri
    br.push(r_hex(0.022, x(0.001), x(0.008)).translate(0, RY, RZ));                                   // M30 somun (3) — jant göbek kapağının altında
    br.push(latheX([[0.0, 0], [0.026, 0], [0.026, 0.003], [0.0, 0.004]], 24).applyMatrix4(new THREE.Matrix4().makeScale(s, 1, 1)).translate(x(0.008), RY, RZ)); // tapa (4)
  }
  mesh(r_merge(fl), m, g); mesh(r_merge(br), d, g); mesh(r_merge(dk), k, g);
  return g;
};
// Arka fren diski (dolu, temsili Ø290 × 12) + toz sacı (3)
BUILD.arkadisk = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8d9196', { roughness: 0.5, metalness: 0.75 }), h = mat('#6a5a4c', { roughness: 0.8, metalness: 0.3 }),
    sh = mat('#5d6268', { roughness: 0.6, metalness: 0.55 });
  const disc = [], hat = [], shield = [];
  for (const [xc, s] of R_SIDES) {
    const f = r_face(xc, s), xd = r_xd(xc, s);
    disc.push(r_ring(0.088, 0.145, xd - 0.006, xd + 0.006, 72).translate(0, RY, RZ));
    for (let i = 0; i < 2; i++) disc.push(r_ring(0.1 + i * 0.03, 0.1015 + i * 0.03, ...r_span(xd + s * 0.0061, xd + s * 0.0066), 72).translate(0, RY, RZ)); // taşlama izi halkaları
    hat.push(r_ring(0.035, 0.088, ...r_span(f, f - s * 0.004), 48).translate(0, RY, RZ));                 // şapka yüzü
    hat.push(r_ring(0.084, 0.088, ...r_span(f, xd), 48).translate(0, RY, RZ));                              // şapka duvarı
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + 0.3; hat.push(cylX(0.0068, ...r_span(f - s * 0.0045, f + s * 0.0005), 10).translate(0, RY + 0.054 * Math.cos(a), RZ + 0.054 * Math.sin(a))); }
    // toz sacı: kaliper bölgesinde açık halka (y = r sinθ, z = −r cosθ; kaliper θ = π/2 − R_CAL)
    const th0 = PI / 2 - R_CAL + 0.62, ring = new THREE.RingGeometry(0.06, 0.152, 56, 1, th0, TAU - 1.24);
    ring.rotateY(PI / 2); ring.translate(xd - s * 0.022, RY, RZ); shield.push(ring);
    const lip = new THREE.CylinderGeometry(0.152, 0.152, 0.012, 56, 1, true, PI / 2 + R_CAL + 0.62, TAU - 1.24);   // (y = r sinθ, z = r cosθ)
    lip.rotateZ(PI / 2); lip.translate(xd - s * 0.016, RY, RZ); shield.push(lip);
  }
  mesh(r_merge(disc), m, g); mesh(r_merge(hat), h, g); mesh(r_merge(shield), sh, g);
  return g;
};
// Arka kaliper: silindir gövdesi + el freni kolu (4), taşıyıcı (5), balatalar (2), kızak pimleri (6), hava alma (7, 8)
BUILD.arkakaliper = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#3c4248', { roughness: 0.6, metalness: 0.5 }), y = mat('#55595e', { roughness: 0.65, metalness: 0.5 }),
    p = mat('#8a6d4a', { roughness: 0.85 }), st = mat('#a2a7ac', { roughness: 0.4, metalness: 0.85 }), r = mat('#1f2226', { roughness: 0.9 });
  const body = [], yoke = [], pads = [], bolts = [], rub = [];
  const Mc = new THREE.Matrix4().makeRotationX(-R_CAL).premultiply(new THREE.Matrix4().makeTranslation(0, RY, RZ));
  const L = (geo) => geo.applyMatrix4(Mc);
  for (const [xc, s] of R_SIDES) {
    const xd = r_xd(xc, s), xi = xd - s * 0.036, xo = xd + s * 0.022;
    body.push(L(rbox(0.04, 0.055, 0.078, 0.008, xi, 0.124, 0)));                                // silindir gövdesi (iç)
    body.push(L(r_ring(0.0, 0.027, ...r_span(xi - s * 0.02, xi - s * 0.042), 28).translate(0, 0.122, 0)));   // el freni mekanizması kubbesi
    body.push(L(rbox(0.014, 0.04, 0.07, 0.005, xo, 0.13, 0)));                                  // dış pabuç
    body.push(L(box(Math.abs(xo - xi) + 0.012, 0.012, 0.06, (xo + xi) / 2, 0.158, 0)));          // köprü
    for (const dz of [-0.02, 0.02]) body.push(L(box(0.006, 0.02, 0.012, xo + s * 0.009, 0.13, dz)));   // pabuç parmakları
    // el freni kolu: kubbeden aşağı-arkaya
    const k0 = [xi - s * 0.042, 0.122, 0], k1 = [xi - s * 0.05, 0.11, -0.075];
    body.push(L(tube([k0, [xi - s * 0.047, 0.118, -0.04], k1], 0.006, 8)));
    body.push(L(rbox(0.012, 0.014, 0.014, 0.003, ...k1)));
    // taşıyıcı (5): diski saran iki kol + iç taban
    for (const dz of [-0.052, 0.052]) { yoke.push(L(rbox(0.016, 0.06, 0.014, 0.003, xi + s * 0.008, 0.122, dz))); yoke.push(L(rbox(Math.abs(xo - xi) + 0.02, 0.014, 0.014, 0.003, (xo + xi) / 2, 0.157, dz))); }
    yoke.push(L(rbox(0.012, 0.022, 0.12, 0.004, xi - s * 0.014, 0.092, 0)));
    for (const dz of [-0.045, 0.045]) bolts.push(L(r_hex(0.0075, xi - s * 0.02, xi - s * 0.03).translate(0, 0.092, dz)));  // bağlama cıvataları (9)
    // balatalar
    for (const xx of [xd - s * 0.0115, xd + s * 0.0115]) pads.push(L(box(0.007, 0.045, 0.072, xx, 0.124, 0)));
    // kızak pimleri (6) + körükler
    for (const dz of [-0.044, 0.044]) { bolts.push(L(r_hex(0.0065, xi - s * 0.02, xi - s * 0.032).translate(0, 0.14, dz))); rub.push(L(cylX(0.009, ...r_span(xi - s * 0.012, xi - s * 0.02), 12).translate(0, 0.14, dz))); }
    // hava alma vidası (7) + kapağı (8)
    bolts.push(L(cylY(0.004, 0.15, 0.164, 8).translate(xi - s * 0.008, 0, -0.026)));
    rub.push(L(cylY(0.0055, 0.162, 0.171, 10).translate(xi - s * 0.008, 0, -0.026)));
    // fren hortumu girişi (banjo)
    bolts.push(L(r_hex(0.0075, xi - s * 0.02, xi - s * 0.03).translate(0, 0.13, 0.03)));
  }
  mesh(r_merge(body), m, g); mesh(r_merge(yoke), y, g); mesh(r_merge(pads), p, g); mesh(r_merge(bolts), st, g); mesh(r_merge(rub), r, g);
  return g;
};
const r_kalTip = (xc, s) => { const xi = r_xd(xc, s) - s * 0.036; return r_cal([xi - s * 0.05, 0.11, -0.075]); };   // el freni kolu ucu
// Arka porya (salıncak pimi, 1): rulman yuvası, üst kol kulesi, alt kol kulakları, ayar (toe) kolu kulağı, amortisör kulağı
BUILD.arkaporya = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#6c7278', { roughness: 0.75, metalness: 0.45 }), b = mat('#8a9096', { roughness: 0.4, metalness: 0.75 });
  const cast = [], hw = [];
  for (const [xc, s] of R_SIDES) {
    const kf = r_kf(xc, s), x = t => kf - s * t;     // t>0 içe
    cast.push(latheX([[0.03, 0], [0.058, 0], [0.062, 0.006], [0.062, 0.03], [0.05, 0.04], [0.03, 0.04]], 36).applyMatrix4(new THREE.Matrix4().makeScale(-s, 1, 1)).translate(kf, RY, RZ)); // rulman yuvası
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + PI / 4; hw.push(r_hex(0.0075, x(0.04), x(0.052)).translate(0, RY + 0.05 * Math.cos(a), RZ + 0.05 * Math.sin(a))); } // göbek cıvataları
    cast.push(tube([[x(0.02), RY + 0.04, RZ], [x(0.03), RY + 0.1, RZ - 0.008], [x(0.035), RY + 0.155, RZ - 0.012]], 0.019, 10));      // üst kule
    cast.push(rbox(0.03, 0.03, 0.05, 0.008, x(0.035), RY + 0.158, RZ - 0.012));
    cast.push(tube([[x(0.02), RY - 0.04, RZ], [x(0.025), RY - 0.1, RZ - 0.005], [x(0.03), RY - 0.135, RZ - 0.01]], 0.019, 10));        // alt kulak (02)
    cast.push(tube([[x(0.02), RY - 0.03, RZ + 0.03], [x(0.028), RY - 0.09, RZ + 0.06], [x(0.032), RY - 0.12, RZ + 0.08]], 0.015, 10));   // ön alt kulak (03)
    cast.push(tube([[x(0.02), RY + 0.01, RZ + 0.04], [x(0.026), RY + 0.02, RZ + 0.1], [x(0.03), RY + 0.02, RZ + 0.125]], 0.013, 10));    // toe kolu kulağı (08)
    cast.push(tube([[x(0.03), RY - 0.04, RZ - 0.03], [x(0.06), RY - 0.08, RZ - 0.11], [xc - s * 0.13, RY - 0.1, RZ - 0.17]], 0.016, 10)); // amortisör kulağı
    for (const p of [[x(0.035), RY + 0.158, RZ - 0.012], [x(0.03), RY - 0.135, RZ - 0.01], [x(0.032), RY - 0.12, RZ + 0.08], [x(0.03), RY + 0.02, RZ + 0.125], [xc - s * 0.13, RY - 0.1, RZ - 0.17]])
      cast.push(cylZ(0.017, p[2] - 0.018, p[2] + 0.018, 16).translate(p[0], p[1], 0));                                                   // göz yuvaları
    // kaliper bağlama kulakları
    for (const dz of [-0.045, 0.045]) { const q = r_cal([x(0.0) + s * 0.0, 0.092, dz]); cast.push(tube([[x(0.01), RY + 0.03 * Math.cos(R_CAL), RZ - 0.03 * Math.sin(R_CAL) + dz * 0.3], [x(0.004), q[1], q[2]]], 0.011, 8)); }
    // ABS sensörü
    hw.push(cylX(0.009, ...r_span(x(-0.005), x(0.04)), 12).translate(0, RY + 0.054, RZ + 0.03));
    hw.push(tube([[x(0.04), RY + 0.054, RZ + 0.03], [x(0.08), RY + 0.08, RZ + 0.05], [xc - s * 0.2, RY + 0.12, RZ + 0.08]], 0.003, 6));
  }
  mesh(r_merge(cast), m, g); mesh(r_merge(hw), b, g);
  return g;
};
// Kollar (D2F551A60A): üst salıncak (01), alt enine kol (02, yay tablası), boyuna alt kol (03), toe ayar kolu (08), burçlar (09–11), darbe takozu (19)
BUILD.arkakollar = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#5d636a', { roughness: 0.7, metalness: 0.45 }), r = mat('#24272b', { roughness: 0.9 }),
    st = mat('#a2a7ac', { roughness: 0.4, metalness: 0.85 }), bf = mat('#3a3e43', { roughness: 0.85 });
  const arm = [], rub = [], hw = [], buf = [];
  const bush = (p, len, ro, axis = 'z') => {           // kauçuk burç + metal kovan + cıvata
    const mk = (rr, l) => axis === 'z' ? cylZ(rr, p[2] - l, p[2] + l, 16).translate(p[0], p[1], 0) : cylX(rr, p[0] - l, p[0] + l, 16).translate(0, p[1], p[2]);
    arm.push(mk(ro + 0.004, len * 0.85)); rub.push(mk(ro, len)); hw.push(mk(ro * 0.45, len + 0.008));
  };
  for (const [xc, s] of R_SIDES) {
    const kf = r_kf(xc, s), x = t => kf - s * t, xi = r_xi(s), xs = xc - s * R_SPR;
    // 01 üst salıncak (A kol): porya tepesinden gövdeye iki göz
    const top = [x(0.035), RY + 0.158, RZ - 0.012], P1 = [xc - s * 0.36, RY + 0.2, RZ + 0.1], P2 = [xc - s * 0.34, RY + 0.19, RZ - 0.2];
    arm.push(tube([top, [(top[0] + P1[0]) / 2, RY + 0.19, (top[2] + P1[2]) / 2], P1], 0.013, 10));
    arm.push(tube([top, [(top[0] + P2[0]) / 2, RY + 0.185, (top[2] + P2[2]) / 2], P2], 0.013, 10));
    arm.push(tube([[top[0] - s * 0.09, RY + 0.18, RZ + 0.02], [top[0] - s * 0.12, RY + 0.185, RZ - 0.07]], 0.009, 8));   // ara kemer
    arm.push(new THREE.SphereGeometry(0.02, 14, 10).translate(...top));
    for (const P of [P1, P2]) { bush(P, 0.022, 0.017); arm.push(rbox(0.05, 0.012, 0.06, 0.003, P[0], P[1] + 0.03, P[2])); hw.push(cylY(0.005, P[1] + 0.02, P[1] + 0.036, 8).translate(P[0], 0, P[2])); } // 09 + gövde braketleri
    // 02 alt enine kol: preslenmiş sac, ortada yay tablası
    const o2 = [x(0.03), RY - 0.135, RZ - 0.01], i2 = [xi, RY - 0.13, RZ - 0.01];
    const shp = new THREE.Shape(); const w0 = 0.022, w1 = 0.065, w2 = 0.03;
    const xs0 = Math.min(o2[0], i2[0]), len = Math.abs(o2[0] - i2[0]);
    const u = t => t;     // x boyunca 0..len (iç uçtan dışa)
    const sp = Math.abs(xs - i2[0]);
    shp.moveTo(0.026, -w2); shp.lineTo(sp - 0.07, -w1); shp.lineTo(sp + 0.07, -w1); shp.lineTo(len, -w0); shp.lineTo(len, w0); shp.lineTo(sp + 0.07, w1); shp.lineTo(sp - 0.07, w1); shp.lineTo(0.026, w2);
    const plate = new THREE.ExtrudeGeometry(shp, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1 });
    plate.rotateX(PI / 2);   // (x, z) düzlemi, y kalınlık
    if (s < 0) plate.scale(-1, 1, 1);
    plate.translate(i2[0], RY - 0.128, RZ - 0.01); arm.push(plate);
    for (const dz of [-1, 1]) { const lip = box(len - 0.02, 0.022, 0.004, (o2[0] + i2[0]) / 2, RY - 0.137, RZ - 0.01 + dz * 0.03); arm.push(lip); }  // kenar dudakları
    arm.push(latheY([[0.0, 0], [0.068, 0], [0.068, 0.012], [0.062, 0.012], [0.062, 0.004], [0.0, 0.004]], 32).translate(xs, RY - 0.13, RZ));   // yay tablası
    bush(o2, 0.02, 0.016); bush(i2, 0.024, 0.02);
    // ARB bağlantı kulağı
    arm.push(rbox(0.022, 0.018, 0.03, 0.004, xc - s * 0.4, RY - 0.128, RZ - 0.083));
    // 03 boyuna alt kol (kavisli)
    const o3 = [x(0.032), RY - 0.12, RZ + 0.08], i3 = [xi, RY - 0.11, RZ + 0.2];
    arm.push(tube([o3, [(o3[0] + i3[0]) / 2 + s * 0.02, RY - 0.13, (o3[2] + i3[2]) / 2 + 0.03], i3], 0.014, 10));
    arm.push(tube([o3, [(o3[0] + i3[0]) / 2 + s * 0.02, RY - 0.118, (o3[2] + i3[2]) / 2 + 0.03], i3], 0.01, 8));
    bush(o3, 0.016, 0.014); bush(i3, 0.028, 0.026, 'x');     // 11 (küçük), 10 (büyük)
    // 08 toe ayar kolu
    const o8 = [x(0.03), RY + 0.02, RZ + 0.125], i8 = [xi, RY + 0.025, RZ + 0.15];
    arm.push(tube([o8, i8], 0.009, 10));
    arm.push(r_hex(0.011, ...r_span(o8[0] - s * 0.05, o8[0] - s * 0.075)).translate(0, (o8[1] + i8[1]) / 2 - 0.002, o8[2] + 0.008));  // ayar somunu
    bush(o8, 0.013, 0.012); bush(i8, 0.015, 0.013);
    // 19 darbe takozu (yay içinde, gövdeye asılı)
    buf.push(latheY([[0.0, 0], [0.018, 0], [0.024, 0.012], [0.02, 0.024], [0.026, 0.036], [0.022, 0.05], [0.03, 0.056], [0.03, 0.062], [0.0, 0.062]], 20).translate(xs, RY + 0.08, RZ));
  }
  mesh(r_merge(arm), m, g); mesh(r_merge(rub), r, g); mesh(r_merge(hw), st, g); mesh(r_merge(buf), bf, g);
  return g;
};
// Arka travers (01) + esnek takozlar (05), tutucular (06), cıvatalar (07), tapa (20)
BUILD.arkatravers = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#4a4f55', { roughness: 0.75, metalness: 0.45 }), r = mat('#24272b', { roughness: 0.9 }),
    st = mat('#a2a7ac', { roughness: 0.4, metalness: 0.85 });
  const fr = [], rub = [], hw = [];
  const yb = RY - 0.07;
  fr.push(rbox(2 * R_RAIL, 0.07, 0.08, 0.012, R_CX, yb, RZ - 0.03));                                   // orta kutu kiriş
  for (let i = -3; i <= 3; i++) fr.push(box(0.006, 0.072, 0.082, R_CX + i * 0.07, yb, RZ - 0.03));        // presleme kaburgaları
  for (const s of [-1, 1]) {
    const xr = R_CX + s * R_RAIL;
    fr.push(tube([[xr, yb + 0.03, RZ + 0.23], [xr, yb + 0.005, RZ + 0.1], [xr, yb, RZ - 0.03], [xr, yb + 0.005, RZ - 0.16], [xr, yb + 0.03, RZ - 0.23]], 0.028, 12));  // yan kiriş
    for (const dz of [0.23, -0.23]) {
      const p = [xr, yb + 0.03, RZ + dz];
      fr.push(cylY(0.036, p[1] - 0.012, p[1] + 0.012, 20).translate(p[0], 0, p[2]));                    // takoz yuvası
      rub.push(cylY(0.03, p[1] + 0.012, p[1] + 0.05, 20).translate(p[0], 0, p[2]));                       // esnek takoz (05)
      hw.push(cylY(0.022, p[1] - 0.02, p[1] - 0.012, 20).translate(p[0], 0, p[2]));                       // tutucu (06)
      hw.push(cylY(0.007, p[1] - 0.03, p[1] + 0.08, 8).translate(p[0], 0, p[2]));                         // cıvata (07)
      hw.push(cylY(0.011, p[1] - 0.042, p[1] - 0.03, 6).translate(p[0], 0, p[2]));                     // somun
    }
    // kol bağlantı kulakları: 02 (alt, aks hizası), 03 (ön), 08 (toe, üst ön)
    const xi = r_xi(s);
    for (const dz of [-0.035, 0.035]) fr.push(rbox(0.06, 0.07, 0.01, 0.003, xi - s * 0.005, RY - 0.115, RZ - 0.01 + dz));
    for (const dx of [-0.036, 0.036]) fr.push(rbox(0.008, 0.07, 0.06, 0.003, xi + dx, RY - 0.1, RZ + 0.2));   // 03 burcu kulakları
    fr.push(rbox(0.08, 0.012, 0.06, 0.003, xi, RY - 0.068, RZ + 0.2));
    fr.push(rbox(0.012, 0.07, 0.05, 0.004, xi - s * 0.018, RY - 0.0, RZ + 0.15));
    fr.push(rbox(0.012, 0.07, 0.05, 0.004, xi + s * 0.018, RY - 0.0, RZ + 0.15));
  }
  hw.push(latheY([[0, 0], [0.018, 0], [0.018, 0.004], [0, 0.006]], 16).translate(R_CX + 0.1, yb + 0.035, RZ - 0.03));   // tapa (20)
  mesh(r_merge(fr), m, g); mesh(r_merge(rub), r, g); mesh(r_merge(hw), st, g);
  return g;
};
// Arka viraj demiri (02, 15100 N/mm), yataklar (03), bağlantı çubukları (04)
BUILD.arkavirajdemiri = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#383d42', { roughness: 0.55, metalness: 0.55 }), r = mat('#24272b', { roughness: 0.9 }),
    st = mat('#9aa0a6', { roughness: 0.4, metalness: 0.8 });
  const y = RY - 0.118, z = RZ - 0.135, xl = R_CX + R_TR - 0.4, xr = R_CX - R_TR + 0.4;
  mesh(tube([[xr, y + 0.004, z + 0.035], [xr + 0.02, y, z + 0.005], [xr + 0.07, y, z], [xl - 0.07, y, z], [xl - 0.02, y, z + 0.005], [xl, y + 0.004, z + 0.035]], 0.0095, 10), m, g);
  const rb = [], hw = [];
  for (const x of [R_CX - 0.2, R_CX + 0.2]) { rb.push(rbox(0.03, 0.026, 0.028, 0.006, x, y, z)); hw.push(rbox(0.036, 0.012, 0.036, 0.003, x, y + 0.016, z)); }  // yataklar (03)
  for (const x of [xl, xr]) {                                                                         // bağlantı çubukları (04)
    const a = [x, y + 0.004, z + 0.035], b = [x, RY - 0.112, RZ - 0.083];
    hw.push(tube([[a[0], a[1] - 0.008, a[2]], [b[0], b[1] + 0.012, b[2]]], 0.0045, 6));
    for (const p of [a, b]) rb.push(new THREE.SphereGeometry(0.009, 10, 8).translate(...p));
  }
  mesh(r_merge(rb), r, g); mesh(r_merge(hw), st, g);
  return g;
};
// Arka helezon yay (12) + üst tabla (14)
BUILD.arkayay = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2f3236', { roughness: 0.5, metalness: 0.4 }), cup = mat('#24272b', { roughness: 0.9 }), pt = mat('#d9d9d9', { roughness: 0.7 });
  const coils = [], cups = [], mk = [];
  for (const [xc, s] of R_SIDES) {
    const x0 = xc - s * R_SPR, y0 = RY - 0.118, y1 = RY + 0.148, R = 0.058, n = 5.5, pts = [];
    for (let i = 0; i <= 110; i++) {
      const t = i / 110, a = t * n * TAU;
      let h = t; const e = 0.75 / n;                             // uçlarda kapalı sarım (adım küçük)
      if (t < e) h = t * 0.35; else if (t > 1 - e) h = 1 - (1 - t) * 0.35; else h = e * 0.35 + (t - e) * (1 - 2 * e * 0.35) / (1 - 2 * e);
      pts.push(V(x0 + R * Math.cos(a), y0 + 0.007 + h * (y1 - y0 - 0.014), RZ + R * Math.sin(a)));
    }
    coils.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 220, 0.0062, 7, false));
    cups.push(latheY([[0.0, 0], [0.072, 0], [0.072, 0.006], [0.05, 0.012], [0.0, 0.012]], 28).translate(x0, y1 - 0.004, RZ));   // üst tabla (14)
    mk.push(box(0.003, 0.012, 0.01, x0 + R + 0.004, y0 + 0.11, RZ));                               // boya işareti
  }
  mesh(r_merge(coils), m, g); mesh(r_merge(cups), cup, g); mesh(r_merge(mk), pt, g);
  return g;
};
// Arka amortisör (1): gövde, mil, toz körüğü (6), üst göz (2), cıvatalar (3) ve pullar (4)
BUILD.arkaamortisor = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2c3035', { roughness: 0.55, metalness: 0.5 }), c = mat('#c7ccd2', { roughness: 0.2, metalness: 0.95 }),
    r = mat('#25282c', { roughness: 0.85 }), st = mat('#a2a7ac', { roughness: 0.4, metalness: 0.85 });
  const Y = V(0, 1, 0), A = { m: [], c: [], r: [], st: [] };
  for (const [xc, s] of R_SIDES) {
    const a = V(xc - s * 0.13, RY - 0.1, RZ - 0.17), b = V(xc - s * 0.165, RY + 0.31, RZ - 0.205), d = b.clone().sub(a), L = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(Y, d.clone().normalize());
    const place = geo => geo.applyQuaternion(q).translate(a.x, a.y, a.z);
    const body = [], rod = [], rub = [], hw = [];
    body.push(cylY(0.024, 0.02, 0.26, 24)); body.push(cylY(0.027, 0.03, 0.045, 24)); body.push(cylY(0.026, 0.255, 0.265, 24));   // gövde, kaynak bandı, keçe
    body.push(cylZ(0.016, -0.02, 0.02, 16));                                                          // alt göz
    rod.push(cylY(0.0085, 0.265, L - 0.02, 12));
    rub.push(latheY(Array.from({ length: 13 }, (_, i) => [i % 2 ? 0.02 : 0.025, 0.27 + i * 0.008]).concat([[0.012, 0.27 + 12 * 0.008 + 0.004]]), 18));  // toz körüğü (6)
    body.push(cylZ(0.018, L - 0.022, L + 0.022, 16).rotateX(PI / 2).translate(0, L, 0));              // üst göz (2) (ekseni yatay)
    rub.push(cylZ(0.012, L - 0.024, L + 0.024, 14).rotateX(PI / 2).translate(0, L, 0));
    for (const pp of [0, L]) hw.push(r_hex(0.009, -0.03, 0.03).translate(0, pp, 0));                 // cıvatalar (3) + pullar (4)
    for (const geo of body) A.m.push(place(geo)); for (const geo of rod) A.c.push(place(geo));
    for (const geo of rub) A.r.push(place(geo)); for (const geo of hw) A.st.push(place(geo));
    A.st.push(rbox(0.05, 0.012, 0.06, 0.003, b.x, b.y + 0.03, b.z));                                  // gövde braketi
  }
  mesh(r_merge(A.m), m, g); mesh(r_merge(A.c), c, g); mesh(r_merge(A.r), r, g); mesh(r_merge(A.st), st, g);
  return g;
};
// El freni (D2F447A01A): kol (1) + anahtar (2), dengeleyici ve kablo (3), kılavuzlar (4, 5, 9), lastik takozlar (12)
BUILD.elfreni = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2b2e32', { roughness: 0.6, metalness: 0.4 }), h = mat('#1a1c1f', { roughness: 0.9 }),
    cb = mat('#1f2226', { roughness: 0.85 }), st = mat('#a2a7ac', { roughness: 0.4, metalness: 0.85 });
  const piv = [R_CX, -0.03, -1.45], grip = [R_CX, 0.07, -1.18];
  mesh(rbox(0.06, 0.02, 0.16, 0.004, R_CX, piv[1] - 0.025, piv[2] - 0.02), m, g);                    // taban plakası
  mesh(tube([piv, [R_CX, 0.0, -1.32], grip], 0.012, 10), m, g);                                       // kol
  mesh(tube([[R_CX, 0.02, -1.28], [R_CX, 0.055, -1.2], [R_CX, 0.075, -1.13]], 0.018, 12), h, g);    // tutamak
  mesh(cylY(0.006, 0.05, 0.075, 8).translate(R_CX, 0, -1.11), st, g);                                // kilit düğmesi
  mesh(cylX(0.01, R_CX - 0.03, R_CX + 0.03, 12).translate(0, piv[1], piv[2]), st, g);                // pim
  mesh(rbox(0.016, 0.02, 0.014, 0.003, R_CX + 0.02, piv[1], piv[2] + 0.04), cb, g);                  // anahtar (2)
  // birincil çubuk + dengeleyici
  const eq = [R_CX, FLOOR - 0.035, -1.68];
  mesh(tube([[R_CX, piv[1] - 0.01, piv[2] - 0.05], [R_CX, -0.15, -1.58], eq], 0.004, 6), st, g);
  mesh(rbox(0.06, 0.012, 0.02, 0.003, ...eq), st, g);
  // ikincil kablolar (3): dengeleyiciden iki arka kalipere
  const cab = [], cl = [];
  for (const [xc, s] of R_SIDES) {
    const tip = r_kalTip(xc, s), xo = xc - s * 0.3;
    const P = [[eq[0] + s * 0.03, eq[1], eq[2]], [R_CX + s * 0.3, FLOOR - 0.035, -1.9], [R_CX + s * (s > 0 ? 0.43 : 0.45), FLOOR - 0.035, -2.0],
      [xo, FLOOR - 0.035, RZ + 0.55], [xc - s * 0.25, RY + 0.0, RZ + 0.32], [xc - s * 0.2, RY + 0.08, RZ + 0.12], [xc - s * 0.14, RY + 0.06, RZ - 0.05],
      [xc - s * 0.09, RY + 0.012, RZ - 0.12], tip];
    cab.push(tube(P, 0.0048, 6));
    for (const p of [P[1], P[3], P[5]]) cl.push(rbox(0.016, 0.012, 0.022, 0.003, p[0], p[1] + 0.012, p[2]));   // kılavuzlar (4, 5, 9)
  }
  mesh(r_merge(cab), cb, g); mesh(r_merge(cl), m, g);
  return g;
};
// ================= /ARKA TAKIM =================


// ================= 6. dalga · KLİMA VE KALORİFER =================
// Klima devresi ve kabin ısıtıcı ünitesi. Katalog: elektrik 65 "heating / air conditioning" (D2F667…).
// Kondenserin ve klima borularının numarası bu araç için katalogda yok (D2F667P01A yalnız takoz + etiket);
// şekiller çizimlerden, konumlar temsili. Torpido duvarı F_FW (z −0,56); ısıtıcı ünitesi onun arkasında, kabinde.
const k_Y = new THREE.Vector3(0, 1, 0), k_Z = new THREE.Vector3(0, 0, 1);
function k_merge(list) {                                   // konum + normal ile hızlı birleştirme
  const geos = list.map(g => g.index ? g.toNonIndexed() : g);
  let n = 0; for (const g of geos) n += g.attributes.position.array.length;
  const pos = new Float32Array(n), nor = new Float32Array(n); let o = 0;
  for (const g of geos) { pos.set(g.attributes.position.array, o); nor.set(g.attributes.normal.array, o); o += g.attributes.position.array.length; }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return out;
}
function k_at(geo, p, dir, from = k_Y) {                   // geometrinin 'from' eksenini 'dir' yönüne çevirip p'ye taşı
  geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(from, V(...dir).normalize())); geo.translate(p[0], p[1], p[2]); return geo;
}
const k_curve = pts => new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal');
function k_clamps(pts, ts, r, w = 0.008) {                 // eğri üzerinde t konumlarında bant kelepçe + vida yuvası
  const c = k_curve(pts), out = [];
  for (const t of ts) {
    const p = c.getPointAt(t), d = c.getTangentAt(t);
    out.push(k_at(latheY([[r, -w / 2], [r + 0.0014, -w / 2], [r + 0.0014, w / 2], [r, w / 2]], 24), [p.x, p.y, p.z], [d.x, d.y, d.z]));
    const side = new THREE.Vector3().crossVectors(d, Math.abs(d.y) < 0.9 ? k_Y : new THREE.Vector3(1, 0, 0)).normalize();
    const q = p.clone().addScaledVector(side, r + 0.0035);
    out.push(k_at(new THREE.BoxGeometry(0.007, w, 0.007), [q.x, q.y, q.z], [d.x, d.y, d.z]));
  }
  return k_merge(out);
}
function k_nutsOn(pts, ts, r, h) {                         // boru üzerinde altıgen rakor somunu
  const c = k_curve(pts), out = [];
  for (const t of ts) { const p = c.getPointAt(t), d = c.getTangentAt(t); out.push(k_at(new THREE.CylinderGeometry(r, r, h, 6), [p.x, p.y, p.z], [d.x, d.y, d.z])); }
  return k_merge(out);
}
// Ortak konumlar (motor çerçevesi)
const K_CD = { x: -0.05, y: -0.02, z: RAD.z + 0.052, W: 0.60, H: 0.36, D: 0.016 };   // kondenser çekirdeği: radyatörün önünde
const K_DR = { x: K_CD.x - K_CD.W / 2 - 0.035, z: K_CD.z, y0: -0.20, y1: 0.12, r: 0.026 }; // kurutucu şişesi (−X yanı)
const K_IN = [K_CD.x + K_CD.W / 2 + 0.012, -0.17, K_CD.z];                             // kondenser giriş bloğu (+X başlık, altta)
const K_TXV = { x: -0.10, y: 0.22, z: F_FW + 0.006 };                                   // genleşme valfi (torpido duvarında)
const K_CMP = { suc: [-0.19, ACC.komp[1] + 0.115, ACC.komp[0]], dis: [-0.15, ACC.komp[1] + 0.115, ACC.komp[0]] };  // kompresör rakor uçları
const K_HU = { x0: -0.14, x1: 0.24, y0: 0.10, y1: 0.44, z0: F_FW - 0.035, z1: F_FW - 0.30 };                    // ısıtıcı ünitesi ana gövdesi
const K_BL = { x0: -0.46, x1: -0.14, y0: 0.18, y1: 0.44, cx: -0.30, cz: F_FW - 0.17 };                         // fan (blower) gövdesi, yolcu tarafı
const K_HC = { x0: -0.04, x1: 0.20, y0: 0.15, y1: 0.33, z: F_FW - 0.215 };                                     // kalorifer peteği
const K_HP = { sup: [0.03, 0.205, F_FW], ret: [0.075, 0.245, F_FW] };                                           // kalorifer boruları torpido geçişi
// Klima boru güzergâhları
const K_PIPE = {
  dis: [K_CMP.dis, [-0.15, ACC.komp[1] + 0.15, ACC.komp[0] + 0.015], [-0.11, -0.04, 0.33], [-0.03, -0.24, 0.40], [0.10, -0.275, 0.48],
    [0.235, -0.275, 0.575], [K_IN[0] + 0.004, K_IN[1] - 0.035, K_IN[2]], [K_IN[0] + 0.004, K_IN[1] - 0.012, K_IN[2]]],
  suc: [K_CMP.suc, [-0.19, ACC.komp[1] + 0.152, ACC.komp[0] - 0.01], [-0.30, 0.012, 0.20], [-0.385, 0.03, 0.12], [-0.39, 0.10, -0.05],
    [-0.385, 0.13, -0.32], [-0.26, 0.20, -0.47], [-0.15, 0.235, -0.53], [K_TXV.x - 0.012, K_TXV.y + 0.017, K_TXV.z + 0.03]],
  liq: [[K_DR.x, K_DR.y0 - 0.012, K_DR.z], [K_DR.x - 0.02, K_DR.y0 - 0.02, K_DR.z - 0.04], [-0.425, -0.12, 0.45], [-0.42, -0.01, 0.25],
    [-0.415, 0.05, 0.06], [-0.415, 0.085, -0.10], [-0.41, 0.105, -0.33], [-0.28, 0.17, -0.48], [-0.15, 0.205, -0.53], [K_TXV.x - 0.012, K_TXV.y - 0.017, K_TXV.z + 0.03]],
};

// Kondenser ve kurutucu (D2F667P01A): kanatlı alüminyum çekirdek (tek birleşik geometri), iki başlık borusu,
// kurutucu şişesi (A) ve alt tapası, basınç müşürü (5) ve konnektör, giriş bloğu, üst/alt kauçuk takozlar (6, 7), etiket (10).
BUILD.kondenser = ({ mat }) => {
  const g = new THREE.Group(), core = mat('#6f767d', { roughness: 0.55, metalness: 0.6 }), al = mat('#aab0b6', { roughness: 0.4, metalness: 0.75 }),
    rb = mat('#1d1f22', { roughness: 0.9, metalness: 0 }), k = mat('#2a2d31', { roughness: 0.7, metalness: 0.2 });
  const { x, y, z, W, H, D } = K_CD;
  mesh(box(W, H, D * 0.7, x, y, z), core, g);
  const t = [];
  for (let i = 0; i < 34; i++) { const yy = y - H / 2 + 0.006 + i * (H - 0.012) / 33; for (const s of [-1, 1]) t.push(box(W, 0.0026, 0.001, x, yy, z + s * (D / 2))); }     // yassı borular
  for (let i = 0; i < 120; i++) for (const s of [-1, 1]) t.push(box(0.0006, H - 0.008, 0.0008, x - W / 2 + 0.003 + i * (W - 0.006) / 119, y, z + s * (D / 2 + 0.0004)));  // kanat çizgileri
  mesh(k_merge(t), al, g);
  for (const s of [-1, 1]) {                                                                               // başlık boruları + kapakları
    const hx = x + s * (W / 2 + 0.012);
    mesh(cylY(0.016, y - H / 2 - 0.012, y + H / 2 + 0.012, 20).translate(hx, 0, z), al, g);
    for (const yy of [y - H / 2 - 0.012, y + H / 2 + 0.012]) mesh(cylY(0.017, yy - 0.002, yy + 0.002, 20).translate(hx, 0, z), al, g);
    for (const sy of [-1, 1]) {                                                                            // takoz pimleri (6 üst, 7 alt)
      const yy = y + sy * (H / 2 + 0.014);
      mesh(cylY(0.0045, Math.min(yy, yy + sy * 0.022), Math.max(yy, yy + sy * 0.022), 10).translate(hx, 0, z), al, g);
      mesh(latheY([[0.0045, 0], [0.011, 0.002], [0.012, 0.012], [0.008, 0.016], [0.0045, 0.016]], 16).translate(hx, yy + (sy > 0 ? 0.006 : -0.022), z), rb, g);
    }
    mesh(rbox(0.012, 0.03, 0.012, 0.003, hx + s * 0.012, y + 0.08, z - 0.012), al, g);                   // yan bağlama kulağı
  }
  // kurutucu şişesi (−X): gövde, alt filtre tapası, bağlantı kelepçeleri
  mesh(cylY(K_DR.r, K_DR.y0, K_DR.y1, 28).translate(K_DR.x, 0, K_DR.z), al, g);
  mesh(latheY([[0, 0], [K_DR.r, 0], [K_DR.r + 0.002, 0.004], [K_DR.r, 0.008], [0.012, 0.014], [0, 0.014]], 28).translate(K_DR.x, K_DR.y1, K_DR.z), al, g);
  mesh(latheY([[0, 0], [0.018, 0], [0.018, 0.012], [0, 0.012]], 6).translate(K_DR.x, K_DR.y0 - 0.012, K_DR.z), al, g);              // alt tapa (altıgen)
  for (const yy of [K_DR.y0 + 0.05, K_DR.y1 - 0.06]) {
    mesh(cylY(K_DR.r + 0.0025, yy - 0.006, yy + 0.006, 28).translate(K_DR.x, 0, K_DR.z), al, g);
    mesh(box(0.03, 0.012, 0.008, K_DR.x + 0.025, yy, K_DR.z), al, g);                                    // başlığa bağlantı
  }
  // giriş bloğu (+X başlık, altta) + basınç müşürü (5) ve konnektörü
  mesh(rbox(0.026, 0.04, 0.03, 0.004, K_IN[0] + 0.004, K_IN[1], K_IN[2]), al, g);
  mesh(cylX(0.007, K_IN[0] + 0.017, K_IN[0] + 0.032, 6).translate(0, K_IN[1] + 0.008, K_IN[2]), al, g);
  mesh(cylX(0.009, K_IN[0] + 0.032, K_IN[0] + 0.05, 16).translate(0, K_IN[1] + 0.008, K_IN[2]), k, g);
  mesh(rbox(0.016, 0.018, 0.02, 0.003, K_IN[0] + 0.058, K_IN[1] + 0.008, K_IN[2]), k, g);
  mesh(tube([[K_IN[0] + 0.066, K_IN[1] + 0.012, K_IN[2] - 0.004], [K_IN[0] + 0.08, K_IN[1] + 0.05, K_IN[2] - 0.03], [K_IN[0] + 0.07, K_IN[1] + 0.12, K_IN[2] - 0.05]], 0.0025, 6), k, g);
  mesh(box(0.12, 0.022, 0.0015, x + 0.08, y + H / 2 - 0.03, z + D / 2 + 0.002), mat('#d9d3c0', { roughness: 0.8, metalness: 0 }), g);  // etiket (10)
  return g;
};
// Klima boruları: kompresör → kondenser (basma, ince), kurutucu → genleşme valfi (sıvı hattı, en ince),
// genleşme valfi → kompresör (emme, kalın). Rakor somunları, servis ventilleri (kırmızı H / mavi L kapak), plastik klipsler.
BUILD.klimaborulari = ({ mat }) => {
  const g = new THREE.Group(), al = mat('#b7bdc3', { roughness: 0.35, metalness: 0.8 }), hs = mat('#202326', { roughness: 0.85, metalness: 0.05 }),
    nut = mat('#8e9499', { roughness: 0.4, metalness: 0.8 }), clip = mat('#2b2e32', { roughness: 0.8, metalness: 0 });
  const P = K_PIPE;
  // basma hattı: kompresör çıkışında kauçuk hortum bölümü, sonra alüminyum boru
  const dA = P.dis.slice(0, 4), dB = P.dis.slice(3);
  mesh(tube(dA, 0.0075, 10), hs, g); mesh(tube(dB, 0.0055, 10), al, g);
  mesh(k_clamps(dA, [0.08, 0.97], 0.0075, 0.007), nut, g);                                                // kıvrık manşonlar
  mesh(k_nutsOn(P.dis, [0.012, 0.985], 0.009, 0.01), nut, g);
  // emme hattı: kalın, torpidoya yakın bölümde susturucu/titreşim hortumu
  const s1 = P.suc.slice(0, 5), s2 = P.suc.slice(4);
  mesh(tube(s1, 0.0085, 10), hs, g); mesh(tube(s2, 0.008, 10), al, g);
  mesh(k_clamps(s1, [0.05, 0.97], 0.0085, 0.008), nut, g);
  mesh(k_nutsOn(P.suc, [0.008, 0.99], 0.011, 0.012), nut, g);
  // sıvı hattı
  mesh(tube(P.liq, 0.0045, 8), al, g);
  mesh(k_nutsOn(P.liq, [0.01, 0.99], 0.0075, 0.01), nut, g);
  // servis ventilleri: yüksek basınç (basma hattı, kondenser yakını), alçak basınç (emme hattı, torpido yakını)
  for (const [pts, t, col] of [[P.dis, 0.8, '#b8322c'], [P.suc, 0.84, '#2f5fa8']]) {
    const c = k_curve(pts), p = c.getPointAt(t), d = c.getTangentAt(t);
    const up = new THREE.Vector3().crossVectors(d, new THREE.Vector3(1, 0, 0)).normalize(); if (up.y < 0) up.negate();
    const q = p.clone().addScaledVector(up, 0.012);
    mesh(k_at(new THREE.CylinderGeometry(0.006, 0.007, 0.018, 10), [q.x, q.y, q.z], [up.x, up.y, up.z]), nut, g);
    const r = p.clone().addScaledVector(up, 0.026);
    mesh(k_at(latheY([[0, 0], [0.0085, 0], [0.0085, 0.012], [0.006, 0.015], [0, 0.015]], 16), [r.x, r.y, r.z], [up.x, up.y, up.z]), mat(col, { roughness: 0.6 }), g);
  }
  // borular arası plastik tutucu klipsler (emme + sıvı hatları yan yana)
  const cs = k_curve(P.suc), cl = k_curve(P.liq), cl2 = [], lp = cl.getSpacedPoints(400);
  for (const t of [0.42, 0.55, 0.68]) {
    const a = cs.getPointAt(t); let b = lp[0]; for (const q of lp) if (q.distanceTo(a) < b.distanceTo(a)) b = q;
    const L = a.distanceTo(b); if (L > 0.06) continue;
    const m = a.clone().add(b).multiplyScalar(0.5);
    cl2.push(k_at(new THREE.BoxGeometry(0.012, L + 0.02, 0.009), [m.x, m.y, m.z], [b.x - a.x, b.y - a.y, b.z - a.z]));
  }
  mesh(k_merge(cl2), clip, g);
  return g;
};
// Genleşme valfi (D2F667H01A, 2: "refrigerant pressure relief valve" = genleşme/ekspansiyon valfi) ve bağlama plakası (5):
// torpido duvarındaki blok, 4 boru ağzı, plaka cıvatası, ses yalıtım contası.
BUILD.genlesmevalfi = ({ mat }) => {
  const g = new THREE.Group(), al = mat('#b9bfc5', { roughness: 0.35, metalness: 0.8 }), st = mat('#8e9499', { roughness: 0.4, metalness: 0.85 }),
    rb = mat('#1c1e21', { roughness: 0.95 });
  const { x, y, z } = K_TXV;
  mesh(rbox(0.04, 0.065, 0.03, 0.004, x, y, z + 0.016), al, g);                                         // valf gövdesi
  mesh(latheY([[0, 0], [0.012, 0], [0.012, 0.008], [0.008, 0.012], [0, 0.012]], 16).translate(x + 0.02, y + 0.012, z + 0.016).rotateZ(0), al, g); // diyafram başı
  mesh(cylX(0.012, x + 0.02, x + 0.03, 18).translate(0, y + 0.012, z + 0.016), al, g);
  mesh(box(0.05, 0.08, 0.004, x, y, z + 0.033), al, g);                                                  // bağlama plakası (5)
  mesh(cylZ(0.006, z + 0.035, z + 0.05, 6).translate(x, y, 0), st, g);                                   // plaka cıvatası
  for (const [dx, dy, r] of [[-0.012, 0.017, 0.0085], [-0.012, -0.017, 0.0045]]) mesh(cylZ(r + 0.002, z + 0.031, z + 0.04, 12).translate(x + dx, y + dy, 0), al, g);   // motor tarafı ağızlar
  mesh(box(0.07, 0.1, 0.006, x, y, z - 0.002), rb, g);                                                    // torpido geçiş contası
  for (const dy of [0.017, -0.017]) mesh(cylZ(dy > 0 ? 0.0085 : 0.0045, z - 0.06, z, 10).translate(x - 0.012, y + dy, 0), al, g);   // kabin tarafı (evaporatöre)
  return g;
};
// Isıtıcı / klima ünitesi (D2F667H01A, 1 evaporatör gövdesi; D2F667C10A ayrıntıları): kabinde torpido arkasında.
// Plastik gövde ve yarım kabuk birleşim dudağı, evaporatör bölmesi, üstte buz çözme ağzı, yan havalandırma ağızları,
// altta ayak kanalları, hava karışım klapelerinin redüktör motorları (C10A 1, 2), su tahliye borusu (3), braket (72).
BUILD.isiticiunitesi = ({ mat }) => {
  const g = new THREE.Group(), pl = mat('#3b3f45', { roughness: 0.85, metalness: 0.02, kabuk: 0.55 }), dk = mat('#26292d', { roughness: 0.85, metalness: 0.02 }),
    wh = mat('#c9c4b5', { roughness: 0.8, metalness: 0 }), st = mat('#8e9499', { roughness: 0.4, metalness: 0.8 });
  const H = K_HU, cx = (H.x0 + H.x1) / 2, cy = (H.y0 + H.y1) / 2, cz = (H.z0 + H.z1) / 2, W = H.x1 - H.x0, Hh = H.y1 - H.y0, D = H.z0 - H.z1;
  mesh(rbox(W, Hh, D, 0.025, cx, cy, cz), pl, g);                                                         // ana gövde
  mesh(box(W + 0.006, 0.006, D + 0.006, cx, cy + 0.02, cz), dk, g);                                       // yarım kabuk birleşim dudağı
  const rib = []; for (let i = 0; i < 6; i++) rib.push(box(0.005, Hh - 0.04, 0.012, H.x0 + 0.04 + i * (W - 0.08) / 5, cy, H.z0 + 0.004)); // ön yüz kaburgaları
  for (let i = 0; i < 4; i++) rib.push(box(W - 0.04, 0.004, 0.006, cx, H.y0 + 0.05 + i * 0.08, H.z1 - 0.002));                           // arka yüz kaburgaları
  mesh(k_merge(rib), dk, g);
  mesh(rbox(W - 0.06, 0.03, 0.05, 0.008, cx, H.y1 + 0.012, H.z1 + 0.09), pl, g);                          // buz çözme ağzı
  mesh(box(W - 0.08, 0.004, 0.038, cx, H.y1 + 0.028, H.z1 + 0.09), dk, g);
  mesh(rbox(0.05, 0.07, 0.09, 0.012, H.x1 + 0.02, H.y1 - 0.06, cz - 0.03), pl, g);                       // sürücü tarafı havalandırma ağzı
  mesh(rbox(0.08, 0.06, 0.08, 0.012, cx - 0.02, H.y1 - 0.02, H.z1 - 0.025), pl, g);                       // orta havalandırma kanalı
  for (const s of [-1, 1]) mesh(rbox(0.09, 0.05, 0.07, 0.012, cx + s * 0.12, H.y0 - 0.02, H.z1 + 0.03), pl, g);   // ayak kanalları
  for (const [xx, yy, zz] of [[H.x1 + 0.016, cy + 0.04, cz + 0.06], [H.x1 + 0.016, cy - 0.07, cz - 0.05]]) {        // redüktör motorları (1, 2)
    mesh(rbox(0.03, 0.05, 0.045, 0.006, xx, yy, zz), wh, g);
    mesh(rbox(0.012, 0.014, 0.018, 0.003, xx + 0.016, yy + 0.016, zz), dk, g);
  }
  mesh(rbox(0.024, 0.04, 0.035, 0.005, H.x0 + 0.06, H.y1 + 0.006, cz + 0.05), wh, g);                     // karışım klapesi motoru (üst)
  // evaporatör bölmesi (ön, motor tarafına yakın): hafif çıkıntı + boru flanşı
  mesh(rbox(W - 0.04, Hh - 0.06, 0.03, 0.01, cx, cy + 0.01, H.z0 + 0.002), pl, g);
  // su tahliye borusu (3): evaporatörün altından torpido duvarından dışarı, aşağı
  mesh(tube([[cx - 0.08, H.y0 + 0.01, H.z0 - 0.03], [cx - 0.08, H.y0 - 0.05, H.z0 + 0.0], [cx - 0.085, H.y0 - 0.09, F_FW + 0.03], [cx - 0.085, H.y0 - 0.15, F_FW + 0.05]], 0.0065, 8), dk, g);
  // braket (72) ve torpido cıvataları
  for (const xx of [H.x0 + 0.03, H.x1 - 0.03]) {
    mesh(box(0.03, 0.05, 0.004, xx, H.y1 - 0.02, F_FW - 0.002), st, g);
    mesh(cylZ(0.0055, F_FW - 0.002, F_FW + 0.012, 6).translate(xx, H.y1 - 0.02, 0), st, g);
  }
  // fan (blower) salyangozu: yolcu tarafı, temiz hava girişi üstte (torpido üst geçişinden), polen filtresi yuvası altta
  const B = K_BL, bw = B.x1 - B.x0;
  mesh(rbox(bw, B.y1 - B.y0, 0.2, 0.025, (B.x0 + B.x1) / 2, (B.y0 + B.y1) / 2, B.cz), pl, g);
  mesh(latheY([[0, 0], [0.105, 0], [0.112, 0.01], [0.112, 0.09], [0.1, 0.1], [0, 0.1]], 40).translate(B.cx, B.y0 + 0.03, B.cz - 0.02), pl, g);   // salyangoz
  mesh(rbox(0.2, 0.04, 0.12, 0.01, B.cx, B.y1 + 0.018, F_FW - 0.07), pl, g);                               // temiz hava ağzı
  const gr = []; for (let i = 0; i < 9; i++) gr.push(box(0.18, 0.002, 0.004, B.cx, B.y1 + 0.04, F_FW - 0.115 + i * 0.011));
  mesh(k_merge(gr), dk, g);                                                                                 // ızgara
  mesh(rbox(0.07, 0.06, 0.1, 0.012, B.x1 + 0.02, (B.y0 + B.y1) / 2 + 0.03, B.cz - 0.02), pl, g);          // fan → evaporatör geçişi
  mesh(rbox(0.06, 0.035, 0.05, 0.006, B.x0 + 0.045, B.y0 + 0.06, B.cz + 0.06), wh, g);                    // fan kontrol modülü (rezistans)
  return g;
};
// Kabin fanı (D2F667B01A, 1): salyangozun altına takılan motor + çark; çark klima açıkken döner (Çalıştır).
BUILD.kabinfani = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2a2d31', { roughness: 0.75, metalness: 0.15 }), mo = mat('#6f757b', { roughness: 0.5, metalness: 0.6 }),
    bl = mat('#40454b', { roughness: 0.8, metalness: 0.05 });
  const B = K_BL, y0 = B.y0 + 0.03, x = B.cx, z = B.cz - 0.02;
  mesh(latheY([[0, 0], [0.065, 0], [0.068, 0.006], [0.068, 0.012], [0, 0.012]], 32).translate(x, y0 - 0.012, z), m, g);   // bağlama flanşı
  mesh(cylY(0.04, y0 - 0.07, y0 - 0.012, 28).translate(x, 0, z), mo, g);                                 // motor
  mesh(rbox(0.02, 0.016, 0.02, 0.003, x + 0.05, y0 - 0.03, z), m, g);                                     // konnektör
  const rot = new THREE.Group(); rot.position.set(x, y0, z); g.add(rot);
  const bs = []; for (let i = 0; i < 36; i++) { const a = i * TAU / 36, gg = new THREE.BoxGeometry(0.003, 0.08, 0.016); gg.rotateY(-a + 0.5); gg.translate(0.085 * Math.cos(a), 0.045, 0.085 * Math.sin(a)); bs.push(gg); }
  const cage = k_merge(bs);
  mesh(cage, bl, rot);                                                                                      // sincap kafesi çark kanatları
  mesh(latheY([[0, 0], [0.095, 0], [0.095, 0.004], [0, 0.004]], 36), bl, rot);
  mesh(new THREE.TorusGeometry(0.087, 0.0025, 6, 36).rotateX(PI / 2).translate(0, 0.085, 0), bl, rot);
  g.userData.anim = th => { rot.rotation.y = th * 2.2; };
  return g;
};
// Polen (kabin) filtresi, aktif karbonlu (D2F667C10A, 5) ve kapağı (6): fan gövdesinin altındaki yuvaya yatay kayar.
BUILD.polenfiltresi = ({ mat }) => {
  const g = new THREE.Group(), fr = mat('#2f3236', { roughness: 0.85 }), md = mat('#4a4c4e', { roughness: 0.95 }), cp = mat('#26292d', { roughness: 0.85 });
  const B = K_BL, x = (B.x0 + B.x1) / 2 + 0.01, y = B.y0 + 0.012, z = B.cz - 0.02, L = 0.25, W = 0.2;
  mesh(box(L, 0.024, W, x, y, z), fr, g);
  const pl = []; for (let i = 0; i < 26; i++) pl.push(box(0.0025, 0.02, W - 0.012, x - L / 2 + 0.008 + i * (L - 0.016) / 25, y - 0.003, z));   // pileler
  mesh(k_merge(pl), md, g);
  mesh(rbox(0.012, 0.04, W + 0.02, 0.004, x - L / 2 - 0.008, y, z), cp, g);                              // yuva kapağı (6)
  mesh(box(0.004, 0.012, 0.05, x - L / 2 - 0.016, y, z), cp, g);                                          // tutamak
  return g;
};
// Kalorifer peteği (D2F667D16A, 1): borulu alüminyum petek, giriş/çıkış boruları (torpido geçişine), tapa (2),
// delikli boru plakası (3), kablo kılıfı (5) ve bağlama plakası (6).
BUILD.kaloriferpetegi = ({ mat }) => {
  const g = new THREE.Group(), core = mat('#7a7f84', { roughness: 0.55, metalness: 0.6 }), al = mat('#b3b9bf', { roughness: 0.35, metalness: 0.8 }),
    pl = mat('#2b2e32', { roughness: 0.85 });
  const H = K_HC, cx = (H.x0 + H.x1) / 2, cy = (H.y0 + H.y1) / 2, W = H.x1 - H.x0, Hh = H.y1 - H.y0;
  mesh(box(W, Hh, 0.024, cx, cy, H.z), core, g);
  const f = []; for (let i = 0; i < 18; i++) for (const s of [-1, 1]) f.push(box(W, 0.0025, 0.001, cx, H.y0 + 0.006 + i * (Hh - 0.012) / 17, H.z + s * 0.0125));
  for (let i = 0; i < 60; i++) for (const s of [-1, 1]) f.push(box(0.0006, Hh - 0.006, 0.0008, H.x0 + 0.003 + i * (W - 0.006) / 59, cy, H.z + s * 0.0128));
  mesh(k_merge(f), al, g);
  mesh(rbox(0.03, Hh + 0.02, 0.034, 0.006, H.x0 - 0.012, cy, H.z), al, g);                                // su deposu (boru tarafı)
  // borular: petekten torpido geçişine (giriş alt, çıkış üst)
  for (const [p, dy] of [[K_HP.sup, -0.03], [K_HP.ret, 0.04]]) {
    const pts = [[H.x0 - 0.012, cy + dy, H.z + 0.017], [H.x0 - 0.02, cy + dy, H.z + 0.07], [p[0] - 0.01, p[1], p[2] - 0.08], [p[0], p[1], p[2] - 0.004]];
    mesh(tube(pts, 0.0085, 10), al, g);
    mesh(cylZ(0.011, p[2] - 0.012, p[2] - 0.004, 16).translate(p[0], p[1], 0), al, g);                    // uç boncuğu
  }
  mesh(rbox(0.09, 0.07, 0.004, 0.0015, (K_HP.sup[0] + K_HP.ret[0]) / 2, (K_HP.sup[1] + K_HP.ret[1]) / 2, F_FW - 0.006), pl, g);   // delikli plaka (3) + conta
  mesh(cylX(0.006, H.x0 - 0.03, H.x0 - 0.026, 8).translate(0, H.y1 - 0.01, H.z), al, g);                  // tapa (2)
  return g;
};
// Kalorifer hortumları (D2F667D16A, 4 ileri otomatik / BVA4 satırları: 7, 8, 10; 9, 15; braket 20, 24):
// su çıkış gövdesinden torpido geçişine giden ve dönen iki hortum; yay kelepçeler (70), ara braket ve klipsler.
BUILD.kaloriferhortumlari = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#1c1e21', { roughness: 0.88, metalness: 0.03 }), st = mat('#9aa0a6', { roughness: 0.4, metalness: 0.8 }),
    br = mat('#5a6066', { roughness: 0.6, metalness: 0.5 });
  const SUP = [[0.255, 0.225, -0.068], [0.272, 0.225, -0.092], [0.325, 0.23, -0.16], [0.322, 0.235, -0.27], [0.24, 0.245, -0.38], [0.13, 0.225, -0.49], [K_HP.sup[0] + 0.015, K_HP.sup[1], K_HP.sup[2] + 0.03], [K_HP.sup[0], K_HP.sup[1], K_HP.sup[2] + 0.004]];
  const RET = [[0.312, 0.24, -0.02], [0.345, 0.243, -0.05], [0.36, 0.245, -0.12], [0.355, 0.25, -0.20], [0.27, 0.268, -0.36], [0.16, 0.262, -0.48], [K_HP.ret[0] + 0.012, K_HP.ret[1], K_HP.ret[2] + 0.03], [K_HP.ret[0], K_HP.ret[1], K_HP.ret[2] + 0.004]];
  mesh(tube(SUP, 0.0095, 12), m, g); mesh(tube(RET, 0.0095, 12), m, g);
  mesh(k_clamps(SUP, [0.012, 0.985], 0.0095, 0.008), st, g); mesh(k_clamps(RET, [0.012, 0.985], 0.0095, 0.008), st, g);
  // ara braket (20/24): iki hortumu birlikte tutan plastik klips + metal braket
  const cs = k_curve(SUP), cr = k_curve(RET), parts = [];
  for (const t of [0.55, 0.78]) {
    const a = cs.getPointAt(t), b = cr.getPointAt(t), mid = a.clone().add(b).multiplyScalar(0.5), L = a.distanceTo(b);
    parts.push(k_at(new THREE.BoxGeometry(0.018, L + 0.024, 0.012), [mid.x, mid.y, mid.z], [b.x - a.x, b.y - a.y, b.z - a.z]));
  }
  mesh(k_merge(parts), br, g);
  // torpido geçişindeki bağlantılar (hızlı bağlantı ağızları)
  for (const p of [K_HP.sup, K_HP.ret]) mesh(cylZ(0.012, p[2] + 0.004, p[2] + 0.02, 16).translate(p[0], p[1], 0), mat('#3b3f44', { roughness: 0.7 }), g);
  return g;
};
// ================= /KLİMA VE KALORİFER =================


// ================= 6. dalga · KAPORTA =================
// Peugeot 407 sedan kaportası — kesit taramalı (loft) tek deri, parçalara bölünmüş; kaput açık (~48°).
// Ölçüler: 4676 × 1811 × 1447 mm, aks mesafesi 2725, ön çıkıntı 1029, arka çıkıntı 922 (cararac.com teknik verileri).
// Kesit yükseklikleri ve cam açıları genel 407 sedan görünüşünden yorumlandı (temsili). Logo/amblem yok.
// Hepsi araç çerçevesinde kurulur (zemin y=0, ön aks z=0, +Z ön, +X sol) ve motor çerçevesine G_OFF ile taşınır.
const G_OFF = [0.08, -0.42, -0.16];
const G_ZF = 1.029, G_ZR = -3.647, G_HALF = 0.9055;
const G_WHEELS = [[0, 0.326], [-2.725, 0.326]];      // [z, y] tekerlek merkezleri (araç çerçevesi)
const G_ARCH = 0.375;                               // çamurluk kemer yarıçapı
// (z, değer) tabloları — önden arkaya
const G_YTOP = [[1.03, 0.62], [0.95, 0.72], [0.8, 0.78], [0.4, 0.86], [0.0, 0.915], [-0.43, 0.975], [-0.5, 1.0], [-0.8, 1.22], [-1.08, 1.41],
  [-1.4, 1.447], [-1.8, 1.44], [-2.05, 1.4], [-2.4, 1.27], [-2.75, 1.12], [-2.95, 1.055], [-3.3, 1.035], [-3.5, 1.0], [-3.62, 0.93], [-3.65, 0.86]];
const G_YBELT = [[1.03, 0.55], [0.9, 0.66], [0.5, 0.8], [0.0, 0.875], [-0.45, 0.955], [-1.3, 0.99], [-2.2, 1.03], [-2.8, 1.045], [-3.3, 1.025],
  [-3.55, 0.95], [-3.65, 0.84]];
const G_YS = [[1.03, 0.45], [0.8, 0.55], [0.3, 0.6], [-1.5, 0.62], [-3.0, 0.66], [-3.65, 0.6]];
const G_YB = [[1.03, 0.3], [0.95, 0.22], [0.75, 0.2], [0.4, 0.21], [-0.4, 0.17], [-2.3, 0.17], [-3.1, 0.24], [-3.5, 0.3], [-3.65, 0.38]];
function g_interp(tab, z) {                          // kübik Hermite (Catmull-Rom eğimleri), tablo z azalan
  const t = tab;
  if (z >= t[0][0]) return t[0][1];
  if (z <= t[t.length - 1][0]) return t[t.length - 1][1];
  let i = 0; while (!(z <= t[i][0] && z >= t[i + 1][0])) i++;
  const [z0, y0] = t[i], [z1, y1] = t[i + 1], h = z1 - z0;
  const sl = j => j <= 0 ? (t[1][1] - t[0][1]) / (t[1][0] - t[0][0]) : j >= t.length - 1 ? (t[j][1] - t[j - 1][1]) / (t[j][0] - t[j - 1][0])
    : (t[j + 1][1] - t[j - 1][1]) / (t[j + 1][0] - t[j - 1][0]);
  const m0 = sl(i) * h, m1 = sl(i + 1) * h, s = (z - z0) / h, s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * y0 + (s3 - 2 * s2 + s) * m0 + (-2 * s3 + 3 * s2) * y1 + (s3 - s2) * m1;
}
const g_clamp = (v, a, b) => Math.max(a, Math.min(b, v)), g_lerp = (a, b, k) => a + (b - a) * k;
function g_W(z) {
  if (z > 0.55) { const s = (z - 0.55) / 0.48; return G_HALF - 0.16 * s * s; }
  if (z < -3.25) { const s = (-3.25 - z) / 0.4; return G_HALF - 0.1 * s * s; }
  return G_HALF;
}
const G_N = [3, 8, 7, 5, 5, 9];                      // kesit bölüm başına nokta: etek, alt yan, üst yan, cam yanı (2), tavan
const G_SEGOF = []; G_N.forEach((n, s) => { for (let i = 0; i < n; i++) G_SEGOF.push(s); }); G_SEGOF.push(5);
const G_SOF = []; G_N.forEach(n => { for (let i = 0; i < n; i++) G_SOF.push(i / n); }); G_SOF.push(1);
function g_sec(z) {                                  // yarım kesit (x ≥ 0): alttan tavan ortasına 38 nokta
  const W = g_W(z), yb = g_interp(G_YB, z), yS = g_interp(G_YS, z), yBe = g_interp(G_YBELT, z), yT = g_interp(G_YTOP, z);
  const h = Math.max(yT - yBe, 0.02), k = g_clamp((h - 0.06) / 0.22, 0, 1);
  const Wb = W - g_lerp(0.05, 0.035, k), Wr = g_lerp(Wb - 0.1, 0.64 * W / G_HALF, k);
  const P5 = [Wr, yT - g_lerp(0.012, 0.05, k)];
  const P = [[W - 0.14, yb + 0.03], [W - 0.045, yb], [W, yS], [Wb, yBe], [(Wb + P5[0]) / 2 + g_lerp(0, 0.014, k), (yBe + P5[1]) / 2], P5, [0, yT]];
  const c = new THREE.CatmullRomCurve3(P.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal');
  const out = [];
  G_N.forEach((n, s) => { for (let i = 0; i < n; i++) { const p = c.getPoint((s + i / n) / 6); out.push([p.x, p.y]); } });
  out.push([0, yT]);
  return { pts: out, yb, yBe, yT, W };
}
function g_xAt(z, y) {                               // yan yüzeyin verilen yükseklikteki x'i (alt yan → bel)
  const p = g_sec(z).pts;
  for (let i = 1; i < 18; i++) {
    const [x0, y0] = p[i], [x1, y1] = p[i + 1];
    if ((y - y0) * (y - y1) <= 0 && y1 !== y0) return x0 + (x1 - x0) * (y - y0) / (y1 - y0);
  }
  return p[2][0];
}
// --- kesit taraması ve parça sınıflandırması (bir kez hesaplanır) ---
let G_SKIN = null;
const G_HOOD = [-0.43, 0.86];                        // kaput z aralığı (araç çerçevesi)
function g_cls(zc, seg, s, yc, xc, sec) {
  for (const [zw, yw] of G_WHEELS) if (seg <= 2 && yc < 0.76 && Math.hypot(zc - zw, yc - yw) < G_ARCH) return null;   // tekerlek kemeri
  if (zc > G_HOOD[1]) return 'onpanel';
  if (zc < -3.4) return 'bagaj';
  if (seg <= 2) {
    if (seg >= 1 && zc < -0.5 && zc > -2.2) return xc > 0 ? 'solkapilar' : 'sagkapilar';
    return 'camurluklar';
  }
  if (zc > G_HOOD[0]) return 'kaput';
  if (zc > -0.5) return 'tavan';                     // torpido üstü / cam altı
  if (zc < -2.92) return 'bagaj';
  if (seg <= 4) {                                    // yan cam bölgesi
    const glass = zc < -0.66 && zc > -2.5 && yc > sec.yBe + 0.03 && yc < sec.yT - 0.07 && !(zc < -1.23 && zc > -1.33);
    return glass ? 'camlar' : 'tavan';
  }
  const edge = s < 0.25;                             // tavan bölümünün dış şeridi: A ve C direkleri
  if (zc > -1.06) return edge ? 'tavan' : 'camlar';  // ön cam
  if (zc > -2.03) return 'tavan';
  return edge ? 'tavan' : 'camlar';                  // arka cam
}
function g_skin() {
  if (G_SKIN) return G_SKIN;
  const zs = []; for (let z = G_ZF; z > G_ZR; z -= 0.02) zs.push(z); zs.push(G_ZR);
  const rings = zs.map(z => ({ z, sec: g_sec(z) }));
  const M = rings[0].sec.pts.length;
  const quads = {};                                  // parça → [ [a,b,c,d] köşe anahtarları ]
  const verts = new Map();
  const key = (tag, i, j, side) => { const k = `${tag}:${i}:${j}:${side}`; return k; };
  const addV = (k, p) => { if (!verts.has(k)) verts.set(k, p); };
  const push = (id, q) => { (quads[id] = quads[id] || []).push(q); };
  for (const side of [1, -1]) {
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < M - 1; j++) {
      const A = rings[i], B = rings[i + 1];
      const pa = A.sec.pts[j], pb = A.sec.pts[j + 1], pc = B.sec.pts[j + 1], pd = B.sec.pts[j];
      const zc = (A.z + B.z) / 2, yc = (pa[1] + pb[1] + pc[1] + pd[1]) / 4, xc = side * (pa[0] + pb[0]) / 2;
      const id = g_cls(zc, G_SEGOF[j], G_SOF[j], yc, xc, A.sec);
      if (!id) continue;
      const ks = [key('r', i, j, side), key('r', i, j + 1, side), key('r', i + 1, j + 1, side), key('r', i + 1, j, side)];
      [[A.z, pa], [A.z, pb], [B.z, pc], [B.z, pd]].forEach(([z, p], n) => addV(ks[n], [side * p[0], p[1], z]));
      push(id, side > 0 ? ks : [ks[0], ks[3], ks[2], ks[1]]);
    }
    // uç kapakları: halkayı alt orta noktaya doğru küçült, hafif dışa bombeli
    for (const [end, id, dir] of [[0, 'onpanel', 1], [rings.length - 1, 'bagaj', -1]]) {
      const R = rings[end], C = [0, R.sec.yb + 0.03], K = [1, 0.86, 0.68, 0.48, 0.26, 0.0];
      for (let a = 0; a < K.length - 1; a++) for (let j = 0; j < M - 1; j++) {
        const P = (k, jj) => { const p = R.sec.pts[jj]; return [side * (C[0] + (p[0] - C[0]) * k), C[1] + (p[1] - C[1]) * k, R.z + dir * 0.035 * (1 - k * k)]; };
        const ks = [key('c' + end, a, j, side), key('c' + end, a, j + 1, side), key('c' + end, a + 1, j + 1, side), key('c' + end, a + 1, j, side)];
        const pts = [P(K[a], j), P(K[a], j + 1), P(K[a + 1], j + 1), P(K[a + 1], j)];
        pts.forEach((p, n) => addV(ks[n], p));
        const xc = Math.abs(pts[0][0] + pts[2][0]) / 2, yc = (pts[0][1] + pts[2][1]) / 2;
        let pid = id;
        if (end === 0 && xc < 0.5 && yc > R.sec.yb + 0.07 && yc < R.sec.yb + 0.34) pid = 'izgara';
        push(pid, (side > 0) === (dir > 0) ? ks : [ks[0], ks[3], ks[2], ks[1]]);
      }
    }
  }
  G_SKIN = { quads, verts };
  return G_SKIN;
}
function g_geo(ids, xf) {                            // parça(lar)ın deri geometrisi; xf: köşe dönüşümü (kaput için)
  const { quads, verts } = g_skin(), idx = new Map(), pos = [], ind = [];
  const vi = k => { if (!idx.has(k)) { idx.set(k, pos.length / 3); const p = xf ? xf(verts.get(k)) : verts.get(k); pos.push(p[0], p[1], p[2]); } return idx.get(k); };
  for (const id of [].concat(ids)) for (const [a, b, c, d] of quads[id] || []) { const A = vi(a), B = vi(b), C = vi(c), D = vi(d); ind.push(A, B, C, A, C, D); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals();
  return g;
}
function g_group() { const g = new THREE.Group(); g.position.set(...G_OFF); return g; }
const g_body = mat => mat('#6e747b', { roughness: 0.32, metalness: 0.75, kabuk: 0.22 });
const g_dark = mat => mat('#1f2226', { roughness: 0.85, metalness: 0.05, kabuk: 0.3 });
// yüzey üstünde z sabit bir çizgi (kapı aralığı vb.): alt yan → bel
function g_seamZ(z, y0, y1, out = 0.003) {
  const pts = []; for (let i = 0; i <= 10; i++) { const y = g_lerp(y0, y1, i / 10); pts.push([g_xAt(z, y) + out, y, z]); }
  return pts;
}
function g_strip(pts, r) { return tube(pts, r, 5); }
// ---- parçalar ----
const G_HINGE = [0.0, 0.975, -0.43], G_OPEN = -0.84;  // kaput menteşesi (torpido tarafı) ve açılma açısı (~48°)
function g_hoodXf(p) {
  const y = p[1] - G_HINGE[1], z = p[2] - G_HINGE[2], c = Math.cos(G_OPEN), s = Math.sin(G_OPEN);
  return [p[0], G_HINGE[1] + y * c - z * s, G_HINGE[2] + y * s + z * c];
}
BUILD.kaput = ({ mat }) => {
  const g = g_group(), m = g_body(mat), d = g_dark(mat);
  mesh(g_geo('kaput', g_hoodXf), m, g);
  // iç takviye çerçevesi (alt yüzde koyu kuşak) ve menteşeler
  const fr = [];
  for (const x of [-0.62, 0.62]) { const a = g_hoodXf([x, 0.95, -0.38]), b = g_hoodXf([x * 0.75, 0.83, 0.8]); fr.push(tube([a, b].map(p => new THREE.Vector3(...p)).map(v => [v.x, v.y, v.z]), 0.012, 6)); }
  { const a = g_hoodXf([-0.6, 0.94, -0.36]), b = g_hoodXf([0.6, 0.94, -0.36]); fr.push(tube([a, b], 0.012, 6)); }
  { const a = g_hoodXf([-0.45, 0.82, 0.78]), b = g_hoodXf([0.45, 0.82, 0.78]); fr.push(tube([a, b], 0.012, 6)); }
  for (const f of fr) mesh(f, d, g);
  for (const x of [-0.6, 0.6]) mesh(box(0.02, 0.06, 0.05, x, G_HINGE[1] - 0.02, G_HINGE[2] - 0.01), d, g);
  // kaput dikmesi (sol önde, gazlı amortisör yerine çubuk)
  const top = g_hoodXf([0.66, 0.9, 0.35]);
  mesh(tube([[0.72, 0.84, 0.42], top], 0.006, 6), mat('#9aa0a6', { roughness: 0.4, metalness: 0.8, kabuk: 0.5 }), g);
  return g;
};
BUILD.onpanel = ({ mat }) => {
  const g = g_group(), m = g_body(mat);
  mesh(g_geo('onpanel'), m, g);
  mesh(g_geo('izgara'), mat('#141618', { roughness: 0.6, metalness: 0.2, kabuk: 0.35 }), g);
  // ızgara çıtaları ve alt spoiler
  const sl = [];
  for (const y of [0.33, 0.39, 0.45]) sl.push(box(0.8, 0.008, 0.01, 0, y, G_ZF + 0.018));
  mesh(mergeGeos ? mergeGeos(sl) : sl[0], g_dark(mat), g);
  mesh(rbox(1.3, 0.03, 0.08, 0.012, 0, 0.21, 0.96), g_dark(mat), g);
  return g;
};
BUILD.camurluklar = ({ mat }) => {
  const g = g_group(), m = g_body(mat), d = g_dark(mat);
  mesh(g_geo('camurluklar'), m, g);
  // kemer dudakları ve iç davlumbazlar
  for (const [zw, yw] of G_WHEELS) for (const sd of [1, -1]) {
    const arc = [], inner = zw === 0 ? 0.685 : 0.66;
    for (let i = 0; i <= 40; i++) {
      const f = -0.32 + (Math.PI + 0.64) * i / 40, z = zw + G_ARCH * Math.cos(f), y = yw + G_ARCH * Math.sin(f);
      if (y < g_interp(G_YB, z) - 0.005) continue;
      arc.push([z, y]);
    }
    mesh(tube(arc.map(([z, y]) => [sd * (g_xAt(z, y) - 0.004), y, z]), 0.009, 6), d, g);
    const pos = [], ind = [];
    arc.forEach(([z, y], n) => { pos.push(sd * inner, y, z, sd * (g_xAt(z, y) - 0.012), y, z); if (n) { const a = (n - 1) * 2; ind.push(a, a + 1, a + 3, a, a + 3, a + 2); } });
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); lg.setIndex(ind); lg.computeVertexNormals();
    mesh(lg, d, g);
  }
  return g;
};
function g_doors(mat, sd) {
  const g = g_group(), m = g_body(mat), d = g_dark(mat), id = sd > 0 ? 'solkapilar' : 'sagkapilar';
  mesh(g_geo(id), m, g);
  const seams = [];
  for (const z of [-0.5, -1.27, -2.2]) {
    const yb = g_interp(G_YB, z) + 0.01, yBe = g_interp(G_YBELT, z) - 0.005;
    seams.push(tube(g_seamZ(z, yb, yBe).map(([x, y, zz]) => [sd * x, y, zz]), 0.0025, 4));
  }
  mesh(mergeGeos(seams), mat('#0c0d0f', { roughness: 0.9, kabuk: 0.45 }), g);
  for (const z of [-1.05, -1.95]) {                  // kapı kolları
    const y = g_interp(G_YBELT, z) - 0.07;
    mesh(rbox(0.012, 0.022, 0.12, 0.006, sd * (g_xAt(z, y) + 0.006), y, z), mat('#a9aeb3', { roughness: 0.25, metalness: 0.9, kabuk: 0.4 }), g);
  }
  {                                                  // dikiz aynası
    const z = -0.62, y = g_interp(G_YBELT, z) + 0.05, x = g_xAt(z, g_interp(G_YBELT, z) - 0.01);
    mesh(rbox(0.13, 0.1, 0.06, 0.025, sd * (x + 0.08), y, z), m, g);
    mesh(rbox(0.05, 0.03, 0.04, 0.01, sd * (x + 0.02), y - 0.02, z + 0.005), d, g);
  }
  return g;
}
BUILD.solkapilar = ({ mat }) => g_doors(mat, 1);
BUILD.sagkapilar = ({ mat }) => g_doors(mat, -1);
BUILD.tavan = ({ mat }) => {
  const g = g_group();
  mesh(g_geo('tavan'), g_body(mat), g);
  // torpido üstü ızgara (cam altı) — koyu plastik şerit
  mesh(rbox(1.3, 0.012, 0.06, 0.005, 0, 0.982, -0.47), g_dark(mat), g);
  return g;
};
BUILD.camlar = ({ mat }) => {
  const g = g_group();
  mesh(g_geo('camlar'), mat('#9fb6c4', { roughness: 0.04, metalness: 0.25, kabuk: 0.12 }), g);
  return g;
};
BUILD.bagaj = ({ mat }) => {
  const g = g_group(), m = g_body(mat);
  mesh(g_geo('bagaj'), m, g);
  mesh(rbox(1.2, 0.035, 0.05, 0.012, 0, 0.32, G_ZR + 0.01), g_dark(mat), g);           // arka tampon alt difüzörü
  mesh(rbox(0.52, 0.12, 0.012, 0.01, 0, 0.62, G_ZR - 0.006), mat('#2a2d31', { roughness: 0.7, kabuk: 0.35 }), g); // plaka yeri
  return g;
};
// farlar ve stoplar: deri üstünde ofsetli yama
function g_lampPatch(z0, z1, hOf, sd, out = 0.005) {
  const pos = [], ind = [], NZ = 14, NY = 6;
  for (let i = 0; i <= NZ; i++) for (let j = 0; j <= NY; j++) {
    const z = g_lerp(z0, z1, i / NZ), yBe = g_interp(G_YBELT, z), h = hOf(z), y = yBe - h * (1 - j / NY) - 0.004;
    pos.push(sd * (g_xAt(z, y) + out), y, z);
  }
  for (let i = 0; i < NZ; i++) for (let j = 0; j < NY; j++) {
    const a = i * (NY + 1) + j, b = a + NY + 1;
    if (sd > 0) ind.push(a, b, a + 1, b, b + 1, a + 1); else ind.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals();
  return g;
}
BUILD.farlar = ({ mat }) => {
  const g = g_group();
  const lens = mat('#e3ebf1', { roughness: 0.05, metalness: 0.3, kabuk: 0.35 }), red = mat('#a3202a', { roughness: 0.2, metalness: 0.1, kabuk: 0.45 });
  const amb = mat('#d58a2a', { roughness: 0.3, kabuk: 0.5 });
  for (const sd of [1, -1]) {
    // uzun, geriye kaçan ön far: önde yüksek, arkaya doğru incelir
    mesh(g_lampPatch(0.45, 0.83, z => 0.03 + 0.11 * g_clamp((z - 0.45) / 0.38, 0, 1) ** 1.4, sd), lens, g);
    const z = 0.74, y = g_interp(G_YBELT, z) - 0.06;
    mesh(new THREE.SphereGeometry(0.03, 16, 10).translate(sd * (g_xAt(z, y) - 0.02), y, z), mat('#bfc5ca', { roughness: 0.1, metalness: 0.95, kabuk: 0.6 }), g); // projektör
    mesh(g_lampPatch(-3.6, -3.28, z => 0.13 - 0.05 * g_clamp((-3.28 - z) / 0.32, 0, 1), sd), red, g);
    mesh(g_lampPatch(0.57, 0.62, () => 0.04, sd, 0.006), amb, g);   // sinyal
  }
  return g;
};
// gövde iskeleti: torpido duvarı, amortisör kule tablaları, taban + tünel, tampon kirişleri
BUILD.govdeiskeleti = ({ mat }) => {
  const g = g_group(), m = mat('#4d535a', { roughness: 0.6, metalness: 0.45, kabuk: 0.28 });
  // torpido duvarı (egzoz katalizörünün üstünde biter)
  mesh(box(1.48, 0.64, 0.004, 0, 0.33 + 0.32, -0.41), m, g);
  mesh(box(1.5, 0.004, 0.09, 0, 0.972, -0.45), m, g);                                 // cam altı sacı
  // amortisör kule tablaları (ön amortisör üst noktası); kule duvarı yay, lastik ve triger avarasıyla çakıştığı için çizilmedi
  for (const sd of [1, -1]) {
    const x = sd * 0.58, z = -0.05;
    mesh(latheY([[0.03, 0.834], [0.095, 0.834], [0.095, 0.842], [0.03, 0.842]], 28).translate(x, 0, z), m, g);   // amortisör üst takozunun üstünde
  }
  // taban (kabin) ve egzoz tüneli
  const fl = new THREE.Shape([v2(-0.78, 0.255), v2(-0.3, 0.255), v2(-0.24, 0.36), v2(0.02, 0.36), v2(0.08, 0.255), v2(0.78, 0.255), v2(0.78, 0.259), v2(0.082, 0.259),
    v2(0.024, 0.364), v2(-0.244, 0.364), v2(-0.304, 0.259), v2(-0.78, 0.259)]);
  const fg = new THREE.ExtrudeGeometry(fl, { depth: 1.43, bevelEnabled: false }); fg.translate(0, 0, -1.85); mesh(fg, m, g);
  // ön ve arka tampon kirişleri
  mesh(rbox(1.25, 0.1, 0.06, 0.015, 0, 0.43, 0.925), m, g);
  for (const sd of [1, -1]) mesh(rbox(0.07, 0.09, 0.14, 0.01, sd * 0.56, 0.43, 0.83), m, g);
  mesh(rbox(1.2, 0.1, 0.06, 0.015, 0, 0.47, -3.52), m, g);
  return g;
};
// ================= /KAPORTA =================
