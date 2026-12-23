// Kaporta — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { BUILD, C, box, latheY, mergeGeos, mesh, rbox, tube, v2 } from './ortak.js';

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
const G_SEGOF = []; 
G_N.forEach((n, s) => { for (let i = 0; i < n; i++) G_SEGOF.push(s); }); 
G_SEGOF.push(5);
const G_SOF = []; 
G_N.forEach(n => { for (let i = 0; i < n; i++) G_SOF.push(i / n); }); 
G_SOF.push(1);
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
