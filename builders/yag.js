// Yağlama — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { BUILD, C, PI, TAU, beltPath, box, cylY, cylZ, gearX, latheY, mesh, rbox, ribbon, tube } from './ortak.js';

// ---- yağlama ----
BUILD.yagpompasi = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8e949a', { roughness: 0.55, metalness: 0.55 }), c = mat('#4a4f55', { roughness: 0.5, metalness: 0.8 }),
    d = mat('#2c3035', { roughness: 0.7, metalness: 0.4 });
  const x = -0.207, py = -0.11;
  mesh(rbox(0.065, 0.05, 0.1, 0.008, -0.18, py, 0.0), m, g);
  for (const [dx, dz] of [[-0.022, -0.038], [0.022, -0.038], [-0.022, 0.038], [0.022, 0.038]])            // gövde cıvataları
    mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.005, 6).translate(-0.18 + dx, py - 0.0275, dz), c, g);
  mesh(rbox(0.05, 0.004, 0.08, 0.002, -0.18, py - 0.026, 0), m, g);                                       // kapak plakası
  const sp = mesh(gearX(22, 0.0195, 0.0225, x, 0.007), c, g); sp.position.set(0, py, 0);
  mesh(ribbon(beltPath([[0, 0, 0.0185], [0, py, 0.0215]], 0.003), x, 0.007, -0.002, 0.004), c, g);
  mesh(tube([[-0.16, py - 0.02, 0.0], [-0.06, -0.165, 0.0], [0.04, -0.195, 0.0]], 0.009), m, g);
  mesh(rbox(0.022, 0.006, 0.03, 0.002, -0.15, py - 0.022, 0), m, g);                                      // emiş borusu flanşı
  mesh(latheY([[0.008, 0], [0.036, 0], [0.038, 0.003], [0.034, 0.008], [0.012, 0.014], [0.008, 0.014]], 32).translate(0.06, -0.213, 0), m, g); // süzgeç kabı
  mesh(cylY(0.03, -0.2135, -0.2125, 32).translate(0.06, 0, 0), d, g);                                    // süzgeç teli
  g.userData.anim = th => { sp.rotation.x = th * (0.0175 / 0.0215); };
  return g;
};
BUILD.yagfiltresi = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#9aa0a6', { roughness: 0.55, metalness: 0.5 }), k = mat('#2b2e33', { roughness: 0.6, metalness: 0.2 }),
    st = mat('#7d8288', { roughness: 0.4, metalness: 0.8 });
  const x = -0.08, z = 0.158;
  mesh(latheY([[0, 0], [0.04, 0], [0.042, 0.006], [0.042, 0.088], [0.045, 0.092], [0.045, 0.1], [0, 0.1]], 36).translate(x, -0.005, z), m, g); // gövde + ağız
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; mesh(box(0.006, 0.07, 0.006, x + 0.042 * Math.cos(a), 0.035, z + 0.042 * Math.sin(a)), m, g); } // döküm kaburgaları
  // kartuş kapağı (17): kaburgalı plastik + altıgen
  mesh(latheY([[0, 0], [0.04, 0], [0.04, 0.008], [0.036, 0.01], [0.036, 0.03], [0.03, 0.042], [0, 0.042]], 36).translate(x, 0.095, z), k, g);
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; mesh(box(0.004, 0.022, 0.006, x + 0.037 * Math.cos(a), 0.115, z + 0.037 * Math.sin(a)).rotateY(0), k, g); }
  mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 6).translate(x, 0.142, z), k, g);
  mesh(rbox(0.05, 0.06, 0.04, 0.006, x, 0.02, 0.122), m, g);
  for (const dy of [-0.02, 0.05]) mesh(cylZ(0.0055, 0.098, 0.104, 6).translate(x + 0.018, dy, 0), st, g);              // bağlantı cıvataları
  mesh(cylY(0.006, 0, 0.025).rotateZ(PI / 2).translate(x - 0.042, 0.02, z), k, g);                       // basınç müşürü
  mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.006, 6).rotateZ(PI / 2).translate(x - 0.06, 0.02, z), st, g);
  return g;
};
BUILD.yagcubugu = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#c9b16a', { roughness: 0.5, metalness: 0.4 }), t = mat('#3a3e43', { roughness: 0.6, metalness: 0.5 }),
    y = mat('#f2d21b', { roughness: 0.55 }), st = mat('#8a9096', { roughness: 0.4, metalness: 0.8 });
  // Faz F (araç fotoğrafı): sarı halka emme odasının önünde, kapak üst yüzünün altında → ağız 4,5 cm alçaltıldı (kapalı kaputa değmesin)
  mesh(tube([[0.155, -0.03, 0.14], [0.156, 0.15, 0.149], [0.155, 0.355, 0.15]], 0.0075, 10), t, g);      // kılavuz boru
  mesh(latheY([[0.0075, 0], [0.011, 0], [0.011, 0.012], [0.0075, 0.016]], 16).translate(0.155, 0.355, 0.15), t, g); // ağız
  mesh(tube([[0.155, 0.365, 0.15], [0.155, 0.40, 0.15]], 0.0035, 6), m, g);                              // çubuk
  // kılavuz boru kelepçesi (72) — silindir kapağına
  mesh(rbox(0.012, 0.016, 0.04, 0.003, 0.155, 0.36, 0.132), st, g);
  mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.005, 6).rotateX(PI / 2).translate(0.155, 0.36, 0.114), st, g);
  // sarı halka sap (videodan)
  mesh(latheY([[0.004, 0], [0.012, 0], [0.012, 0.012], [0.006, 0.016]], 16).translate(0.155, 0.40, 0.15), y, g);
  const ring = new THREE.TorusGeometry(0.014, 0.0045, 10, 28); ring.rotateY(PI / 2); ring.translate(0.155, 0.429, 0.15); mesh(ring, y, g);
  return g;
};
BUILD.fiskiyeler = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b0b5ba', { roughness: 0.4, metalness: 0.7 }), st = mat('#7d8288', { roughness: 0.4, metalness: 0.8 });
  for (const x of C.cylX) {
    mesh(box(0.012, 0.012, 0.012, x, 0.052, -0.05), m, g);
    mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.004, 6).translate(x, 0.045, -0.05), st, g);       // bilyalı valf cıvatası
    mesh(tube([[x, 0.055, -0.048], [x, 0.07, -0.038], [x, 0.082, -0.022]], 0.0028, 6), m, g);
    mesh(latheY([[0.0028, 0], [0.0042, 0.002], [0.0028, 0.006]], 8).translate(x, 0.082, -0.022), m, g);  // meme ucu
  }
  return g;
};
