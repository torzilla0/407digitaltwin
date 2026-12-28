// Elektrik — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { BUILD, C, PI, box, cylX, cylY, cylZ, earsX, latheX, latheY, mesh, rbox, tube } from './ortak.js';

// ---- elektrik ----
// Marş motoru (D2F558A55A): 2 kulaklı bağlama flanşı, burun, gövde bandı, arka kapak ve 2 saplama,
// solenoid (uç kapağı, 2 terminal + somun), bakır köprü.
BUILD.mars = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#3d4146', { roughness: 0.55, metalness: 0.5 }), a = mat('#b5bac0', { roughness: 0.5, metalness: 0.6 }),
    st = mat('#8a9096', { roughness: 0.35, metalness: 0.85 }), cu = mat('#b87333', { roughness: 0.4, metalness: 0.8 }), dk = mat('#1d2024', { roughness: 0.8 });
  const y = 0.05, z = -0.19, ys = y + 0.06;
  mesh(cylX(0.045, 0.285, 0.40, 32).translate(0, y, z), m, g);
  mesh(latheX([[0.045, 0], [0.047, 0], [0.047, 0.006], [0.045, 0.006]], 32).translate(0.335, y, z), m, g);   // gövde bandı
  mesh(latheX([[0, 0], [0.045, 0], [0.03, 0.04], [0.015, 0.045], [0, 0.045]], 28).translate(0.225, y, z), a, g); // burun (döküm)
  mesh(latheX([[0, 0], [0.05, 0], [0.05, 0.015], [0, 0.015]], 32).translate(0.27, y, z), a, g);              // ön kapak
  mesh(earsX(0.05, 2, 0.02, 0.27, 0.28, PI / 2 + 0.3).translate(0, y, z), a, g);                            // bağlama flanşı (2 kulak)
  for (const k of [0, 1]) { const an = PI / 2 + 0.3 + k * PI; mesh(cylX(0.006, 0.28, 0.288, 6).translate(0, y + 0.062 * Math.sin(an), z - 0.062 * Math.cos(an)), st, g); }
  mesh(latheX([[0, 0], [0.043, 0], [0.04, 0.012], [0.02, 0.016], [0, 0.016]], 28).translate(0.40, y, z), m, g); // arka kapak
  for (const an of [0.9, 0.9 + PI]) { const s = mesh(cylX(0.003, 0.29, 0.418, 6), st, g); s.position.set(0, y + 0.046 * Math.sin(an), z + 0.046 * Math.cos(an)); }
  mesh(cylX(0.024, 0.285, 0.37, 24).translate(0, ys, z), m, g);                                              // solenoid
  mesh(latheX([[0, 0], [0.024, 0], [0.022, 0.012], [0, 0.012]], 24).translate(0.37, ys, z), dk, g);          // uç kapağı
  for (const dz of [-0.011, 0.011]) {
    mesh(cylX(0.003, 0.382, 0.396, 8).translate(0, ys, z + dz), cu, g);
    mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.005, 6).rotateZ(PI / 2).translate(0.39, ys, z + dz), st, g);
  }
  mesh(tube([[0.394, ys, z + 0.011], [0.41, ys - 0.02, z + 0.02], [0.406, y + 0.02, z + 0.03]], 0.003, 6), cu, g);  // bakır köprü
  return g;
};
// Akü (D2F556A01A, 1 ve tepsi 32): kutu, ayak kenarı, kapak + hücre kapakları, katlanır sap, kurşun kutup başları
// ve pabuçlar, kısa kablo çıkışları, etiket, tepsi. Araç fotoğrafları (28 Ara 2026): akü kapalı siyah plastik bir kutunun
// içinde (BUILD.akukutusu); bu yüzden 1,5 cm alçaltıldı, kablolar kutunun dış yan duvarından çıkar (YOL.aku_arti / aku_eksi).
BUILD.aku = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#1f2328', { roughness: 0.7, metalness: 0.05 }), lid = mat('#3b5f8a', { roughness: 0.6 }),
    pb = mat('#8f9296', { roughness: 0.6, metalness: 0.6 }), st = mat('#b9bec3', { roughness: 0.35, metalness: 0.85 }),
    red = mat('#c0392b', { roughness: 0.6 }), blk = mat('#2b2e33', { roughness: 0.7 }), lbl = mat('#d9dde2', { roughness: 0.8 });
  const X = 0.66, Y = 0.245, Z = 0.28, dy = -0.015;
  mesh(rbox(0.175, 0.19, 0.278, 0.01, X, Y, Z), m, g);
  mesh(rbox(0.183, 0.012, 0.286, 0.004, X, 0.171 + dy, Z), m, g);                                           // ayak kenarı
  for (const dz of [-0.07, 0, 0.07]) mesh(box(0.004, 0.15, 0.012, X - 0.0895, Y - 0.005, Z + dz), m, g);   // yan kaburgalar
  mesh(rbox(0.177, 0.02, 0.28, 0.006, X, 0.36 + dy, Z), lid, g);
  for (let i = 0; i < 6; i++) mesh(cylY(0.007, 0.37 + dy, 0.374 + dy, 12).translate(X + 0.03, 0, Z - 0.1 + i * 0.04), blk, g); // hücre kapakları
  mesh(rbox(0.012, 0.004, 0.16, 0.002, X - 0.02, 0.372 + dy, Z), blk, g);                                   // katlanır sap
  for (const [dz, cm] of [[-0.11, red], [0.11, blk]]) {
    const zt = Z + dz;
    mesh(latheY([[0, 0], [0.011, 0], [0.009, 0.018], [0, 0.018]], 16).translate(0.62, 0.37 + dy, zt), pb, g);   // kutup başı
    mesh(rbox(0.03, 0.014, 0.026, 0.003, 0.62, 0.383 + dy, zt), st, g);                                    // pabuç
    mesh(cylZ(0.004, zt - 0.02, zt + 0.02, 6).translate(0.62, 0.383 + dy, 0), st, g);                      // sıkma cıvatası
    mesh(tube([[0.62, 0.377, zt], [0.69, 0.379, zt], [0.765, 0.36, zt]], 0.008, 8), cm, g);                // kutudan çıkışa (YOL ile aynı uç)
    mesh(latheY([[0, 0], [0.016, 0], [0.016, 0.014], [0.01, 0.02], [0, 0.02]], 16).translate(0.62, 0.378 + dy, zt), cm, g); // koruma kapağı
  }
  mesh(rbox(0.13, 0.11, 0.003, 0.002, X, Y + 0.01, Z + 0.1395), lbl, g);                                    // etiket
  mesh(rbox(0.1, 0.018, 0.0035, 0.001, X, Y + 0.04, Z + 0.1398), lid, g);
  // tepsi (32)
  const tm = mat('#25282c', { roughness: 0.85 });
  mesh(rbox(0.2, 0.008, 0.30, 0.003, X, 0.157 + dy, Z + 0.005), tm, g);                                  // arka kenarı şanzımandan 5 mm geride
  mesh(box(0.18, 0.03, 0.006, X + 0.01, 0.17 + dy, Z - 0.147), tm, g); mesh(box(0.2, 0.03, 0.006, X, 0.17 + dy, Z + 0.152), tm, g);
  return g;
};
// Kapalı kaputun iç yüzü (motor çerçevesi; tools/kaporta_kontrol ile aynı model, x ≈ 0,56–0,80 için ışın taramasından):
// y ≈ h0(z) + (−0,058 + 0,2·z)·(x − 0,68). Kaput modeli değişirse bu tablo yeniden ölçülmeli (aşağıdan yukarı ışın, kaput kapalı).
const m2_H0 = [[-0.2, 0.5], [-0.15, 0.494], [-0.1, 0.487], [-0.05, 0.479], [0, 0.471], [0.05, 0.463], [0.1, 0.455], [0.15, 0.446],
  [0.2, 0.438], [0.25, 0.429], [0.3, 0.42], [0.35, 0.411], [0.4, 0.402], [0.45, 0.389]];
const m2_kaputY = (x, z) => { const T = m2_H0; let i = 1; while (i < T.length - 1 && z > T[i][0]) i++;
  const [z0, a] = T[i - 1], [z1, b] = T[i], t = (z - z0) / (z1 - z0); return a + (b - a) * t + (-0.058 + 0.2 * z) * (x - 0.68); };
// Üstü bir yükseklik fonksiyonu olan kapalı kutu kabuğu (tabanı açık): üst ızgara + dört yan duvar. Kenarlarda yuvarlatma.
function m2_kutu(x0, x1, z0, z1, yb, ust, r = 0.01) {
  const ek = [0, 0.0015, 0.004, 0.0075, 0.012, r], ax = (a, b) => { const s = new Set();
    for (const e of ek) { s.add(+(a + e).toFixed(5)); s.add(+(b - e).toFixed(5)); }
    for (let v = a + r; v < b - r; v += 0.012) s.add(+v.toFixed(5)); return [...s].filter(v => v >= a && v <= b).sort((p, q) => p - q); };
  const xs = ax(x0, x1), zs = ax(z0, z1);
  const yy = (x, z) => { const d = Math.min(x - x0, x1 - x, z - z0, z1 - z); return ust(x, z) - (d < r ? r - Math.sqrt(Math.max(0, r * r - (r - d) ** 2)) : 0); };
  const P = [], I = [], nx = xs.length, nz = zs.length;
  for (const z of zs) for (const x of xs) P.push(x, yy(x, z), z);
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + nx; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const top = new THREE.BufferGeometry(); top.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); top.setIndex(I); top.computeVertexNormals();
  const W = [], duvar = (pts, dis) => { for (let k = 0; k < pts.length - 1; k++) { const [xa, za] = pts[k], [xb, zb] = pts[k + 1], ya = yy(xa, za), yb2 = yy(xb, zb);
    const q = dis ? [xa, yb, za, xb, yb, zb, xb, yb2, zb, xa, yb, za, xb, yb2, zb, xa, ya, za] : [xa, yb, za, xb, yb2, zb, xb, yb, zb, xa, yb, za, xa, ya, za, xb, yb2, zb];
    W.push(...q); } };
  duvar(xs.map(x => [x, z1]), true); duvar(xs.map(x => [x, z0]), false); duvar(zs.map(z => [x1, z]), false); duvar(zs.map(z => [x0, z]), true);
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(W, 3)); wg.computeVertexNormals();
  return { top, wg, yy };
}
// Akü kutusu (araç fotoğrafları, 28 Ara 2026; katalogda ayrı satır bulunamadı → temsili): aküyü tümüyle saran siyah plastik kutu.
// Kapak kaputun iç yüzünü 6 mm aralıkla izler; iç kenarı kaputun boyuna kaburgasının altından geçmek için pahlı. Kapakta kabartma
// "+" (iç-arka) ve "−" (dış-arka). Kablolar dış yan duvardaki lastik geçmelerden çıkar. Malzeme yarı saydam kabuk: akü seçilince
// içi görünür; röntgen modunda hayalete döner.
BUILD.akukutusu = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#202226', { roughness: 0.8, metalness: 0.03, kabuk: 0.9 }), k = mat('#15171a', { roughness: 0.85 });
  const X0 = 0.558, X1 = 0.778, Z0 = 0.137, Z1 = 0.442, YB = 0.172;                                         // YB: tepsi dudaklarının üstü
  const ust = (x, z) => m2_kaputY(Math.max(x, 0.6), z) - 0.007 - (x < 0.6 ? (0.6 - x) / 0.042 * 0.038 : 0)   // iç kenar pahı (kaput kaburgası)
    - (z > Z1 - 0.035 ? (z - Z1 + 0.035) * 0.25 : 0);                                                         // önde hafif eğim
  const { top, wg, yy } = m2_kutu(X0, X1, Z0, Z1, YB, ust, 0.012);
  mesh(top, m, g); mesh(wg, m, g);
  // kapak birleşim çizgisi (yanlarda ince kabarık bant) ve arka basamak
  const yS = 0.352;
  mesh(box(X1 - X0 + 0.004, 0.006, 0.004, (X0 + X1) / 2, yS, Z1 + 0.001), k, g);
  mesh(box(X1 - X0 + 0.004, 0.006, 0.004, (X0 + X1) / 2, yS, Z0 - 0.001), k, g);
  mesh(box(0.004, 0.006, Z1 - Z0, X1 + 0.001, yS, (Z0 + Z1) / 2), k, g);
  mesh(box(0.004, 0.006, Z1 - Z0, X0 - 0.001, yS, (Z0 + Z1) / 2), k, g);
  const s = Math.atan(0.178), uz = (x, z) => yy(x, z) + 0.0004;
  const plus = [new THREE.BoxGeometry(0.03, 0.0022, 0.006), new THREE.BoxGeometry(0.006, 0.0022, 0.03)];
  for (const p of plus) { p.rotateX(s); p.translate(0.625, uz(0.625, 0.215), 0.215); mesh(p, m, g); }           // "+" kabartması
  mesh(new THREE.BoxGeometry(0.03, 0.0022, 0.006).rotateX(s).translate(0.735, uz(0.735, 0.22), 0.22), m, g);   // "−" kabartması
  for (let i = 0; i < 4; i++) { const x = 0.63 + i * 0.04;                                                  // arka basamak çizgisi (yüzeyi izleyen parçalar)
    mesh(new THREE.BoxGeometry(0.04, 0.002, 0.004).rotateX(s).translate(x, uz(x, 0.175), 0.175), k, g); }
  // lastik kablo geçmeleri (dış yan duvar): + kablosu arkada, − ve şase önde
  for (const [y, z] of [[0.356, 0.165], [0.352, 0.398]]) mesh(latheX([[0.006, -0.003], [0.013, -0.003], [0.013, 0.006], [0.006, 0.006]], 16).translate(X1, y, z), k, g);
  // ön kilit dili
  mesh(rbox(0.04, 0.03, 0.008, 0.003, 0.68, yy(0.68, Z1) - 0.03, Z1 + 0.004), k, g);
  return g;
};
// Kızdırma bujileri ve kontrol kutusu (D2F559K70A): buji başlıkları, ortak kablo demeti, kutuda konnektör ve bağlama kulağı
BUILD.kizdirma = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#c7cbd0', { roughness: 0.4, metalness: 0.75 }), dk = mat('#2b2e33', { roughness: 0.7 }),
    st = mat('#8a9096', { roughness: 0.35, metalness: 0.85 });
  for (const x of C.cylX) {
    mesh(tube([[x, C.headBot + 0.008, 0.028], [x, 0.345, 0.083]], 0.0045, 8), m, g);
    mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.01, 6).translate(x, 0.35, 0.086), m, g);
    mesh(latheY([[0, 0], [0.0075, 0], [0.0075, 0.012], [0.004, 0.016], [0, 0.016]], 12).translate(x, 0.354, 0.088), dk, g); // başlık
  }
  mesh(tube([[C.cylX[0] + 0.01, 0.366, 0.088], [0, 0.37, 0.092], [C.cylX[3] - 0.01, 0.366, 0.088]], 0.0035, 6), dk, g);   // demet
  for (const x of C.cylX) mesh(tube([[x, 0.368, 0.089], [x, 0.369, 0.09]], 0.004, 6), dk, g);
  mesh(rbox(0.06, 0.075, 0.035, 0.006, -0.30, 0.33, -0.10), dk, g);
  for (let i = 0; i < 5; i++) mesh(box(0.05, 0.004, 0.004, -0.30, 0.3 + i * 0.014, -0.0825), dk, g);       // kasa kaburgaları
  mesh(rbox(0.03, 0.02, 0.022, 0.003, -0.30, 0.376, -0.10), mat('#1a1c1f'), g);                             // konnektör
  mesh(tube([[-0.30, 0.386, -0.1], [-0.30, 0.4, -0.09], [-0.28, 0.405, -0.07]], 0.004, 6), dk, g);
  mesh(rbox(0.006, 0.03, 0.03, 0.002, -0.269, 0.33, -0.10), st, g);                                        // bağlama kulağı (triger kapağına)
  mesh(cylX(0.0055, -0.272, -0.266, 6).translate(0, 0.345, -0.10), st, g);
  return g;
};

// ---- Cam suyu deposu (Faz F, araç fotoğrafı; M3 fotoğraf turu): aracın sağ ön köşesinde, alçakta, far arkasında; yalnız lila/mor
//      kapaklı dolum boynu yukarıda, radyatör örtüsünün sağ arka kenarının arkasında, GEP'in iç-önünde görünür. Depo gövdesi
//      çamurluk içinde (temsili). Katalog satırı indirilmedi → T. Pompası ve hortumları yok. ----
BUILD.camsuyu = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#d8d6cf', { roughness: 0.65, metalness: 0.0, kabuk: 0.6 }), y = mat('#7a70cf', { roughness: 0.45 }),
    k = mat('#2b2e33', { roughness: 0.7 });
  const X = -0.53, Y = -0.12, Z = 0.57;                                                                      // depo gövdesi merkezi (motor çerçevesi)
  const KP = [-0.418, 0.19, 0.50];                                                                           // M3: kapak (boynun üst ucu)
  mesh(rbox(0.13, 0.15, 0.13, 0.02, X, Y, Z), m, g);                                                          // depo gövdesi
  mesh(tube([[X + 0.05, Y + 0.08, Z - 0.04], [-0.455, 0.06, 0.53], [-0.43, 0.15, 0.51], [KP[0], KP[1], KP[2]]], 0.016, 12), m, g);   // dolum boynu
  mesh(latheY([[0, 0], [0.024, 0], [0.026, 0.004], [0.026, 0.02], [0.02, 0.026], [0, 0.026]], 24).translate(...KP), y, g);   // lila kapak
  mesh(box(0.014, 0.004, 0.02, KP[0] + 0.028, KP[1] + 0.008, KP[2]), y, g);                                   // kapak tırnağı
  mesh(rbox(0.026, 0.03, 0.02, 0.004, X + 0.04, Y - 0.07, Z + 0.06), k, g);                                  // pompa yuvası (temsili)
  return g;
};
