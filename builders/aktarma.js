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
  // tork konvertörü ayrı, ayrıntılı parça oldu (ikinci gece D1-A: BUILD.konvertor); çanın içinde, yarı saydam kabukla görünür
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

// ==== şanzıman içi (ikinci gece D1-A): ZF 4HP20 kinematiği ve iç parçalar ====
// Diş sayıları PSA kataloğundan: D2F223F40A (planet takımı: çember 81, güneşler 39 ve 37, ikinci çember 95 diş),
// D2F222B05A / D2F223F57A / D2F331A75A ("CD 58X71": çıkış dişlisi 58 → ara mil 71; "CP 23X66": ara mil pinyonu 23 → diferansiyel 66).
// Planet dişlisi sayıları (21, 29) çember − güneş farkından türetildi. Bağlantı (vites.json'da kaynaklarıyla):
//   1. takım: güneş S1 (39), çember R1 (81), taşıyıcı C1 · 2. takım: güneş S2 (37), çember R2 (95), taşıyıcı C2
//   C1 = R2 = çıkış (O) · R1 = C2 (Q). B debriyajı: giriş → S2 · E debriyajı: giriş → Q · C freni: S2 · D freni: Q · F freni: S1.
// Bu bağlantı ve tablo, katalogdaki diş sayılarıyla Wikipedia'daki dört ileri ve geri oranını birebir verir (tools/vites_test.mjs).
// anim'ler SAF: açı = katsayı × th + S.vitesFaz[anahtar] (vites değişiminde sürekliliği vites.js faz kaydırmasıyla sağlar).
export const HP20 = {
  S1: 39, R1: 81, P1: 21, S2: 37, R2: 95, P2: 29, CD: [58, 71], CP: [23, 66],
  TABLO: { P: [], R: ['B', 'D'], N: [], 1: ['B', 'F'], 2: ['E', 'F'], 3: ['B', 'E'], 4: ['E', 'C'] },
  // kayma (temsili): tork konvertöründe türbinin pompa çarkından geri kalma oranı; kilitliyken 0
  KAYMA: { P: 0.02, N: 0.02, R: 0.12, 1: 0.12, 2: 0.07, 3: 0.04, 4: 0.04 },
  KILIT: { 2: 2500, 3: 1500, 4: 1500 },                     // kilitleme debriyajı bu devrin üstünde kapanır (temsili eşikler)
};
const v_KOS = { B: ['S2', 1], E: ['Q', 1], C: ['S2', 0], D: ['Q', 0], F: ['S1', 0] };
const v_IDX = { S1: 0, S2: 1, O: 2, Q: 3 };
function v_coz(kapali) {                                     // Willis: S1 + a1·Q = (1+a1)·O ; S2 + a2·O = (1+a2)·Q (+2 eleman koşulu)
  const a1 = HP20.R1 / HP20.S1, a2 = HP20.R2 / HP20.S2;
  const A = [[1, 0, -(1 + a1), a1, 0], [0, 1, a2, -(1 + a2), 0]];
  for (const k of kapali) { const [u, v] = v_KOS[k], r = [0, 0, 0, 0, v]; r[v_IDX[u]] = 1; A.push(r); }
  for (let c = 0; c < 4; c++) {                              // Gauss eleme (4×4)
    let p = c; for (let r = c + 1; r < 4; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < 4; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 5; k++) A[r][k] -= f * A[c][k]; }
  }
  return { S1: A[0][4] / A[0][0], S2: A[1][4] / A[1][1], O: A[2][4] / A[2][2], Q: A[3][4] / A[3][3] };
}
const v_UYE = {};                                            // vites → üye hızları (türbin = 1)
for (const g of ['R', '1', '2', '3', '4']) v_UYE[g] = v_coz(HP20.TABLO[g]);
v_UYE.P = v_UYE.N = { S1: 0, S2: 0, O: 0, Q: 0 };            // eleman kapalı değil: güç geçmez (gösterimde planet takımı durur)
// S.vites (ya da eski sayısal kol konumu) → iç vites. 'D': S.vitesD ('1'–'4', yoksa '1'); sayısal 4 (M) da D sayılır.
export function hp20Vites(S) {
  let v = S && S.vites;
  if (typeof v === 'number') v = ['P', 'R', 'N', 'D', 'D'][kolKonumu(S)];
  v = String(v ?? 'P');
  if (v === 'D') { const d = String(S.vitesD ?? '1'); return ['1', '2', '3', '4'].includes(d) ? d : '1'; }
  return v in HP20.TABLO ? v : 'P';
}
// Katsayılar (krank açısına göre): her eleman açısı = c[x] · th. Saf fonksiyon; S eksik olabilir.
export function hp20Kin(S = {}) {
  const g = hp20Vites(S), u = v_UYE[g];
  const rpmRaw = S.vitesDevir ?? S.rpm, rpm = Number.isFinite(+rpmRaw) && rpmRaw !== null ? +rpmRaw : 800;
  const kilit = g in HP20.KILIT && rpm >= HP20.KILIT[g];
  const kayma = kilit ? 0 : HP20.KAYMA[g], t = 1 - kayma;
  const c = { pompa: 1, turbin: t, stator: kayma >= 0.1 ? 0 : t * 0.85, S1: t * u.S1, S2: t * u.S2, O: t * u.O, Q: t * u.Q };
  c.P1 = t * (u.Q - u.O) * HP20.R1 / HP20.P1;               // planet dönüşü, kendi taşıyıcısına göre (çember içten kavrar)
  c.P2 = t * (u.O - u.Q) * HP20.R2 / HP20.P2;
  c.ara = -c.O * HP20.CD[0] / HP20.CD[1];
  c.dif = c.O * HP20.CD[0] / HP20.CD[1] * HP20.CP[0] / HP20.CP[1];
  c.yagpompa = 1; c.halka = 11 / 12;
  const oran = u.O ? 1 / u.O : null;
  return { g, kapali: HP20.TABLO[g].slice(), kilit, kayma, c, oran, son: HP20.CD[1] / HP20.CD[0] * HP20.CP[1] / HP20.CP[0] };
}
const v_th = th => (Number.isFinite(th) ? th : 0);
const v_faz = (S, k) => { const f = S && S.vitesFaz, v = f && f[k]; return Number.isFinite(v) ? v : 0; };
const v_aci = (th, S, k, kin) => kin.c[k] * v_th(th) + v_faz(S, k);
// iç dişli çember (dişler içe bakar: rTip < rRoot), X ekseni, merkez x0
function v_ringX(teeth, rTip, rRoot, rOut, x0, w) {
  const sh = new THREE.Shape(); sh.absarc(0, 0, rOut, 0, TAU, false);
  const h = new THREE.Path(), step = TAU / teeth;
  for (let i = 0; i < teeth; i++) for (const [r, f] of [[rRoot, 0], [rRoot, 0.18], [rTip, 0.32], [rTip, 0.68], [rRoot, 0.82]]) {
    const a = (i + f) * step; if (!i && !f) h.moveTo(r * Math.cos(a), r * Math.sin(a)); else h.lineTo(r * Math.cos(a), r * Math.sin(a));
  }
  h.closePath(); sh.holes.push(h);
  const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false, curveSegments: 40 });
  g.translate(0, 0, -w / 2); g.rotateY(PI / 2); g.translate(x0, 0, 0); return g;
}
const v_ann = (rIn, rOut, x0, x1, seg = 48) => latheX([[rIn, x0], [rOut, x0], [rOut, x1], [rIn, x1], [rIn, x0]], seg);   // halka (kapalı)
// pencereli halka: önden-üstten bakışa (y 0,5 · z 0,85 yönü) açık w radyanlık pencere (iç parçalar görünsün)
function v_annCut(rIn, rOut, x0, x1, w = 1.9, seg = 48) {
  const g = new THREE.LatheGeometry([[rIn, x0], [rOut, x0], [rOut, x1], [rIn, x1], [rIn, x0]].map(([r, x]) => v2(r, x)), seg, -0.53 + w / 2, TAU - w);
  g.rotateZ(-PI / 2); return g;
}
// çok diskli paket: n disk, dış (çelik) ve iç (balata) halkalar sırayla
function v_paket(rIn, rOut, x0, x1, n, w = 0) {
  const list = [], d = (x1 - x0) / n, R = w ? (a, b, c, e) => v_annCut(a, b, c, e, w, 40) : (a, b, c, e) => v_ann(a, b, c, e, 40);
  for (let i = 0; i < n; i++) list.push(i % 2 ? R(rIn, rOut - 0.006, x0 + i * d + d * 0.12, x0 + (i + 1) * d - d * 0.12)
    : R(rIn + 0.006, rOut, x0 + i * d + d * 0.12, x0 + (i + 1) * d - d * 0.12));
  return mergeGeos(list);
}
// kanatlar: n adet ince levha, X eksenli halkada (r0–r1, x0–x1), kanat açısı tilt
function v_kanat(n, r0, r1, x0, x1, t = 0.0012, tilt = 0.5, a0 = 0) {
  const list = [];
  for (let i = 0; i < n; i++) {
    const b = new THREE.BoxGeometry(x1 - x0, r1 - r0, t); b.rotateY(tilt); b.translate((x0 + x1) / 2, (r0 + r1) / 2, 0); b.rotateX(a0 + i * TAU / n); list.push(b);
  }
  return mergeGeos(list);
}
// Dönen alt düğüm: X ekseni etrafında (yz konumu py, pz) döner; anim = açı katsayısı anahtarı
function v_don(parent, key, py = 0, pz = 0, ek) {
  const n = new THREE.Group(); n.position.set(0, py, pz); parent.add(n);
  n.userData.anim = (th, S) => { const kin = hp20Kin(S || {}); n.rotation.x = v_aci(th, S, key, kin); ek?.(th, S, kin); };
  n.name = key;
  return n;
}
const v_mesh = (geo, m, parent, py = 0, pz = 0) => { geo.translate(0, -py, -pz); return mesh(geo, m, parent); };   // dünya → düğüm çerçevesi

// Tork konvertörü: pompa çarkı (krankla döner; kabuk yarı saydam), türbin (kaymayla), stator (tek yönlü kavrama), kilitleme debriyajı.
// Çan içinde x 0,240–0,326; ön kapak ortası çukur (krank cıvataları için), 4 saplama tahrik plakasına.
BUILD.konvertor = ({ mat }) => {
  const g = new THREE.Group(),
    kab = mat('#9aa1a8', { roughness: 0.5, metalness: 0.6, kabuk: 0.3 }), st = mat('#c3c8cd', { roughness: 0.35, metalness: 0.85 }),
    pk = mat('#b88a4a', { roughness: 0.45, metalness: 0.7 }), tk = mat('#5a8fc4', { roughness: 0.45, metalness: 0.6 }),
    sk = mat('#7cc47a', { roughness: 0.5, metalness: 0.5 }), lin = mat('#3a2f28', { roughness: 0.9, metalness: 0.05 }), dk = mat('#6d747b', { roughness: 0.5, metalness: 0.6 });
  const pompa = v_don(g, 'pompa');
  // dış kabuk: ön kapak + pompa çarkı kabuğu (yarı saydam, içi görünsün)
  mesh(latheX([[0.026, 0.262], [0.05, 0.262], [0.052, 0.247], [0.124, 0.246], [0.135, 0.251], [0.139, 0.266], [0.136, 0.285], [0.122, 0.303],
    [0.09, 0.315], [0.045, 0.318], [0.028, 0.318]], 64), kab, pompa);
  mesh(cylX(0.012, 0.245, 0.263, 16), st, pompa);                                                       // pilot göbeği (krank ucuna)
  for (let k = 0; k < 4; k++) { const a = k * TAU / 4; mesh(cylX(0.006, 0.2405, 0.247, 8).translate(0, 0.122 * Math.sin(a), 0.122 * Math.cos(a)), st, pompa); }  // tahrik plakası saplamaları
  mesh(v_ann(0.024, 0.028, 0.316, 0.326, 24), st, pompa);                                               // göbek: yağ pompasını çevirir
  mesh(v_kanat(24, 0.07, 0.122, 0.288, 0.31, 0.0012, 0.35), pk, pompa);                                  // pompa kanatları
  mesh(latheX([[0.06, 0.312], [0.09, 0.309], [0.115, 0.3], [0.124, 0.29]], 48), pk, pompa);            // iç halka
  const turb = v_don(g, 'turbin');
  mesh(latheX([[0.06, 0.279], [0.068, 0.264], [0.098, 0.256], [0.122, 0.262], [0.13, 0.274], [0.128, 0.28]], 48), tk, turb);   // türbin kabuğu
  mesh(v_kanat(20, 0.07, 0.122, 0.262, 0.279, 0.0012, -0.35), tk, turb);                                 // türbin kanatları
  mesh(v_ann(0.012, 0.062, 0.274, 0.278, 40), tk, turb); mesh(v_ann(0.009, 0.02, 0.268, 0.302, 20), st, turb);   // göbek, giriş miline kamalı
  const stat = v_don(g, 'stator');
  mesh(v_ann(0.034, 0.044, 0.28, 0.292, 32), sk, stat); mesh(v_ann(0.066, 0.071, 0.281, 0.291, 40), sk, stat);
  mesh(v_kanat(11, 0.044, 0.066, 0.281, 0.291, 0.0018, 0.7), sk, stat);                                  // stator kanatları
  // kilitleme debriyajı: piston plakası (türbinle döner); kapanınca ön kapağa 2 mm yaklaşır, balata halkası yanar
  const kil = v_don(g, 'turbin', 0, 0, (th, S, kin) => { kil.position.x = kin.kilit ? -0.002 : 0; });
  kil.name = 'kilit';
  mesh(v_ann(0.03, 0.121, 0.2505, 0.2535, 56), dk, kil);
  const kb = mesh(v_ann(0.1, 0.121, 0.2485, 0.2505, 56), lin, kil); kb.name = 'paket_K'; kb.userData.keep = true;
  for (const o of [pompa, turb, stat, kil]) o.userData.anim(0, {});
  return g;
};
// Şanzıman yağ pompası (D2F223F03A, 01 + ara plaka 03): iç dişli (konvertör göbeğiyle döner) ve dış çember dişli (eksantrik).
// Gövde kesik çizildi (dişliler görünsün). Çanın arka duvarının önünde, x 0,320–0,353.
BUILD.sanzimanpompasi = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#9ba1a7', { roughness: 0.55, metalness: 0.55 }), gr = mat('#c9a35a', { roughness: 0.4, metalness: 0.75 }),
    rg = mat('#8fb0c9', { roughness: 0.4, metalness: 0.75 });
  const gov = new THREE.LatheGeometry([[0.03, 0], [0.089, 0], [0.089, 0.028], [0.03, 0.028], [0.03, 0]].map(([r, x]) => v2(r, x)), 48, 0.5, TAU - 1.6);
  gov.rotateZ(-PI / 2); gov.translate(0.320, 0, 0); mesh(gov, m, g);                                     // gövde (önü açık)
  mesh(v_ann(0.03, 0.092, 0.348, 0.353, 48), m, g);                                                      // ara plaka
  for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + 0.3; mesh(cylX(0.004, 0.353, 0.357, 6).translate(0, 0.08 * Math.sin(a), 0.08 * Math.cos(a)), m, g); }
  const ic = v_don(g, 'yagpompa');
  mesh(gearX(11, 0.031, 0.036, 0.334, 0.013, [circHole(0, 0, 0.024)]), gr, ic);
  const hl = v_don(g, 'halka', 0.004, 0);
  v_mesh(v_ringX(12, 0.0395, 0.0445, 0.05, 0.334, 0.013).translate(0, 0.004, 0), rg, hl, 0.004, 0);
  for (const o of [ic, hl]) o.userData.anim(0, {});
  return g;
};
// Planet dişli setleri (D2F223F40A): 1. takım (güneş 39, çember 81, 4 planet 21), 2. takım (güneş 37, çember 95, 4 planet 29).
// Dönen düğümler: S1, S2, O (1. taşıyıcı + 2. çember = çıkış), Q (1. çember + 2. taşıyıcı). Planetler InstancedMesh (takım başına 1 çizim).
const v_M = 0.0015;                                          // modül (temsili): hatve yarıçapı = diş × modül / 2
const v_rp = z => z * v_M / 2;
function v_planetler(parent, z, zs, x0, w, m, key) {      // parent: taşıyıcı düğümü; geometri 0. planetin yerinde (z = R)
  const R = v_rp(zs + z), geo = gearX(z, v_rp(z) - 0.0011, v_rp(z) + 0.0011, x0, w, [circHole(0, 0, 0.004)]);
  geo.translate(0, 0, R);
  const im = new THREE.InstancedMesh(geo, m, 4); im.name = 'planet_' + key; parent.add(im);
  const A = new THREE.Matrix4(), B = new THREE.Matrix4(), T1 = new THREE.Matrix4().makeTranslation(0, 0, R), T0 = new THREE.Matrix4().makeTranslation(0, 0, -R);
  im.userData.anim = (th, S) => {
    const kin = hp20Kin(S || {}), sp = v_aci(th, S, key, kin);
    for (let k = 0; k < 4; k++) { A.makeRotationX(k * TAU / 4).multiply(T1).multiply(B.makeRotationX(sp)).multiply(T0); im.setMatrixAt(k, A); }
    im.instanceMatrix.needsUpdate = true;
  };
  im.userData.anim(0, {});
  return R;
}
BUILD.planetsetleri = ({ mat }) => {
  const g = new THREE.Group(),
    sun = mat('#d8b25a', { roughness: 0.35, metalness: 0.85 }), sun2 = mat('#e0c070', { roughness: 0.35, metalness: 0.85 }),
    pl1 = mat('#7fb0e0', { roughness: 0.35, metalness: 0.8 }), pl2 = mat('#9cc8f0', { roughness: 0.35, metalness: 0.8 }),
    ca = mat('#8f969d', { roughness: 0.45, metalness: 0.7 }), ri = mat('#b9bec4', { roughness: 0.35, metalness: 0.85 }),
    qd = mat('#a58bd0', { roughness: 0.45, metalness: 0.65 });
  const { S1, R1, P1, S2, R2, P2 } = HP20, X1 = 0.424, X2 = 0.452, W = 0.018;
  // S1: güneş 39 + mil (2. güneşin içinden F freni göbeğine)
  const s1 = v_don(g, 'S1');
  mesh(gearX(S1, v_rp(S1) - 0.0011, v_rp(S1) + 0.0011, X1, W, [circHole(0, 0, 0.0145)]), sun, s1);
  mesh(v_ann(0.0115, 0.0145, 0.433, 0.49, 24), sun, s1); mesh(v_ann(0.0145, 0.066, 0.486, 0.49, 48), sun, s1);   // F freni göbeği
  // S2: güneş 37 + B/C disk taşıyıcısı (iç diskleri B debriyajına ve C frenine)
  const s2 = v_don(g, 'S2');
  mesh(gearX(S2, v_rp(S2) - 0.0011, v_rp(S2) + 0.0011, X2, W, [circHole(0, 0, 0.016)]), sun2, s2);
  mesh(v_ann(0.016, 0.0185, 0.461, 0.473, 24), sun2, s2); mesh(v_ann(0.0185, 0.064, 0.470, 0.473, 48), sun2, s2);
  mesh(v_ann(0.061, 0.064, 0.473, 0.482, 48), sun2, s2);
  // O: 1. taşıyıcı (iki plaka + pimler) + 2. çember 95 + flanş — çıkış dişlisine bağlı
  const o = v_don(g, 'O');
  const Rc1 = v_rp(S1 + P1);
  mesh(v_ann(0.022, 0.052, 0.409, 0.413, 48), ca, o); mesh(v_ann(0.0145, 0.052, 0.434, 0.437, 48), ca, o);
  for (let k = 0; k < 4; k++) { const a = k * TAU / 4; mesh(cylX(0.0035, 0.413, 0.434, 8).translate(0, Rc1 * Math.sin(a), Rc1 * Math.cos(a)), ca, o); }
  mesh(v_ringX(R2, v_rp(R2) - 0.0011, v_rp(R2) + 0.0011, 0.078, X2, W), ri, o); mesh(v_ann(0.03, 0.078, 0.437, 0.441, 56), ri, o);
  v_planetler(o, P1, S1, X1, W * 0.9, pl1, 'P1');
  // Q: 1. çember 81 + kasnak (D freni balatası burada) + 2. taşıyıcı (dış plaka, pimler) — E debriyajına bağlı
  const q = v_don(g, 'Q');
  const Rc2 = v_rp(S2 + P2);
  mesh(v_ringX(R1, v_rp(R1) - 0.0011, v_rp(R1) + 0.0011, 0.068, X1, W), qd, q);
  mesh(v_ann(0.066, 0.083, 0.430, 0.433, 56), qd, q); mesh(v_annCut(0.080, 0.083, 0.433, 0.467, 2.2, 56), qd, q);
  mesh(v_ann(0.0185, 0.083, 0.463, 0.467, 56), qd, q);
  for (let k = 0; k < 4; k++) { const a = k * TAU / 4; mesh(cylX(0.0035, 0.442, 0.463, 8).translate(0, Rc2 * Math.sin(a), Rc2 * Math.cos(a)), qd, q); }
  v_planetler(q, P2, S2, X2, W * 0.9, pl2, 'P2');
  for (const n of [s1, s2, o, q]) n.userData.anim(0, {});
  return g;
};
// B ve E debriyajları (D2F223F07A; B diskleri D2F223F15A): giriş mili + B/E tamburu (türbinle döner), iki çok diskli paket,
// iç göbekler (B → 2. güneş, E → 1. çember/2. taşıyıcı). Disk ölçüleri katalogdan: dış 185, iç 155 mm (30 diş).
BUILD.debriyajlar = ({ mat }) => {
  const g = new THREE.Group(), st = mat('#c3c8cd', { roughness: 0.35, metalness: 0.85 }), dr = mat('#8a9198', { roughness: 0.45, metalness: 0.7 }),
    pb = mat('#c0743a', { roughness: 0.6, metalness: 0.4 }), pe = mat('#c08a3a', { roughness: 0.6, metalness: 0.4 }),
    hb = mat('#e0c070', { roughness: 0.4, metalness: 0.8 }), he = mat('#a58bd0', { roughness: 0.45, metalness: 0.65 });
  const gir = v_don(g, 'turbin'); gir.name = 'giris';
  mesh(cylX(0.009, 0.30, 0.565, 16), st, gir);                                                          // giriş mili (türbinden)
  const drk = mat('#8a9198', { roughness: 0.45, metalness: 0.7, kabuk: 0.35 });                         // tambur kabuğu yarı saydam: paketler görünsün
  mesh(v_annCut(0.093, 0.097, 0.497, 0.556, 2.4, 64), drk, gir); mesh(v_ann(0.009, 0.097, 0.556, 0.56, 64), dr, gir);   // B/E tamburu (pencereli)
  for (let k = 4; k < 12; k++) mesh(box(0.06, 0.003, 0.004, 0.527, 0.0985, 0).rotateX(k * TAU / 12 + 0.26), drk, gir);   // tambur kanalları
  mesh(v_ann(0.05, 0.09, 0.548, 0.553, 48), dr, gir);                                                   // pistonlar
  const pB = mesh(v_paket(0.0695, 0.0925, 0.503, 0.518, 6), pb, gir); pB.name = 'paket_B'; pB.userData.keep = true;
  const pE = mesh(v_paket(0.0695, 0.0925, 0.528, 0.545, 7), pe, gir); pE.name = 'paket_E'; pE.userData.keep = true;
  const gb = v_don(g, 'S2'); gb.name = 'gobek_B';
  mesh(v_ann(0.064, 0.068, 0.50, 0.52, 48), hb, gb); mesh(v_ann(0.0185, 0.068, 0.498, 0.501, 48), hb, gb);
  const ge = v_don(g, 'Q'); ge.name = 'gobek_E';
  mesh(v_ann(0.064, 0.068, 0.525, 0.547, 48), he, ge); mesh(v_ann(0.022, 0.068, 0.522, 0.525, 48), he, ge);
  for (const n of [gir, gb, ge]) n.userData.anim(0, {});
  return g;
};
// C, D ve F frenleri (D2F223F65A; F: D2F223F76A): gövdeye sabit çok diskli paketler. Kapalı fren yanar (vites.js vurgusu).
// D paketi 1. çemberin kasnağında (balata 155 × 214 mm), C ve F paketleri 137 × 168,5 mm balatalı (katalog ölçüleri).
BUILD.frenler = ({ mat }) => {
  const g = new THREE.Group(), ho = mat('#7d848b', { roughness: 0.55, metalness: 0.55 }),
    pc = mat('#b8603a', { roughness: 0.6, metalness: 0.4 }), pd = mat('#b8483a', { roughness: 0.6, metalness: 0.4 }), pf = mat('#b8783a', { roughness: 0.6, metalness: 0.4 });
  const W = 2.0;                                                                                         // pencere (rad): içi görünsün
  mesh(v_annCut(0.108, 0.112, 0.414, 0.497, W, 64), ho, g);                                              // fren silindiri (gövdeye sabit)
  for (let k = 3; k < 10; k++) mesh(box(0.08, 0.003, 0.005, 0.455, 0.1065, 0).rotateX(k * TAU / 10 + 0.57), ho, g);   // dış disk kanalları
  mesh(v_annCut(0.092, 0.108, 0.4135, 0.417, W, 56), ho, g); mesh(v_annCut(0.09, 0.108, 0.4945, 0.4975, W, 56), ho, g);   // pistonlar
  const pD = mesh(v_paket(0.086, 0.107, 0.418, 0.46, 9, W), pd, g); pD.name = 'paket_D'; pD.userData.keep = true;
  const pC = mesh(v_paket(0.0665, 0.088, 0.4725, 0.482, 4, W), pc, g); pC.name = 'paket_C'; pC.userData.keep = true;
  const pF = mesh(v_paket(0.068, 0.088, 0.4835, 0.4935, 4, W), pf, g); pF.name = 'paket_F'; pF.userData.keep = true;
  mesh(v_annCut(0.088, 0.108, 0.47, 0.473, W, 56), ho, g);                                               // C/F tutucu
  return g;
};
// Valf gövdesi (hidrolik blok, D2F225C01A) ve elektrovalfler (D2F225C25A): ön yüzdeki kapağın içinde. Yağ kanalları, sürgüler,
// basınç regülatörü. Şanzıman beyni bu valfleri sürerek debriyaj ve frenleri kapatıp açar.
BUILD.valfgovdesi = ({ mat }) => {
  const g = new THREE.Group(), al = mat('#b4bac0', { roughness: 0.45, metalness: 0.6 }), pl = mat('#c9ced3', { roughness: 0.35, metalness: 0.8 }),
    so = mat('#2c3036', { roughness: 0.6, metalness: 0.3 }), cu = mat('#c08a3a', { roughness: 0.5, metalness: 0.6 });
  mesh(rbox(0.088, 0.21, 0.010, 0.003, 0.528, -0.035, 0.1405), al, g);                                  // alt gövde
  mesh(rbox(0.090, 0.214, 0.0015, 0.0006, 0.528, -0.035, 0.14625), pl, g);                               // ara plaka
  mesh(rbox(0.084, 0.2, 0.007, 0.003, 0.528, -0.035, 0.1505), al, g);                                    // üst gövde
  for (let i = 0; i < 7; i++) mesh(box(0.07, 0.003, 0.0016, 0.528, -0.12 + i * 0.028, 0.1545), al, g);   // kanal sırtları
  for (let i = 0; i < 5; i++) {                                                                          // elektrovalfler (bobin + konnektör)
    const y = -0.11 + i * 0.038, x = i % 2 ? 0.5 : 0.556;
    mesh(cylX(0.0065, x - 0.022, x + 0.022, 16).translate(0, y, 0.1585), so, g);
    mesh(box(0.008, 0.008, 0.004, x + 0.024, y, 0.1585), cu, g);
  }
  mesh(cylY(0.007, 0.06, 0.08, 16).translate(0.545, 0, 0.1555), so, g);                                 // basınç regülatörü
  return g;
};
// Çıkış dişlisi ve ara mil (D2F223F57A): çıkış dişlisi 58 (O ile döner) → ara mil 71 / pinyon 23 → diferansiyel 66. Park kilidi
// tırnağı P'de çıkıştaki park dişlisine girer. Ara milin yeri giriş ve diferansiyel eksenlerinden (dişli yarıçapları) hesaplandı.
const v_M1 = 0.00175, v_M2 = 0.0025;                         // modüller (temsili)
const v_D1 = (HP20.CD[0] + HP20.CD[1]) * v_M1 / 2, v_D2 = (HP20.CP[0] + HP20.CP[1]) * v_M2 / 2;
const v_ARA = (() => {                                       // (z, y): giriş ekseni (0,0) ile diferansiyel ekseni arasında
  const dz = DIFF.z, dy = DIFF.y, D = Math.hypot(dz, dy), a = (v_D1 * v_D1 - v_D2 * v_D2 + D * D) / (2 * D), h = Math.sqrt(v_D1 * v_D1 - a * a);
  const uz = dz / D, uy = dy / D;
  return { z: a * uz - h * uy, y: a * uy + h * uz };                   // altta kalan çözüm (gövdenin içinde)
})();
BUILD.aradisli = ({ mat }) => {
  const g = new THREE.Group(), ge = mat('#cdb27a', { roughness: 0.35, metalness: 0.85 }), ga = mat('#d6c08e', { roughness: 0.35, metalness: 0.85 }),
    st = mat('#c3c8cd', { roughness: 0.35, metalness: 0.85 }), m = mat('#8a9198', { roughness: 0.5, metalness: 0.6 }), pk = mat('#e0605a', { roughness: 0.5, metalness: 0.5 });
  const [z58, z71] = HP20.CD, [z23] = HP20.CP;
  const cik = v_don(g, 'O'); cik.name = 'cikis';
  mesh(gearX(z58, v_rp2(z58, v_M1) - 0.0018, v_rp2(z58, v_M1) + 0.0018, 0.374, 0.018, [circHole(0, 0, 0.022)]), ge, cik);
  mesh(v_ann(0.022, 0.03, 0.362, 0.412, 32), st, cik);                                                   // göbek (1. taşıyıcıya)
  mesh(gearX(16, 0.041, 0.046, 0.3875, 0.007, [circHole(0, 0, 0.03)]), m, cik);                          // park dişlisi
  const ara = v_don(g, 'ara', v_ARA.y, v_ARA.z); ara.name = 'aramil';
  v_mesh(gearX(z71, v_rp2(z71, v_M1) - 0.0018, v_rp2(z71, v_M1) + 0.0018, 0.374, 0.018, [circHole(0, 0, 0.012)]).translate(0, v_ARA.y, v_ARA.z), ga, ara, v_ARA.y, v_ARA.z);
  v_mesh(gearX(z23, v_rp2(z23, v_M2) - 0.0026, v_rp2(z23, v_M2) + 0.0026, 0.401, 0.026).translate(0, v_ARA.y, v_ARA.z), ga, ara, v_ARA.y, v_ARA.z);
  v_mesh(cylX(0.012, 0.358, 0.42, 16).translate(0, v_ARA.y, v_ARA.z), st, ara, v_ARA.y, v_ARA.z);
  mesh(v_ann(0.031, 0.05, 0.393, 0.399, 40), m, g);                                                       // yatak gövdesi (04)
  // park kilidi tırnağı: pim (x ekseni) etrafında döner; P'de park dişlisine girer
  const PZ = 0.05, PY = 0.03, park = new THREE.Group(); park.position.set(0, PY, PZ); g.add(park); park.name = 'park';
  mesh(mergeGeos([box(0.006, 0.006, 0.03, 0.3875, 0, -0.012), box(0.006, 0.008, 0.006, 0.3875, -0.006, -0.024)]), pk, park);
  mesh(cylX(0.003, 0.383, 0.392, 8).translate(0, PY, PZ), st, g);
  park.userData.anim = (th, S) => { park.rotation.x = kolKonumu(S || {}) === 0 ? 0.62 : 0.2; };
  for (const n of [cik, ara, park]) n.userData.anim(0, {});
  return g;
};
function v_rp2(z, m) { return z * m / 2; }
// Diferansiyel (D2F331A75A, 01 gövde + 04 çember 66 diş): gövde kesik çizildi (planet ve yan dişliler görünsün), aks çıkış milleri.
// Düz giderken bütün grup çemberle birlikte döner (dif = çıkış / son çevrim oranı).
BUILD.diferansiyel = ({ mat }) => {
  const g = new THREE.Group(), cr = mat('#cdb27a', { roughness: 0.35, metalness: 0.85 }), ca = mat('#8f969d', { roughness: 0.45, metalness: 0.7 }),
    gs = mat('#d6c08e', { roughness: 0.35, metalness: 0.85 }), st = mat('#c3c8cd', { roughness: 0.35, metalness: 0.85 });
  const Y = DIFF.y, Z = DIFF.z, [, z66] = HP20.CP;
  const d = v_don(g, 'dif', Y, Z); d.name = 'dif';
  const L = (geo, mm) => v_mesh(geo.translate(0, Y, Z), mm, d, Y, Z);
  L(gearX(z66, v_rp2(z66, v_M2) - 0.0026, v_rp2(z66, v_M2) + 0.0026, 0.401, 0.024, [circHole(0, 0, 0.05)]), cr);
  const kaf = new THREE.LatheGeometry([[0.022, 0.37], [0.03, 0.372], [0.046, 0.385], [0.05, 0.4], [0.05, 0.445], [0.042, 0.462], [0.026, 0.47], [0.022, 0.47]]
    .map(([r, x]) => v2(r, x)), 40, 0.6, TAU - 1.9);
  kaf.rotateZ(-PI / 2); L(kaf, ca);                                                                       // gövde (pencereli)
  L(v_ann(0.05, 0.062, 0.396, 0.406, 48), ca);                                                           // çember flanşı
  L(cylZ(0.006, -0.042, 0.042, 10).translate(0.42, 0, 0), st);                                           // planet pimi
  for (const s of [-1, 1]) L(latheY([[0.004, 0], [0.015, 0], [0.012, 0.012], [0.004, 0.012]], 16).rotateX(s > 0 ? PI / 2 : -PI / 2).translate(0.42, 0, s * 0.03), gs);   // planet dişlileri
  for (const [x0, x1] of [[0.384, 0.398], [0.456, 0.442]]) L(latheX([[0.008, x0], [0.024, x0], [0.018, x1], [0.008, x1]], 20), gs);   // yan dişliler
  L(cylX(0.016, 0.305, 0.384, 16), st); L(cylX(0.016, 0.456, 0.555, 16), st);                            // aks çıkış milleri
  for (const x of [0.36, 0.47]) mesh(v_ann(0.024, 0.04, x, x + 0.008, 32).translate(0, Y, Z), ca, g);   // rulmanlar (sabit)
  d.userData.anim(0, {});
  return g;
};
