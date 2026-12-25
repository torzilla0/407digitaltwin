// Hava ve turbo — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { BUILD, DOSER, PI, TAU, TB, V, b_Y, b_clampsOn, b_hexAt, b_merge, b_ringsOn, box, cylX, cylY, earsX, latheX,
  latheY, mesh, rbox, scrollGeo, tube } from './ortak.js';

const COMP_IN = [0.178, TB.y, TB.z], COMP_OUT = [0.113, TB.y - 0.062, TB.z + 0.056];
const ICP = { x: 0.58, y: -0.02, z: 0.54 };      // intercooler merkezi (temsili)
const AB = { x: 0.52, y: 0.34, z: 0.0 };         // hava kutusu merkezi (temsili)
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

// Hava filtresi kutusu (D2F114G75A): alt gövde kaburgaları, kapak kaburgaları, klipsler, emiş ağzı
// kapağın yolu: [v, dx, dy, dz] düğümleri arasında doğrusal. Önce biraz yana/öne (soldaki motor demeti, arka köşedeki gövde
// sacı), sonra yukarı (sağdaki BSM'nin üstüne), en sonda yana. Voksel denetimiyle komşulara değmeyecek biçimde seçildi.
const HK_YOL = [[0, 0, 0, 0], [0.25, 0.012, 0.02, 0.015], [0.65, 0.012, 0.13, 0.005], [1, 0.04, 0.17, 0.02]];
const hk_yol = (K, v) => { let i = 1; while (i < K.length - 1 && v > K[i][0]) i++; const a = K[i - 1], b = K[i], t = Math.max(0, Math.min(1, (v - a[0]) / (b[0] - a[0])));
  return [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * t); };
BUILD.havakutusu = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2c2f34', { roughness: 0.8, metalness: 0.05 }), k = mat('#3a3e44', { roughness: 0.6, metalness: 0.2 });
  // kapak ve filtre elemanı ayrı düğüm: Rehber > İşlemler > yağ değişiminde (hava filtresi adımları) kalkar
  // (S.islem.alt['havakutusu.kapak'] / ['havakutusu.eleman'] 0…1; işlem yokken 0 → bugünkü yerinde)
  const kap = new THREE.Group(), el = new THREE.Group();
  mesh(rbox(0.38, 0.06, 0.24, 0.015, AB.x, AB.y - 0.04, AB.z), m, g);                  // alt gövde
  mesh(rbox(0.38, 0.06, 0.24, 0.015, AB.x, AB.y + 0.035, AB.z), m, kap);               // kapak
  mesh(box(0.325, 0.074, 0.153, AB.x, AB.y, AB.z), mat('#d9c58c', { roughness: 0.9, metalness: 0 }), el); // filtre elemanı
  g.add(kap, el);
  kap.userData.anim = (th, S) => { const v = +(S?.islem?.alt?.['havakutusu.kapak'] ?? 0) || 0; kap.position.set(...hk_yol(HK_YOL, v)); };
  el.userData.anim = (th, S) => { const v = +(S?.islem?.alt?.['havakutusu.eleman'] ?? 0) || 0; el.position.set(0, 0.085 * v, 0); };
  const EM = [[AB.x - 0.05, AB.y - 0.06, AB.z + 0.12], [AB.x - 0.06, AB.y - 0.1, AB.z + 0.25], [AB.x - 0.08, AB.y - 0.16, AB.z + 0.45], [AB.x - 0.09, AB.y - 0.18, AB.z + 0.56]];
  mesh(tube(EM, 0.035), m, g);                                                                              // emiş borusu
  const rib = [];
  for (let i = 0; i < 5; i++) { const x = AB.x - 0.14 + i * 0.07;
    for (const s of [-1, 1]) rib.push(box(0.006, 0.05, 0.008, x, AB.y - 0.045, AB.z + s * 0.122)); }      // alt gövde yan kaburgaları
  mesh(b_merge(rib), m, g);
  const kRib = [];
  for (let i = 0; i < 6; i++) kRib.push(box(0.004, 0.006, 0.2, AB.x - 0.15 + i * 0.06, AB.y + 0.067, AB.z)); // kapak üst kaburgaları
  kRib.push(box(0.34, 0.006, 0.004, AB.x, AB.y + 0.067, AB.z));
  mesh(b_merge(kRib), m, kap);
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
