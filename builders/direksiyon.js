// Direksiyon — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { BUILD, PI, SIDES, TAU, WY, WZ, box, canBetween, cylX, cylY, latheX, latheY, mesh, rbox, s_kp, s_rotKP,
  s_state, tube } from './ortak.js';

// Elektro-hidrolik direksiyon (sol direksiyon, OPR 10597 öncesi): kremayer kutusu D2F440A65A, bileşenler D2F440D01A,
// elektrikli pompa (GEP) D2F440G05A, yüksek/alçak basınç boruları + direksiyon yağı soğutucusu D2F440H51A,
// ara mil ve kardan D2F441C01A. Konumlar temsili: kremayer ön aksın arkasında, aks şasisi yüksekliğinde;
// pinyon sürücü (sol, +X) tarafında. GEP SAĞ ÖNDE (M3, araç fotoğrafı + D2F440H51A boru düzeni): sağ farın iç-arkasında,
// alçakta, genleşme kabının önünde-altında; boruları önden motor önüyle radyatör arası geçip sol yandan kremayer valfine gider.
const D_RK = { y: -0.14, z: -0.296, x0: -0.22, x1: 0.38 };         // kremayer ekseni: önde şanzıman/intercooler hortumu, arkada viraj demiri yatakları arasında
const D_IN = { L: 0.47, R: -0.31 };                                 // iç rotiller (körük uçları)
const D_PIN = { x: 0.29, dir: new THREE.Vector3(0, 0.75, -0.66).normalize() };   // pinyon ekseni: yukarı-arkaya
const D_GEP = [-0.53, 0.01, 0.43];                                  // M3: pompa motoru merkezi (sağ ön; motor dışta, elektronik içte)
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
  const g = new THREE.Group(), mt = mat('#80868c', { roughness: 0.5, metalness: 0.55 }), dk = mat('#26292d', { roughness: 0.7, metalness: 0.2 }),
    al = mat('#b9bdc0', { roughness: 0.42, metalness: 0.6 }), rk = mat('#17191c', { roughness: 0.3, metalness: 0.05 }),
    st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 }), bk = mat('#3a3f45', { roughness: 0.6, metalness: 0.5 });
  const [cx, cy, cz] = D_GEP, my = cy - 0.01, mz = cz - 0.01;                 // motor ekseni X boyunca; +X = içe (motora doğru)
  // elektrik motoru (dışta): gövde, uç kapak, birleşim bandı, gergi cıvataları
  mesh(latheX([[0.0, 0], [0.046, 0], [0.052, 0.006], [0.052, 0.112], [0.055, 0.114], [0.055, 0.12], [0.05, 0.122], [0.0, 0.122]], 44).translate(cx - 0.097, my, mz), mt, g);
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.6; mesh(cylX(0.004, cx - 0.102, cx + 0.03, 6).translate(0, my + 0.054 * Math.cos(a), mz + 0.054 * Math.sin(a)), st, g); }
  // pompa / dağıtım bloğu (döküm kaburgalı)
  mesh(rbox(0.05, 0.11, 0.105, 0.01, cx + 0.05, my, mz), mt, g);
  for (let i = 0; i < 4; i++) mesh(box(0.042, 0.004, 0.098, cx + 0.05, my - 0.04 + i * 0.026, mz), mt, g);
  // elektronik kutusu (içte, gümüş alüminyum): ön yüzde beyaz etiket, üstte siyah konnektör + kırmızı kilit dili
  mesh(rbox(0.06, 0.135, 0.105, 0.01, cx + 0.105, cy + 0.015, mz), al, g);
  for (let i = 0; i < 4; i++) mesh(box(0.005, 0.11, 0.006, cx + 0.137, cy + 0.01, mz - 0.036 + i * 0.024), al, g);   // iç yüz soğutma kaburgaları
  mesh(box(0.046, 0.072, 0.0016, cx + 0.105, cy + 0.03, mz + 0.0528), mat('#e9e7df', { roughness: 0.8 }), g);       // etiket
  for (let i = 0; i < 3; i++) mesh(box(0.032 - i * 0.006, 0.004, 0.0006, cx + 0.1, cy + 0.052 - i * 0.012, mz + 0.0538), dk, g);
  mesh(rbox(0.034, 0.026, 0.042, 0.004, cx + 0.098, cy + 0.095, mz), dk, g);                                // konnektör
  mesh(box(0.014, 0.006, 0.016, cx + 0.098, cy + 0.111, mz + 0.01), mat('#c22a2a', { roughness: 0.5 }), g);   // kırmızı kilit dili
  // depo (siyah plastik, dışta-önde) + parlak kabartmalı kapak + dönüş memesi (dış yüz) + emiş hortumu (pompaya)
  const rx = cx - 0.04, rz = cz + 0.065, ry = cy + 0.03;
  mesh(latheY([[0.0, 0], [0.028, 0], [0.032, 0.008], [0.033, 0.02], [0.033, 0.098], [0.036, 0.104], [0.036, 0.122], [0.0, 0.122]], 32).translate(rx, ry, rz), rk, g);
  mesh(latheY([[0.0, 0], [0.038, 0], [0.038, 0.02], [0.034, 0.025], [0.0, 0.025]], 32).translate(rx, ry + 0.122, rz), rk, g);
  for (let i = 0; i < 18; i++) { const a = i * TAU / 18; mesh(box(0.004, 0.016, 0.004, rx + 0.038 * Math.cos(a), ry + 0.131, rz + 0.038 * Math.sin(a)), rk, g); }
  for (const a of [0, PI / 2]) mesh(box(0.05, 0.004, 0.007, 0, 0, 0).rotateY(a).translate(rx, ry + 0.148, rz), rk, g);   // kapak kabartması (kanat)
  mesh(cylX(0.0055, rx - 0.05, rx - 0.032, 10).translate(0, ry + 0.03, rz), rk, g);                         // dönüş memesi
  mesh(tube([[rx + 0.02, ry + 0.01, rz - 0.005], [rx + 0.05, ry + 0.005, rz - 0.01], [cx + 0.035, my + 0.035, mz + 0.055]], 0.008, 8), dk, g);   // emiş hortumu
  mesh(rbox(0.045, 0.006, 0.03, 0.002, rx + 0.05, my + 0.058, rz - 0.025), bk, g);                            // depo braketi (pompa bloğu üstüne)
  // çıkış rakoru (yüksek basınç, blok altında, aşağı bakar)
  mesh(d_hex(0.009, 0.012, cx + 0.05, my - 0.062, mz + 0.045), st, g);
  // braket (05) + kauçuk takozlar + somunlar (70): şasi önündeki sac ayağa
  mesh(rbox(0.16, 0.006, 0.06, 0.003, cx + 0.005, my - 0.066, mz - 0.005), bk, g);
  mesh(tube([[cx - 0.07, my - 0.069, mz - 0.03], [cx - 0.08, my - 0.11, mz - 0.03], [cx - 0.04, my - 0.125, mz]], 0.006, 6), bk, g);
  for (const x of [cx - 0.05, cx + 0.06]) { mesh(cylY(0.012, my - 0.063, my - 0.055, 16).translate(x, 0, mz - 0.025), dk, g); mesh(d_hex(0.007, 0.006, x, my - 0.082, mz - 0.025), st, g); }
  return g;
};

// M3: borular sağ öndeki pompadan içe doğru (motor önüyle fan arasından, alt radyatör hortumunun üstünden) sola geçer;
//     yüksek basınç borusu klima sıvı hattının (x ≈ −0,42, öne doğru alçalır) üstünden aşar;
//     sol yandan arkaya kremayer valfine iner; dönüş aynı yoldan geri gelip pompanın altındaki soğutucudan depoya girer.
export const M3_DBORU = {
  hp: [[D_GEP[0] + 0.05, D_GEP[1] - 0.087, D_GEP[2] + 0.035], [D_GEP[0] + 0.062, D_GEP[1] - 0.098, D_GEP[2] + 0.032], [-0.43, -0.095, 0.455],
    [-0.40, -0.10, 0.44], [-0.36, -0.103, 0.415], [-0.30, -0.105, 0.40],
    [0.0, -0.105, 0.40], [0.30, -0.105, 0.40], [0.45, -0.10, 0.395], [0.60, -0.075, 0.37], [0.675, -0.03, 0.29], [0.69, 0.0, 0.16]],
  lp: [[0.715, -0.03, 0.16], [0.70, -0.05, 0.29], [0.62, -0.075, 0.35], [0.45, -0.08, 0.375], [0.30, -0.08, 0.375], [0.0, -0.08, 0.375], [-0.30, -0.08, 0.375],
    [-0.36, -0.095, 0.377], [-0.385, -0.15, 0.385], [-0.40, -0.195, 0.395], [-0.41, -0.20, 0.40]],
  sog: { x0: -0.41, x1: -0.59, y: -0.20, z0: 0.40 },
};
BUILD.direksiyonboru = ({ mat }) => {
  const g = new THREE.Group(), st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 }), rb = mat('#202326', { roughness: 0.85 }),
    al = mat('#b3b8bd', { roughness: 0.45, metalness: 0.6 });
  const { y, z } = D_RK, vb = [D_PIN.x, y + 0.035, z - 0.012], [cx, cy, cz] = D_GEP, B = M3_DBORU;
  // yüksek basınç borusu (01): pompa çıkışından içe, motor önünden sola, sol yandan arkaya kremayer valfine
  const hp = [...B.hp, [0.69, 0.0, -0.08], [0.69, -0.01, -0.28], [0.6, -0.04, -0.34], [0.48, -0.06, -0.345], [vb[0] - 0.022, vb[1] + 0.05, vb[2] - 0.02]];
  mesh(tube(hp, 0.0045, 8), st, g);
  mesh(d_hex(0.008, 0.012, hp[0][0], hp[0][1] + 0.002, hp[0][2]), st, g);                                   // pompa tarafı rakor somunu
  mesh(canBetween([0.69, 0.0, 0.10], [0.69, 0.0, -0.02], 0.009, 0.0045), rb, g);                            // titreşim söndürücü hortum kısmı
  // alçak basınç dönüşü (02): valften sol yandan öne, motor önünden sağa, pompanın altındaki soğutucuya
  const lp = [[vb[0] + 0.004, vb[1] + 0.05, vb[2] - 0.02], [0.5, -0.05, -0.36], [0.62, -0.03, -0.35], [0.715, -0.02, -0.29], [0.715, -0.02, -0.06], ...B.lp];
  mesh(tube(lp, 0.0065, 8), rb, g);
  // direksiyon yağı soğutucusu (04): pompanın altında kıvrımlı alüminyum boru (içten girer, dıştan çıkar)
  const { x0, x1, y: sy, z0 } = B.sog, pts = [];
  for (let i = 0; i <= 4; i++) { const zz = z0 + i * 0.015; pts.push([i % 2 ? x1 : x0, sy, zz]); pts.push([i % 2 ? x0 : x1, sy, zz + 0.0075]); }
  mesh(tube(pts, 0.0055, 8), al, g);
  for (const x of [x0 - 0.04, x1 + 0.04]) mesh(rbox(0.012, 0.016, 0.085, 0.003, x, sy, z0 + 0.03), al, g);   // kanat bağlantıları
  // soğutucudan depoya dönüş hortumu + kelepçe (80): dış yandan yukarı, deponun dış memesine
  const e = pts[pts.length - 1], rx = cx - 0.04, rz = cz + 0.065, ry = cy + 0.03;
  const back = [e, [x1 - 0.022, sy + 0.05, e[2] + 0.012], [x1 - 0.04, -0.03, rz], [rx - 0.06, ry + 0.03, rz], [rx - 0.048, ry + 0.03, rz]];
  mesh(tube(back, 0.0075, 8), rb, g);
  for (const p of [back[0], back[4]]) mesh(new THREE.TorusGeometry(0.009, 0.0022, 6, 18).rotateY(PI / 2).translate(...p), st, g);
  // boru kelepçeleri (07) ve plastik tutucular (10): sol yanda ve motor önündeki geçişte
  for (const zz of [0.08, -0.12]) mesh(rbox(0.04, 0.018, 0.014, 0.004, 0.702, -0.01, zz), rb, g);
  for (const x of [-0.15, 0.2]) mesh(rbox(0.014, 0.05, 0.05, 0.004, x, -0.0925, 0.3875), rb, g);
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
