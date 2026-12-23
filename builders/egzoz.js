// Egzoz ve FAP — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { BUILD, C, COLL, FLOOR, PI, PORT_Y, TAU, TB, V, b_Y, b_Z, b_at, b_clampsOn, b_curve, b_hexAt, b_merge, box,
  canBetween, cylX, cylY, cylZ, extX, extZ, latheY, mesh, rbox, shapeZY, tube } from './ortak.js';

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
