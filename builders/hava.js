// Hava ve turbo — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { BUILD, DOSER, PI, TAU, TB, V, b_Y, b_at, b_clampsOn, b_hexAt, b_merge, b_ringsOn, box, cylX, cylY, earsX, latheX,
  latheY, mesh, rbox, scrollGeo, tube } from './ortak.js';

const COMP_IN = [0.178, TB.y, TB.z], COMP_OUT = [0.113, TB.y - 0.062, TB.z + 0.056];
const ICP = { x: 0.58, y: -0.02, z: 0.54 };      // intercooler merkezi (temsili)
// Hava kutusu (araç fotoğrafları, 28 Ara 2026): akü/beyin kutusu ile motor arasında duran dar, uzun, kaburgalı kutu.
// AB: kutunun merkezi; HB: alt gövde ve kapak yükseklikleri; uzun kenar araç boyunca (z).
const AB = { x: 0.445, y: 0.325, z: 0.195 };       // hava kutusu merkezi (temsili, fotoğrafa göre)
const HB = { w: 0.15, l: 0.33, y0: 0.268, ym: 0.333, y1: 0.39 };   // genişlik (x), boy (z), alt / birleşim / üst (y)
// Debimetre kapağın arka ucundan yukarı-arkaya bakar; körüklü hortum oradan motorun arkasındaki turboya iner.
const MAF_D = V(0, 0.3, -0.954).normalize();
const MAF_0 = V(AB.x, 0.36, AB.z - HB.l / 2);                      // kapak arka yüzündeki çıkış ağzı
const MAF_A = MAF_0.clone().addScaledVector(MAF_D, 0.025);          // debimetre girişi
const MAF_B = MAF_A.clone().addScaledVector(MAF_D, 0.09);           // debimetre çıkışı = körüklü hortumun başı
const m2_at = (geo, p, d) => b_at(geo, p.toArray ? p.toArray() : p, d.toArray ? d.toArray() : d);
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
  // --- değişken kanat halkası (ikinci gece B): türbin çarkı, 11 kanat, ayar halkası — hepsi türbin göbeğinin içinde ---
  // S.vgt: 0 kapalı (kanatlar teğete yakın, dar geçit: egzoz hızlanır) … 1 açık. Kanat sayısı ve açıları temsili.
  mesh(latheX([[0.0, 0.006], [0.009, 0.006], [0.012, 0.016], [0.0125, 0.03], [0.006, 0.034], [0.0, 0.034]], 24), st, g);   // türbin çarkı göbeği
  { const bl = []; for (let i = 0; i < 9; i++) { const b = box(0.02, 0.0016, 0.011, 0.02, 0.0, 0.0175); b.rotateX(i * TAU / 9 + 0.2); bl.push(b); }
    mesh(b_merge(bl), st, g); }                                                                                                  // türbin çarkı kanatları
  mesh(latheX([[0.041, 0.027], [0.046, 0.027], [0.046, 0.031], [0.041, 0.031]], 48), ch, g);                                   // ayar (unison) halkası
  const NV = 11, RP = 0.034, VX = 0.019;                                                                                         // kanat sayısı, mil yarıçapı, kanat ortası x
  const vGeo = b_merge([box(0.013, 0.0018, 0.017, VX, RP, 0.0045), cylX(0.0016, VX - 0.009, VX + 0.009, 6).translate(0, RP, 0)]);   // kanat: veter teğet (+z) boyunca, mil önde · kanat mili
  const kanat = new THREE.InstancedMesh(vGeo, mat('#c9b08a', { roughness: 0.4, metalness: 0.75 }), NV);
  kanat.name = 'vgt-kanatlar'; kanat.userData.vgtKanat = true;
  const _a = new THREE.Matrix4(), _b = new THREE.Matrix4(), _c = new THREE.Matrix4();
  const kanatAc = S => { const v = Number.isFinite(+S?.vgt) ? Math.max(0, Math.min(1, +S.vgt)) : 0; return 0.12 + v * 0.85; };   // rad: teğetten açı
  kanat.userData.anim = (th, S) => {
    const f = kanatAc(S);
    for (let i = 0; i < NV; i++) {                                    // halka üzerinde i. konum · mil ekseninde (x'e paralel) f kadar dönüş
      _a.makeRotationX(i * TAU / NV); _b.makeTranslation(0, RP, 0).multiply(_c.makeRotationX(-f)); _b.multiply(_c.makeTranslation(0, -RP, 0));
      kanat.setMatrixAt(i, _a.multiply(_b));
    }
    kanat.instanceMatrix.needsUpdate = true;
  };
  kanat.userData.anim(0, {}); kanat.computeBoundingSphere(); g.add(kanat);
  // --- değişken kanat aktüatörü (A): vakum kapsülü, braket, ayar çubuğu, kol ---
  // Çubuk ve kol S.vgt ile hareket eder: vgt 0'da çizimdeki konum (çekili), 1'de çubuk 6 mm uzar, kol döner (yön ve miktar temsili).
  const AC = [0.105, -0.085, -0.055];
  const kapsul = mesh(b_merge([latheY([[0, 0], [0.026, 0], [0.031, 0.004], [0.033, 0.011], [0.035, 0.012], [0.035, 0.015], [0.032, 0.017], [0.028, 0.028], [0.012, 0.032], [0, 0.032]], 40)
    .translate(...AC), cylY(0.0035, AC[1] - 0.012, AC[1], 8).translate(AC[0] + 0.012, 0, AC[2])]), cap, g);                      // iki kabuklu kapsül, kıvrık kenar + vakum hortum memesi
  kapsul.userData.keep = true;                                                                                                   // ayrı mesh: VGT dersinde gövde saydamken kapsül opak kalır
  mesh(rbox(0.012, 0.05, 0.05, 0.003, AC[0] - 0.004, AC[1] + 0.05, AC[2] + 0.01), st, g);                                       // braket (kompresör gövdesine)
  const vgtOf = S => Number.isFinite(+S?.vgt) ? Math.max(0, Math.min(1, +S.vgt)) : 0, STROK = 0.006, KOL = 0.023;
  // (kendi anim'i olan tek mesh: birlestir.js onu kendi malzemesiyle ayrı bırakır; ders gövdeyi saydam yapınca çubuk ve kol opak kalır)
  const cubuk = mesh(b_merge([tube([[AC[0], AC[1] + 0.032, AC[2]], [AC[0] - 0.03, AC[1] + 0.055, AC[2] + 0.004], [0.03, -0.035, -0.05]], 0.0025, 6),   // çubuk
    cylX(0.004, AC[0] - 0.05, AC[0] - 0.035, 6).translate(0, AC[1] + 0.05, AC[2] + 0.003)]), st, g);                                                 // + ayar somunu
  cubuk.userData.anim = (th, S) => { cubuk.position.x = -vgtOf(S) * STROK; };
  const kol = mesh(rbox(0.006, 0.03, 0.01, 0.002, 0, -0.013, 0), st, g); kol.position.set(0.03, -0.012, -0.05);                // kanat ayar kolu; mil üst uçta, z eksenli
  kol.userData.anim = (th, S) => { kol.rotation.z = -Math.asin(vgtOf(S) * STROK / KOL); };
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

// Hava filtresi kutusu (D2F114G75A, 1–2): alt gövde (yan kaburgalar), birleşim dudağı, kapak (çapraz kaburgalar, arkada
// debimetre çıkış ağzı), yaylı klipsler, önde alt emiş ağzı (havagiris borusu buraya girer), filtre elemanı.
// Kapağın yolu: [v, dx, dy, dz] düğümleri arasında doğrusal: önce öne ve dışa (debimetre ağzından ayrılır, intercooler
// hortumundan uzaklaşır), sonra yukarı, sonunda kutunun üstüne geri. Rehber > İşlemler > yağ değişimi (hava filtresi adımları): S.islem.alt['havakutusu.kapak' | 'havakutusu.eleman'].
const HK_GIRIS = V(AB.x - 0.04, 0.29, AB.z + HB.l / 2 - 0.004), HK_GIRIS_D = V(-0.55, -0.15, 0.82).normalize();
const HK_YOL = [[0, 0, 0, 0], [0.25, 0.02, 0.004, 0.015], [0.7, 0.02, 0.15, 0.045], [1, 0, 0.2, 0.06]];
const hk_yol = (K, v) => { let i = 1; while (i < K.length - 1 && v > K[i][0]) i++; const a = K[i - 1], b = K[i], t = Math.max(0, Math.min(1, (v - a[0]) / (b[0] - a[0])));
  return [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * t); };
BUILD.havakutusu = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2a2d31', { roughness: 0.82, metalness: 0.05 }), k = mat('#3a3e44', { roughness: 0.6, metalness: 0.2 });
  const kap = new THREE.Group(), el = new THREE.Group();
  const { w, l, y0, ym, y1 } = HB, z0 = AB.z - l / 2, z1 = AB.z + l / 2;
  mesh(rbox(w, ym - y0, l, 0.014, AB.x, (y0 + ym) / 2, AB.z), m, g);                                       // alt gövde
  mesh(rbox(w + 0.008, 0.008, l + 0.008, 0.004, AB.x, ym, AB.z), k, g);                                     // birleşim dudağı
  mesh(rbox(w, y1 - ym, l, 0.016, AB.x, (ym + y1) / 2, AB.z), m, kap);                                      // kapak
  mesh(box(w - 0.016, 0.06, l - 0.02, AB.x, ym, AB.z), mat('#d9c58c', { roughness: 0.9, metalness: 0 }), el);   // filtre elemanı (pilili kâğıt)
  const pl = []; for (let i = 0; i < 26; i++) pl.push(box(w - 0.02, 0.004, 0.003, AB.x, ym + 0.031, z0 + 0.02 + i * (l - 0.04) / 25));
  mesh(b_merge(pl), mat('#c9b47a', { roughness: 0.95 }), el);                                               // pliler
  g.add(kap, el);
  kap.userData.anim = (th, S) => { const v = +(S?.islem?.alt?.['havakutusu.kapak'] ?? 0) || 0; kap.position.set(...hk_yol(HK_YOL, v)); };
  el.userData.anim = (th, S) => { const v = +(S?.islem?.alt?.['havakutusu.eleman'] ?? 0) || 0; el.position.set(0, 0.13 * v, 0); };
  const rib = [];                                                                                           // alt gövde yan kaburgaları
  for (let i = 0; i < 7; i++) { const z = z0 + 0.03 + i * (l - 0.06) / 6;
    for (const s of [-1, 1]) rib.push(box(0.008, ym - y0 - 0.014, 0.006, AB.x + s * (w / 2 + 0.003), (y0 + ym) / 2 - 0.004, z)); }
  for (const s of [-1, 1]) rib.push(box(0.007, 0.006, l - 0.03, AB.x + s * (w / 2 + 0.003), y0 + 0.02, AB.z));
  mesh(b_merge(rib), m, g);
  const kRib = [];                                                                                          // kapak: dışa bakan yanda çapraz kaburgalar
  for (let i = 0; i < 8; i++) { const z = z0 + 0.04 + i * (l - 0.07) / 7;
    for (const s of [-1, 1]) kRib.push(new THREE.BoxGeometry(0.006, 0.05, 0.006).rotateX(0.5).translate(AB.x + s * (w / 2 + 0.003), (ym + y1) / 2, z)); }
  for (let i = 0; i < 5; i++) kRib.push(box(w - 0.03, 0.006, 0.005, AB.x, y1 + 0.002, z0 + 0.07 + i * (l - 0.12) / 4));   // üstte enine
  kRib.push(box(0.005, 0.006, l - 0.05, AB.x - 0.035, y1 + 0.002, AB.z), box(0.005, 0.006, l - 0.05, AB.x + 0.035, y1 + 0.002, AB.z));
  mesh(b_merge(kRib), m, kap);
  // debimetre çıkış ağzı (kapağın arka yüzünde, yukarı-arkaya)
  mesh(m2_at(latheY([[0.03, -0.02], [0.044, -0.02], [0.044, 0.0], [0.04, 0.006], [0.04, 0.025], [0.034, 0.025]], 28), MAF_0, MAF_D), m, kap);
  const cl = [];                                                                                            // yaylı klipsler (iki yanda 3'er + önde 1)
  for (const dz of [-0.11, 0, 0.11]) for (const s of [-1, 1]) {
    cl.push(box(0.006, 0.034, 0.022, AB.x + s * (w / 2 + 0.006), ym + 0.002, AB.z + dz));
    cl.push(box(0.012, 0.006, 0.014, AB.x + s * (w / 2 + 0.002), ym + 0.02, AB.z + dz));
  }
  cl.push(box(0.022, 0.034, 0.006, AB.x, ym + 0.002, z1 + 0.006));
  mesh(b_merge(cl), mat('#8a9096', { roughness: 0.4, metalness: 0.8 }), g);
  // önde, iç köşede emiş ağzı: hava giriş borusu (havagiris) buraya girer (intercooler hortumunun altından)
  mesh(m2_at(latheY([[0.028, 0], [0.032, 0], [0.032, 0.03], [0.035, 0.034], [0.035, 0.04], [0.028, 0.04]], 28), HK_GIRIS, HK_GIRIS_D), m, g);
  return g;
};
// Debimetre (D2F119G73A, 11; conta 19): kapağın çıkış ağzına takılı gövde, sensör başı + konnektör, iki kelepçe
BUILD.debimetre = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#3d4146', { roughness: 0.6, metalness: 0.2 }), c = mat('#1e2125', { roughness: 0.7 }),
    st = mat('#9aa0a6', { metalness: 0.8, roughness: 0.4 });
  const L = MAF_A.distanceTo(MAF_B), up = V(0, 1, 0).sub(MAF_D.clone().multiplyScalar(MAF_D.y)).normalize();   // gövdeye dik "yukarı"
  mesh(m2_at(latheY([[0.03, 0], [0.04, 0], [0.04, 0.008], [0.036, 0.012], [0.036, L - 0.012], [0.04, L - 0.008], [0.04, L], [0.03, L]], 32), MAF_A, MAF_D), m, g);
  const mid = MAF_A.clone().addScaledVector(MAF_D, L / 2), head = mid.clone().addScaledVector(up, 0.045);
  const hd = new THREE.Group(); g.add(hd);
  mesh(rbox(0.034, 0.026, 0.05, 0.005, 0, 0, 0), c, hd);                                                    // sensör başı
  mesh(rbox(0.024, 0.018, 0.022, 0.003, 0.016, 0.018, 0.004), c, hd);                                     // konnektör (dışa bakar)
  mesh(box(0.01, 0.004, 0.014, 0.026, 0.029, 0.004), mat('#6e7378'), hd);                                   // kilit dili
  for (const dz of [-0.018, 0.018]) mesh(cylY(0.0055, -0.016, -0.008, 6).translate(0, 0, dz), st, hd);      // vidalar
  hd.position.copy(head); hd.quaternion.setFromUnitVectors(V(0, 1, 0), up);
  for (const t of [0.006, L - 0.006]) mesh(m2_at(latheY([[0.0405, -0.0035], [0.042, -0.0035], [0.042, 0.0035], [0.0405, 0.0035]], 28), MAF_A.clone().addScaledVector(MAF_D, t), MAF_D), st, g);
  return g;
};
// Turbo emiş hortumu (D2F114G75A, B körük + A turbo tarafı bağlantısı, 7/70/71): debimetreden yukarı-arkaya kalkar,
// motorun şanzıman ucunun üstünden torpido tarafına döner ve turbonun kompresör girişine iner (araç fotoğrafları).
const TG_YOL = () => [MAF_B.toArray(), MAF_B.clone().addScaledVector(MAF_D, 0.03).toArray(), [0.42, 0.43, -0.14], [0.33, 0.415, -0.172],
  [0.272, 0.34, -0.195], [0.252, 0.28, -0.21], [0.24, 0.2, -0.245], COMP_IN.map((v, i) => i ? v : v - 0.006)];
BUILD.turbogiris = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#25282c', { roughness: 0.85, metalness: 0.05 });
  const P = TG_YOL();
  mesh(tube(P, 0.031), m, g);
  const ts = []; for (let i = 0; i < 12; i++) ts.push(0.06 + i * 0.026);
  mesh(b_ringsOn(P, ts, 0.033, 0.0042), m, g);                                                              // körük (kaburgalı bölüm)
  mesh(b_ringsOn(P, [0.62, 0.66], 0.032, 0.003), m, g);                                                     // rezonatör halkaları
  mesh(b_clampsOn(P, [0.015, 0.975], 0.032, 0.011), mat('#9aa0a6', { roughness: 0.4, metalness: 0.8 }), g);
  return g;
};
// Hava giriş kanalı (D2F114G75A, 4 hava yönlendirici + 3 hava emiş borusu): radyatör üst örtüsünün hemen arkasında, ortada
// büyük kubbe biçimli siyah kanal; havayı ızgaranın arkasından alır, sol uçtaki boruyla hava kutusunun önüne götürür.
const HG = { x: -0.04, w: 0.40, z0: 0.37, z1: 0.528, y0: 0.235, h: 0.098 };
// boru: kubbenin sol ucundan radyatör üst hortumunun üstünden, intercooler hortumunun altından hava kutusunun ön iç köşesine
const HG_BORU = () => [[0.15, 0.273, 0.449], [0.19, 0.28, 0.44], [0.26, 0.292, 0.418], [0.33, 0.298, 0.397], HK_GIRIS.clone().addScaledVector(HK_GIRIS_D, 0.035).toArray()];
BUILD.havagiris = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#232629', { roughness: 0.85, metalness: 0.04 }), k = mat('#2f3337', { roughness: 0.7, metalness: 0.1 });
  const { x, w, z0, z1, y0, h } = HG, zc = (z0 + z1) / 2, d = z1 - z0;
  // kubbe: üstten bakınca yuvarlatılmış dikdörtgen, yandan basık yarım elips (tek yüzey + taban dudağı)
  const N = 40, M = 14, P = [], I = [];
  for (let j = 0; j <= M; j++) { const v = j / M, a = v * PI / 2, r = Math.cos(a), yy = y0 + h * Math.sin(a);
    for (let i = 0; i <= N; i++) { const t = i / N * TAU, c = Math.cos(t), s = Math.sin(t);
      const sx = Math.sign(c) * Math.pow(Math.abs(c), 0.45), sz = Math.sign(s) * Math.pow(Math.abs(s), 0.45);   // süper elips
      P.push(x + (w / 2) * r * sx, yy, zc + (d / 2) * r * sz); } }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); dg.setIndex(I); dg.computeVertexNormals();
  mesh(dg, m, g);
  mesh(rbox(w + 0.012, 0.008, d + 0.012, 0.004, x, y0 + 0.002, zc), k, g);                                  // taban dudağı
  const rb = []; for (let i = 0; i < 6; i++) rb.push(box(0.006, 0.01, d * 0.7, x - w * 0.35 + i * w * 0.14, y0 + h - 0.006, zc));   // üst nervürler
  mesh(b_merge(rb), m, g);
  mesh(rbox(w * 0.75, 0.028, 0.012, 0.004, x, y0 + 0.012, z1 + 0.002), k, g);                               // ön ağız (örtünün altından hava alır)
  mesh(m2_at(latheY([[0.028, 0], [0.036, 0], [0.036, 0.03], [0.028, 0.03]], 24), V(0.125, 0.273, 0.454), V(1, 0, -0.2).normalize()), m, g);   // boru çıkış boynu
  const B = HG_BORU();
  mesh(tube(B, 0.03), m, g);                                                                                // hava emiş borusu (3)
  mesh(b_clampsOn(B, [0.05, 0.92], 0.031, 0.01), mat('#9aa0a6', { roughness: 0.4, metalness: 0.8 }), g);
  for (const zz of [z0 + 0.03, z1 - 0.03]) mesh(cylY(0.007, y0 - 0.006, y0 + 0.004, 10).translate(x - w / 2 + 0.03, 0, zz), mat('#1c1d20'), g);   // sökülebilir perçinler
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
  // M3: intercooler çıkışı motorun önünden alçaktan ortaya gelir, dozaj kelebeğine alttan girer (yan kanal yok)
  const B = [[ICP.x - 0.12, ICP.y + 0.14, ICP.z], [0.40, 0.14, 0.445], [0.22, 0.125, 0.345], [0.09, 0.2, 0.25], [0.056, 0.30, 0.205],
    [DOSER[0] + 0.002, DOSER[1] - 0.06, DOSER[2] + 0.004], [DOSER[0], DOSER[1] - 0.03, DOSER[2]]];
  mesh(tube(A, 0.025), m, g); mesh(tube(B, 0.028), m, g);
  mesh(b_ringsOn(A, [0.42, 0.62], 0.0265, 0.004), mat('#3c4046', { roughness: 0.5, metalness: 0.5 }), g); // sert boru birleşim halkaları
  mesh(b_clampsOn(A, [0.015, 0.4, 0.64, 0.985], 0.0255, 0.01), st, g);
  mesh(b_clampsOn(B, [0.02, 0.975], 0.0285, 0.011), st, g);
  return g;
};
// Hava kelebeği / dozaj gövdesi (D2F003L64A, 7): M3 — dik eksenli gövde (altta giriş flanşı, üstte manifold boynuna kare çıkış
// flanşı), önde elektrik motoru yuvası + konnektör, flanş cıvataları. Konum: DOSER (manifold boynunun altı, önde ortada).
BUILD.dozaj = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#9da3a9', { roughness: 0.45, metalness: 0.6 }), k = mat('#2a2d31', { roughness: 0.7 });
  const [x, y, z] = DOSER;
  mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.05, 28).translate(x, y, z), m, g);                          // gövde (y ±0,025)
  mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.006, 28).translate(x, y - 0.028, z), m, g);                // giriş flanşı (alt)
  mesh(new THREE.CylinderGeometry(0.041, 0.041, 0.008, 4).rotateY(PI / 4).translate(x, y + 0.029, z), m, g); // çıkış flanşı (kare, üst)
  mesh(rbox(0.046, 0.042, 0.04, 0.008, x, y + 0.002, z + 0.045), k, g);                                     // motor yuvası (önde)
  mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.04, 20).rotateX(PI / 2).translate(x - 0.012, y - 0.014, z + 0.048), k, g);   // motor gövdesi
  mesh(rbox(0.022, 0.016, 0.014, 0.003, x + 0.012, y + 0.012, z + 0.071), k, g);                             // konnektör (ön yüzde)
  for (const [a, b] of [[0.026, 0.026], [-0.026, 0.026], [0.026, -0.026], [-0.026, -0.026]])
    mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.012, 6).translate(x + a, y + 0.035, z + b), mat('#8f959b', { metalness: 0.8, roughness: 0.4 }), g);
  return g;
};
