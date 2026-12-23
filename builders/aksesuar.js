// Aksesuar kayışı — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { ACC, BUILD, PI, TAU, beltPath, box, c_merge, cylX, cylY, latheX, mesh, rbox, ribbon, tube } from './ortak.js';

// ---- aksesuar kayışı ----
const AX0 = -0.282;
const accRatio = r => 0.072 / r;
// 6PK kayış: sırt + iç yüzde 6 V kanal
BUILD.akskayis = ({ mat }) => {
  const path = beltPath([ACC.krank, ACC.komp, ACC.alt, ACC.gergi], 0.003), parts = [ribbon(path, AX0, 0.0214, -0.0012, 0.0035)];
  for (let i = 0; i < 6; i++) parts.push(ribbon(path, AX0 - 0.0089 + i * 0.00356, 0.0022, -0.0032, -0.0011));
  return mesh(c_merge(parts), mat('#1e2023', { roughness: 0.85, metalness: 0.05 }));
};
function vPulley(r, w) {
  const pts = [[0.008, -w / 2]], n = 10;
  for (let i = 0; i <= n; i++) pts.push([i % 2 ? r - 0.003 : r, -w / 2 + w * i / n]);
  pts.push([0.008, w / 2], [0.008, -w / 2]);
  return latheX(pts, 40);
}
// Valeo tipi alternatör (D2F557A55A, 1): havalandırma pencereli ön ve arka gövde, 4 bağlantı saplaması,
// bağlama kulakları, arka plastik kapak, B+ terminali ve konnektör, 6 kanallı kasnak.
BUILD.alternator = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b5bac0', { roughness: 0.5, metalness: 0.6 }), k = mat('#3a3e43', { roughness: 0.6, metalness: 0.4 }),
    dk = mat('#1d2024', { roughness: 0.8, metalness: 0.2 }), st = mat('#8a9096', { roughness: 0.35, metalness: 0.85 }), cu = mat('#b87333', { roughness: 0.4, metalness: 0.8 });
  const [u, v, r] = ACC.alt, at = (x, a, rr) => [x, v + rr * Math.sin(a), u + rr * Math.cos(a)];
  const body = mesh(latheX([[0.02, 0], [0.066, 0], [0.074, 0.008], [0.075, 0.058], [0.078, 0.06], [0.078, 0.066], [0.075, 0.068], [0.075, 0.1], [0.066, 0.118], [0.06, 0.13], [0.02, 0.13]], 40), m, g);
  body.position.set(-0.27, v, u);
  for (let i = 0; i < 14; i++) {                                                                         // ön ve arka havalandırma pencereleri
    const a = i * TAU / 14 + 0.1;
    for (const [xc, L] of [[-0.245, 0.03], [-0.172, 0.036]]) { const b = box(L, 0.004, 0.011, 0, 0, 0); b.rotateX(-a); b.translate(...at(xc, a, 0.0745)); mesh(b, dk, g); }
  }
  for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; const s = mesh(cylX(0.0045, -0.268, -0.146, 10), st, g); s.position.set(0, ...at(0, a, 0.073).slice(1)); } // saplamalar
  for (const a of [PI + 0.65, PI - 0.65]) for (const x0 of [-0.21, -0.165]) {                           // bağlama kulakları (motora doğru; triger kapağının arkasında)
    const p = at(0, a, 0.088); const e = new THREE.Group(); g.add(e);
    mesh(rbox(0.02, 0.03, 0.03, 0.006, x0 + 0.01, p[1], p[2]), m, e);
    mesh(cylX(0.0055, x0 - 0.002, x0 + 0.022, 10).translate(0, p[1], p[2]), dk, e);
  }
  mesh(latheX([[0, 0], [0.06, 0], [0.062, 0.006], [0.055, 0.02], [0.03, 0.026], [0, 0.026]], 36).translate(-0.142, v, u), dk, g); // arka kapak
  mesh(cylX(0.004, -0.12, -0.1, 8).translate(0, v + 0.03, u - 0.025), cu, g);                           // B+ saplaması
  mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.006, 6).rotateZ(PI / 2).translate(-0.113, v + 0.03, u - 0.025), st, g);
  mesh(latheX([[0, 0], [0.011, 0], [0.011, 0.012], [0.005, 0.02], [0, 0.02]], 16).translate(-0.124, v + 0.03, u - 0.025), mat('#a83228', { roughness: 0.7 }), g); // kırmızı kapak
  mesh(rbox(0.018, 0.02, 0.028, 0.003, -0.122, v - 0.03, u - 0.018), dk, g);                              // regülatör konnektörü
  const pul = mesh(vPulley(r, 0.024), k, g); pul.position.set(AX0, v, u);
  mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.008, 6).rotateZ(PI / 2).translate(AX0 - 0.016, v, u), st, g); // kasnak somunu
  g.userData.anim = th => { pul.rotation.x = th * accRatio(r); };
  return g;
};
// Klima kompresörü (D2F667N10A): kaburgalı gövde, arka kafa ve 4 cıvata, emiş/basma rakorları (flanşlı),
// bağlama kulakları, elektromanyetik kavrama (bobin gövdesi, perçinli disk, göbek somunu) ve konnektör kablosu.
BUILD.kompresor = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#a3a9af', { roughness: 0.5, metalness: 0.55 }), k = mat('#2f3236', { roughness: 0.6, metalness: 0.4 }),
    dk = mat('#1d2024', { roughness: 0.8, metalness: 0.2 }), st = mat('#8a9096', { roughness: 0.35, metalness: 0.85 });
  const [u, v, r] = ACC.komp, at = (x, a, rr) => [x, v + rr * Math.sin(a), u + rr * Math.cos(a)];
  mesh(latheX([[0.0, 0], [0.056, 0], [0.06, 0.006], [0.06, 0.118], [0.063, 0.122], [0.063, 0.128], [0.057, 0.13], [0.057, 0.145], [0.0, 0.145]], 40).translate(-0.265, v, u), m, g);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2, b = box(0.1, 0.006, 0.006, 0, 0, 0); b.rotateX(-a); b.translate(...at(-0.195, a, 0.061)); mesh(b, m, g); } // boyuna kaburgalar
  for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; mesh(cylX(0.0055, -0.122, -0.114, 6).translate(0, ...at(0, a, 0.05).slice(1)), st, g); } // arka kafa cıvataları
  // rakor bloğu ve borular
  mesh(rbox(0.07, 0.03, 0.045, 0.008, -0.17, v + 0.067, u), m, g);
  for (const [x, rr] of [[-0.19, 0.009], [-0.15, 0.007]]) {
    mesh(rbox(0.026, 0.008, 0.03, 0.002, x, v + 0.086, u), m, g);
    mesh(cylY(rr, v + 0.09, v + 0.115, 14).translate(x, 0, u), st, g);
    mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.006, 6).translate(x, v + 0.093, u + 0.011), st, g);
  }
  for (const a of [PI - 0.6, PI + 0.6]) for (const x0 of [-0.262, -0.14]) {                              // bağlama kulakları
    const p = at(0, a, 0.07); mesh(rbox(0.022, 0.024, 0.024, 0.005, x0 + 0.011, p[1], p[2]), m, g);
    mesh(cylX(0.005, x0 - 0.003, x0 + 0.025, 10).translate(0, p[1], p[2]), dk, g);
  }
  mesh(latheX([[0.03, 0], [0.052, 0], [0.052, 0.008], [0.03, 0.008]], 36).translate(-0.27, v, u), dk, g);          // bobin gövdesi
  const pul = mesh(vPulley(r, 0.024), k, g); pul.position.set(AX0, v, u);
  const cl = new THREE.Group(); g.add(cl); cl.position.set(0, v, u);                                     // kavrama diski
  mesh(cylX(0.045, AX0 - 0.018, AX0 - 0.012, 28), k, cl);
  mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.007, 6).rotateZ(PI / 2).translate(AX0 - 0.021, 0, 0), st, cl);
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3; mesh(cylX(0.004, AX0 - 0.0205, AX0 - 0.0175, 8).translate(0, 0.028 * Math.sin(a), 0.028 * Math.cos(a)), st, cl); }
  mesh(tube([at(-0.266, 0.4, 0.052), at(-0.25, 0.5, 0.072), at(-0.22, 0.7, 0.078)], 0.003, 6), dk, g);   // bobin kablosu
  mesh(rbox(0.016, 0.012, 0.022, 0.003, ...at(-0.215, 0.72, 0.078)), dk, g);
  g.userData.anim = th => { pul.rotation.x = th * accRatio(r); };
  return g;
};
// Otomatik gergi (D2F557A55A, 6): yaylı gövde, kol, makara (dış kapaklı) ve ayar işaretleri
BUILD.akgergi = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#c9ccd0', { roughness: 0.35, metalness: 0.7 }), b = mat('#3a3e43', { roughness: 0.6, metalness: 0.4 }),
    st = mat('#8a9096', { roughness: 0.35, metalness: 0.85 });
  const [u, v, r] = ACC.gergi, pv = [v - 0.07, u + 0.022];                                            // pivot (y, z)
  const rl = mesh(latheX([[0.008, -0.012], [r - 0.002, -0.012], [r, -0.01], [r, 0.01], [r - 0.002, 0.012], [0.008, 0.012], [0.008, -0.012]], 36), m, g); rl.position.set(AX0, v, u);
  mesh(latheX([[0, 0], [0.016, 0], [0.016, 0.004], [0, 0.006]], 20).translate(AX0 - 0.016, v, u), b, g);   // toz kapağı
  mesh(latheX([[0, 0], [0.03, 0], [0.032, 0.003], [0.032, 0.01], [0.03, 0.012], [0, 0.012]], 28).translate(AX0 + 0.002, pv[0], pv[1]), b, g); // yay gövdesi (yassı)
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6; mesh(box(0.01, 0.004, 0.005, AX0 + 0.008, pv[0] + 0.032 * Math.sin(a), pv[1] + 0.032 * Math.cos(a)), b, g); }
  const dy = v - pv[0], dz = u - pv[1], L = Math.hypot(dy, dz);                                        // kol
  const arm = new THREE.Group(); g.add(arm); arm.position.set(AX0 + 0.008, pv[0], pv[1]); arm.rotation.x = Math.atan2(dz, dy);
  mesh(rbox(0.008, L + 0.03, 0.03, 0.006, 0, L / 2, 0), b, arm);
  mesh(box(0.009, 0.009, 0.009, 0, L * 0.45, 0), mat('#111316'), arm);                                  // 3/8" kare yuva
  mesh(cylX(0.0085, AX0 - 0.006, AX0 + 0.002, 6).translate(0, pv[0], pv[1]), st, g);                   // pivot cıvatası
  mesh(box(0.004, 0.012, 0.003, AX0 - 0.001, pv[0] + 0.03, pv[1] - 0.02), mat('#d9b23c'), g);                 // işaret
  g.userData.anim = th => { rl.rotation.x = th * accRatio(r); };
  return g;
};
