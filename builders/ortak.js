// 407 2.0 HDi (DW10BTED4 / RHR) — parça şekil üreticileri.
// Birim metre. Motor çerçevesi: orijin krank ekseni ortası, +X krank boyunca şanzıman
// tarafına (1. silindir bu uçta), +Y yukarı, +Z aracın önüne (emme önde, egzoz arkada).
// Ortak sabitler, yardımcılar ve BUILD kaydı. Sistem dosyaları buradan içe aktarır.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ---- sabitler (kaynaklı olanlar yorumda) ----
export const deck = 0.2355;                       // krank ekseninden blok tablasına: 145 + 44 + 46,5 (yaklaşık)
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
export const PI = Math.PI, TAU = PI * 2;
export const v2 = (x, y) => new THREE.Vector2(x, y);
// ---- vites (ikinci gece): S.vites = 'P' | 'R' | 'N' | 'D' | '1'..'4' (1–4: kol M konumunda, sıralı +/−) ----
// Kabindeki kol ve şanzıman seçici kolu yalnız kol konumunu (0 P, 1 R, 2 N, 3 D, 4 M) bilir. Eski sayısal değer (0–4) de okunur.
export const VITESLER = ['P', 'R', 'N', 'D', '1', '2', '3', '4'];
export function kolKonumu(S) {
  const v = S && S.vites;
  if (typeof v === 'number' && Number.isFinite(v)) return Math.max(0, Math.min(4, Math.round(v)));
  const i = VITESLER.indexOf(String(v ?? 'P'));
  return i < 0 ? 0 : Math.min(i, 4);
}

// ---- yardımcılar ----
// (z, y) düzleminde çizilen şekli X boyunca uzatır: x0 → x0 + depth
export function shapeZY(pts, holes = []) {
  const s = new THREE.Shape(pts.map(([z, y]) => v2(-z, y)));
  for (const h of holes) s.holes.push(h);
  return s;
}
export function holeZY(z, y, r) { const p = new THREE.Path(); p.absarc(-z, y, r, 0, TAU, true); return p; }
export function extX(shape, x0, depth, bevel = 0, curve = 12) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, curveSegments: curve, bevelEnabled: bevel > 0,
    bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2 });
  g.rotateY(PI / 2); g.translate(x0, 0, 0); return g;
}
// (x, z) düzleminde çizilen şekli Y boyunca uzatır: y0 → y0 + depth
export function shapeXZ(pts, holes = []) {
  const s = new THREE.Shape(pts.map(([x, z]) => v2(x, -z)));
  for (const h of holes) s.holes.push(h);
  return s;
}
export function holeXZ(x, z, r) { const p = new THREE.Path(); p.absarc(x, -z, r, 0, TAU, true); return p; }
export function extY(shape, y0, depth, bevel = 0) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, curveSegments: 24, bevelEnabled: bevel > 0,
    bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2 });
  g.rotateX(-PI / 2); g.translate(0, y0, 0); return g;
}
// (x, y) düzleminde çizilen şekli Z boyunca uzatır
export function extZ(pts, z0, depth, bevel = 0) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => v2(x, y))),
    { depth, curveSegments: 8, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2 });
  g.translate(0, 0, z0); return g;
}
// eksen etrafında döndürme: noktalar [yarıçap, eksen yönü konum]
export function latheY(pts, seg = 48) { return new THREE.LatheGeometry(pts.map(([r, y]) => v2(r, y)), seg); }
export function latheX(pts, seg = 48) { const g = latheY(pts, seg); g.rotateZ(-PI / 2); return g; }
export function cylX(r, x0, x1, seg = 32) {
  const g = new THREE.CylinderGeometry(r, r, Math.abs(x1 - x0), seg); g.rotateZ(-PI / 2);
  g.translate((x0 + x1) / 2, 0, 0); return g;
}
export function cylZ(r, z0, z1, seg = 24) { const g = new THREE.CylinderGeometry(r, r, z1 - z0, seg); g.rotateX(PI / 2); g.translate(0, 0, (z0 + z1) / 2); return g; }
export function cylY(r, y0, y1, seg = 24) {
  const g = new THREE.CylinderGeometry(r, r, Math.abs(y1 - y0), seg); g.translate(0, (y0 + y1) / 2, 0); return g;
}
export function box(sx, sy, sz, x, y, z) { const g = new THREE.BoxGeometry(sx, sy, sz); g.translate(x, y, z); return g; }
export function mesh(geo, mat, parent) { const m = new THREE.Mesh(geo, mat); if (parent) parent.add(m); return m; }

// dişli ana hattı (XY düzleminde, merkez 0)
export function gearShape(teeth, rRoot, rTip, holes = [], skip = 0) {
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
export function circHole(x, y, r) { const p = new THREE.Path(); p.absarc(x, y, r, 0, TAU, true); return p; }
// dişli: X ekseni boyunca kalınlık, merkez (y, z)
export function gearX(teeth, rRoot, rTip, x0, width, holes = [], skip = 0) {
  const g = new THREE.ExtrudeGeometry(gearShape(teeth, rRoot, rTip, holes, skip),
    { depth: width, bevelEnabled: false, curveSegments: 6 });
  g.translate(0, 0, -width / 2); g.rotateY(PI / 2); g.translate(x0, 0, 0); return g;
}

// noktalar kümesinin dışbükey zarfı
export function hull(points) {
  const p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
export const circlePts = (u, v, r, n = 24, a0 = 0, a1 = TAU) =>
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
export function ribbon(path, x0, width, inner, outer) {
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
export const rp = t => t * C.belt / TAU;                     // diş sayısından hatve yarıçapı
export const PULLEYS = {
  krankdisli: { u: 0, v: 0, r: rp(21) },               // 21 diş (0513 A9)
  pompadisli: { u: 0.150, v: 0.168, r: rp(22) },        // temsili
  gergi:      { u: 0.072, v: 0.322, r: 0.030 },         // Ø60
  kamdisli:   { u: C.camZex, v: C.camY, r: rp(42) },    // 42 diş (0805 E7)
  avara:      { u: -0.106, v: 0.238, r: 0.030 },        // Ø60
  supompasi:  { u: -0.090, v: 0.100, r: rp(19) },       // temsili
};
// supap olayları (krank derecesi, en yüksek kalkış): emme ÜÖN'den 110° sonra, egzoz 110° önce
export function valveEvent(cyl, kind) { const f = C.firing[cyl]; return kind === 'in' ? f + 470 : f + 250; }

// ---- üreticiler: her biri (ctx) => Object3D; ctx.mat(renk, seçenek) parçaya kayıtlı malzeme verir ----
export const BUILD = {};

// Flanşlı altı köşe başlı cıvata (baş +Y, gövde aşağı): pullu flanş, pahlı baş, gövdenin alt %40'ında diş (zikzak profil).
export function a_boltGeo(rHead, rShank, len, threadFrac = 0.4) {
  const hh = rHead * 0.85;
  const head = new THREE.CylinderGeometry(rHead * 0.93, rHead, hh, 6); head.translate(0, 0.0012 + hh / 2, 0);
  const fl = new THREE.CylinderGeometry(rHead * 1.3, rHead * 1.3, 0.0012, 20); fl.translate(0, 0.0006, 0);
  const tl = len * threadFrac, p = Math.max(0.0012, rShank * 0.25), prof = [[0, -len], [rShank * 0.8, -len]];
  for (let y = -len + p / 2, k = 0; y < -len + tl; y += p / 2, k++) prof.push([k % 2 ? rShank * 0.86 : rShank, y]);
  prof.push([rShank, -len + tl], [rShank, 0], [0, 0]);
  const sh = latheY(prof, 10);
  return mergeGeos([head, fl, sh]);
}
// cıvata: altı köşe baş (yukarı +Y) + gövde aşağı
export function boltGeo(rHead, rShank, len) {
  const head = new THREE.CylinderGeometry(rHead, rHead, rHead * 0.9, 6); head.translate(0, rHead * 0.45, 0);
  const sh = new THREE.CylinderGeometry(rShank, rShank, len, 12); sh.translate(0, -len / 2, 0);
  const wash = new THREE.CylinderGeometry(rHead * 1.25, rHead * 1.25, 0.0015, 18); wash.translate(0, 0.0007, 0);
  return mergeGeos([head, sh, wash]);
}
export function mergeGeos(list) {
  // basit birleştirme (aynı öznitelikler)
  const geos = list.map(g => g.index ? g.toNonIndexed() : g);
  const pos = [], nor = [];
  for (const g of geos) { pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return out;
}
// krank açısına göre piston pimi yüksekliği ve biyel açısı
export function slider(th) {
  const s = Math.sin(th), c = Math.cos(th);
  const yp = C.R * c + Math.sqrt(C.L * C.L - (C.R * s) ** 2);
  return { yp, pinY: C.R * c, pinZ: C.R * s, ang: Math.atan2(-C.R * s, yp - C.R * c) };
}
export const cylTheta = (th, i) => th + ([0, PI, PI, 0][i]);
export function placeRod(o, th, x) {
  const k = slider(th);
  o.position.set(x, k.pinY, k.pinZ);
  o.rotation.x = k.ang;
}

// ---- supap mekanizması ----
export const VALVES = [], VZ = 0.0145;   // { x, z, kind, cyl, ev }
C.cylX.forEach((x, cyl) => {
  for (const dx of [-0.0165, 0.0165]) {
    VALVES.push({ x: x + dx, z: VZ, kind: 'in', cyl, ev: valveEvent(cyl, 'in') });
    VALVES.push({ x: x + dx, z: -VZ, kind: 'ex', cyl, ev: valveEvent(cyl, 'ex') });
  }
});
export function roller(key, color) {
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

// ---- grup B ortak yardımcılar (katalogdan detaylandırma, v3.5) ----
export const b_Y = new THREE.Vector3(0, 1, 0), b_Z = new THREE.Vector3(0, 0, 1);
export function b_merge(list) {                                   // büyük dizilerde güvenli birleştirme (yalnız konum + normal)
  const geos = list.map(g => g.index ? g.toNonIndexed() : g);
  let n = 0; for (const g of geos) n += g.attributes.position.array.length;
  const pos = new Float32Array(n), nor = new Float32Array(n); let o = 0;
  for (const g of geos) { pos.set(g.attributes.position.array, o); nor.set(g.attributes.normal.array, o); o += g.attributes.position.array.length; }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return out;
}
export function b_at(geo, p, dir, from = b_Y) {                   // geometriyi 'from' ekseni 'dir' yönüne bakacak şekilde p'ye koy
  geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(from, V(...dir).normalize())); geo.translate(p[0], p[1], p[2]); return geo;
}
export const b_curve = pts => new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal');   // tube() ile aynı eğri
export function b_ringsOn(pts, ts, r, rr) {                       // eğri üzerinde t konumlarında halka (kelepçe/körük)
  const c = b_curve(pts), out = [];
  for (const t of ts) { const p = c.getPointAt(t), d = c.getTangentAt(t); out.push(b_at(new THREE.TorusGeometry(r, rr, 6, 28), [p.x, p.y, p.z], [d.x, d.y, d.z], b_Z)); }
  return b_merge(out);
}
export function b_clampsOn(pts, ts, r, w = 0.009) {               // hortum kelepçesi: bant + vida yuvası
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
export function b_hexAt(p, dir, r, h) { return b_at(new THREE.CylinderGeometry(r, r, h, 6), p, dir); }

// İkinci dalga: hava/turbo, egzoz/FAP, EGR, yakıt (konumlar temsili)
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function tube(pts, r, rs = 12) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal');
  return new THREE.TubeGeometry(c, Math.max(24, pts.length * 14), r, rs, false);
}
// iki nokta arasında döndürülmüş kap (katalizör, soğutucu)
export function canBetween(p0, p1, r, neck, ribs = 0) {
  const a = V(...p0), b = V(...p1), L = a.distanceTo(b);
  const pts = [[0, 0], [neck, 0], [neck, 0.015], [r, Math.min(0.05, L * 0.2)]];
  if (ribs) for (let i = 1; i <= ribs; i++) { const y = L * i / (ribs + 1); pts.push([r, y - 0.004], [r + 0.003, y - 0.002], [r + 0.003, y + 0.002], [r, y + 0.004]); }
  pts.push([r, L - Math.min(0.05, L * 0.2)], [neck, L - 0.015], [neck, L], [0, L]);
  const g = latheY(pts, 36);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()));
  g.translate(a.x, a.y, a.z); return g;
}
export function rbox(sx, sy, sz, r, x, y, z) { const g = new RoundedBoxGeometry(sx, sy, sz, 3, r); g.translate(x, y, z); return g; }
// salyangoz gövde: (z, y) düzleminde spiral + teğet ağız, X boyunca kalınlık w; merkez (0,0)
export function volute(r0, r1, bore, w, L, mirror) {
  const pts = [], a0 = 0.25, rr = t => r0 + (r1 - r0) * t / TAU;
  for (let i = 0; i <= 64; i++) { const t = a0 + (TAU - a0) * i / 64; pts.push([rr(t) * Math.cos(t), rr(t) * Math.sin(t)]); }
  const rL = rr(a0) * Math.cos(a0);
  pts.push([r1, L], [rL, L]);
  const m = mirror ? -1 : 1;
  const s = new THREE.Shape(pts.map(([x, y]) => v2(m * x, y)));
  s.holes.push(circHole(0, 0, bore));
  return extX(s, -w / 2, w, 0.006);
}
export const TB = { x: 0.06, y: 0.185, z: -0.245 };     // turbo yatak gövdesi ortası x≈0.07 (temsili)
// M3 (araç fotoğrafı, üstten): dozaj kelebeği emme manifoldu boynunun altında, önde ortada; dik eksenli (hava aşağıdan girer,
//     yukarı boyna çıkar). Nokta = kelebek gövdesinin merkezi. İçe aktaranlar: akis.js, govde.js (boyun), egr.js (EGR borusu), hava.js.
export const DOSER = [0.045, 0.39, 0.178];
export const FLOOR = -0.22;                              // araç tabanı (motor çerçevesinde, temsili)

// Salyangoz: (z, y) düzleminde büyüyen spiral boyunca dairesel kesit + teğet ağız. dir: +1 saat yönü tersi, -1 saat yönü.
// tEnd: ağzın başladığı açı; Rc0→Rc1 merkez yarıçapı, rs0→rs1 kesit yarıçapı, L: teğet ağız boyu.
export function scrollGeo(Rc0, Rc1, rs0, rs1, tEnd, dir, L, sweep = 5.7, n = 72, m = 20) {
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
export function earsX(r, n, rEar, x0, x1, a0 = 0) {                  // yuvarlak flanş + cıvata kulakları (X eksenli)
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

// ---- egzoz ----
export const PORT_Y = C.headBot + 0.055, COLL = [0.025, 0.255, -0.195];

// Üçüncü dalga: soğutma, yağlama, aksesuar kayışı, elektrik, şanzıman ve aktarma (konumlar temsili)
export const AXLE = { y: 0.326 - 0.42, z: -0.16 };   // 205/60 R16 yarıçapı 326 mm       // ön aks (tekerlek merkezi) motor çerçevesinde
export const HUB = { L: 0.86, R: -0.70 };
export const RAD = { x: -0.05, y: -0.02, z: 0.56 };
export const ACC = { krank: [0, 0, 0.072], komp: [0.22, -0.15, 0.055], alt: [0.27, 0.12, 0.028], gergi: [0.10, 0.13, 0.035] };
// birleşik geometri (büyük diziler için döngüyle)
export function c_merge(list) {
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

// Tekerlek: 205/60 R16 (Ø 652 mm), jant 6,5J16 ET44 (katalog D2F554A20A / A01A). Ön iz ≈ 1,56 m (HUB).
// Konum ve şekiller temsili; numaralar D2F550B03A, D2F550A30A, D2F552A30A, D2F550C01A çizimlerinden.
export const TYRE = { r: 0.326, rim: 0.2032, w: 0.205, rimW: 0.165, et: 0.044 };
export const SIDES = [[HUB.L, 1], [HUB.R, -1]];            // [tekerlek merkezi x, dışa doğru işaret]
export const WY = AXLE.y, WZ = AXLE.z;
export const c_KN = 0.06;   // porya gövdesi / rotil düzlemi: tekerlek merkezinin bu kadar içinde (diskin arkasında)
// ---- Direksiyon dönüşü (s_): kremayer stroku → iki tekerleğin açısı. Rot boyu sabit kalacak şekilde her taraf ayrı çözülür,
// böylece iç tekerlek daha çok döner (Ackermann geometriden kendiliğinden çıkar). Pim ekseni dikey kabul edildi: alt rotil ile
// üst mafsalın ortak ekseni (x = tekerlek merkezi − c_KN, z = aks). S.steer: −1…1, artı = sola.
export const S_STROKE = 0.087;                                             // kremayer yarım stroku (174 mm / 2)
export const s_kp = s => [(s > 0 ? HUB.L : HUB.R) - s * c_KN, WZ];         // pim ekseni (x, z)
export function s_rotKP(p, s, a) {                                          // p'yi s tarafının pim ekseni etrafında a kadar döndür
  const [kx, kz] = s_kp(s), dx = p[0] - kx, dz = p[2] - kz, c = Math.cos(a), n = Math.sin(a);
  return [kx + dx * c + dz * n, p[1], kz - dx * n + dz * c];
}
export function s_link(s) {                                                 // rot: iç bilya (kremayerde) ↔ rot başı (porya gözünde)
  const xc = s > 0 ? HUB.L : HUB.R, e = [xc - s * 0.065, WY - 0.03, WZ - 0.165];
  return { I: [s > 0 ? 0.47 : -0.31, -0.14, -0.296], E: [e[0], e[1] + 0.034, e[2]] };   // D_IN / D_RK ile aynı
}
export const s_dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const s_cache = { v: NaN, d: 0, a: { 1: 0, '-1': 0 } };
export function s_state(S) {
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

// Konumlar temsili (sol direksiyon: sürücü tarafı = +X). Torpido duvarı z = F_FW varsayıldı.
export const F_FW = -0.56;                                        // torpido duvarı (motorun arkası)

// Arka takım (çok kollu): travers + arka viraj demiri (D2F551A26A, OPR 10940 öncesi), kollar (D2F551A60A),
// arka porya ve göbek (D2F551G01A), helezon yay (D2F551A26A/12), amortisör (D2F552C01A), arka disk-kaliper (D2F442E01A),
// el freni (D2F447A01A). Arka aks: araçta z −2,725 → motor çerçevesinde −2,885; arka iz ≈ 1,51 m. Konum ve şekiller temsili.
export const R_CX = 0.08, R_TR = 0.755;                                   // araç ekseni (motor çerçevesinde x), yarım iz
export const RZ = AXLE.z - 2.725, RY = AXLE.y;
export const R_SIDES = [[R_CX + R_TR, 1], [R_CX - R_TR, -1]];             // [tekerlek merkezi x, dışa doğru işaret]
export const R_ET = TYRE.et;
export const r_face = (xc, s) => xc + s * R_ET;                           // göbek (jant oturma) yüzeyi
export const r_xd = (xc, s) => r_face(xc, s) - s * 0.03;                  // disk sürtünme halkası ortası
export const R_CAL = 0.95;                                                 // kaliper açısı (+Y'den arkaya, rad)
// kaliper yerel çerçevesi: (x, radyal, teğet) → motor çerçevesi
export const r_cal = (p) => [p[0], RY + p[1] * Math.cos(R_CAL) + p[2] * Math.sin(R_CAL), RZ - p[1] * Math.sin(R_CAL) + p[2] * Math.cos(R_CAL)];
