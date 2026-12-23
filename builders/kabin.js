// Kabin mekaniği — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı). Gece D1-C: direksiyon kolonu ve simidi, pedallar, vites kolu,
// gösterge paneli iskeleti. Sol direksiyon: sürücü tarafı +X. Torpido duvarı z ≈ F_FW (−0,56); kabin tabanı y ≈ −0,165,
// tünel üstü y ≈ −0,06 (x ≤ 0,10). Isıtıcı ünitesi x −0,14…0,24, z −0,595…−0,925 aralığında; kabin parçaları bunun
// arkasından, altından ve sürücü tarafından geçer. Konum ve şekiller temsili (ölçü katalogda yok); numaralar mech 31/32/43/17
// ve equip 11 çizimlerinden. Yardımcı öneki: kb_.
import * as THREE from 'three';
import { BUILD, F_FW, PI, V, box, cylX, cylY, cylZ, extX, latheY, mergeGeos, mesh, rbox, shapeZY, tube } from './ortak.js';
import { SEL } from './aktarma.js';

// ---- ortak konumlar ----
const KB_W = [0.45, 0.33, -0.74];                          // direksiyon ara milinin üst ucu (BUILD.direksiyonmili: W)
const KB_D = V(0, 0.16, -0.37).normalize();                // kolon ekseni: W'den simide (yukarı-arkaya, ≈ 23°)
const KB_U = V(0, -KB_D.z, KB_D.y);                        // simit düzleminde "yukarı"
const KB_LEN = 0.40;                                       // W → simit merkezi
const kb_on = (t, dy = 0, dx = 0) => [KB_W[0] + dx, KB_W[1] + KB_D.y * t + KB_U.y * dy, KB_W[2] + KB_D.z * t + KB_U.z * dy];   // kolon çerçevesinde nokta
const KB_WC = kb_on(KB_LEN);                               // simit merkezi ≈ (0,45 · 0,49 · −1,11)
const KB_BEAM = { y: 0.49, z: -0.905, x0: -0.62, x1: 0.78 };// kabin traversi (gösterge paneli kirişi) ekseni
const KB_PED = { x: 0.45, piv: [0.45, 0.45, -0.655], clev: [0.45, 0.36, -0.665], pad: [0.385, 0.072, -0.80] };   // fren pedalı
const KB_ACC = { top: [0.268, 0.19, -0.588], pad: [0.265, -0.005, -0.77] };                                     // gaz pedalı
const KB_SV = { x: 0.45, y: 0.36, z: -0.556 };             // servo arka yüzü (itme çubuğu çıkışı; BUILD.frenservosu)
const KB_GS = { x: 0.08, y: 0.0, z: -1.01 };               // vites kolu pivotu (orta konsolda, el freninin önünde)
const KB_CON = { xr: -0.035, xl: 0.195, y: 0.10, z0: -0.918, zs: -0.945, z1: -1.56 };   // orta konsol iskeleti rayları (zs: traverse taşıyıcılar)

// ---- yardımcılar (kb_ öneki) ----
const kb_Y = new THREE.Vector3(0, 1, 0);
function kb_at(geo, p, dir, from = kb_Y) {                 // geometrinin 'from' eksenini 'dir' yönüne çevirip p'ye taşı
  geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(from, (dir.isVector3 ? dir.clone() : V(...dir)).normalize()));
  geo.translate(p[0], p[1], p[2]); return geo;
}
function kb_bar(p0, p1, w, t, side = [1, 0, 0]) {          // iki nokta arasında dikdörtgen kesitli çubuk; t kalınlığı 'side' yönünde
  const a = V(...p0), b = V(...p1), d = b.clone().sub(a), L = d.length(); d.normalize();
  const sx = V(...side).normalize(), z = new THREE.Vector3().crossVectors(sx, d).normalize(), x = new THREE.Vector3().crossVectors(d, z);
  const g = new THREE.BoxGeometry(t, L + w * 0.5, w);
  g.applyMatrix4(new THREE.Matrix4().makeBasis(x, d, z)); const m = a.add(b).multiplyScalar(0.5); g.translate(m.x, m.y, m.z); return g;
}
function kb_frame(o, p, x, y, z) {                         // nesneyi (x, y, z) eksen takımına ve p noktasına yerleştir
  o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); o.position.set(p[0], p[1], p[2]); return o;
}
const kb_hex = (r, h) => new THREE.CylinderGeometry(r, r, h, 6);
const kb_merge = list => mergeGeos(list);
const kb_rod = r => { const g = new THREE.CylinderGeometry(r, r, 1, 8); g.translate(0, 0.5, 0); return g; };   // boyu ölçeklenen çubuk (taban 0'da)

// ================= direksiyon =================
// Direksiyon kolonu (D2F441C01A, 01 otomatik şanzımanlı sürüm 4123 ES; 72 bağlama somunları): ara milin üst kardanından
// simide uzanan üst kolon: kardan çatalları, kolon gövdesi, üst yatak, kabin traversine bağlanan taşıyıcı plaka (4 somun),
// elle ayar kolu ve kontak kilidi gövdesi. Sabit (simidin dönmesi gerekli değil — kullanıcı kararı).
BUILD.direksiyonkolonu = ({ mat }) => {
  const g = new THREE.Group(), st = mat('#8e949a', { roughness: 0.4, metalness: 0.8 }), dk = mat('#3a3f45', { roughness: 0.55, metalness: 0.5 }),
    pl = mat('#1f2226', { roughness: 0.8, metalness: 0.1 });
  const c = new THREE.Group(); g.add(c);
  kb_frame(c, KB_W, new THREE.Vector3(-1, 0, 0), KB_U, KB_D);   // yerel: +z kolon ekseni (simide), +y yukarı, +x yolcu tarafı
  const S = [], D = [], P = [];
  S.push(new THREE.SphereGeometry(0.014, 14, 10));                                                          // üst kardan haçı
  for (const s of [-1, 1]) { S.push(box(0.006, 0.032, 0.026, s * 0.016, 0, -0.008)); S.push(box(0.032, 0.006, 0.026, 0, s * 0.016, 0.012)); }
  S.push(cylZ(0.012, 0.012, 0.06, 18));                                                                     // kısa mil
  D.push(latheY([[0.0, 0], [0.026, 0], [0.028, 0.01], [0.028, 0.24], [0.032, 0.245], [0.032, 0.29], [0.026, 0.295], [0.0, 0.295]], 32)
    .rotateX(PI / 2).translate(0, 0, 0.05));                                                                // kolon gövdesi + üst yatak
  S.push(cylZ(0.011, 0.345, 0.385, 16));                                                                    // yivli üst uç (simit göbeğine)
  D.push(box(0.09, 0.006, 0.14, 0, 0.038, 0.13));                                                           // taşıyıcı plaka (traverse)
  for (const s of [-1, 1]) D.push(box(0.006, 0.03, 0.13, s * 0.042, 0.022, 0.13));
  for (const [x, z] of [[-0.03, 0.08], [0.03, 0.08], [-0.03, 0.18], [0.03, 0.18]]) { S.push(cylY(0.004, 0.041, 0.056, 8).translate(x, 0, z)); S.push(kb_hex(0.0075, 0.007).translate(x, 0.048, z)); }   // 72
  S.push(cylX(0.007, -0.05, 0.05, 12).translate(0, -0.02, 0.17));                                           // ayar ekseni
  D.push(kb_bar([-0.05, -0.02, 0.17], [-0.058, -0.075, 0.29], 0.014, 0.006, [1, 0, 0]));                    // elle ayar kolu (sürücünün solunda)
  P.push(rbox(0.016, 0.03, 0.06, 0.006, -0.058, -0.085, 0.30));
  P.push(rbox(0.04, 0.045, 0.06, 0.008, 0.045, 0.0, 0.27));                                                 // kontak kilidi gövdesi (sağda)
  P.push(cylX(0.012, 0.064, 0.08, 16).translate(0, 0.004, 0.285));
  mesh(kb_merge(S), st, c); mesh(kb_merge(D), dk, c); mesh(kb_merge(P), pl, c);
  return g;
};

// Direksiyon simidi (D2F441A01A, 01: 4 kollu, OPR 10069/10081 sonrası; 02 simit cıvatası), hava yastığı göbeği (düz şekil,
// amblemsiz) ve kolon kapakları (04 üst, 05 alt, 07 süs kapağı; yarı saydam) + kumanda kolları.
BUILD.direksiyonsimidi = ({ mat }) => {
  const g = new THREE.Group(), rim = mat('#1d1f22', { roughness: 0.85, metalness: 0.05 }), sp = mat('#7d838a', { roughness: 0.45, metalness: 0.6 }),
    ab = mat('#2a2c30', { roughness: 0.7, metalness: 0.05 }), sh = mat('#2b2e33', { roughness: 0.8, metalness: 0.05, kabuk: 0.4 });
  const w = new THREE.Group(); g.add(w);
  kb_frame(w, KB_WC, new THREE.Vector3(-1, 0, 0), KB_U, KB_D);   // yerel: simit düzlemi xy, +z sürücüye
  const R = 0.186;
  mesh(new THREE.TorusGeometry(R, 0.0165, 12, 72), rim, w);                                                // simit (Ø ≈ 372)
  const S = [];                                                                                            // 4 kol: ikisi yatay, ikisi alt yanlarda
  for (const s of [-1, 1]) {
    S.push(kb_bar([s * 0.07, -0.012, -0.012], [s * (R - 0.004), -0.03, -0.004], 0.04, 0.012, [0, 0, 1]));
    const a = -PI / 2 + s * 0.62;
    S.push(kb_bar([s * 0.03, -0.055, -0.014], [(R - 0.004) * Math.cos(a), (R - 0.004) * Math.sin(a), -0.004], 0.03, 0.011, [0, 0, 1]));
  }
  S.push(cylZ(0.036, -0.07, -0.01, 24));                                                                  // göbek (mile oturan kısım)
  S.push(cylZ(0.012, -0.012, -0.004, 6));                                                                 // simit cıvatası (02)
  mesh(kb_merge(S), sp, w);
  mesh(kb_merge([rbox(0.155, 0.125, 0.055, 0.022, 0, 0.006, 0.012), rbox(0.11, 0.05, 0.03, 0.012, 0, -0.06, -0.004)]), ab, w);   // hava yastığı modülü
  const K = [rbox(0.13, 0.12, 0.105, 0.03, 0, -0.012, -0.108)];                                           // kolon kapakları (04/05/07)
  for (const s of [-1, 1]) K.push(kb_bar([s * 0.06, 0.0, -0.085], [s * 0.17, 0.018, -0.06], 0.014, 0.012, [0, 1, 0]));   // kumanda kolları
  mesh(kb_merge(K), sh, w);
  return g;
};

// ================= pedallar =================
// Pedal braketi (D2F445A10A — BVA4, sol direksiyon, OPR 10577 öncesi): torpido duvarına servo saplamalarıyla (71, 4 somun)
// bağlanan sac kutu, pedal mili (04) ve klipsi (05), stop lambası müşürü (10), traverse giden üst destek; servo itme çubuğu,
// körüğü ve pedal pimi (07) de burada çizildi.
BUILD.pedalbraketi = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#5a6067', { roughness: 0.6, metalness: 0.5 }), st = mat('#a2a8ae', { roughness: 0.35, metalness: 0.85 }),
    pl = mat('#1d2024', { roughness: 0.8 });
  const zf = F_FW - 0.018, M = [], S = [], P = [];
  M.push(rbox(0.15, 0.15, 0.006, 0.003, KB_SV.x, KB_SV.y, zf));                                           // torpido flanşı
  for (const [dx, dy] of [[-0.05, -0.05], [0.05, -0.05], [-0.05, 0.05], [0.05, 0.05]]) {                   // saplama uçları + somunlar (71)
    S.push(cylZ(0.004, zf - 0.016, zf + 0.008, 8).translate(KB_SV.x + dx, KB_SV.y + dy, 0));
    S.push(kb_hex(0.0075, 0.007).rotateX(PI / 2).translate(KB_SV.x + dx, KB_SV.y + dy, zf - 0.007));
  }
  const wall = [[zf, 0.30], [zf, 0.49], [-0.72, 0.49], [-0.72, 0.405], [-0.665, 0.375], [-0.615, 0.30]];    // yan duvar profili (z, y)
  for (const x of [0.398, 0.498]) M.push(extX(shapeZY(wall), x, 0.004));
  M.push(box(0.104, 0.005, 0.14, KB_PED.x, 0.4925, (zf - 0.72) / 2));                                     // üst sac
  M.push(kb_bar([KB_PED.x, 0.497, -0.70], [KB_PED.x, KB_BEAM.y + 0.002, KB_BEAM.z + 0.03], 0.04, 0.008, [0, 1, 0]));   // traverse destek
  S.push(cylX(0.0065, 0.39, 0.51, 12).translate(0, KB_PED.piv[1], KB_PED.piv[2]));                        // pedal mili (04)
  S.push(kb_hex(0.009, 0.006).rotateZ(PI / 2).translate(0.393, KB_PED.piv[1], KB_PED.piv[2]));
  S.push(box(0.003, 0.016, 0.012, 0.512, KB_PED.piv[1], KB_PED.piv[2]));                                 // klips (05)
  M.push(box(0.1, 0.022, 0.004, KB_PED.x, 0.42, -0.712));                                                  // stop müşürü braketi
  P.push(cylZ(0.009, -0.71, -0.685, 16).translate(KB_PED.x + 0.012, 0.42, 0));                             // stop lambası müşürü (10)
  S.push(cylZ(0.004, -0.685, -0.672, 8).translate(KB_PED.x + 0.012, 0.42, 0));
  P.push(rbox(0.018, 0.016, 0.02, 0.003, KB_PED.x + 0.012, 0.42, -0.722));
  P.push(tube([[KB_PED.x + 0.012, 0.42, -0.732], [KB_PED.x + 0.03, 0.45, -0.75], [KB_PED.x + 0.04, 0.475, -0.78]], 0.0035, 6));
  S.push(cylZ(0.0055, KB_PED.clev[2] + 0.01, KB_SV.z, 10).translate(KB_SV.x, KB_SV.y, 0));                // servo itme çubuğu
  P.push(latheY([[0.012, 0], [0.019, 0.006], [0.016, 0.014], [0.019, 0.022], [0.016, 0.03], [0.008, 0.04]], 18).rotateX(-PI / 2).translate(KB_SV.x, KB_SV.y, KB_SV.z));   // körük
  for (const s of [-1, 1]) S.push(box(0.003, 0.016, 0.026, KB_SV.x + s * 0.0075, KB_PED.clev[1], KB_PED.clev[2] + 0.004));   // çatal
  S.push(cylX(0.0045, KB_PED.x - 0.014, KB_PED.x + 0.014, 10).translate(0, KB_PED.clev[1], KB_PED.clev[2]));                // pedal pimi (07)
  mesh(kb_merge(M), m, g); mesh(kb_merge(S), st, g); mesh(kb_merge(P), pl, g);
  return g;
};

// Fren pedalı (D2F445A10A, 02) ve geniş lastik kapağı (03, otomatikte tek ve geniş): mil göbeği, itme çubuğu pimine kadar
// dik, sonra direksiyon milinin yanından geçmek için içe (merkeze doğru) kıvrılan sac kol.
BUILD.frenpedali = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#4b5157', { roughness: 0.55, metalness: 0.55 }), rb = mat('#1b1d20', { roughness: 0.9 });
  const { piv, clev, pad } = KB_PED, A = [];
  A.push(cylX(0.013, piv[0] - 0.016, piv[0] + 0.016, 20).translate(0, piv[1], piv[2]));                   // mil göbeği
  const path = [[piv[0], piv[1], piv[2]], [piv[0], clev[1], clev[2] - 0.002], [piv[0] - 0.018, 0.33, -0.676], [0.392, 0.295, -0.69],
    [pad[0] + 0.004, 0.22, -0.722], [pad[0], 0.14, -0.758], [pad[0], pad[1] + 0.02, pad[2] + 0.008]];
  for (let i = 0; i < path.length - 1; i++) A.push(kb_bar(path[i], path[i + 1], 0.024 - i * 0.0012, 0.008, [1, 0, 0]));
  A.push(cylX(0.009, piv[0] - 0.006, piv[0] + 0.006, 14).translate(0, clev[1], clev[2]));                 // pim gözü
  mesh(kb_merge(A), m, g);
  const nrm = V(0, 0.42, -0.91).normalize(), B = [];                                                       // kapak sürücüye bakar
  B.push(kb_at(rbox(0.115, 0.016, 0.07, 0.008, 0, 0, 0), pad, nrm));
  for (let i = 0; i < 5; i++) B.push(kb_at(box(0.1, 0.004, 0.004, 0, 0.009, -0.024 + i * 0.012), pad, nrm));
  mesh(kb_merge(B), rb, g);
  return g;
};

// Gaz pedalı (D2F116A01A, sol direksiyon: 01 elektronik pedal — hız sabitleyicisiz 1601 N5 / sabitleyicili 1601 Q4;
// 02 taban tamponu; 70/71 bağlama): torpido duvarındaki konum sensörlü gövde ve asılı pedal kolu.
BUILD.gazpedali = ({ mat }) => {
  const g = new THREE.Group(), pl = mat('#23262a', { roughness: 0.75, metalness: 0.1 }), st = mat('#a2a8ae', { roughness: 0.35, metalness: 0.85 }),
    rb = mat('#141518', { roughness: 0.95 });
  const { top, pad } = KB_ACC, P = [], S = [], R = [];
  P.push(rbox(0.05, 0.07, 0.035, 0.006, top[0], top[1], top[2]));                                          // sensör gövdesi
  P.push(rbox(0.07, 0.085, 0.006, 0.003, top[0], top[1] + 0.005, F_FW - 0.016));                           // bağlama plakası
  P.push(rbox(0.022, 0.02, 0.026, 0.003, top[0] - 0.012, top[1] + 0.045, top[2] + 0.004));                 // konnektör
  P.push(tube([[top[0] - 0.012, top[1] + 0.058, top[2] + 0.004], [top[0] - 0.02, top[1] + 0.09, top[2] + 0.004], [top[0] - 0.012, top[1] + 0.14, F_FW - 0.022]], 0.0035, 6));
  for (const [dx, dy] of [[-0.028, 0.035], [0.028, 0.035], [0, -0.03]]) S.push(kb_hex(0.0065, 0.006).rotateX(PI / 2).translate(top[0] + dx, top[1] + 0.005 + dy, F_FW - 0.022)); // 70/71
  const arm = [[top[0], top[1] - 0.03, top[2] - 0.012], [top[0], top[1] - 0.075, -0.635], [top[0] - 0.002, 0.06, -0.70], [pad[0], pad[1] + 0.03, pad[2] + 0.012]];
  for (let i = 0; i < arm.length - 1; i++) S.push(kb_bar(arm[i], arm[i + 1], 0.014, 0.006, [1, 0, 0]));
  const nrm = V(0, 0.3, -0.95).normalize();
  R.push(kb_at(rbox(0.046, 0.012, 0.12, 0.006, 0, 0, 0), pad, nrm));                                      // pedal yüzü
  for (let i = 0; i < 6; i++) R.push(kb_at(box(0.04, 0.003, 0.004, 0, 0.007, -0.05 + i * 0.02), pad, nrm));
  R.push(latheY([[0, 0], [0.022, 0], [0.02, 0.008], [0.012, 0.012], [0, 0.012]], 20).translate(pad[0], -0.161, pad[2] - 0.045));   // taban tamponu (02)
  mesh(kb_merge(P), pl, g); mesh(kb_merge(S), st, g); mesh(kb_merge(R), rb, g);
  return g;
};

// ================= vites kumandası =================
// Vites kolu konsolu (D2F224D55A, HP otomatik: 01 kumanda gövdesi, 03 vites ızgarası — OPR 10615 öncesi 2461 E3,
// 04 conta, 05 körük plakası, 70 somunlar): tünel üstünde, el freninin önünde. P-R-N-D ana yolu ve sürücü tarafında
// sıralı (M +/−) yol. Gövde yarı saydam: içindeki kol pivotu ve kablo bağlantısı görünür.
BUILD.viteskonsolu = ({ mat }) => {
  const g = new THREE.Group(), hs = mat('#2a2d31', { roughness: 0.7, metalness: 0.1, kabuk: 0.35 }), dk = mat('#141518', { roughness: 0.6 }),
    st = mat('#a2a8ae', { roughness: 0.35, metalness: 0.85 }), gr = mat('#5f656c', { roughness: 0.45, metalness: 0.6, kabuk: 0.6 });
  const { x, z } = KB_GS, H = [], D = [], S = [], G = [];
  H.push(rbox(0.11, 0.05, 0.15, 0.008, x, -0.026, z));                                                      // alt gövde (01)
  H.push(rbox(0.065, 0.075, 0.085, 0.01, x, 0.03, z));                                                      // seçici kule
  H.push(rbox(0.12, 0.05, 0.165, 0.01, x + 0.006, 0.103, z - 0.004));                                       // ızgara çerçevesi (03)
  G.push(box(0.12, 0.004, 0.165, x + 0.006, 0.129, z - 0.004));                                             // ızgara yüzü (03)
  // yol işaretleri: P-R-N-D ana yol (x 0,08), M yolu (x 0,108), bağlantı; konum çizgileri ve ± işaretleri
  D.push(box(0.011, 0.002, 0.07, x, 0.1315, z + 0.006), box(0.011, 0.002, 0.034, x + 0.028, 0.1315, z - 0.026), box(0.03, 0.002, 0.011, x + 0.014, 0.1315, z - 0.021));
  for (const dz of [0.032, 0.013, -0.004, -0.021]) D.push(box(0.012, 0.0015, 0.0025, x - 0.022, 0.1318, z + dz));
  D.push(box(0.01, 0.0015, 0.0025, x + 0.048, 0.1318, z - 0.012), box(0.0025, 0.0015, 0.01, x + 0.048, 0.1318, z - 0.012), box(0.01, 0.0015, 0.0025, x + 0.048, 0.1318, z - 0.042));
  D.push(rbox(0.13, 0.005, 0.18, 0.002, x, -0.053, z), new THREE.TorusGeometry(0.07, 0.004, 6, 40).rotateX(PI / 2).scale(0.95, 1, 1.3).translate(x, -0.054, z));   // körük plakası (05) + conta (04)
  D.push(cylZ(0.009, z + 0.075, z + 0.095, 16).translate(x + 0.02, -0.03, 0));                              // kablo çıkışı
  for (const [dx, dz] of [[-0.045, -0.065], [0.045, -0.065], [-0.045, 0.065], [0.045, 0.065]]) S.push(kb_hex(0.006, 0.006).translate(x + dx, 0.001, z + dz));   // somunlar (70)
  S.push(cylX(0.005, x - 0.035, x + 0.035, 10).translate(0, KB_GS.y, z));                                    // pivot mili
  mesh(kb_merge(H), hs, g); mesh(kb_merge(G), gr, g); mesh(kb_merge(D), dk, g); mesh(kb_merge(S), st, g);
  return g;
};

// Vites kolu (D2F224D55A, 01 kol + 02 topuz): S.vites'e göre hareket eder — 0 P (öne), 1 R, 2 N, 3 D, 4 M (D'den sürücü
// tarafına, sıralı +/−). Pivotun altındaki kol kablonun iç telini iter/çeker; tel kılıfı gövdenin ön ucunda sabit.
export const KB_LEV = { pitch: [0.25, 0.10, -0.03, -0.16, -0.16], roll: [0, 0, 0, 0, -0.22] };
BUILD.viteskolu = ({ mat }) => {
  const g = new THREE.Group(), st = mat('#b4b9be', { roughness: 0.35, metalness: 0.85 }), kn = mat('#3a3d42', { roughness: 0.55, metalness: 0.35 });
  const { x, y, z } = KB_GS, p = new THREE.Group(), q = new THREE.Group(); p.position.set(x, y, z); q.position.set(-x, -y, -z); p.add(q); g.add(p);
  mesh(kb_merge([cylY(0.0065, y - 0.05, y + 0.19, 12).translate(x, 0, z), cylX(0.009, x - 0.012, x + 0.012, 14).translate(0, y, z),
    new THREE.SphereGeometry(0.007, 10, 8).translate(x, y - 0.05, z)]), st, q);                              // kol + pivot göbeği + alt uç
  mesh(latheY([[0.006, 0], [0.017, 0.004], [0.02, 0.03], [0.024, 0.06], [0.023, 0.072], [0.014, 0.08], [0, 0.081]], 28).translate(x, y + 0.165, z), kn, q);   // topuz (02)
  const rod = mesh(kb_rod(0.0025), st, g), E = V(x, y - 0.05, z + 0.068), up = V(0, 1, 0), lo = new THREE.Vector3();
  g.userData.anim = (th, S) => {
    const k = Math.max(0, Math.min(4, Math.round((S && S.vites) || 0)));
    p.rotation.set(KB_LEV.pitch[k], 0, KB_LEV.roll[k]);
    p.updateMatrix(); lo.set(0, -0.05, 0).applyMatrix4(p.matrix);                                            // alt ucun yeni yeri
    const d = lo.clone().sub(E), L = d.length();
    rod.position.copy(E); rod.quaternion.setFromUnitVectors(up, d.normalize()); rod.scale.set(1, L, 1);
  };
  g.userData.anim(0, {});
  return g;
};

// Vites kumanda kablosu (D2F224D62A, 03 kablo, 02 şanzıman braketi, 71 klips): konsolun önünden ısıtıcı ünitesinin altından
// torpido duvarına (lastik geçiş), motor bölmesinde şanzımanın arkasından seçici koluna. Kılıf sabit; iç tel hareketli
// parçalarda (BUILD.viteskolu, BUILD.secicikol) çubuk olarak çizildi.
const KB_CABLE = [[KB_GS.x + 0.02, -0.03, KB_GS.z + 0.095], [KB_GS.x + 0.028, -0.034, -0.88], [0.14, -0.03, -0.80], [0.19, 0.0, -0.70],
  [0.222, 0.052, -0.615], [0.228, 0.08, -0.555], [0.238, 0.118, -0.50], [0.255, 0.158, -0.42], [0.284, 0.185, -0.31], [0.315, 0.2, -0.225],
  [0.338, 0.204, -0.178], [SEL.end[0] - 0.012, SEL.end[1], SEL.end[2] - 0.001], SEL.end];
BUILD.viteskablosu = ({ mat }) => {
  const g = new THREE.Group(), cb = mat('#1c1e21', { roughness: 0.85, metalness: 0.05 }), st = mat('#9aa0a6', { roughness: 0.4, metalness: 0.8 });
  const E = SEL.end, P = KB_CABLE, S = [], R = [];
  R.push(tube(P, 0.0055, 8));                                                                               // kılıf (03)
  S.push(cylX(0.0075, E[0] - 0.016, E[0], 12).translate(0, E[1], E[2]));                                    // kılıf ucu
  R.push(latheY([[0.006, 0], [0.026, 0], [0.026, 0.004], [0.012, 0.012], [0.007, 0.022]], 18).rotateX(-PI / 2).translate(0.228, 0.08, F_FW - 0.006)); // torpido geçiş lastiği
  S.push(box(0.034, 0.11, 0.004, E[0] - 0.004, 0.152, -0.135), box(0.03, 0.004, 0.04, E[0] - 0.006, E[1] - 0.009, -0.152));   // braket (02)
  for (const dy of [0.12, 0.17]) S.push(kb_hex(0.0065, 0.006).rotateX(PI / 2).translate(E[0] - 0.004, dy, -0.139));
  S.push(new THREE.TorusGeometry(0.0085, 0.0018, 6, 16).rotateY(PI / 2).translate(E[0] - 0.008, E[1], E[2]));                 // klips (71)
  const c = new THREE.CatmullRomCurve3(P.map(p => V(...p)), false, 'centripetal');
  for (const t of [0.12, 0.3]) { const q = c.getPointAt(t); R.push(rbox(0.018, 0.014, 0.02, 0.003, q.x, q.y - 0.004, q.z)); }   // taban klipsleri
  mesh(kb_merge(R), cb, g); mesh(kb_merge(S), st, g);
  return g;
};

// ================= gösterge paneli iskeleti =================
// Kabin traversi (gösterge paneli taşıyıcı kirişi): sürücü tarafında kalın, yolcu tarafında ince boru; uç braketleri (ön
// direklere), kolon asma braketi, pedal braketi desteğinin bağlandığı yer, panel ve gösterge bağlama dilleri. Numara katalogda yok.
BUILD.kabintraversi = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#4a5057', { roughness: 0.6, metalness: 0.55 }), st = mat('#a2a8ae', { roughness: 0.35, metalness: 0.85 });
  const { y, z, x0, x1 } = KB_BEAM, M = [], S = [];
  M.push(cylX(0.030, 0.06, x1, 28).translate(0, y, z));                                                     // sürücü tarafı Ø60
  M.push(cylX(0.023, x0, 0.08, 24).translate(0, y, z));                                                     // yolcu tarafı Ø46
  M.push(latheY([[0.023, 0], [0.03, 0.03], [0.03, 0.04], [0.023, 0.04]], 24).rotateZ(-PI / 2).translate(0.04, y, z));   // çap geçişi
  for (const [x, s] of [[x1, 1], [x0, -1]]) {                                                               // uç braketleri + cıvatalar
    M.push(rbox(0.008, 0.17, 0.12, 0.004, x + s * 0.004, y + 0.01, z));
    for (const [dy, dz] of [[-0.06, -0.04], [0.07, -0.04], [-0.06, 0.04], [0.07, 0.04]]) S.push(kb_hex(0.008, 0.007).rotateZ(PI / 2).translate(x + s * 0.011, y + 0.01 + dy, z + dz));
  }
  // kolon asma braketi: kolonun taşıyıcı plakasının iki yanında iki yanak (alt kenarı kolon eksenine paralel)
  const a = kb_on(0.10, 0.05), b = kb_on(0.21, 0.05);
  const cheek = [[a[2], a[1] - 0.006], [z + 0.03, y + 0.025], [b[2], y + 0.035], [b[2], b[1] - 0.012], [a[2], a[1] - 0.024]];
  for (const x of [KB_W[0] - 0.054, KB_W[0] + 0.05]) M.push(extX(shapeZY(cheek), x, 0.004));
  // orta konsol taşıyıcılarının, gösterge kümesinin ve panelin bağlandığı kulaklar
  for (const x of [KB_CON.xr, KB_CON.xl]) M.push(rbox(0.036, 0.03, 0.05, 0.004, x, y - 0.035, z - 0.02));
  for (const x of [-0.45, -0.18, 0.66]) { M.push(box(0.03, 0.06, 0.004, x, y + 0.055, z + 0.02)); S.push(cylZ(0.004, z + 0.015, z + 0.03, 8).translate(x, y + 0.07, 0)); }
  for (const x of [0.33, 0.57]) M.push(box(0.025, 0.05, 0.004, x, y + 0.045, z + 0.005));
  mesh(kb_merge(M), m, g); mesh(kb_merge(S), st, g);
  return g;
};

// Gösterge kümesi (equip 11, D2F661A01A: km/h, standart yağ seviyesi göstergesi, OPR 11556 öncesi — çizimde satır yok):
// sürücünün önünde siperlikli yuva, iki büyük kadran (hız, devir), ortada ekran, iki küçük kadran; yazı/amblem yok.
BUILD.gostergekumesi = ({ mat }) => {
  const g = new THREE.Group(), hs = mat('#26292d', { roughness: 0.8, metalness: 0.05 }), fc = mat('#0b0c0e', { roughness: 0.5, metalness: 0.1 }),
    rg = mat('#aeb4ba', { roughness: 0.3, metalness: 0.85 }), nd = mat('#e8742c', { roughness: 0.5, metalness: 0.0 });
  const c = new THREE.Group(); g.add(c);
  const tilt = 0.30;
  kb_frame(c, [0.45, 0.60, -0.905], new THREE.Vector3(-1, 0, 0), V(0, Math.cos(tilt), Math.sin(tilt)), V(0, Math.sin(tilt), -Math.cos(tilt)));   // +z sürücüye
  mesh(kb_merge([rbox(0.30, 0.12, 0.085, 0.02, 0, 0, -0.03), rbox(0.32, 0.012, 0.12, 0.006, 0, 0.066, 0.0)]), hs, c);   // yuva + siperlik
  mesh(kb_merge([box(0.28, 0.1, 0.004, 0, -0.002, 0.014), box(0.05, 0.035, 0.002, 0, -0.01, 0.017)]), fc, c);         // kadran yüzü + ekran
  const RG = [], ND = [];
  for (const s of [-1, 1]) {
    RG.push(new THREE.TorusGeometry(0.046, 0.0035, 6, 40).translate(s * 0.075, 0, 0.017));
    RG.push(new THREE.TorusGeometry(0.018, 0.0022, 6, 24).translate(s * 0.125, -0.03, 0.017));
    for (let i = 0; i <= 8; i++) { const a = PI * 1.25 - i * PI * 1.5 / 8, t = new THREE.BoxGeometry(0.002, 0.008, 0.001);
      t.rotateZ(a - PI / 2); t.translate(s * 0.075 + 0.038 * Math.cos(a), 0.038 * Math.sin(a), 0.017); RG.push(t); }
    const b = new THREE.BoxGeometry(0.0025, 0.036, 0.0015); b.translate(0, 0.016, 0); b.rotateZ(s > 0 ? 0.9 : -0.5); b.translate(s * 0.075, 0, 0.019); ND.push(b);
  }
  mesh(kb_merge(RG), rg, c); mesh(kb_merge(ND), nd, c);
  return g;
};

// Orta konsol iskeleti: traversten inen iki taşıyıcı, konsol boyunca iki ray, tünele/tabana ayaklar ve çapraz bağlantılar
// (döşeme yok). El freni kolu ve vites konsolu rayların arasında kalır. Numara katalogda yok.
BUILD.ortakonsol = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#555b62', { roughness: 0.6, metalness: 0.5 }), st = mat('#a2a8ae', { roughness: 0.35, metalness: 0.85 });
  const { xr, xl, y, z0, zs, z1 } = KB_CON, M = [], S = [];
  const floor = x => x <= 0.10 ? -0.056 : x >= 0.16 ? -0.161 : -0.056 - (x - 0.10) / 0.06 * 0.105;          // tünel / taban üst yüzü
  const top = KB_BEAM.y - 0.05;
  for (const x of [xr, xl]) {
    M.push(box(0.022, 0.022, z0 - z1, x, y, (z0 + z1) / 2));                                               // ray
    M.push(box(0.03, top - y, 0.02, x, (top + y) / 2, zs));                                                // traverse taşıyıcı
    for (const zz of [z0 - 0.02, -1.20, z1 + 0.02]) {
      const yb = floor(x);
      M.push(box(0.02, y - yb, 0.02, x, (y + yb) / 2, zz));                                                // ayak
      M.push(box(0.05, 0.004, 0.04, x, yb + 0.002, zz));                                                   // taban pabucu
      S.push(kb_hex(0.007, 0.006).translate(x, yb + 0.007, zz));
    }
  }
  for (const zz of [z0, -1.20, z1]) M.push(box(xl - xr, 0.016, 0.016, (xl + xr) / 2, y + 0.003, zz));     // çapraz bağlantılar
  for (const x of [xr, xl]) M.push(kb_bar([x, y - 0.012, z0 - 0.03], [x, floor(x) + 0.012, -1.18], 0.016, 0.004, [1, 0, 0]));   // yan köşegenler
  M.push(box(0.09, 0.004, 0.06, (xr + 0.10) / 2 + 0.005, -0.052, -1.20));                                   // tünel bağlama sacı
  mesh(kb_merge(M), m, g); mesh(kb_merge(S), st, g);
  return g;
};
