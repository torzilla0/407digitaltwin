// Kaporta — Peugeot 407 sedan (ilk kasa, 2004–2008) gövdesi. Parça şekil üreticileri (BUILD.<id>).
// Ölçü tablosu ve kaynakları: docs/kaporta_olculer.md (resmî ölçü çizimi + fotoğraflardan ölçüldü).
// Hepsi araç çerçevesinde kurulur (zemin y=0, ön aks z=0, +Z ön, +X sol) ve motor çerçevesine G_OFF ile taşınır.
// Yöntem: kesit taraması (loft) tek deri; paneller (kapı, kaput, çamurluk…) deri hücrelerinin kesin kırpılmasıyla
// ayrılır, aralarında ~4 mm boşluk ve içe dönük koyu kenar vardır. Kemerler gerçek daire kesimi. Logo/amblem yok.
import * as THREE from 'three';
import { BUILD, latheY, mesh, rbox, tube } from './ortak.js';

const G_OFF = [0.08, -0.42, -0.16];
const G_ZF = 1.029, G_ZR = -3.647;
const G_GAP = 0.0022;                                  // panel aralığının yarısı (toplam ≈ 4,4 mm)
const G_AY = 0.335, G_AR = 0.39, G_RZ = -2.725;        // kemer merkezi yüksekliği, kemer yarıçapı, arka aks z
const G_DB = -1.52, G_YDB = 0.285;                     // ön/arka kapı ayrımı, kapı alt kenarı
const G_DT = 0.05;                                     // kapı kalınlığı (iç döşeme ve kenar derinliği)
const G_HINGE = [0, 0.925, -0.235], G_OPEN = -0.84;    // kaput menteşe ekseni (x yönünde) ve tam açıklık (~48°)
const G_DOOR_A = 65 * Math.PI / 180, G_BOOT_A = 70 * Math.PI / 180;   // kapı ve bagaj tam açıklığı (Faz 1.5)
// açıklık durumu S.kapi[id] (0 kapalı … 1 açık, kapilar.js yumuşatır). Yoksa: kapılar/bagaj kapalı, kaput açık.
const g_kapiK = (S, id) => { const v = S && S.kapi ? S.kapi[id] : undefined; return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : (id === 'kaput' ? 1 : 0); };

// ---- ölçü tabloları [z, değer] (araç çerçevesi, metre) — kaynak: docs/kaporta_olculer.md ----
const G_T = {
  top: [[1.029, 0.52], [1.02, 0.585], [1.00, 0.615], [0.98, 0.640], [0.95, 0.665], [0.92, 0.688], [0.88, 0.712], [0.83, 0.733],
    [0.78, 0.753], [0.68, 0.786], [0.58, 0.814], [0.48, 0.842], [0.38, 0.866], [0.28, 0.889], [0.18, 0.911], [0.08, 0.932], [0.0, 0.946],
    [-0.10, 0.957], [-0.18, 0.966], [-0.24, 0.984], [-0.32, 1.020], [-0.42, 1.068], [-0.52, 1.116], [-0.62, 1.163], [-0.72, 1.206],
    [-0.82, 1.246], [-0.92, 1.286], [-1.02, 1.323], [-1.12, 1.355], [-1.22, 1.383], [-1.32, 1.406], [-1.42, 1.422], [-1.52, 1.433],
    [-1.62, 1.440], [-1.72, 1.445], [-1.82, 1.447], [-1.92, 1.444], [-2.02, 1.436], [-2.12, 1.423], [-2.22, 1.408], [-2.32, 1.389],
    [-2.42, 1.366], [-2.52, 1.341], [-2.62, 1.311], [-2.72, 1.275], [-2.82, 1.232], [-2.92, 1.185], [-2.98, 1.150], [-3.03, 1.118],
    [-3.08, 1.097], [-3.15, 1.083], [-3.25, 1.064], [-3.35, 1.046], [-3.42, 1.037], [-3.47, 1.031], [-3.50, 1.018], [-3.53, 0.985],
    [-3.56, 0.90], [-3.59, 0.80], [-3.62, 0.70], [-3.647, 0.60]],
  belt: [[1.029, 0.50], [1.00, 0.60], [0.97, 0.655], [0.93, 0.700], [0.86, 0.742], [0.75, 0.775], [0.60, 0.808], [0.45, 0.828],
    [0.38, 0.836], [0.20, 0.856], [0.0, 0.878], [-0.20, 0.900], [-0.42, 0.928], [-0.60, 0.946], [-0.80, 0.961], [-1.00, 0.973],
    [-1.50, 0.993], [-2.00, 1.003], [-2.50, 1.008], [-3.00, 1.007], [-3.30, 1.003], [-3.45, 1.000], [-3.50, 0.985], [-3.53, 0.96],
    [-3.56, 0.89], [-3.59, 0.79], [-3.62, 0.69], [-3.647, 0.59]],
  low: [[1.029, 0.31], [1.015, 0.265], [1.00, 0.243], [0.97, 0.222], [0.92, 0.205], [0.85, 0.197], [0.60, 0.195], [0.45, 0.197],
    [0.38, 0.20], [0.0, 0.19], [-0.30, 0.165], [-0.42, 0.158], [-1.40, 0.155], [-2.30, 0.158], [-2.45, 0.17], [-2.80, 0.24],
    [-3.05, 0.28], [-3.15, 0.262], [-3.30, 0.265], [-3.42, 0.285], [-3.50, 0.31], [-3.57, 0.35], [-3.62, 0.40], [-3.647, 0.46]],
  mid: [[1.029, 0.42], [0.95, 0.46], [0.60, 0.50], [0.0, 0.52], [-1.50, 0.52], [-3.00, 0.58], [-3.40, 0.60], [-3.647, 0.56]],
  w: [[1.029, 0.26], [1.02, 0.36], [1.00, 0.44], [0.98, 0.52], [0.96, 0.58], [0.93, 0.64], [0.90, 0.69], [0.86, 0.73], [0.83, 0.755],
    [0.80, 0.78], [0.76, 0.80], [0.73, 0.818], [0.70, 0.83], [0.66, 0.84], [0.60, 0.847], [0.53, 0.857], [0.46, 0.867], [0.33, 0.888],
    [0.15, 0.902], [0.0, 0.9055], [-2.90, 0.9055], [-3.05, 0.899], [-3.15, 0.892], [-3.22, 0.884], [-3.29, 0.877], [-3.36, 0.862],
    [-3.42, 0.842], [-3.49, 0.814], [-3.555, 0.770], [-3.59, 0.727], [-3.62, 0.62], [-3.647, 0.44]],
  wbi: [[1.029, 0.02], [0.95, 0.04], [0.60, 0.05], [0.0, 0.055], [-0.42, 0.058], [-1.50, 0.060], [-3.00, 0.062], [-3.45, 0.06], [-3.647, 0.03]],
  wr: [[-0.10, 0.80], [-0.30, 0.79], [-0.42, 0.775], [-0.60, 0.752], [-0.80, 0.725], [-1.00, 0.695], [-1.15, 0.672], [-1.30, 0.660],
    [-1.50, 0.655], [-2.00, 0.655], [-2.25, 0.660], [-2.45, 0.672], [-2.65, 0.695], [-2.85, 0.722], [-3.00, 0.745], [-3.10, 0.76]],
  rail: [[-0.10, 0.915], [-0.25, 0.935], [-0.42, 0.958], [-0.60, 1.090], [-0.80, 1.205], [-1.00, 1.300], [-1.20, 1.364], [-1.35, 1.392],
    [-1.50, 1.405], [-1.80, 1.412], [-2.10, 1.400], [-2.30, 1.380], [-2.45, 1.350], [-2.60, 1.300], [-2.75, 1.240], [-2.90, 1.168],
    [-3.00, 1.115], [-3.06, 1.075], [-3.12, 1.045]],
  kg: [[-0.08, 0], [-0.22, 1], [-3.02, 1], [-3.14, 0]],               // 0: kaput/bagaj tümseği, 1: kabin (cam evi)
  lampLow: [[1.03, 0.648], [0.97, 0.64], [0.93, 0.622], [0.88, 0.642], [0.80, 0.676], [0.70, 0.708], [0.60, 0.740], [0.50, 0.774],
    [0.42, 0.803], [0.36, 0.835]],
};
// kaputun ön kenarı (üstten bakışta V): [|x|, z]
const G_HOODF = [[0, 0.80], [0.20, 0.795], [0.35, 0.78], [0.50, 0.755], [0.60, 0.73], [0.66, 0.70], [0.72, 0.62], [0.78, 0.52], [0.83, 0.40], [0.87, 0.30], [0.95, 0.0]];

// ---- yardımcılar ----
const g_clamp = (v, a, b) => Math.max(a, Math.min(b, v)), g_lerp = (a, b, k) => a + (b - a) * k;
const g_ss = (a, b, v) => { const t = g_clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function g_pchip(tab) {                                // tekdüze kübik ara değer (Fritsch–Carlson), taşma yapmaz
  const t = tab.slice().sort((a, b) => a[0] - b[0]), n = t.length, X = t.map(p => p[0]), Y = t.map(p => p[1]);
  const h = [], d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) { h.push(X[i + 1] - X[i]); d.push((Y[i + 1] - Y[i]) / h[i]); }
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); }
  }
  return z => {
    if (z <= X[0]) return Y[0];
    if (z >= X[n - 1]) return Y[n - 1];
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) { const md = (lo + hi) >> 1; if (X[md] <= z) lo = md; else hi = md; }
    const hh = h[lo], s = (z - X[lo]) / hh, s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * Y[lo] + (s3 - 2 * s2 + s) * hh * m[lo] + (-2 * s3 + 3 * s2) * Y[lo + 1] + (s3 - s2) * hh * m[lo + 1];
  };
}
function g_plin(tab) {                                 // parça parça doğrusal [x, v]
  return x => {
    if (x <= tab[0][0]) return tab[0][1];
    for (let i = 1; i < tab.length; i++) if (x <= tab[i][0]) { const [a, va] = tab[i - 1], [b, vb] = tab[i]; return va + (vb - va) * (x - a) / (b - a); }
    return tab[tab.length - 1][1];
  };
}
const gYT = g_pchip(G_T.top), gYB0 = g_pchip(G_T.belt), gYL0 = g_pchip(G_T.low), gYM = g_pchip(G_T.mid), gW = g_pchip(G_T.w);
const gWBI = g_pchip(G_T.wbi), gWR = g_pchip(G_T.wr), gYR = g_pchip(G_T.rail), gKG = g_pchip(G_T.kg), gLampLow = g_pchip(G_T.lampLow);
const gHoodF = g_plin(G_HOODF);
const gYB = z => Math.min(gYB0(z), gYT(z) - 0.003);   // bel çizgisi (cam alt kenarı / kapı üstü)
const gWb = z => gW(z) - gWBI(z);
const gHoodR = x => -0.215 - 0.02 * (x / 0.8) ** 2;   // kaput arka kenarı
const gWsLow = x => -0.265 - 0.15 * (x / 0.75) ** 2;  // ön cam alt kenarı
const gWsTop = x => -1.07 + 0.06 * (x / 0.65) ** 2;   // ön cam üst kenarı
const gBlTop = x => -2.45 - 0.04 * (x / 0.6) ** 2;    // arka cam üst kenarı
const gBlBase = x => -3.025 + 0.03 * (x / 0.65) ** 2; // arka cam alt kenarı
const gBootF = x => gBlBase(x) - 0.012;               // bagaj kapağı ön kenarı
const gDF = y => -0.42 + 0.03 * (y - 0.30);           // ön kapı ön kenarı
const gDR = y => -2.53 + 0.20 * (1.0 - y);            // arka kapı arka kenarı (altta kemere göre kesilir)
const gBpF = y => -1.48 - 0.25 * (y - 1.0), gBpR = y => -1.665 - 0.25 * (y - 1.0);   // B direği siyah kaplaması
const gDloR = y => -2.45 + 1.5 * Math.max(0, y - 1.15) ** 2;                         // arka kapı camı arka kenarı
const gBumpF = y => 0.36 + 0.38 * Math.max(0, y - 0.40);                             // ön tampon / çamurluk ayrımı
const gBumpR = y => -3.10 - 0.50 * Math.max(0, y - 0.40);                            // arka tampon / arka çamurluk ayrımı
const gTlLow = z => 1.0 - Math.max(0, -3.27 - z) * 0.65;                             // stop lambası alt kenarı
const gBootX = (y, z) => 0.50 + (gWb(z) - 0.012 - 0.50) * g_ss(0.975, 1.0, y);       // bagaj kapağı yarı genişliği
function g_intakeF(ax, y) {                                                           // "kedi ağzı" ön hava girişi (trapez, yuvarlak köşe)
  const yb = 0.378 + 0.03 * (ax / 0.45) ** 2, yt = 0.568 - 0.01 * (ax / 0.5) ** 2;
  const hw = 0.41 + 0.12 * g_clamp((y - 0.378) / 0.19, 0, 1), u = ax / hw, v = (y - (yb + yt) / 2) / ((yt - yb) / 2);
  return (1 - Math.pow(Math.pow(u, 9) + Math.pow(Math.abs(v), 9), 1 / 9)) * 0.09;
}
const g_slotF = (ax, y) => (1 - Math.pow(Math.pow(ax / 0.21, 8) + Math.pow(Math.abs(y - 0.703) / 0.012, 8), 1 / 8)) * 0.012;

// ---- kesit: yarım kesit (x ≥ 0), alt iç dudaktan tavan ortasına ----
const G_NSEG = [2, 3, 5, 9, 2, 10, 4, 9];
const G_J5 = 21, G_M = 45;                            // bel noktasının indisi, kesit nokta sayısı
const G_SEGJ = []; G_NSEG.forEach((n, s) => { for (let i = 0; i < n; i++) G_SEGJ.push(s); }); G_SEGJ.push(7);
function g_cr(K, N) {                                 // merkezcil Catmull-Rom; her bölüm N[s] eşit adım
  const P = [[2 * K[0][0] - K[1][0], 2 * K[0][1] - K[1][1]], ...K, [2 * K[K.length - 1][0] - K[K.length - 2][0], 2 * K[K.length - 1][1] - K[K.length - 2][1]]];
  const out = [], dd = (a, b) => Math.max(1e-5, Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])));
  for (let s = 0; s < K.length - 1; s++) {
    const p0 = P[s], p1 = P[s + 1], p2 = P[s + 2], p3 = P[s + 3], t01 = dd(p0, p1), t12 = dd(p1, p2), t23 = dd(p2, p3);
    const m1 = [0, 1].map(c => t12 * ((p1[c] - p0[c]) / t01 - (p2[c] - p0[c]) / (t01 + t12) + (p2[c] - p1[c]) / t12));
    const m2 = [0, 1].map(c => t12 * ((p2[c] - p1[c]) / t12 - (p3[c] - p1[c]) / (t12 + t23) + (p3[c] - p2[c]) / t23));
    for (let i = 0; i < N[s]; i++) {
      const u = i / N[s], u2 = u * u, u3 = u2 * u, a = 2 * u3 - 3 * u2 + 1, b = u3 - 2 * u2 + u, c = -2 * u3 + 3 * u2, d = u3 - u2;
      out.push([a * p1[0] + b * m1[0] + c * p2[0] + d * m2[0], a * p1[1] + b * m1[1] + c * p2[1] + d * m2[1]]);
    }
  }
  out.push(K[K.length - 1].slice());
  return out;
}
function g_sec(z) {
  const W = gW(z), yT = gYT(z), yL = Math.min(gYL0(z), yT - 0.05), yBe = gYB(z);
  const yM = g_clamp(gYM(z), yL + 0.04, yBe - 0.03), s = Math.min(1, W / 0.55), Wb = gWb(z);
  // omuz noktası W'nin 2,2 cm içinde: kesitin en geniş yeri tam W olur (Faz 1.6 kontrolünde eğri 0,9 cm dışa taşıyordu)
  const K = [[W - 0.13 * s, yL + 0.03], [W - 0.035 * s, yL], [W - 0.009 * s, yL + 0.45 * (yM - yL)], [W, yM],
    [W - 0.022 * s, yBe - Math.min(0.045, 0.4 * (yBe - yM))], [Wb, yBe]];
  const h = yT - yBe, k = gKG(z);
  const yR = g_clamp(gYR(z), yBe + 0.004, yT - 0.012), Wr = Math.min(gWR(z), Wb - 0.01);
  const c6 = [0.62 * Wb, yT - 0.36 * h], c7 = [0.30 * Wb, yT - 0.085 * h];
  const g6 = [Wr, yR], g7 = [Math.max(0.05, Wr - 0.12), yT - 0.012 * Math.min(1, h / 0.1)];
  K.push([g_lerp(c6[0], g6[0], k), g_lerp(c6[1], g6[1], k)], [g_lerp(c7[0], g7[0], k), g_lerp(c7[1], g7[1], k)], [0, yT]);
  return { pts: g_cr(K, G_NSEG), W, Wb, yT, yBe, yL };
}
// yan yüzeyin y yüksekliğindeki x'i (x ≥ 0 tarafı)
function g_skinX(z, y, sec) {
  const p = (sec || g_sec(z)).pts;
  for (let j = 1; j < G_J5; j++) {
    const [x0, y0] = p[j], [x1, y1] = p[j + 1];
    if ((y - y0) * (y - y1) <= 0 && y1 !== y0) return x0 + (x1 - x0) * (y - y0) / (y1 - y0);
  }
  return y < p[1][1] ? p[1][0] : p[G_J5][0];
}
// üst yüzeyin (kaput, cam, tavan, bagaj) |x| konumundaki y'si
function g_topY(z, x) {
  const p = g_sec(z).pts, ax = Math.abs(x);
  for (let j = G_J5; j < G_M - 1; j++) {
    const [x0, y0] = p[j], [x1, y1] = p[j + 1];
    if ((ax - x0) * (ax - x1) <= 0 && x1 !== x0) return y0 + (y1 - y0) * (ax - x0) / (x1 - x0);
  }
  return p[G_M - 1][1];
}
function g_inside(z, x, y) {                          // (x, y) noktası z kesitinin içinde mi
  const P = g_sec(z).pts, poly = P.concat([[0, P[0][1]]]), ax = Math.abs(x);
  let inn = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && ax < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
  }
  return inn;
}
function g_endZ(x, y, front = true) {                 // ön/arka yüzün (x, y)'deki z'si (ikiye bölme)
  let a = front ? 0.45 : -3.15, b = front ? G_ZF : G_ZR;
  if (!g_inside(a, x, y)) return a;
  for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (g_inside(m, x, y)) a = m; else b = m; }
  return a;
}
function g_endPt(x, y, front = true) {                // ön/arka yüz noktası ve dışa normal
  const e = 0.004, z = g_endZ(x, y, front), zx = g_endZ(x + e, y, front), zy = g_endZ(x, y + e, front);
  const sgn = front ? 1 : -1, n = new THREE.Vector3(-(zx - z) / e * sgn, -(zy - z) / e * sgn, 1).normalize();
  if (!front) n.z = -n.z;
  return { p: new THREE.Vector3(x, y, z), n };
}
function g_sidePt(z, y, sd = 1) {                     // yan yüzey noktası ve dışa normal
  const e = 0.004, x = g_skinX(z, y), xz = g_skinX(z + e, y), xy = g_skinX(z, y + e);
  return { p: new THREE.Vector3(sd * x, y, z), n: new THREE.Vector3(sd, -(xy - x) / e * sd, -(xz - x) / e * sd).normalize() };
}

// ---- paneller: öncelik sırasıyla; her biri dışbükey kısıt listesi (f(p) ≥ 0 içeride) ----
let G_CID = 0; const G_CONS = [];
function gc(f, gap = true, fl = 0.010, fm = 'dark') { const c = { f, gap, fl, fm, id: gap ? ++G_CID : 0 }; if (gap) G_CONS[c.id] = c; return c; }
const AX = p => Math.abs(p[0]);
function g_panels() {
  const L = [];
  const add = (o) => L.push(Object.assign({ side: 0, zr: [-9, 9], sub: '', mat: 'paint' }, o));
  add({ part: null, zr: [-0.45, 0.45], cons: [gc(p => G_AR - Math.hypot(p[2], p[1] - G_AY), true, 0.035, 'self')] });             // ön kemer
  add({ part: null, zr: [G_RZ - 0.45, G_RZ + 0.45], cons: [gc(p => G_AR - Math.hypot(p[2] - G_RZ, p[1] - G_AY), true, 0.035, 'self')] });   // arka kemer
  add({ part: null, zr: [0.75, 2], cons: [gc(p => p[2] - 0.75, false), gc(p => g_intakeF(AX(p), p[1]), true, 0.06)] });          // hava girişi
  add({ part: null, zr: [0.80, 2], cons: [gc(p => p[2] - 0.80, false), gc(p => g_slotF(AX(p), p[1]), true, 0.03)] });            // üst ızgara yarığı
  add({ part: null, zr: [0.60, 2], cons: [gc(p => p[2] - 0.60, false), gc(p => 0.042 - Math.hypot(AX(p) - 0.762, p[1] - 0.42), true, 0.03)] });   // sis farı yuvası
  add({ part: 'onpanel', mat: 'dark', zr: [0.55, 2], cons: [gc(p => p[2] - 0.60, false), gc(p => (1 - Math.pow(Math.pow(Math.abs(AX(p) - 0.765) / 0.078, 4) + Math.pow(Math.abs(p[1] - 0.42) / 0.052, 4), 1 / 4)) * 0.05, true, 0.012)] });   // sis farı cebi
  add({ part: 'onpanel', mat: 'dark', zr: [0.55, 2], cons: [gc(p => p[2] - 0.62, false), gc(p => 0.0095 - (p[1] - 0.552 - 0.03 * Math.max(0, AX(p) - 0.6)), true, 0.01), gc(p => 0.0095 + (p[1] - 0.552 - 0.03 * Math.max(0, AX(p) - 0.6)), true, 0.01), gc(p => AX(p) - 0.585, true, 0.01)] });   // tampon yan yarıkları
  add({ part: 'onpanel', mat: 'plate', zr: [0.80, 2], cons: [gc(p => p[2] - 0.80, false), gc(p => 0.262 - AX(p), true, 0.008), gc(p => 0.056 - Math.abs(p[1] - 0.302), true, 0.008)] });
  add({ part: 'bagaj', mat: 'plate', zr: [-9, -3.45], cons: [gc(p => -3.45 - p[2], false), gc(p => 0.265 - AX(p), true, 0.008), gc(p => 0.058 - Math.abs(p[1] - 0.50), true, 0.008)] });
  add({ part: 'farlar', mat: 'lens', zr: [0.30, 2], inner: true, cons: [gc(p => p[2] - 0.30, false), gc(p => p[2] - gHoodF(AX(p)), true, 0.012),
    gc(p => p[1] - gLampLow(p[2]), true, 0.012), gc(p => AX(p) - 0.29, true, 0.012)] });
  add({ part: 'farlar', mat: 'red', zr: [-9, -3.22], cons: [gc(p => -3.22 - p[2], false), gc(p => p[1] - gTlLow(p[2]), true), gc(p => 0.988 - p[1], true),
    gc(p => AX(p) - 0.50, true)] });
  add({ part: 'kaput', zr: [-0.4, 1.0], cons: [gc(p => gHoodF(AX(p)) - p[2], true, 0.012), gc(p => p[2] - gHoodR(AX(p)), true, 0.012),
    gc(p => gWb(p[2]) - 0.012 - AX(p), true, 0.012), gc(p => p[1] - (gYB(p[2]) - 0.03), false)] });
  add({ part: 'camlar', mat: 'glass', zr: [-1.25, -0.2], cons: [gc(p => gWsLow(AX(p)) - p[2], true, 0.008), gc(p => p[2] - gWsTop(AX(p)), true, 0.008),
    gc(p => gWR(p[2]) - 0.035 - AX(p), true, 0.008), gc(p => p[1] - gYB(p[2]), false)] });
  add({ part: 'camlar', mat: 'glass', zr: [-3.2, -2.3], cons: [gc(p => gBlTop(AX(p)) - p[2], true, 0.008), gc(p => p[2] - gBlBase(AX(p)), true, 0.008),
    gc(p => gWR(p[2]) - 0.045 - AX(p), true, 0.008), gc(p => p[1] - gYB(p[2]), false)] });
  add({ part: 'tavan', mat: 'dark', zr: [-0.5, -0.1], cons: [gc(p => gHoodR(AX(p)) - p[2], false), gc(p => p[2] - gWsLow(AX(p)), false),
    gc(p => p[1] - (gYB(p[2]) - 0.03), false), gc(p => gWR(p[2]) - 0.035 - AX(p), false)] });                                       // cam altı ızgarası
  add({ part: 'bagaj', mat: 'dark', zr: [-9, -3.0], cons: [gc(p => -3.13 - p[2], false), gc(p => 0.635 - p[1], false), gc(p => p[1] - 0.605, false)] });   // arka tampon şeridi (köşeleri sarar)
  for (const sd of [1, -1]) {
    const part = sd > 0 ? 'solkapilar' : 'sagkapilar', F = sd > 0 ? 'on-sol' : 'on-sag', R = sd > 0 ? 'arka-sol' : 'arka-sag';
    const glassY = [gc(p => p[1] - gYB(p[2]) - 0.012, false), gc(p => AX(p) - (gWR(p[2]) - 0.06), false)];
    add({ part, sub: F, side: sd, mat: 'dark', zr: [-1.6, -0.4], cons: [gc(p => p[1] - gYB(p[2]), false), gc(p => gYB(p[2]) + 0.012 - p[1], false), gc(p => -0.43 - p[2], false), gc(p => p[2] - G_DB, false)] });
    add({ part, sub: R, side: sd, mat: 'dark', zr: [-2.6, -1.4], cons: [gc(p => p[1] - gYB(p[2]), false), gc(p => gYB(p[2]) + 0.012 - p[1], false), gc(p => G_DB - p[2], false), gc(p => p[2] + 2.47, false)] });
    add({ part, sub: F, side: sd, mat: 'dark', zr: [-0.8, -0.3], cons: [gc(p => p[2] + 0.62, true, 0.006), ...glassY, gc(p => gYR(p[2]) - 0.008 - p[1], false)] });     // ayna üçgeni
    add({ part, sub: F, side: sd, mat: 'glass', zr: [-1.9, -0.5], cons: [gc(p => -0.62 - p[2], true, 0.006), gc(p => p[2] - gBpF(p[1]), true, 0.006), ...glassY,
      gc(p => gYR(p[2]) - 0.018 - p[1], true, 0.006)] });
    add({ part, sub: F, side: sd, mat: 'dark', zr: [-1.9, -1.3], cons: [gc(p => gBpF(p[1]) - p[2], true, 0.006), gc(p => p[2] - gBpR(p[1]), true, 0.006), ...glassY,
      gc(p => gYR(p[2]) - 0.008 - p[1], false)] });                                                                                     // B direği
    add({ part, sub: R, side: sd, mat: 'glass', zr: [-2.6, -1.5], cons: [gc(p => gBpR(p[1]) - p[2], true, 0.006), gc(p => p[2] - gDloR(p[1]), true, 0.006), ...glassY,
      gc(p => gYR(p[2]) - 0.018 - p[1], true, 0.006)] });
    for (const [zz, sub] of [[[-1.52, -0.42], F], [[-2.45, -1.52], R]])                                                                 // kapı alt şeridi
      add({ part, sub, side: sd, mat: 'dark', ic: true, zr: [zz[0] - 0.1, zz[1] + 0.1], cons: [gc(p => p[1] - 0.544, false), gc(p => 0.566 - p[1], false), gc(p => p[2] - zz[0] - 0.03, false), gc(p => zz[1] - 0.03 - p[2], false)] });
  }
  add({ part: 'onpanel', zr: [0.3, 2], cons: [gc(p => p[2] - gBumpF(p[1]), true)] });
  add({ part: 'bagaj', zr: [-9, -3.0], cons: [gc(p => gBumpR(p[1]) - p[2], true), gc(p => 0.735 - p[1], true)] });
  add({ part: 'bagaj', sub: 'bagaj', zr: [-9, -2.9], cons: [gc(p => gBootF(AX(p)) - p[2], true), gc(p => p[1] - 0.762, true), gc(p => gBootX(p[1], p[2]) - AX(p), true)] });
  for (const sd of [1, -1]) {
    const part = sd > 0 ? 'solkapilar' : 'sagkapilar', F = sd > 0 ? 'on-sol' : 'on-sag', R = sd > 0 ? 'arka-sol' : 'arka-sag';
    // kapı kenarlarında 5 cm derin koyu kenar + 5 cm içeride koyu iç döşeme (ic): açık kapı kalın ve dolu görünür
    add({ part, sub: F, side: sd, ic: true, zr: [-1.6, -0.3], cons: [gc(p => gDF(p[1]) - p[2], true, G_DT), gc(p => p[2] - G_DB, true, G_DT), gc(p => p[1] - G_YDB, true, G_DT), gc(p => gYB(p[2]) - p[1], false)] });
    add({ part, sub: R, side: sd, ic: true, zr: [-2.7, -1.4], cons: [gc(p => G_DB - p[2], true, G_DT), gc(p => p[2] - gDR(p[1]), true, G_DT),
      gc(p => Math.hypot(p[2] - G_RZ, p[1] - G_AY) - (G_AR + 0.035), true, G_DT), gc(p => p[1] - G_YDB, true, G_DT), gc(p => gYB(p[2]) - p[1], false)] });
  }
  add({ part: 'camurluklar', side: -1, zr: [-3.0, -2.7], cons: [gc(p => (1 - Math.pow(Math.pow(Math.abs(p[2] + 2.86) / 0.085, 6) + Math.pow(Math.abs(p[1] - 0.835) / 0.065, 6), 1 / 6)) * 0.065, true, 0.006)] });   // yakıt kapağı (sağ arka)
  add({ part: 'camurluklar', zr: [-2.5, -0.3], cons: [gc(p => G_YDB + 0.002 - p[1], false), gc(p => p[2] + 2.44, false), gc(p => -0.36 - p[2], false)] });   // marşpiyel
  add({ part: 'camurluklar', zr: [-0.7, 2], cons: [gc(p => p[2] + 0.6, false), gc(p => gYB(p[2]) + 0.012 - p[1], false)] });                              // ön çamurluk
  add({ part: 'camurluklar', zr: [-9, -2.1], cons: [gc(p => -2.2 - p[2], false), gc(p => gYB(p[2]) + 0.025 - p[1], false)] });                            // arka çamurluk
  add({ part: 'tavan', zr: [-3.3, -0.1], cons: [gc(p => p[1] - (gYB(p[2]) - 0.03), false), gc(p => p[2] + 3.25, false), gc(p => -0.15 - p[2], false)] });   // tavan, direkler
  add({ part: 'camurluklar', cons: [] });
  return L;
}

// ---- kırpma ----
const g_l3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
function g_n3(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function g_clip(poly, f, c, id) {                     // f(p) ≥ c olan kısmı tut
  const n = poly.length, out = [];
  if (n < 3) return out;
  const fv = poly.map(v => f(v.p) - c);
  let allIn = true; for (const v of fv) if (v < 0) { allIn = false; break; }
  if (allIn) return poly;
  for (let i = 0; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % n], fa = fv[i], fb = fv[(i + 1) % n];
    if (fa >= 0) out.push(a);
    if ((fa >= 0) !== (fb >= 0)) {
      const t = fa / (fa - fb), tag = a.tag.filter(x => b.tag.includes(x));
      if (id) tag.push(id);
      out.push({ p: g_l3(a.p, b.p, t), n: g_n3(g_l3(a.n, b.n, t)), key: null, tag });
    }
  }
  return out.length >= 3 ? out : [];
}
function g_newell(P) {                                // çokgen normali (Newell)
  const n = [0, 0, 0];
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length];
    n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); }
  return n;
}
class GBuf {
  constructor() { this.pos = []; this.nor = []; this.idx = []; this.map = new Map(); }
  v(key, p, n) {
    if (key !== null && this.map.has(key)) return this.map.get(key);
    const i = this.pos.length / 3; this.pos.push(p[0], p[1], p[2]); this.nor.push(n[0], n[1], n[2]);
    if (key !== null) this.map.set(key, i);
    return i;
  }
  poly(P, off = 0) {                                   // sarma yönü normale uysun (DoubleSide arka yüzde normali ters çevirir)
    const ix = P.map(v => off ? this.v(null, [v.p[0] - v.n[0] * off, v.p[1] - v.n[1] * off, v.p[2] - v.n[2] * off], v.n) : this.v(v.key, v.p, v.n));
    const nw = g_newell(P.map(v => v.p)), na = P.reduce((s, v) => [s[0] + v.n[0], s[1] + v.n[1], s[2] + v.n[2]], [0, 0, 0]);
    if (nw[0] * na[0] + nw[1] * na[1] + nw[2] * na[2] < 0) ix.reverse();
    for (let i = 1; i < ix.length - 1; i++) this.idx.push(ix[0], ix[i], ix[i + 1]);
  }
  quad(a, b, c, d, n) {
    const i = [a, b, c, d].map(p => this.v(null, p, n)), nw = g_newell([a, b, c, d]);
    if (nw[0] * n[0] + nw[1] * n[1] + nw[2] * n[2] < 0) i.reverse();
    this.idx.push(i[0], i[1], i[2], i[0], i[2], i[3]);
  }
  geo(xf) {
    if (!this.idx.length) return null;
    const g = new THREE.BufferGeometry(), pos = this.pos.slice(), nor = this.nor.slice();
    if (xf) for (let i = 0; i < pos.length; i += 3) {
      const p = xf([pos[i], pos[i + 1], pos[i + 2]]), q = xf([nor[i], nor[i + 1], nor[i + 2]], true);
      pos[i] = p[0]; pos[i + 1] = p[1]; pos[i + 2] = p[2]; nor[i] = q[0]; nor[i + 1] = q[1]; nor[i + 2] = q[2];
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setIndex(this.idx);
    return g;
  }
}
// ---- deri: kesitler → hücreler → panellere kırpma (bir kez hesaplanır) ----
let G_SKIN = null;
function g_stations() {
  const zs = []; let z = G_ZF;
  while (z > G_ZR + 0.003) { zs.push(z); z -= z > 0.96 ? 0.006 : z > 0.84 ? 0.012 : z < -3.56 ? 0.006 : z < -3.44 ? 0.012 : 0.02; }
  zs.push(G_ZR); return zs;
}
function g_skin() {
  if (G_SKIN) return G_SKIN;
  const zs = g_stations(), secs = zs.map(z => g_sec(z)), NZ = zs.length;
  // halkalar: 0 ve son = uç kapakları (x → 0)
  const ring = (i) => i === 0 ? secs[0].pts.map(([, y]) => [0, y]) : i === NZ + 1 ? secs[NZ - 1].pts.map(([, y]) => [0, y]) : secs[i - 1].pts;
  const rz = i => i === 0 ? zs[0] : i === NZ + 1 ? zs[NZ - 1] : zs[i - 1];
  const R = []; for (let i = 0; i < NZ + 2; i++) R.push(ring(i));
  // normaller (x ≥ 0 tarafı)
  const N = R.map(() => []);
  for (let i = 1; i <= NZ; i++) for (let j = 0; j < G_M; j++) {
    const i0 = Math.max(1, i - 1), i1 = Math.min(NZ, i + 1), j0 = Math.max(0, j - 1), j1 = Math.min(G_M - 1, j + 1);
    const dz = [R[i1][j][0] - R[i0][j][0], R[i1][j][1] - R[i0][j][1], rz(i1) - rz(i0)];
    const dv = [R[i][j1][0] - R[i][j0][0], R[i][j1][1] - R[i][j0][1], 0];
    let n = g_n3([dv[1] * dz[2] - dv[2] * dz[1], dv[2] * dz[0] - dv[0] * dz[2], dv[0] * dz[1] - dv[1] * dz[0]]);
    if (n[0] * dv[1] - n[1] * dv[0] < 0) n = [-n[0], -n[1], -n[2]];
    N[i][j] = n;
  }
  const panels = g_panels(), bufs = new Map();
  const buf = (part, sub, mat) => { const k = part + '|' + sub + '|' + mat; if (!bufs.has(k)) bufs.set(k, new GBuf()); return bufs.get(k); };
  const emit = (P, poly) => {
    const b = buf(P.part, P.sub, P.mat);
    b.poly(poly);
    if (P.ic) buf(P.part, P.sub, 'dark').poly(poly, G_DT);   // kapı iç döşemesi (dış sacın 5 cm içinde)
    if (P.inner) {                                     // far içi: krom yansıtıcı / turuncu sinyal (içe kaydırılmış kopya)
      const cz = poly.reduce((s, v) => s + v.p[2], 0) / poly.length;
      buf(P.part, P.sub, cz < 0.46 ? 'amber' : 'refl').poly(poly, 0.022);
    }
    // kesilen kenarlara içe dönük kenar (boşluğun dibi / kemer dudağı / conta)
    const c = [0, 1, 2].map(k => poly.reduce((s, v) => s + v.p[k], 0) / poly.length);
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], bb = poly[(i + 1) % poly.length];
      const id = a.tag.find(x => bb.tag.includes(x)); if (!id) continue;
      const C = G_CONS[id], D = C.fl, e = [bb.p[0] - a.p[0], bb.p[1] - a.p[1], bb.p[2] - a.p[2]];
      if (Math.hypot(...e) < 1e-6) continue;
      const nn = g_n3(g_l3(a.n, bb.n, 0.5));
      let fn = g_n3([e[1] * nn[2] - e[2] * nn[1], e[2] * nn[0] - e[0] * nn[2], e[0] * nn[1] - e[1] * nn[0]]);
      const mid = g_l3(a.p, bb.p, 0.5);
      if (fn[0] * (mid[0] - c[0]) + fn[1] * (mid[1] - c[1]) + fn[2] * (mid[2] - c[2]) < 0) fn = fn.map(v => -v);
      const fb = C.fm === 'self' ? b : buf(P.part, P.sub, 'dark');
      fb.quad(a.p, bb.p, [bb.p[0] - bb.n[0] * D, bb.p[1] - bb.n[1] * D, bb.p[2] - bb.n[2] * D], [a.p[0] - a.n[0] * D, a.p[1] - a.n[1] * D, a.p[2] - a.n[2] * D], fn);
    }
  };
  for (const sd of [1, -1]) for (let i = 0; i < NZ + 1; i++) for (let j = 0; j < G_M - 1; j++) {
    const cap = i === 0 || i === NZ;
    const V = (ii, jj) => {
      const q = R[ii][jj], z = rz(ii);
      let n = cap ? [0, 0, i === 0 ? 1 : -1] : N[ii][jj];
      if (!cap) n = [n[0] * sd, n[1], n[2]];
      return { p: [sd * q[0], q[1], z], n, key: (cap ? 'c' : '') + ii + ',' + jj + ',' + sd, tag: [] };
    };
    let pieces = [[V(i, j), V(i, j + 1), V(i + 1, j + 1), V(i + 1, j)]];
    const z0 = Math.min(rz(i), rz(i + 1)), z1 = Math.max(rz(i), rz(i + 1));
    for (const P of panels) {
      if (P.side && P.side !== sd) continue;
      if (z1 < P.zr[0] || z0 > P.zr[1]) continue;
      const next = [];
      for (const pc of pieces) {
        let a = pc;
        for (const c of P.cons) { a = g_clip(a, c.f, c.gap ? G_GAP : 0, c.id); if (!a.length) break; }
        if (a.length && P.part) emit(P, a);
        let pre = pc;
        for (const c of P.cons) {
          const g = c.gap ? G_GAP : 0, out = g_clip(pre, p => -c.f(p), g, c.id);
          if (out.length) next.push(out);
          pre = g_clip(pre, c.f, -g, c.id);
          if (!pre.length) break;
        }
      }
      pieces = next;
      if (!pieces.length) break;
    }
  }
  G_SKIN = { bufs };
  return G_SKIN;
}
function g_geo(part, sub, mat, xf) { const b = g_skin().bufs.get(part + '|' + sub + '|' + mat); return b ? b.geo(xf) : null; }

// ---- malzemeler (hepsi ctx.mat'tan) ----
function g_mats(mat) {
  return {
    paint: mat('#a9adb2', { roughness: 0.35, metalness: 0.7 }),
    dark: mat('#141618', { roughness: 0.75, metalness: 0.1 }),
    glass: mat('#11171b', { roughness: 0.04, metalness: 0.3, kabuk: 0.72 }),
    chrome: mat('#d6dadd', { roughness: 0.12, metalness: 1.0 }),
    plate: mat('#2a2d31', { roughness: 0.6, metalness: 0.2 }),
    lens: mat('#e8f0f6', { roughness: 0.03, metalness: 0.1, kabuk: 0.2 }),         // far camı: açık renk, çok saydam
    refl: mat('#454c53', { roughness: 0.16, metalness: 0.95 }),                     // far içi: koyu krom (gümüş gövdeden ayrılsın)
    proj: mat('#1c2834', { roughness: 0.05, metalness: 0.6 }),                      // projektör merceği
    red: mat('#9a1820', { roughness: 0.22, metalness: 0.1 }),
    amber: mat('#d9862a', { roughness: 0.3, metalness: 0.1 }),
  };
}
function g_group() { const g = new THREE.Group(); g.position.set(...G_OFF); return g; }
function g_merge(list) {                               // konum + normal, indekssiz birleştirme
  const geos = list.filter(Boolean).map(g => g.index ? g.toNonIndexed() : g);
  if (!geos.length) return null;
  let n = 0; for (const g of geos) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
  for (const g of geos) {
    if (!g.attributes.normal) g.computeVertexNormals();
    pos.set(g.attributes.position.array, o); nor.set(g.attributes.normal.array, o); o += g.attributes.position.count * 3;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return out;
}
// malzeme adı → geometri listesi; her malzeme için tek mesh
function g_add(parent, M, lists) { for (const [k, L] of Object.entries(lists)) { const g = g_merge(L); if (g) mesh(g, M[k], parent); } }
function g_skinLists(part, sub, xf) {
  const L = {};
  for (const m of ['paint', 'dark', 'glass', 'chrome', 'plate', 'lens', 'refl', 'red', 'amber']) { const g = g_geo(part, sub, m, xf); if (g) (L[m] = L[m] || []).push(g); }
  return L;
}
const g_push = (L, k, g) => { (L[k] = L[k] || []).push(g); };
function g_orient(g, n, up = new THREE.Vector3(0, 0, 1)) { g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, n)); return g; }
function g_ell(rx, ry, rz, seg = 20) { const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.6)); g.scale(rx, ry, rz); return g; }

// ---- kaput: menteşe ekseninde (x yönünde) dönen alt grup; S.kapi.kaput 0 kapalı … 1 açık (~48°) ----
function g_hoodXf(p, isN) {                            // kaputun tam açık konumu (ölçü/çakışma araçları için)
  const c = Math.cos(G_OPEN), s = Math.sin(G_OPEN), y = isN ? p[1] : p[1] - G_HINGE[1], z = isN ? p[2] : p[2] - G_HINGE[2];
  const ry = y * c - z * s, rz = y * s + z * c;
  return isN ? [p[0], ry, rz] : [p[0], G_HINGE[1] + ry, G_HINGE[2] + rz];
}
BUILD.kaput = ({ mat }) => {
  const g = g_group(), M = g_mats(mat), L = g_skinLists('kaput', '');          // kapalı konumda kurulur
  // iç takviye çerçevesi (kaputun altında), menteşeler
  const under = (x, z) => [x, g_topY(z, x) - 0.022, z];
  for (const x of [-0.52, 0.52]) { const pts = []; for (let z = -0.19; z <= 0.70; z += 0.08) pts.push(under(x * (1 - 0.25 * Math.max(0, z - 0.3)), z)); g_push(L, 'dark', tube(pts, 0.011, 6)); }
  for (const z of [-0.12, 0.66]) { const pts = []; for (let x = -0.55; x <= 0.551; x += 0.1) pts.push(under(x, z)); g_push(L, 'dark', tube(pts, 0.011, 6)); }
  for (const x of [-0.6, 0.6]) g_push(L, 'dark', rbox(0.025, 0.05, 0.06, 0.008, x, G_HINGE[1] + 0.01, G_HINGE[2] + 0.01));
  const d = new THREE.Group(); d.position.set(...G_HINGE); d.name = 'kaput';
  d.userData.kapi = 'kaput';
  d.userData.mentese = { eksen: [1, 0, 0], nokta: [G_HINGE[0] + G_OFF[0], G_HINGE[1] + G_OFF[1], G_HINGE[2] + G_OFF[2]] };
  for (const k of Object.keys(L)) L[k] = L[k].map(gg => { const q = gg.index ? gg.toNonIndexed() : gg; q.translate(-G_HINGE[0], -G_HINGE[1], -G_HINGE[2]); return q; });
  g_add(d, M, L);
  d.userData.anim = (th, S) => { d.rotation.x = G_OPEN * g_kapiK(S, 'kaput'); };
  g.add(d);
  // kaput çubuğu (sol önde, çamurluk içinden kaputa): yalnız kaput tam açıkken takılı görünür
  const st = new THREE.Group(); st.name = 'kaputcubugu';
  g_add(st, M, { chrome: [tube([[0.715, 0.80, 0.40], g_hoodXf(under(0.655, 0.38))], 0.006, 6)] });
  st.userData.anim = (th, S) => { st.visible = g_kapiK(S, 'kaput') > 0.985; };
  g.add(st);
  return g;
};
// ---- ön tampon, ızgara, hava girişi ----
BUILD.onpanel = ({ mat }) => {
  const g = g_group(), M = g_mats(mat), L = g_skinLists('onpanel', '');
  // hava girişinin arkasındaki koyu ızgara yüzeyi ve yatay krom çıtalar
  const grid = (x0, x1, y0, y1, nx, ny, back, yref) => {
    const pos = [], ind = [];
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) {
      const x = g_lerp(x0, x1, i / nx), y = g_lerp(y0, y1, j / ny); pos.push(x, y, g_endZ(Math.abs(x), yref ?? y) - back);
    }
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = i * (ny + 1) + j, b = a + ny + 1; ind.push(a, b, a + 1, b, b + 1, a + 1); }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setIndex(ind); gg.computeVertexNormals();
    return gg;
  };
  g_push(L, 'dark', grid(-0.58, 0.58, 0.36, 0.59, 28, 6, 0.058));
  g_push(L, 'dark', grid(-0.24, 0.24, 0.68, 0.725, 12, 2, 0.03));
  g_push(L, 'dark', grid(-0.5, 0.5, 0.205, 0.27, 20, 2, 0.025, 0.30));                       // alt dudak (tampon altı)
  for (const y of [0.425, 0.468, 0.511, 0.550]) {
    const hw = 0.41 + 0.12 * g_clamp((y - 0.378) / 0.19, 0, 1) - 0.02, pts = [];
    for (let i = 0; i <= 16; i++) { const x = g_lerp(-hw, hw, i / 16); pts.push([x, y, g_endZ(Math.abs(x), y) - 0.024]); }
    g_push(L, 'chrome', tube(pts, 0.0055, 6));
  }
  g_add(g, M, L);
  return g;
};
// ---- çamurluklar, marşpiyeller, davlumbazlar ----
BUILD.camurluklar = ({ mat }) => {
  const g = g_group(), M = g_mats(mat), L = g_skinLists('camurluklar', '');
  // plastik iç davlumbaz: kemer dairesinin biraz dışında, gövdeden içe x = 0,67'ye kadar (lastik dönüşte değmez)
  for (const zc of [0, G_RZ]) for (const sd of [1, -1]) {
    const pos = [], ind = [], R = G_AR + 0.012, xin = 0.67; let n = 0;
    for (let k = 0; k <= 48; k++) {
      const f = -0.15 + (Math.PI + 0.30) * k / 48, z = zc + R * Math.cos(f), y = G_AY + R * Math.sin(f);
      if (y < gYL0(z) + 0.02) continue;
      const xo = g_skinX(z, y) - 0.03;
      pos.push(sd * xin, y, z, sd * Math.max(xin + 0.01, xo), y, z);
      if (n) { const a = (n - 1) * 2; ind.push(a, a + 1, a + 3, a, a + 3, a + 2); }
      n++;
    }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); lg.setIndex(ind); lg.computeVertexNormals();
    g_push(L, 'dark', lg);
    // iç yan duvar (x = 0,67): kemer ile lastik arasındaki boşluktan iç parçalar görünmesin; lastik dönüşte bile r < 0,365
    const wp = [], wi = []; let m = 0;
    for (let k = 0; k <= 48; k++) {
      const f = -0.15 + (Math.PI + 0.30) * k / 48, c = Math.cos(f), s = Math.sin(f);
      if (G_AY + R * s < gYL0(zc + R * c) + 0.02) continue;
      wp.push(sd * xin, G_AY + 0.365 * s, zc + 0.365 * c, sd * xin, G_AY + R * s, zc + R * c);
      if (m) { const a = (m - 1) * 2; wi.push(a, a + 1, a + 3, a, a + 3, a + 2); }
      m++;
    }
    const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setIndex(wi); wg.computeVertexNormals();
    g_push(L, 'dark', wg);
  }
  g_add(g, M, L);
  return g;
};
// ---- kapılar: her kapı kendi menteşe ekseninde alt grup; S.kapi[on-sol…] 0 kapalı … 1 açık (~65°) ----
function g_doorGroup(parent, M, part, sub, sd, hz, extra) {
  // eksen kapının en geniş yerinde dış yüzeyin 2 mm dışında: kapının her noktası eksenin içinde kalır, açılırken
  // ön kenar çamurluğa girmez, geriye ve dışa döner. Eksen yukarı doğru biraz içe yatık (gövde yanı gibi).
  const sp = g_sec(hz).pts.slice(0, G_J5), wm = sp.reduce((a, q) => q[0] > a[0] ? q : a, sp[0]);
  const yh = g_clamp(wm[1], 0.45, 0.7), H = [sd * (wm[0] + 0.002), yh, hz];
  const d = new THREE.Group(); d.position.set(...H); d.name = sub;
  d.userData.kapi = sub;
  const ax = g_n3([-sd * 0.03, 1, 0.015]);
  d.userData.mentese = { eksen: ax, nokta: [H[0] + G_OFF[0], H[1] + G_OFF[1], H[2] + G_OFF[2]] };
  const axV = new THREE.Vector3(...ax), ang = -sd * G_DOOR_A;                       // sol kapı +X'e, sağ kapı −X'e açılır
  d.userData.anim = (th, S) => { d.quaternion.setFromAxisAngle(axV, ang * g_kapiK(S, sub)); };
  const L = g_skinLists(part, sub);
  extra(L);
  for (const k of Object.keys(L)) L[k] = L[k].map(gg => { const q = gg.index ? gg.toNonIndexed() : gg; q.translate(-H[0], -H[1], -H[2]); return q; });
  g_add(d, M, L);
  parent.add(d);
  return d;
}
function g_handle(L, z, y, sd) {                      // kapı kolu: gövde renginde tutamak + koyu cep
  const { p, n } = g_sidePt(z, y, sd), a = Math.atan2(n.x, n.z);
  const h = rbox(0.02, 0.026, 0.13, 0.009, 0, 0, 0); h.rotateY(a - sd * Math.PI / 2); h.translate(p.x + n.x * 0.012, p.y, p.z + n.z * 0.012);
  const c = rbox(0.008, 0.04, 0.1, 0.003, 0, 0, 0); c.rotateY(a - sd * Math.PI / 2); c.translate(p.x + n.x * 0.002, p.y - 0.004, p.z + n.z * 0.002);
  g_push(L, 'paint', h); g_push(L, 'dark', c);
}
function g_mirror(L, sd) {                            // dikiz aynası: gövde renkli kapak, koyu ayak, ayna camı
  const z = -0.56, yb = gYB(z) + 0.05, x0 = g_skinX(z, gYB(z) - 0.01), xm = x0 + 0.115;
  const foot = rbox(0.08, 0.05, 0.12, 0.015, sd * (x0 + 0.025), yb - 0.03, z); g_push(L, 'dark', foot);
  g_push(L, 'dark', rbox(0.07, 0.03, 0.05, 0.01, sd * (x0 + 0.06), yb - 0.02, z - 0.01));
  const body = rbox(0.15, 0.115, 0.08, 0.035, sd * xm, yb + 0.02, z - 0.015); g_push(L, 'paint', body);
  const cap = g_ell(0.075, 0.057, 0.065, 18); cap.translate(sd * xm, yb + 0.02, z + 0.012); g_push(L, 'paint', cap);
  const gl = rbox(0.135, 0.1, 0.008, 0.025, sd * xm, yb + 0.02, z - 0.056); g_push(L, 'chrome', gl);
}
function g_doors(mat, sd) {
  const g = g_group(), M = g_mats(mat), part = sd > 0 ? 'solkapilar' : 'sagkapilar';
  g_doorGroup(g, M, part, sd > 0 ? 'on-sol' : 'on-sag', sd, gDF(0.6) - 0.005, L => { g_handle(L, -1.36, 0.845, sd); g_mirror(L, sd); });
  g_doorGroup(g, M, part, sd > 0 ? 'arka-sol' : 'arka-sag', sd, G_DB - 0.005, L => { g_handle(L, -2.235, 0.875, sd); });
  return g;
}
BUILD.solkapilar = ({ mat }) => g_doors(mat, 1);
BUILD.sagkapilar = ({ mat }) => g_doors(mat, -1);
// ---- tavan, direkler, cam altı ızgarası, silecekler, anten ----
BUILD.tavan = ({ mat }) => {
  const g = g_group(), M = g_mats(mat), L = g_skinLists('tavan', '');
  const onGlass = (x, dz, up) => { const z = gWsLow(Math.abs(x)) - dz; return [x, g_topY(z, x) + up, z]; };
  for (const [x0, x1, px] of [[-0.66, -0.02, -0.36], [0.04, 0.62, 0.22]]) {           // silecek süpürgeleri ve kolları
    const pts = []; for (let i = 0; i <= 8; i++) pts.push(onGlass(g_lerp(x0, x1, i / 8), 0.05 + 0.02 * i / 8, 0.014));
    g_push(L, 'dark', tube(pts, 0.007, 6));
    const piv = [px, g_topY(gHoodR(Math.abs(px)) - 0.025, px) + 0.01, gHoodR(Math.abs(px)) - 0.025];
    g_push(L, 'dark', tube([piv, onGlass((x0 + x1) / 2 + 0.1, 0.06, 0.022)], 0.006, 6));
    g_push(L, 'dark', new THREE.CylinderGeometry(0.016, 0.018, 0.02, 12).translate(...piv));
  }
  { const z = -2.32, y = gYT(z);                                                      // anten (tavanın arkasında)
    g_push(L, 'dark', rbox(0.03, 0.022, 0.07, 0.009, 0, y + 0.008, z));
    g_push(L, 'dark', tube([[0, y + 0.015, z - 0.01], [0, y + 0.10, z - 0.10], [0, y + 0.17, z - 0.18]], 0.003, 5)); }
  g_add(g, M, L);
  return g;
};
BUILD.camlar = ({ mat }) => {
  const g = g_group(), M = g_mats(mat);
  g_add(g, M, g_skinLists('camlar', ''));
  return g;
};
// ---- bagaj kapağı (kendi menteşe ekseninde) ve arka tampon ----
BUILD.bagaj = ({ mat }) => {
  const g = g_group(), M = g_mats(mat), LB = g_skinLists('bagaj', '');
  { const pos = [], ind = [], NX = 20;                                                // alt difüzör (susturucuyu arkadan örter; egzoz ucu z ≥ −3,536)
    for (let i = 0; i <= NX; i++) { const x = g_lerp(-0.70, 0.70, i / NX), z = Math.min(g_endZ(Math.abs(x), 0.43, false) + 0.03, -3.552); pos.push(x, gYL0(z) + 0.012, z, x, 0.43, z); }
    for (let i = 0; i < NX; i++) { const a = i * 2; ind.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const vg = new THREE.BufferGeometry(); vg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); vg.setIndex(ind); vg.computeVertexNormals();
    g_push(LB, 'dark', vg); }
  g_add(g, M, LB);
  // eksen kapağın ön kenarında, dış yüzeyde: açılırken kenar arka cama girmez, yukarı ve geriye döner (~70°)
  const zb = gBootF(0) - 0.002, H = [0, g_topY(zb, 0) + 0.002, zb];
  const d = new THREE.Group(); d.position.set(...H); d.name = 'bagaj';
  d.userData.kapi = 'bagaj';
  d.userData.mentese = { eksen: [1, 0, 0], nokta: [H[0] + G_OFF[0], H[1] + G_OFF[1], H[2] + G_OFF[2]] };
  d.userData.anim = (th, S) => { d.rotation.x = G_BOOT_A * g_kapiK(S, 'bagaj'); };
  const L = g_skinLists('bagaj', 'bagaj');
  for (const k of Object.keys(L)) L[k] = L[k].map(gg => { const q = gg.index ? gg.toNonIndexed() : gg; q.translate(-H[0], -H[1], -H[2]); return q; });
  g_add(d, M, L);
  g.add(d);
  return g;
};
// ---- farlar, sinyaller, sis farları, stoplar ----
BUILD.farlar = ({ mat }) => {
  const g = g_group(), M = g_mats(mat), L = g_skinLists('farlar', '');
  for (const sd of [1, -1]) {
    // projektör ve yansıtıcı çanakları: ön/üst far yüzeyinin 13–16 mm içinde (camın arkasında, iç gövde katmanının önünde);
    // hiçbir parçası camdan dışarı taşmaz (önceki sürümde yan yüzeyden konumlanan küreler köşede dışarı çıkıyordu)
    for (const [x, y, r] of [[0.45, 0.70, 0.030], [0.605, 0.705, 0.034]]) {
      const { p, n } = g_endPt(x, y); p.x *= sd; n.x *= sd;
      const c = p.clone().addScaledVector(n, -0.016), up = new THREE.Vector3(0, 1, 0);
      g_push(L, 'chrome', g_orient(latheY([[0, -0.012], [r, -0.006], [r + 0.006, 0.0], [r + 0.006, 0.004], [r - 0.002, 0.004], [r - 0.004, -0.002], [0, -0.008]], 24), n, up).translate(c.x, c.y, c.z));
      if (r > 0.032) g_push(L, 'proj', g_orient(g_ell(r * 0.68, 0.008, r * 0.68, 18), n, up).translate(c.x + n.x * 0.003, c.y + n.y * 0.003, c.z + n.z * 0.003));
    }
    { const { p, n } = g_endPt(0.762, 0.42); p.x *= sd; n.x *= sd;                    // sis farı: merceği ve yansıtıcı çanağı
      const c = p.clone().addScaledVector(n, -0.016);
      g_push(L, 'chrome', g_orient(latheY([[0, -0.02], [0.02, -0.018], [0.038, -0.006], [0.04, 0]], 20), n, new THREE.Vector3(0, 1, 0)).translate(c.x, c.y, c.z));
      g_push(L, 'lens', g_orient(new THREE.CylinderGeometry(0.036, 0.036, 0.004, 24), n, new THREE.Vector3(0, 1, 0)).translate(c.x + n.x * 0.004, c.y + n.y * 0.004, c.z + n.z * 0.004)); }
    { const { p, n } = g_sidePt(-0.305, 0.655, sd);                                     // yan sinyal (ön çamurlukta)
      const e = g_ell(0.012, 0.011, 0.022, 14); e.rotateY(Math.atan2(n.x, n.z) - sd * Math.PI / 2);
      g_push(L, 'amber', e.translate(p.x + n.x * 0.002, p.y, p.z + n.z * 0.002)); }
    { const { p, n } = g_endPt(0.78, 0.45, false); p.x *= sd; n.x *= sd;                // arka tampon reflektörü
      g_push(L, 'red', g_orient(rbox(0.09, 0.016, 0.006, 0.003, 0, 0, 0), n).translate(p.x + n.x * 0.002, p.y, p.z + n.z * 0.002)); }
  }
  g_add(g, M, L);
  return g;
};
// gövde iskeleti: torpido duvarı, amortisör kule tablaları, taban + tünel, tampon kirişleri
BUILD.govdeiskeleti = ({ mat }) => {
  const g = g_group(), m = mat('#4d535a', { roughness: 0.6, metalness: 0.45, kabuk: 0.28 });
  mesh(new THREE.BoxGeometry(1.48, 0.64, 0.004).translate(0, 0.65, -0.41), m, g);           // torpido duvarı (egzoz katalizörünün üstünde biter)
  mesh(new THREE.BoxGeometry(1.36, 0.004, 0.09).translate(0, 0.945, -0.45), m, g);          // cam altı sacı (ön camın altında kalır)
  for (const sd of [1, -1]) mesh(latheY([[0.03, 0.834], [0.095, 0.834], [0.095, 0.842], [0.03, 0.842]], 28).translate(sd * 0.58, 0, -0.05), m, g);   // kule tablaları
  const fl = new THREE.Shape([[-0.78, 0.255], [-0.3, 0.255], [-0.24, 0.36], [0.02, 0.36], [0.08, 0.255], [0.78, 0.255], [0.78, 0.259], [0.082, 0.259],
    [0.024, 0.364], [-0.244, 0.364], [-0.304, 0.259], [-0.78, 0.259]].map(([x, y]) => new THREE.Vector2(x, y)));
  const fg = new THREE.ExtrudeGeometry(fl, { depth: 1.43, bevelEnabled: false }); fg.translate(0, 0, -1.85); mesh(fg, m, g);   // taban ve egzoz tüneli
  mesh(rbox(1.2, 0.1, 0.06, 0.015, 0, 0.43, 0.88), m, g);                                   // ön tampon kirişi (tamponun içinde)
  for (const sd of [1, -1]) mesh(rbox(0.07, 0.09, 0.12, 0.01, sd * 0.56, 0.43, 0.79), m, g);
  mesh(rbox(1.2, 0.1, 0.06, 0.015, 0, 0.47, -3.52), m, g);                                   // arka tampon kirişi
  return g;
};
// test ve ölçü araçları için (uygulama kullanmaz): kesit ve tablo fonksiyonları
export const kaportaOlcu = { endZ: g_endZ, endPt: g_endPt, lampLow: gLampLow, hoodXf: g_hoodXf, hinge: G_HINGE, open: G_OPEN, off: G_OFF, sec: g_sec, skinX: g_skinX, topY: g_topY, inside: g_inside, yTop: gYT, yBelt: gYB, yLow: gYL0, w: gW, wb: gWb, rail: gYR, wr: gWR,
  hoodF: gHoodF, hoodR: gHoodR, arch: { y: G_AY, r: G_AR, rz: G_RZ } };
