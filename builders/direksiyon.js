// Direksiyon — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { BUILD, PI, SIDES, TAU, WY, WZ, box, canBetween, cylX, cylY, latheX, latheY, mesh, rbox, s_kp, s_rotKP,
  s_state, tube } from './ortak.js';

// Elektro-hidrolik direksiyon (sol direksiyon, OPR 10597 öncesi): kremayer kutusu D2F440A65A, bileşenler D2F440D01A,
// elektrikli pompa (GEP) D2F440G05A, yüksek/alçak basınç boruları + direksiyon yağı soğutucusu D2F440H51A,
// ara mil ve kardan D2F441C01A. Konumlar temsili: kremayer ön aksın arkasında, aks şasisi yüksekliğinde;
// pinyon sürücü (sol, +X) tarafında; GEP sol önde, akünün altında.
const D_RK = { y: -0.14, z: -0.296, x0: -0.22, x1: 0.38 };         // kremayer ekseni: önde şanzıman/intercooler hortumu, arkada viraj demiri yatakları arasında
const D_IN = { L: 0.47, R: -0.31 };                                 // iç rotiller (körük uçları)
const D_PIN = { x: 0.29, dir: new THREE.Vector3(0, 0.75, -0.66).normalize() };   // pinyon ekseni: yukarı-arkaya
const D_GEP = [0.66, -0.05, 0.33];                                  // pompa motoru merkezi
const d_eye = (xc, s) => [xc - s * 0.065, WY - 0.03, WZ - 0.165];   // poryadaki rot kolu gözü (BUILD.porya ile aynı)
function d_bellowX(x0, x1, rS, rL, n, y, z) {                       // X ekseninde katlantılı körük
  const L = x1 - x0, pts = [[rS, 0], [rS, 0.008]];
  for (let i = 0; i <= 2 * n; i++) { const t = 0.008 + (L - 0.016) * i / (2 * n); pts.push([i % 2 ? rL * 0.78 : rL, t]); }
  pts.push([rS, L - 0.008], [rS, L]);
  return latheX(pts, 24).translate(x0, y, z);
}
function d_along(p0, dir, t) { return [p0[0] + dir.x * t, p0[1] + dir.y * t, p0[2] + dir.z * t]; }
function d_cylAlong(r, p0, dir, len, seg = 20) {                    // p0'dan dir yönünde silindir
  const g = new THREE.CylinderGeometry(r, r, len, seg);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir));
  const c = d_along(p0, dir, len / 2); g.translate(c[0], c[1], c[2]); return g;
}
function d_hex(r, h, x, y, z) { const g = new THREE.CylinderGeometry(r, r, h, 6); g.translate(x, y, z); return g; }

BUILD.direksiyonkutusu = ({ mat }) => {
  const g = new THREE.Group(), alu = mat('#a9afb5', { roughness: 0.5, metalness: 0.6 }), st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 }),
    dk = mat('#2a2d31', { roughness: 0.7, metalness: 0.3 });
  const { y, z, x0, x1 } = D_RK, L = x1 - x0;
  // gövde: sol (pinyon/valf) tarafı döküm blok, sağ tarafı hidrolik silindir borusu
  mesh(latheX([[0.0, 0], [0.028, 0], [0.028, 0.012], [0.025, 0.016], [0.025, 0.03], [0.030, 0.034], [0.030, 0.315], [0.026, 0.32],
    [0.025, 0.325], [0.025, L - 0.016], [0.028, L - 0.012], [0.028, L], [0.0, L]], 40).translate(x0, y, z), alu, g);
  for (const x of [x0 + 0.04, x0 + 0.31]) mesh(latheX([[0.030, 0], [0.032, 0.003], [0.032, 0.009], [0.030, 0.012]], 40).translate(x - 0.006, y, z), alu, g); // silindir uç bilezikleri
  // pinyon / döner valf gövdesi
  const vb = [D_PIN.x, y + 0.035, z - 0.012];
  mesh(rbox(0.075, 0.06, 0.07, 0.012, vb[0], vb[1], vb[2]), alu, g);
  mesh(rbox(0.032, 0.04, 0.036, 0.008, vb[0] + 0.03, y - 0.022, z - 0.012), alu, g);                   // basma (ayar) gövdesi, altta
  mesh(cylY(0.015, y - 0.055, y - 0.04, 20).translate(vb[0] + 0.03, 0, z - 0.012), alu, g);              // ayar kapağı
  const p0 = [D_PIN.x, vb[1] + 0.02, vb[2] - 0.02];
  mesh(d_cylAlong(0.024, p0, D_PIN.dir, 0.055, 28), alu, g);                                              // valf kulesi
  mesh(d_cylAlong(0.027, d_along(p0, D_PIN.dir, 0.05), D_PIN.dir, 0.008, 28), dk, g);                     // toz keçesi
  mesh(d_cylAlong(0.011, d_along(p0, D_PIN.dir, 0.058), D_PIN.dir, 0.03, 16), st, g);                     // giriş mili
  const spP = new THREE.Group(), spQ = new THREE.Group(); spP.position.set(...p0); spQ.position.set(-p0[0], -p0[1], -p0[2]); spP.add(spQ); g.add(spP);
  for (let i = 0; i < 12; i++) {                                                                          // yiv (direksiyonla döner)
    const a = i * TAU / 12, ax = new THREE.Vector3(1, 0, 0), side = ax.clone().cross(D_PIN.dir).normalize();
    const q = d_along(d_along(p0, D_PIN.dir, 0.074), new THREE.Vector3().addScaledVector(ax, Math.cos(a) * 0.0115).addScaledVector(side, Math.sin(a) * 0.0115), 1);
    mesh(d_cylAlong(0.0018, d_along(q, D_PIN.dir, -0.012), D_PIN.dir, 0.024, 4), st, spQ);
  }
  // pinyon açısı: tam strok (174 mm) ≈ 2,8 tur → kremayer 1 mm ≈ 0,1 rad; döndürme dikey bileşeni küçük olduğundan basitçe eksen etrafında
  spP.userData.anim = (th, S) => spP.quaternion.setFromAxisAngle(D_PIN.dir, -s_state(S).d / 0.0099);
  // valfe giden basınç rakorları (HP / LP) ve silindir hatları
  for (const [dx, r] of [[-0.022, 0.008], [0.004, 0.009]]) {
    mesh(cylY(r, vb[1] + 0.03, vb[1] + 0.045, 6).translate(vb[0] + dx, 0, vb[2] - 0.02), st, g);
  }
  for (const [dz, xe] of [[0.012, x0 + 0.045], [0.02, x0 + 0.30]]) {                                    // valften silindirin iki ucuna
    mesh(tube([[vb[0] - 0.035, vb[1] + 0.012, vb[2] + 0.02], [vb[0] - 0.07, y + 0.045, z + dz], [xe + 0.06, y + 0.042, z + dz], [xe, y + 0.035, z + dz],
      [xe, y + 0.028, z + dz * 0.6]], 0.0035, 6), st, g);
    mesh(d_hex(0.007, 0.01, xe, y + 0.03, z + dz * 0.6), st, g);
  }
  // bağlantı kulakları + aşağı inen saplamalar, pul (03, 3 mm), kendinden kilitli somun (02)
  for (const x of [x0 + 0.07, x1 - 0.022]) {
    mesh(rbox(0.036, 0.03, 0.06, 0.008, x, y - 0.025, z), alu, g);
    mesh(cylY(0.007, y - 0.085, y - 0.03, 10).translate(x, 0, z), st, g);
    mesh(cylY(0.013, y - 0.046, y - 0.043, 20).translate(x, 0, z), st, g);
    mesh(d_hex(0.012, 0.012, x, y - 0.058, z), st, g);
  }
  return g;
};

// Rot kolları direksiyonla hareket eder: iç kısım (bilya + rot + rot başı gövdesi) kremayer ucu ile porya gözü arasında katı çubuk
// gibi konumlanır, göz tarafı (bilya yuvası, toz körüğü, saplama, somun) poryayla birlikte pim ekseni etrafında döner, körük uzar/kısalır.
BUILD.rotkollari = ({ mat }) => {
  const g = new THREE.Group(), st = mat('#8e949a', { roughness: 0.4, metalness: 0.8 }), fg = mat('#5b6067', { roughness: 0.6, metalness: 0.55 }),
    rb = mat('#1f2226', { roughness: 0.9 });
  const { y, z, x0, x1 } = D_RK, parts = [];
  for (const [xc, s] of SIDES) {
    const xa = s > 0 ? x1 : x0, xi = s > 0 ? D_IN.L : D_IN.R, e = d_eye(xc, s), L0 = Math.abs(xi - xa);
    // körük (04): uzunluğu kremayer konumuna göre ölçeklenir; sabit dış kelepçe, kremayerle kayan iç kelepçe
    const bel = mesh(d_bellowX(0, L0, 0.018, 0.022, 7, y, z), rb, g);
    mesh(new THREE.TorusGeometry(0.027, 0.0022, 6, 28).rotateY(PI / 2).translate(xa + s * 0.004, y, z), st, g);
    const slide = new THREE.Group(); g.add(slide);
    mesh(new THREE.TorusGeometry(0.019, 0.0022, 6, 28).rotateY(PI / 2).translate(xi - s * 0.004, y, z), st, slide);
    // katı rot: iç rot (03) + kontra somun + rot başı (05) gövdesi
    const top = e[1] + 0.034, Q = [e[0] - s * 0.085, top, e[2] + 0.004], link = new THREE.Group(); g.add(link);
    mesh(new THREE.SphereGeometry(0.017, 16, 12).translate(xi - s * 0.005, y, z), st, link);
    mesh(tube([[xi, y, z], [Q[0] - s * 0.04, (y + top) / 2 + 0.006, (z + Q[2]) / 2], [Q[0] - s * 0.012, top, Q[2]]], 0.0075, 10), st, link);
    mesh(d_hex(0.0115, 0.012, 0, 0, 0).rotateZ(PI / 2).translate(Q[0] - s * 0.014, top, Q[2]), st, link);
    mesh(tube([[Q[0] - s * 0.006, top, Q[2]], [Q[0] + s * 0.03, top + 0.003, Q[2] - 0.002], [e[0] - s * 0.028, top + 0.006, e[2] + 0.01], [e[0], top, e[2]]], 0.011, 10), fg, link);
    // göz tarafı: poryayla döner
    const [kx, kz] = s_kp(s), eyeP = new THREE.Group(), eyeQ = new THREE.Group(); eyeP.position.set(kx, 0, kz); eyeQ.position.set(-kx, 0, -kz); eyeP.add(eyeQ); g.add(eyeP);
    mesh(cylY(0.019, e[1] + 0.025, e[1] + 0.046, 24).translate(e[0], 0, e[2]), fg, eyeQ);
    mesh(latheY([[0.006, 0], [0.016, 0], [0.017, 0.003], [0.015, 0.007], [0.006, 0.008]], 20).translate(e[0], e[1] + 0.0175, e[2]), rb, eyeQ);
    mesh(cylY(0.0065, e[1] - 0.03, e[1] + 0.005, 10).translate(e[0], 0, e[2]), st, eyeQ);
    mesh(d_hex(0.011, 0.011, e[0], e[1] - 0.023, e[2]), st, eyeQ);
    const I0 = new THREE.Vector3(xi, y, z), E0 = new THREE.Vector3(e[0], top, e[2]), dir0 = E0.clone().sub(I0).normalize();
    parts.push({ s, xa, xi, L0, bel, slide, link, eyeP, I0, E0, dir0 });
  }
  const q = new THREE.Quaternion(), v = new THREE.Vector3();
  g.userData.anim = (th, S) => {
    const st = s_state(S);
    for (const P of parts) {
      const a = st.a[P.s], d = st.d, xi = P.xi + d;
      const lo = Math.min(P.xa, xi), hi = Math.max(P.xa, xi); P.bel.position.x = lo; P.bel.scale.x = (hi - lo) / P.L0;
      P.slide.position.x = d; P.eyeP.rotation.y = a;
      const I1 = new THREE.Vector3(xi, P.I0.y, P.I0.z), E1 = new THREE.Vector3(...s_rotKP(P.E0.toArray(), P.s, a));
      q.setFromUnitVectors(P.dir0, E1.clone().sub(I1).normalize());
      P.link.quaternion.copy(q); P.link.position.copy(I1).sub(v.copy(P.I0).applyQuaternion(q));
    }
  };
  return g;
};

BUILD.gep = ({ mat }) => {
  const g = new THREE.Group(), mt = mat('#8f959b', { roughness: 0.45, metalness: 0.6 }), dk = mat('#26292d', { roughness: 0.7, metalness: 0.2 }),
    pl = mat('#d9dccf', { roughness: 0.6, metalness: 0.0 }), st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 }), bk = mat('#3a3f45', { roughness: 0.6, metalness: 0.5 });
  const [cx, cy, cz] = D_GEP;
  // elektrik motoru (gövde, ön kapak, birleşim bandı, cıvatalar)
  mesh(latheX([[0.0, 0], [0.048, 0], [0.054, 0.006], [0.054, 0.11], [0.057, 0.112], [0.057, 0.118], [0.05, 0.12], [0.0, 0.12]], 44).translate(cx - 0.10, cy, cz), mt, g);
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.6; mesh(cylX(0.004, cx - 0.105, cx + 0.025, 6).translate(0, cy + 0.058 * Math.cos(a), cz + 0.058 * Math.sin(a)), st, g); }
  // pompa / dağıtım bloğu
  mesh(rbox(0.05, 0.11, 0.105, 0.01, cx + 0.045, cy, cz), mt, g);
  for (let i = 0; i < 4; i++) mesh(box(0.042, 0.004, 0.098, cx + 0.045, cy - 0.04 + i * 0.026, cz), mt, g);   // döküm kaburgaları
  // elektronik kutu + kanatlı kapak + konnektör
  mesh(rbox(0.05, 0.09, 0.09, 0.012, cx + 0.095, cy - 0.005, cz), dk, g);
  mesh(box(0.004, 0.08, 0.07, cx + 0.122, cy - 0.005, cz), dk, g);                                       // kapak tabanı
  for (let i = 0; i < 6; i++) mesh(box(0.012, 0.006, 0.07, cx + 0.126, cy - 0.04 + i * 0.014, cz), dk, g);
  mesh(rbox(0.03, 0.025, 0.035, 0.005, cx + 0.095, cy + 0.055, cz - 0.03), dk, g);
  mesh(tube([[cx + 0.095, cy + 0.068, cz - 0.03], [cx + 0.09, cy + 0.09, cz - 0.07], [cx + 0.05, cy + 0.1, cz - 0.12], [cx - 0.02, cy + 0.11, cz - 0.15]], 0.006, 8), dk, g);
  // depo (plastik, şeffaf beyaz) + kapak (02) + seviye çubuğu
  const rx = cx + 0.025, rz = cz + 0.035;
  mesh(latheY([[0.0, 0], [0.026, 0], [0.028, 0.01], [0.028, 0.085], [0.034, 0.092], [0.034, 0.12], [0.0, 0.12]], 32).translate(rx, cy + 0.04, rz), pl, g);
  mesh(latheY([[0.0, 0], [0.037, 0], [0.037, 0.022], [0.033, 0.026], [0.0, 0.026]], 32).translate(rx, cy + 0.16, rz), dk, g);
  for (let i = 0; i < 16; i++) { const a = i * TAU / 16; mesh(box(0.004, 0.02, 0.004, rx + 0.037 * Math.cos(a), cy + 0.171, rz + 0.037 * Math.sin(a)), dk, g); }
  mesh(cylY(0.0055, cy + 0.06, cy + 0.075, 10).rotateZ(PI / 2).translate(rx - 0.03, 0, rz), pl, g);        // dönüş memesi
  // çıkış rakoru (yüksek basınç)
  mesh(d_hex(0.009, 0.012, 0, 0, 0).rotateX(PI / 2).translate(cx + 0.04, cy - 0.005, cz - 0.06), st, g);
  // braket (05) + kauçuk takozlar + somunlar (70)
  mesh(tube([[cx - 0.07, cy - 0.055, cz - 0.03], [cx - 0.07, cy - 0.10, cz - 0.03], [cx - 0.02, cy - 0.12, cz + 0.0], [cx + 0.06, cy - 0.12, cz + 0.02]], 0.006, 6), bk, g);
  mesh(rbox(0.16, 0.006, 0.06, 0.003, cx, cy - 0.063, cz), bk, g);
  mesh(rbox(0.02, 0.07, 0.05, 0.004, cx + 0.07, cy - 0.10, cz + 0.02), bk, g);
  for (const x of [cx - 0.06, cx + 0.05]) { mesh(cylY(0.012, cy - 0.06, cy - 0.052, 16).translate(x, 0, cz - 0.02), dk, g); mesh(d_hex(0.007, 0.006, x, cy - 0.069, cz - 0.02), st, g); }
  return g;
};

BUILD.direksiyonboru = ({ mat }) => {
  const g = new THREE.Group(), st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 }), rb = mat('#202326', { roughness: 0.85 }),
    al = mat('#b3b8bd', { roughness: 0.45, metalness: 0.6 });
  const { y, z } = D_RK, vb = [D_PIN.x, y + 0.035, z - 0.012], [cx, cy, cz] = D_GEP;
  // yüksek basınç borusu (01): pompa çıkışından sol yandan arkaya, kremayer valfine
  const hp = [[cx + 0.04, cy - 0.005, cz - 0.068], [cx + 0.03, cy + 0.005, cz - 0.11], [0.69, 0.0, 0.16], [0.69, 0.0, -0.08], [0.69, -0.01, -0.28],
    [0.6, -0.04, -0.34], [0.48, -0.06, -0.345], [vb[0] - 0.022, vb[1] + 0.05, vb[2] - 0.02]];
  mesh(tube(hp, 0.0045, 8), st, g);
  mesh(canBetween([0.69, 0.0, 0.10], [0.69, 0.0, -0.02], 0.009, 0.0045), rb, g);                            // titreşim söndürücü hortum kısmı
  // alçak basınç dönüşü (02): valften soğutucuya, oradan depoya
  const lp = [[vb[0] + 0.004, vb[1] + 0.05, vb[2] - 0.02], [0.5, -0.05, -0.36], [0.62, -0.03, -0.35], [0.715, -0.02, -0.29], [0.715, -0.02, -0.06],
    [0.715, -0.04, 0.17], [0.70, -0.16, 0.30], [0.70, -0.225, 0.40]];
  mesh(tube(lp, 0.0065, 8), rb, g);
  // direksiyon yağı soğutucusu (04): ön altta kıvrımlı boru
  const pts = [], x0 = 0.70, x1 = 0.50;
  for (let i = 0; i <= 4; i++) { const zz = 0.40 + i * 0.015; pts.push([i % 2 ? x1 : x0, -0.225, zz]); pts.push([i % 2 ? x0 : x1, -0.225, zz + 0.0075]); }
  const coil = []; for (let i = 0; i < pts.length; i++) coil.push(pts[i]);
  mesh(tube(coil, 0.0055, 8), al, g);
  for (const x of [0.54, 0.66]) mesh(rbox(0.012, 0.016, 0.085, 0.003, x, -0.225, 0.43), al, g);           // kanat bağlantıları
  // soğutucudan depoya dönüş hortumu + kelepçe (80)
  const back = [[0.50, -0.225, 0.47], [0.53, -0.15, 0.45], [0.60, -0.03, 0.40], [D_GEP[0] + 0.025 - 0.035, D_GEP[1] + 0.105, D_GEP[2] + 0.035]];
  mesh(tube(back, 0.0075, 8), rb, g);
  for (const p of [back[0], back[3]]) mesh(new THREE.TorusGeometry(0.009, 0.0022, 6, 18).rotateY(PI / 2).translate(...p), st, g);
  // boru kelepçeleri (07) ve plastik tutucular (10)
  for (const zz of [0.08, -0.12]) mesh(rbox(0.04, 0.018, 0.014, 0.004, 0.702, -0.01, zz), rb, g);
  return g;
};

BUILD.direksiyonmili = ({ mat }) => {
  const g = new THREE.Group(), st = mat('#8e949a', { roughness: 0.4, metalness: 0.8 }), dk = mat('#2b2e32', { roughness: 0.6, metalness: 0.4 }),
    rb = mat('#1e2125', { roughness: 0.9 });
  const { y, z } = D_RK, p0 = [D_PIN.x, y + 0.055, z - 0.032];
  const U1 = d_along(p0, D_PIN.dir, 0.095), U2 = [0.43, 0.19, -0.60], W = [0.45, 0.33, -0.74];
  // alt kardan (çatallı, sıkma cıvatası 05 + emniyet klipsi 06)
  mesh(d_cylAlong(0.017, d_along(p0, D_PIN.dir, 0.062), D_PIN.dir, 0.028, 20), st, g);
  mesh(rbox(0.012, 0.016, 0.03, 0.003, U1[0] + 0.02, U1[1], U1[2]), st, g);
  mesh(cylX(0.0045, U1[0] - 0.02, U1[0] + 0.03, 8).translate(0, d_along(p0, D_PIN.dir, 0.076)[1], d_along(p0, D_PIN.dir, 0.076)[2]), st, g);
  mesh(new THREE.SphereGeometry(0.014, 14, 10).translate(...U1), st, g);
  for (const d of [-1, 1]) mesh(box(0.006, 0.03, 0.018, U1[0] + d * 0.014, U1[1], U1[2]), st, g);
  // ara mil: teleskopik iki boru
  const dir = new THREE.Vector3(U2[0] - U1[0], U2[1] - U1[1], U2[2] - U1[2]); const len = dir.length(); dir.normalize();
  mesh(d_cylAlong(0.011, U1, dir, len * 0.55, 16), st, g);
  mesh(d_cylAlong(0.0145, d_along(U1, dir, len * 0.45), dir, len * 0.55, 16), st, g);
  // üst kardan
  mesh(new THREE.SphereGeometry(0.016, 14, 10).translate(...U2), st, g);
  const dir2 = new THREE.Vector3(W[0] - U2[0], W[1] - U2[1], W[2] - U2[2]); const l2 = dir2.length(); dir2.normalize();
  mesh(d_cylAlong(0.017, U2, dir2, l2, 20), dk, g);                                                         // kolon alt borusu
  // torpido geçiş contası (04): kauçuk körüklü flanş
  const gp = d_along(U2, dir2, 0.06);
  const seal = latheY([[0.017, 0], [0.05, 0], [0.055, 0.006], [0.05, 0.012], [0.03, 0.02], [0.024, 0.035], [0.018, 0.04]], 28);
  seal.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir2)); seal.translate(...gp); mesh(seal, rb, g);
  return g;
};
