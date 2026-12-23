// EGR — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { BUILD, DOSER, PI, PORT_Y, TAU, TB, b_at, b_merge, b_ringsOn, box, canBetween, cylY, cylZ, latheY, mesh, rbox,
  tube } from './ortak.js';

// ---- EGR ----
const EGR = { x: 0.272, y: 0.35 };
// EGR valfi (D2F116J87A, 1): gövde kaburgaları ve flanşları, vakum kapsülü memesi, cıvatalar, conta flanşı
BUILD.egrvalf = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b1b6bb', { roughness: 0.45, metalness: 0.6 }), st = mat('#8f959b', { roughness: 0.4, metalness: 0.8 }), k = mat('#2c2f33');
  mesh(rbox(0.055, 0.055, 0.06, 0.01, EGR.x, EGR.y + 0.02, 0.14), m, g);
  mesh(latheY([[0, 0], [0.03, 0], [0.033, 0.01], [0.034, 0.011], [0.034, 0.013], [0.03, 0.022], [0, 0.022]], 28).translate(EGR.x, EGR.y + 0.047, 0.14), k, g);
  mesh(b_at(new THREE.CylinderGeometry(0.0035, 0.0035, 0.014, 8), [EGR.x + 0.016, EGR.y + 0.072, 0.145], [0.6, 1, 0]), k, g);   // vakum memesi
  mesh(tube([[EGR.x, EGR.y + 0.03, 0.17], [0.26, 0.42, 0.21], [DOSER[0] + 0.01, DOSER[1] - 0.01, DOSER[2] - 0.01]], 0.013), m, g);
  mesh(rbox(0.06, 0.06, 0.008, 0.006, EGR.x, EGR.y + 0.02, 0.106), m, g);                                    // giriş flanşı (soğutucu)
  const r = []; for (const dx of [-0.018, 0, 0.018]) r.push(box(0.004, 0.05, 0.062, EGR.x + dx, EGR.y + 0.02, 0.14));
  mesh(b_merge(r), m, g);                                                                                     // gövde kaburgaları
  for (const [dx, dy] of [[-0.022, -0.004], [0.022, -0.004], [-0.022, 0.044], [0.022, 0.044]]) mesh(cylZ(0.004, 0.098, 0.104, 6).translate(EGR.x + dx, EGR.y + dy, 0), st, g);
  mesh(b_at(new THREE.CylinderGeometry(0.019, 0.019, 0.006, 20), [EGR.x, EGR.y + 0.035, 0.18], [0.0, 0.4, 0.9]), m, g);  // çıkış borusu flanşı
  return g;
};
// EGR soğutucusu (D2F116J87A, 2–4): kaburgalı gövde, uç flanşları ve cıvataları, boncuklu su memeleri, braket
BUILD.egrsogutucu = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#9ca1a6', { roughness: 0.5, metalness: 0.65 }), st = mat('#80868c', { roughness: 0.45, metalness: 0.8 }), k = mat('#2a2d31');
  mesh(tube([[0.19, PORT_Y + 0.01, -0.14], [0.235, 0.36, -0.11], [EGR.x, EGR.y, -0.07]], 0.012), m, g);
  mesh(canBetween([EGR.x, EGR.y, -0.07], [EGR.x, EGR.y, 0.1], 0.028, 0.013, 4), m, g);
  mesh(tube([[EGR.x, EGR.y, 0.1], [EGR.x, EGR.y + 0.01, 0.115]], 0.013), m, g);
  for (const z of [-0.075, 0.098]) {                                                                          // uç flanşları
    mesh(cylZ(0.022, z - 0.003, z + 0.003, 3).rotateZ(PI / 2).translate(EGR.x, EGR.y, 0), st, g);
    for (let k2 = 0; k2 < 3; k2++) { const a = PI / 2 + PI + k2 * TAU / 3; mesh(cylZ(0.004, z - 0.006, z + 0.006, 6).translate(EGR.x + 0.019 * Math.cos(a), EGR.y + 0.019 * Math.sin(a), 0), st, g); }
  }
  for (const z of [-0.04, 0.07]) {                                                                            // su memeleri
    mesh(cylY(0.007, EGR.y + 0.02, EGR.y + 0.045).translate(EGR.x, 0, z), k, g);
    mesh(new THREE.TorusGeometry(0.0072, 0.0015, 6, 18).rotateX(PI / 2).translate(EGR.x, EGR.y + 0.04, z), k, g);
  }
  mesh(box(0.004, 0.05, 0.03, EGR.x - 0.03, EGR.y - 0.01, 0.01), st, g);                                      // braket
  return g;
};
// EGR/turbo vakum elektrovalfleri (D2F116J87A, 16–18): konnektörlü gövdeler, memeler, vakum deposu, hortum kelepçeleri
BUILD.egrvakum = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2b2e33', { roughness: 0.6, metalness: 0.2 }), l = mat('#1c1e21', { roughness: 0.8 }), c = mat('#47637d', { roughness: 0.6 });
  for (const z of [0.1, 0.15]) {
    mesh(rbox(0.035, 0.04, 0.03, 0.005, 0.275, 0.22, z), m, g);
    mesh(rbox(0.016, 0.014, 0.02, 0.003, 0.275 + 0.024, 0.232, z), c, g);                                    // konnektör
    mesh(cylY(0.0035, 0.24, 0.252).translate(0.275 - 0.008, 0, z), m, g);                                     // memeler
    mesh(cylY(0.0035, 0.188, 0.2).translate(0.275 + 0.008, 0, z), m, g);
    mesh(box(0.006, 0.05, 0.03, 0.255, 0.21, z), mat('#6f747a', { metalness: 0.8, roughness: 0.4 }), g);     // braket
  }
  mesh(rbox(0.05, 0.08, 0.06, 0.01, -0.02, -0.04, 0.17), m, g);                                            // vakum deposu
  mesh(cylY(0.004, 0.0, 0.012).translate(-0.02, 0, 0.17), m, g);
  const H = [[[-0.02, 0.0, 0.17], [0.05, 0.12, 0.2], [0.2, 0.2, 0.17], [0.275, 0.2, 0.12]], [[0.275, 0.245, 0.1], [0.28, 0.32, 0.12], [EGR.x, EGR.y + 0.06, 0.14]],
    [[0.275, 0.245, 0.15], [0.25, 0.3, 0.0], [0.17, 0.25, -0.2], [TB.x + 0.02, TB.y - 0.06, TB.z - 0.05]]];
  for (const h of H) { mesh(tube(h, 0.0025, 6), l, g); mesh(b_ringsOn(h, [0.5], 0.0032, 0.0012), mat('#c7a63a', { roughness: 0.5 }), g); } // renk bantlı klips
  return g;
};
