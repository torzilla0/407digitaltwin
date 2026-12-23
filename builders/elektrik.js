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
// ve pabuçlar, kısa kablo çıkışları, etiket, tepsi.
BUILD.aku = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#1f2328', { roughness: 0.7, metalness: 0.05 }), lid = mat('#3b5f8a', { roughness: 0.6 }),
    pb = mat('#8f9296', { roughness: 0.6, metalness: 0.6 }), st = mat('#b9bec3', { roughness: 0.35, metalness: 0.85 }),
    red = mat('#c0392b', { roughness: 0.6 }), blk = mat('#2b2e33', { roughness: 0.7 }), lbl = mat('#d9dde2', { roughness: 0.8 });
  const X = 0.66, Y = 0.26, Z = 0.28;
  mesh(rbox(0.175, 0.19, 0.278, 0.01, X, Y, Z), m, g);
  mesh(rbox(0.183, 0.012, 0.286, 0.004, X, 0.171, Z), m, g);                                                // ayak kenarı
  for (const dz of [-0.07, 0, 0.07]) mesh(box(0.004, 0.15, 0.012, X - 0.0895, Y - 0.005, Z + dz), m, g);   // yan kaburgalar
  mesh(rbox(0.177, 0.02, 0.28, 0.006, X, 0.36, Z), lid, g);
  for (let i = 0; i < 6; i++) mesh(cylY(0.007, 0.37, 0.374, 12).translate(X + 0.03, 0, Z - 0.1 + i * 0.04), blk, g); // hücre kapakları
  mesh(rbox(0.012, 0.004, 0.16, 0.002, X - 0.02, 0.372, Z), blk, g);                                        // katlanır sap
  for (const [dz, cm] of [[-0.11, red], [0.11, blk]]) {
    const zt = Z + dz;
    mesh(latheY([[0, 0], [0.011, 0], [0.009, 0.018], [0, 0.018]], 16).translate(0.62, 0.37, zt), pb, g);   // kutup başı
    mesh(rbox(0.03, 0.014, 0.026, 0.003, 0.62, 0.383, zt), st, g);                                         // pabuç
    mesh(cylZ(0.004, zt - 0.02, zt + 0.02, 6).translate(0.62, 0.383, 0), st, g);                           // sıkma cıvatası
    mesh(tube([[0.62, 0.392, zt], [0.70, 0.40, zt], [0.765, 0.36, zt]], 0.008, 8), cm, g);
    mesh(latheY([[0, 0], [0.016, 0], [0.016, 0.014], [0.01, 0.02], [0, 0.02]], 16).translate(0.62, 0.378, zt), cm, g); // koruma kapağı
  }
  mesh(rbox(0.13, 0.11, 0.003, 0.002, X, Y + 0.01, Z + 0.1395), lbl, g);                                    // etiket
  mesh(rbox(0.1, 0.018, 0.0035, 0.001, X, Y + 0.04, Z + 0.1398), lid, g);
  // tepsi (32)
  const tm = mat('#25282c', { roughness: 0.85 });
  mesh(rbox(0.2, 0.008, 0.31, 0.003, X, 0.157, Z), tm, g);
  for (const dz of [-0.152, 0.152]) mesh(box(0.2, 0.03, 0.006, X, 0.17, Z + dz), tm, g);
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

// ---- Cam suyu deposu (Faz F, araç fotoğrafı): aracın sağ ön köşesinde, alçakta; yalnız sarı kapaklı dolum boynu yukarıda görünür.
//      Depo gövdesi çamurluk içinde, far arkasında (temsili). Katalog satırı indirilmedi → T. Pompası ve hortumları yok. ----
BUILD.camsuyu = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#d8d6cf', { roughness: 0.65, metalness: 0.0, kabuk: 0.6 }), y = mat('#f0d21a', { roughness: 0.5 }),
    k = mat('#2b2e33', { roughness: 0.7 });
  const X = -0.585, Z = 0.43;                                                                                // depo merkezi (motor çerçevesi)
  mesh(rbox(0.09, 0.20, 0.16, 0.02, X, -0.02, Z), m, g);                                                      // depo gövdesi
  mesh(tube([[X + 0.01, 0.08, Z + 0.04], [X + 0.025, 0.16, Z + 0.07], [X + 0.035, 0.215, Z + 0.09]], 0.016, 12), m, g);   // dolum boynu
  mesh(latheY([[0, 0], [0.024, 0], [0.026, 0.004], [0.026, 0.02], [0.02, 0.026], [0, 0.026]], 24).translate(X + 0.035, 0.215, Z + 0.09), y, g);   // sarı kapak
  mesh(rbox(0.026, 0.03, 0.02, 0.004, X + 0.03, -0.09, Z - 0.05), k, g);                                     // pompa yuvası (temsili)
  return g;
};
