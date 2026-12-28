// Soğutma — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { BUILD, C, PI, PULLEYS, RAD, TAU, b_at, b_clampsOn, b_hexAt, b_merge, b_ringsOn, box, circHole, cylX, cylY,
  earsX, gearX, latheX, latheY, mesh, rbox, tube } from './ortak.js';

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
// Faz F (araç fotoğrafı): kap aracın sağ ön köşesinde, amortisör kulesinin önünde; sarımsı yarı saydam, geniş, üstü kule hizasında.
// Eski merkez (−0.40, 0.33, 0.25) → (−0.46, 0.328, 0.26), üst kısım 17 → 21 cm geniş.
// M3 (araç fotoğrafı): sağ önde, amortisör kulesinin önünde, GEP'in arkasında-üstünde; enine uzun, basık, koyu yeşilimsi yarı
//     saydam gövde; dış uçta siyah basınç kapağı (uyarı üçgenli), iç tarafta küçük siyah hava alma kapağı; iç ön köşede
//     radyatörden gelen hava alma hortumu, altta pompa girişine inen çıkış hortumu (alt radyatör hortumuna bağlanır).
export const M3_GENLESME = { C: [-0.50, 0.295, 0.28], kapak: [-0.59, 0.339, 0.28], hava: [-0.47, 0.334, 0.305], giris: [-0.385, 0.315, 0.368], cikis: [-0.42, 0.192, 0.26] };
BUILD.genlesme = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#5d6a48', { roughness: 0.4, metalness: 0.0, kabuk: 0.6 }), k = mat('#1d1f22', { roughness: 0.45 }),
    hs = mat('#1f2226', { roughness: 0.8 }), E = M3_GENLESME, [cx, cy, cz] = E.C;
  mesh(rbox(0.28, 0.07, 0.16, 0.022, cx, cy, cz), m, g);                                                     // üst geniş gövde (x −0,62…−0,34)
  mesh(rbox(0.11, 0.012, 0.12, 0.005, E.kapak[0] + 0.01, cy + 0.037, cz), m, g);                              // kapak tarafı yükseltisi
  mesh(rbox(0.22, 0.07, 0.12, 0.018, cx + 0.01, cy - 0.06, cz), m, g);                                       // alt dar kısım
  const r = []; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) r.push(box(0.006, 0.055, 0.006, cx - 0.08 + i * 0.035, cy - 0.06, cz + s * 0.061));
  mesh(b_merge(r), m, g);                                                                                    // kaburgalar
  for (const dy of [-0.02, 0.015]) mesh(box(0.03, 0.002, 0.0015, cx + 0.08, cy + dy, cz + 0.0805), mat('#3c3f38'), g);   // MIN / MAX
  // basınç kapağı (siyah, tırtıllı) + üstte uyarı üçgeni
  const [kx, ky, kz] = E.kapak;
  mesh(latheY([[0, 0], [0.032, 0], [0.034, 0.004], [0.034, 0.024], [0.028, 0.03], [0, 0.03]], 28).translate(kx, ky, kz), k, g);
  const kn = []; for (let i = 0; i < 16; i++) { const a = i * TAU / 16; kn.push(box(0.004, 0.018, 0.004, kx + 0.035 * Math.cos(a), ky + 0.013, kz + 0.035 * Math.sin(a))); }
  mesh(b_merge(kn), k, g);
  mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.0015, 3).translate(kx, ky + 0.031, kz), mat('#e6e2d4', { roughness: 0.6 }), g);
  mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.0017, 3).translate(kx, ky + 0.0313, kz + 0.001), k, g);
  // küçük hava alma kapağı (sekizgen başlı)
  const [hx, hy, hz] = E.hava;
  mesh(cylY(0.016, hy - 0.004, hy + 0.004, 20).translate(hx, 0, hz), k, g);
  mesh(new THREE.CylinderGeometry(0.012, 0.013, 0.016, 8).translate(hx, hy + 0.012, hz), k, g);
  // giriş memesi + radyatörden hava alma hortumu (uçlar korunur: radyatör sağ üst köşesi → kabın iç ön köşesi)
  mesh(b_at(new THREE.CylinderGeometry(0.0065, 0.0065, 0.022, 12), E.giris, [0, 0, 1]), m, g);
  mesh(tube([[-0.349, 0.16, RAD.z - 0.03], [-0.36, 0.24, 0.46], [-0.375, 0.31, 0.40], [E.giris[0], E.giris[1], E.giris[2] + 0.008]], 0.006, 8), hs, g);
  // alt çıkış memesi + pompa girişine inen hortum (alt radyatör hortumuna)
  mesh(b_at(new THREE.CylinderGeometry(0.008, 0.008, 0.02, 12), E.cikis, [0, -1, 0]), m, g);
  mesh(tube([[E.cikis[0], E.cikis[1] - 0.006, E.cikis[2]], [-0.41, 0.12, 0.25], [-0.375, 0.03, 0.225], [-0.338, -0.045, 0.205]], 0.008, 8), hs, g);
  mesh(rbox(0.02, 0.02, 0.018, 0.003, cx + 0.128, cy - 0.078, cz + 0.052), k, g);                            // seviye sensörü (alt iç köşe)
  return g;
};

// ---- Radyatör üst örtüsü (Faz F, araç fotoğrafı): ızgaranın arkasında boydan boya siyah plastik örtü; radyatörün ve ön
//      traversin üstünü kapatır; ortasında kaput kilidi, solunda servis etiketi. Katalog satırı indirilmedi → temsili (T). ----
BUILD.radyatorortu = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2a2c2f', { roughness: 0.85, metalness: 0.02 }), k = mat('#1c1d20', { roughness: 0.7 }),
    st = mat('#9aa0a6', { roughness: 0.4, metalness: 0.8 });
  // Araç fotoğrafları (28 Ara 2026): farların arasını kaplayan geniş siyah panel; ortada kaput kilidi, solda dikdörtgen servis
  // etiketi, arka kenarda lastik conta. Kubbe biçimli hava giriş kanalı (havagiris) panelin hemen arkasında durur.
  const Y0 = 0.262, Z0 = 0.54, Z1 = 0.71;                                                                    // alt yüz, arka ve ön kenar (motor çerçevesi)
  const pts = [[-0.50, Z0 + 0.011], [0.70, Z0], [0.72, Z1], [-0.62, Z1], [-0.62, 0.62]];                         // üstten görünüş (x, z); sağ arka köşe far demeti için pahlı
  const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: false }); geo.rotateX(-PI / 2); geo.translate(0, Y0, 0);
  mesh(geo, m, g);                                                                                           // panel
  mesh(box(1.20, 0.012, 0.005, 0.10, Y0 - 0.003, Z0 + 0.0085), m, g);                                         // arka dudak (aşağı kıvrık)
  mesh(box(1.18, 0.008, 0.012, 0.10, Y0 + 0.01, Z0 + 0.013), k, g);                                          // arka kenar lastik contası
  mesh(box(1.32, 0.014, 0.006, 0.05, Y0 - 0.004, Z1 - 0.004), m, g);                                         // ön kenar kıvrımı
  const nv = []; for (const x of [-0.42, -0.30, 0.38, 0.50]) nv.push(box(0.012, 0.004, 0.11, x, Y0 + 0.008, (Z0 + Z1) / 2));   // sertlik nervürleri
  mesh(b_merge(nv), m, g);
  for (const x of [-0.52, -0.25, 0.30, 0.58]) mesh(cylY(0.007, Y0 + 0.006, Y0 + 0.011, 12).translate(x, 0, Z0 + 0.04), k, g);   // tıpalı perçinler
  // kaput kilidi (ortada): taban sacı, kilit gövdesi, kanca ve emniyet dili
  const KX = 0.08, KZ = 0.60;                                                                                 // kaputun ön kenarının altında
  mesh(rbox(0.10, 0.008, 0.075, 0.003, KX, Y0 + 0.01, KZ), st, g);
  mesh(rbox(0.05, 0.016, 0.04, 0.004, KX, Y0 + 0.021, KZ - 0.005), mat('#55595e', { roughness: 0.5, metalness: 0.6 }), g);
  mesh(box(0.016, 0.005, 0.03, KX, Y0 + 0.031, KZ - 0.005), k, g);                                           // kanca yuvası
  const hook = new THREE.TorusGeometry(0.01, 0.0025, 6, 14, PI); hook.rotateY(PI / 2); hook.translate(KX, Y0 + 0.031, KZ + 0.02);
  mesh(hook, st, g);
  mesh(box(0.012, 0.004, 0.035, KX + 0.03, Y0 + 0.022, KZ + 0.03), mat('#c9a227', { roughness: 0.5, metalness: 0.4 }), g);   // emniyet dili
  for (const dx of [-0.04, 0.04]) for (const dz of [-0.028, 0.028]) mesh(cylY(0.005, Y0 + 0.014, Y0 + 0.018, 6).translate(KX + dx, 0, KZ + dz), st, g);
  // servis etiketi (yazı satırları temsili; marka/logo yok)
  const LX = -0.13, LZ = 0.632;
  mesh(box(0.105, 0.0015, 0.066, LX, Y0 + 0.0068, LZ), mat('#e6e6e1', { roughness: 0.8 }), g);
  const yz = []; for (let i = 0; i < 6; i++) yz.push(box(i % 3 === 0 ? 0.08 : 0.06, 0.0006, 0.004, LX - (i % 3 === 0 ? 0 : 0.01), Y0 + 0.0078, LZ - 0.024 + i * 0.0095));
  mesh(b_merge(yz), mat('#3a3c40', { roughness: 0.8 }), g);
  mesh(box(0.018, 0.0007, 0.018, LX + 0.035, Y0 + 0.0079, LZ + 0.018), mat('#d8732a', { roughness: 0.7 }), g);   // uyarı kutucuğu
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
