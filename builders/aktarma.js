// Şanzıman ve aktarma — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { AXLE, BUILD, HUB, PI, TAU, TYRE, box, kolKonumu, circHole, circlePts, cylX, cylY, cylZ, extX, gearX, holeZY, hull,
  latheX, latheY, mergeGeos, mesh, rbox, shapeZY, tube, v2 } from './ortak.js';

const DIFF = { y: -0.10, z: -0.16 };
// Vites seçici mili (şanzıman üstünde, dikey) ve kablo mafsalı; kabin kolu (builders/kabin.js) kabloyla buna bağlı.
export const SEL = { x: 0.46, z: -0.1, ball: [0.46, 0.204, -0.163], end: [0.372, 0.204, -0.163] };   // end: kablo kılıfı ucu (braket 02)
// Kol konumu (ortak.js kolKonumu): 0 P, 1 R, 2 N, 3 D, 4 M ('1'–'4' sıralı mod: şanzıman kolu D'de kalır, +/− elektrikle).
// Açı: dikey mil etrafında (rad).
export const SEL_ANG = [0, 0.15, 0.30, 0.45, 0.45];
export const selAngle = S => SEL_ANG[kolKonumu(S)];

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
  // vites seçici mili yuvası, konum anahtarı (mil, kol ve kablo mafsalı ayrı hareketli parça: BUILD.secicikol)
  mesh(cylY(0.016, 0.163, 0.18, 20).translate(SEL.x, 0, SEL.z), m, g);
  mesh(rbox(0.05, 0.05, 0.018, 0.006, 0.5, 0.11, -0.14), pl, g);                                         // konum anahtarı
  mesh(rbox(0.022, 0.016, 0.014, 0.003, 0.52, 0.14, -0.142), pl, g);
  // soğutucu rakorları, devir sensörleri, havalandırma
  for (const y of [-0.08, -0.02]) mesh(cylZ(0.009, 0.13, 0.146, 6).translate(0.455, y, 0), st, g);
  for (const x of [0.38, 0.43]) { mesh(cylY(0.01, 0.163, 0.185, 12).translate(x, 0, -0.06), pl, g); mesh(rbox(0.016, 0.012, 0.02, 0.003, x, 0.19, -0.06), pl, g); }
  mesh(cylY(0.004, 0.163, 0.2, 8).translate(0.41, 0, 0.0), rb, g); mesh(cylY(0.008, 0.2, 0.21, 10).translate(0.41, 0, 0.0), rb, g);
  return g;
};
// Vites seçici kolu (D2F224D62A, 01 + sıkma cıvatası 70): şanzıman üstündeki dikey mile sıkılan kol ve kablo mafsalı.
// Hareketli: S.vites'e göre mil etrafında döner; kablonun iç teli (çubuk) kılıf ucundan mafsala uzanır. Küçük tutuldu
// (2 çizim çağrısı) çünkü hareketli parçalar birleştirilmez.
BUILD.secicikol = ({ mat }) => {
  const g = new THREE.Group(), st = mat('#c3c8cd', { roughness: 0.35, metalness: 0.85 }), dk = mat('#3a3e44', { roughness: 0.5, metalness: 0.6 });
  const p = new THREE.Group(), q = new THREE.Group(); p.position.set(SEL.x, 0, SEL.z); q.position.set(-SEL.x, 0, -SEL.z); p.add(q); g.add(p);
  const hex = new THREE.CylinderGeometry(0.0055, 0.0055, 0.005, 6); hex.rotateZ(PI / 2); hex.translate(SEL.x + 0.011, 0.196, SEL.z - 0.012);
  mesh(mergeGeos([cylY(0.006, 0.18, 0.2, 10).translate(SEL.x, 0, SEL.z),                                  // mil
    rbox(0.016, 0.008, 0.075, 0.003, SEL.x, 0.196, -0.13),                                                // kol
    new THREE.SphereGeometry(0.008, 12, 10).translate(...SEL.ball), hex]), st, q);                        // kablo mafsalı + sıkma cıvatası
  const rodGeo = new THREE.CylinderGeometry(0.0028, 0.0028, 1, 8); rodGeo.translate(0, 0.5, 0);
  const eye = new THREE.TorusGeometry(0.0085, 0.0022, 6, 16); eye.rotateY(PI / 2); eye.translate(0, 1, 0);   // mafsal yuvası (çubuğun ucunda)
  const rod = mesh(mergeGeos([rodGeo, eye]), dk, g);
  const E = new THREE.Vector3(...SEL.end), B = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  g.userData.anim = (th, S) => {
    const a = selAngle(S); p.rotation.y = a;
    const bx = SEL.ball[0] - SEL.x, bz = SEL.ball[2] - SEL.z;                                             // mafsalın mile göre konumu, döndür
    B.set(SEL.x + bx * Math.cos(a) + bz * Math.sin(a), SEL.ball[1], SEL.z - bx * Math.sin(a) + bz * Math.cos(a));
    const d = B.clone().sub(E), L = d.length();
    rod.position.copy(E); rod.quaternion.setFromUnitVectors(up, d.normalize()); rod.scale.set(1, L, 1);
  };
  g.userData.anim(0, {});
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
