// Fren hidroliği — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { AXLE, BUILD, C, FLOOR, F_FW, HUB, PI, RZ, R_SIDES, TAU, TYRE, V, WY, WZ, box, cylX, cylY, cylZ, latheX,
  latheY, mesh, r_cal, r_xd, rbox, tube } from './ortak.js';

const F_SV = { x: 0.45, y: 0.36, z0: -0.53, z1: -0.37 };   // servo ekseni, arka/ön yüz
const F_AB = { x: 0.40, y: 0.13, z: -0.39 };               // ABS hidrolik blok merkezi
const F_VP = { x: 0.2185, y: C.camY, z: C.camZex };        // vakum pompası (egzoz eksantriği ucu)
const f_latheZ = (pts, seg = 48) => latheY(pts, seg).rotateX(PI / 2);   // profil (r, z) → Z eksenli
function f_hex(r, h, axis = 'y') {                         // altıgen somun (eksen y / x / z)
  const g = new THREE.CylinderGeometry(r, r, h, 6);
  if (axis === 'x') g.rotateZ(PI / 2); else if (axis === 'z') g.rotateX(PI / 2);
  return g;
}
function f_hoseEnd(s) {                                    // ön kaliper hortumunun ucu (BUILD.kaliper ile aynı hesap)
  const xc = s > 0 ? HUB.L : HUB.R, a = 0.9, ca = Math.cos(-a), sa = Math.sin(-a);
  const ly = 0.07, lz = -0.03;
  return [xc + s * TYRE.et - s * 0.058 - s * 0.135, WY + 0.12 * Math.cos(a) + (ly * ca - lz * sa), WZ - 0.12 * Math.sin(a) + (ly * sa + lz * ca)];
}

// Fren servosu (D2F445C25H, 1: Ø250, sol direksiyon, OPR 11192 öncesi): iki sac kabuk + kıvrık kenar, çek valf
// ve dirsek meme, ön kabukta iki kabartma, arka döküm ara braket (2) ve 4 saplama, ön yüzde ana merkez saplamaları.
BUILD.frenservosu = ({ mat }) => {
  const g = new THREE.Group(), sh = mat('#2b2f33', { roughness: 0.45, metalness: 0.55 }), al = mat('#8f959b', { roughness: 0.55, metalness: 0.6 }),
    st = mat('#a2a8ae', { roughness: 0.35, metalness: 0.85 }), rb = mat('#1b1d20', { roughness: 0.85 });
  const { x, y, z0, z1 } = F_SV, L = z1 - z0, R = 0.125;
  const prof = [[0.0, 0], [0.06, 0], [0.095, 0.006], [0.115, 0.02], [0.123, 0.045], [R, 0.068], [R + 0.004, 0.072], [R + 0.004, 0.08],
    [R, 0.084], [0.123, 0.105], [0.115, 0.13], [0.1, 0.145], [0.075, 0.155], [0.055, L], [0.0, L]];
  mesh(f_latheZ(prof, 64).translate(x, y, z0), sh, g);
  mesh(f_latheZ([[0.096, 0.145], [0.1, 0.145], [0.1, 0.1485], [0.096, 0.1485]], 48).translate(x, y, z0), sh, g); // ön kabuk takviye halkası
  for (const a of [-0.5, PI - 0.5]) {                                                                           // ön kabuk kabartmaları
    const b = rbox(0.045, 0.014, 0.008, 0.004, 0, 0, 0); b.rotateZ(a);
    b.translate(x + 0.085 * Math.cos(a + PI / 2), y + 0.085 * Math.sin(a + PI / 2), z0 + 0.14); mesh(b, sh, g);
  }
  // çek valf lastiği + dirsek meme (üst-iç, motor tarafı)
  const va = 3 * PI / 4, vx = x + 0.09 * Math.cos(va), vy = y + 0.09 * Math.sin(va), vz = z0 + 0.128;
  mesh(cylZ(0.013, vz, vz + 0.012, 24).translate(vx, vy, 0), rb, g);
  mesh(cylZ(0.009, vz + 0.012, vz + 0.03, 16).translate(vx, vy, 0), mat('#3a3f45', { roughness: 0.6 }), g);
  mesh(tube([[vx, vy, vz + 0.028], [vx, vy + 0.004, vz + 0.04], [vx - 0.004, vy + 0.016, vz + 0.044]], 0.005, 10), mat('#3a3f45', { roughness: 0.6 }), g);
  // arka döküm ara braket (2) + torpidoya 4 saplama
  mesh(f_latheZ([[0, 0], [0.065, 0], [0.065, 0.006], [0.05, 0.03 - 0.0]], 6).translate(x, y, F_FW), al, g);
  mesh(rbox(0.14, 0.14, 0.01, 0.01, x, y, F_FW + 0.004), al, g);
  for (const [dx, dy] of [[-0.05, -0.05], [0.05, -0.05], [-0.05, 0.05], [0.05, 0.05]]) {
    mesh(cylZ(0.004, F_FW - 0.01, F_FW + 0.02, 8).translate(x + dx, y + dy, 0), st, g);
    mesh(f_hex(0.0075, 0.007, 'z').translate(x + dx, y + dy, F_FW + 0.012), st, g);
  }
  for (const k of [0, 1, 2, 3]) {                                                                                // braket kaburgaları
    const a = k * PI / 2 + PI / 4, b = box(0.006, 0.04, 0.026, 0, 0.065, 0); b.rotateZ(a); b.translate(x, y, F_FW + 0.018); mesh(b, al, g);
  }
  // ön yüz: ana merkez için 2 saplama
  for (const s of [-1, 1]) mesh(cylZ(0.004, z1 - 0.004, z1 + 0.018, 8).translate(x + s * 0.045, y, 0), st, g);
  return g;
};

// Ana merkez (D2F446A01A, A + 5 + 7): tandem silindir, 2 kulaklı flanş + somunlar (70), 2 çıkış rakoru (alt),
// depo oturma burçları (5), servo contası (7).
BUILD.anamerkez = ({ mat }) => {
  const g = new THREE.Group(), al = mat('#b4b9be', { roughness: 0.45, metalness: 0.6 }), st = mat('#a2a8ae', { roughness: 0.35, metalness: 0.85 }),
    rb = mat('#1b1d20', { roughness: 0.85 });
  const { x, y, z1 } = F_SV, zf = z1 + 0.004, ze = z1 + 0.17;
  mesh(cylZ(0.033, z1 - 0.002, z1 + 0.004, 32).translate(x, y, 0), rb, g);                                        // conta (7)
  const fl = new THREE.Shape(); fl.moveTo(-0.06, -0.012);
  fl.absarc(-0.045, 0, 0.014, -PI / 2, PI / 2, true); fl.lineTo(0.045, 0.014); fl.absarc(0.045, 0, 0.014, PI / 2, -PI / 2, true); fl.lineTo(-0.045, -0.014);
  const fg = new THREE.ExtrudeGeometry(fl, { depth: 0.01, bevelEnabled: false }); fg.translate(x, y, zf); mesh(fg, al, g);  // flanş
  for (const s of [-1, 1]) mesh(f_hex(0.0075, 0.008, 'z').translate(x + s * 0.045, y, zf + 0.014), st, g);       // somunlar (70)
  mesh(f_latheZ([[0, 0], [0.026, 0], [0.026, 0.02], [0.021, 0.026], [0.021, ze - zf - 0.012], [0.017, ze - zf], [0, ze - zf]], 36).translate(x, y, zf + 0.01), al, g); // gövde
  for (const z of [-0.33, -0.25]) {
    mesh(cylY(0.011, y + 0.012, y + 0.03, 20).translate(x, 0, z), al, g);                                         // depo bağlantı boynu
    mesh(cylY(0.012, y + 0.028, y + 0.036, 20).translate(x, 0, z), rb, g);                                        // burç (5)
    mesh(cylY(0.008, y - 0.03, y - 0.012, 16).translate(x, 0, z + 0.012), al, g);                                 // çıkış göbeği
    mesh(f_hex(0.0065, 0.009).translate(x, y - 0.034, z + 0.012), st, g);                                         // rakor somunu
  }
  mesh(cylX(0.003, x - 0.03, x + 0.03, 8).translate(0, y + 0.03, -0.29), st, g);                                  // depo pimi (6)
  return g;
};

// Hidrolik deposu (D2F446A01A, 2–4): yarı saydam basamaklı hazne, MIN/MAX çizgileri, dolum boynu, tırtıllı kapak (3),
// seviye anahtarı konnektörü, alt oturma memeleri.
BUILD.hidrolikdeposu = ({ mat }) => {
  const g = new THREE.Group(), p = mat('#e6e0cc', { roughness: 0.55, metalness: 0.0 }), c = mat('#1f2226', { roughness: 0.6 }),
    k = mat('#2c3036', { roughness: 0.6 }), ln = mat('#5d5a50', { roughness: 0.7 });
  const { x, y } = F_SV, yb = y + 0.036;
  for (const z of [-0.33, -0.25]) mesh(cylY(0.01, yb, yb + 0.012, 16).translate(x, 0, z), p, g);                  // memeler
  // Faz F (araç fotoğrafı): depo torpido dibinde, kapağı cam altı ızgarasının altında → hazneler basıklaştırıldı (üst 3,8 cm alçak)
  mesh(rbox(0.07, 0.04, 0.13, 0.012, x, yb + 0.032, -0.29), p, g);                                                // alt hazne
  mesh(rbox(0.1, 0.045, 0.11, 0.014, x + 0.012, yb + 0.07, -0.295), p, g);                                       // üst hazne
  for (const dy of [0.056, 0.08]) mesh(box(0.003, 0.0025, 0.08, x + 0.0635, yb + dy, -0.295), ln, g);            // MIN / MAX
  mesh(cylY(0.024, yb + 0.09, yb + 0.1, 32).translate(x + 0.01, 0, -0.27), p, g);                                 // dolum boynu
  mesh(cylY(0.03, yb + 0.1, yb + 0.114, 40).translate(x + 0.01, 0, -0.27), c, g);                                 // kapak (3)
  for (let i = 0; i < 18; i++) { const a = i * TAU / 18; mesh(box(0.004, 0.012, 0.006, x + 0.01 + 0.031 * Math.cos(a), yb + 0.107, -0.27 + 0.031 * Math.sin(a)).rotateY(0), c, g); }
  mesh(rbox(0.028, 0.022, 0.03, 0.004, x - 0.05, yb + 0.07, -0.33), k, g);                                        // seviye anahtarı konnektörü
  mesh(box(0.012, 0.008, 0.016, x - 0.066, yb + 0.07, -0.33), mat('#3d5f86', { roughness: 0.5 }), g);
  return g;
};

// Vakum pompası (D2F445E12A, 1–3, 70): silindir kapağının şanzıman ucunda, eksantrikten tahrikli; 3 kulak + cıvata,
// O-ringler (2), çıkış memesi; çek valf (3) hortumda.
BUILD.vakumpompasi = ({ mat }) => {
  const g = new THREE.Group(), al = mat('#a9aeb3', { roughness: 0.55, metalness: 0.55 }), st = mat('#a2a8ae', { roughness: 0.35, metalness: 0.85 }),
    rb = mat('#1b1d20', { roughness: 0.85 });
  const { x, y, z } = F_VP, x1 = x + 0.016;
  mesh(latheX([[0, 0], [0.028, 0], [0.031, 0.003], [0.031, 0.011], [0.026, 0.016], [0, 0.016]], 40).translate(x, y, z), al, g);   // gövde
  mesh(latheX([[0.0, 0.0], [0.016, 0.0], [0.016, 0.003], [0.0, 0.003]], 24).translate(x1, y, z), al, g);                         // dış kubbe
  for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4, b = box(0.005, 0.0035, 0.004, 0, 0, 0); b.rotateX(a); b.translate(x1 + 0.001, y + 0.022 * Math.sin(a), z + 0.022 * Math.cos(a)); mesh(b, al, g); }
  for (const a of [PI / 2 + 0.4, -PI / 2 + 0.2, PI + 0.3]) {                                                                         // 3 kulak + cıvata (70)
    const ey = y + 0.036 * Math.sin(a), ez = z + 0.036 * Math.cos(a);
    mesh(cylX(0.008, x, x + 0.008, 16).translate(0, ey, ez), al, g);
    mesh(f_hex(0.0055, 0.005, 'x').translate(x + 0.0105, ey, ez), st, g);
  }
  mesh(cylX(0.0315, x - 0.002, x, 40).translate(0, y, z), rb, g);                                                                    // O-ring (2)
  mesh(cylY(0.0055, y + 0.028, y + 0.05, 16).translate(x + 0.010, 0, z - 0.012), al, g);                                             // çıkış memesi
  mesh(cylY(0.0042, y + 0.05, y + 0.058, 12).translate(x + 0.010, 0, z - 0.012), al, g);
  mesh(cylY(0.0048, y + 0.026, y + 0.034, 12).translate(x + 0.010, 0, z + 0.016), al, g);                                            // yağ geri dönüş tapası
  return g;
};
const F_VAC_START = () => [F_VP.x + 0.010, F_VP.y + 0.056, F_VP.z - 0.012];

// Vakum hortumu (D2F445C25H, 3; OPR 11192 öncesi): pompadan servonun çek valfine; arada çek valf (D2F445E12A, 3), kelepçeler.
BUILD.vakumhortumu = ({ mat }) => {
  const g = new THREE.Group(), h = mat('#202326', { roughness: 0.85 }), v = mat('#3b4148', { roughness: 0.6 }), cl = mat('#9aa0a6', { roughness: 0.4, metalness: 0.8 });
  const s = F_VAC_START(), { x, y, z0 } = F_SV, va = 3 * PI / 4;
  const e = [x + 0.09 * Math.cos(va) - 0.004, y + 0.09 * Math.sin(va) + 0.016, z0 + 0.128 + 0.044];
  const pts = [s, [s[0], s[1] + 0.02, s[2] - 0.006], [s[0] + 0.02, s[1] + 0.04, s[2] - 0.05], [0.29, 0.452, -0.19], [0.34, 0.452, -0.28], [e[0] - 0.004, e[1] + 0.012, e[2] + 0.03], [e[0], e[1] + 0.002, e[2] + 0.004]];
  mesh(tube(pts, 0.0065, 10), h, g);
  const cur = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal');
  for (const t of [0.02, 0.98]) {                                                                                 // uç kelepçeleri
    const p = cur.getPointAt(t), d = cur.getTangentAt(t), r = new THREE.TorusGeometry(0.0072, 0.0016, 6, 18);
    r.lookAt(d); r.translate(p.x, p.y, p.z); mesh(r, cl, g);
  }
  { const p = cur.getPointAt(0.55), d = cur.getTangentAt(0.55);                                                  // çek valf gövdesi
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    const cg = new THREE.CylinderGeometry(0.0105, 0.0105, 0.03, 16); cg.applyQuaternion(q); cg.translate(p.x, p.y, p.z); mesh(cg, v, g);
    const ag = new THREE.ConeGeometry(0.004, 0.01, 3); ag.applyQuaternion(q); ag.translate(p.x, p.y + 0.012, p.z); mesh(ag, mat('#e0e3e6', { roughness: 0.5 }), g); }  // akış oku
  return g;
};

// ABS/ESP hidrolik bloğu (D2F445J30A'ya benzer; bu araç için katalog sayfası yok → numarasız): alüminyum blok, pompa motoru,
// plastik beyin kapağı + konnektör, üstte 2 giriş + 4 çıkış ağzı, elastik tampon (4), taşıyıcı braket (3) ve cıvatalar (70).
const F_ABS_PORTS = { in: [[0.37, -0.405], [0.43, -0.405]], out: { FL: [0.435, -0.375], RL: [0.385, -0.375], RR: [0.41, -0.375], FR: [0.36, -0.375] } };
BUILD.absblogu = ({ mat }) => {
  const g = new THREE.Group(), al = mat('#b9bec3', { roughness: 0.45, metalness: 0.6 }), mt = mat('#3a3f45', { roughness: 0.45, metalness: 0.6 }),
    pl = mat('#2a2d31', { roughness: 0.7 }), st = mat('#a2a8ae', { roughness: 0.35, metalness: 0.85 }), rb = mat('#1b1d20', { roughness: 0.85 }),
    br = mat('#4a4f55', { roughness: 0.6, metalness: 0.5 });
  const { x, y, z } = F_AB, top = y + 0.04;
  mesh(rbox(0.09, 0.08, 0.07, 0.006, x, y, z), al, g);                                                           // blok
  for (const [px, pz] of [...F_ABS_PORTS.in, ...Object.values(F_ABS_PORTS.out)]) {                               // ağızlar
    mesh(cylY(0.0075, top - 0.002, top + 0.003, 16).translate(px, 0, pz), al, g);
    mesh(f_hex(0.0062, 0.008).translate(px, top + 0.007, pz), st, g);
  }
  mesh(latheX([[0, 0], [0.03, 0], [0.032, 0.004], [0.032, 0.05], [0.026, 0.058], [0, 0.058]], 36).translate(x - 0.045 - 0.058, y - 0.006, z), mt, g); // pompa motoru
  mesh(rbox(0.035, 0.085, 0.078, 0.008, x + 0.062, y - 0.002, z), pl, g);                                         // beyin kapağı
  for (let i = 0; i < 4; i++) mesh(box(0.003, 0.06, 0.004, x + 0.0805, y, z - 0.024 + i * 0.016), pl, g);
  mesh(rbox(0.022, 0.03, 0.05, 0.004, x + 0.09, y - 0.018, z), pl, g);                                            // konnektör
  mesh(box(0.008, 0.012, 0.046, x + 0.103, y - 0.012, z), mat('#3d5f86', { roughness: 0.5 }), g);
  mesh(tube([[x + 0.1, y - 0.035, z], [x + 0.11, y - 0.07, z - 0.04], [x + 0.08, y - 0.06, z - 0.15]], 0.006, 8), rb, g);  // demet
  // braket (3): altında plaka + torpidoya giden ayak, elastik tamponlar (4)
  mesh(box(0.12, 0.006, 0.09, x, y - 0.052, z), br, g);
  for (const dx of [-0.05, 0.05]) mesh(box(0.012, 0.006, z - F_FW - 0.03, x + dx, y - 0.052, (z + F_FW) / 2 - 0.01), br, g);
  mesh(box(0.12, 0.08, 0.006, x, y - 0.02, F_FW + 0.003), br, g);
  for (const [dx, dz] of [[-0.035, -0.022], [0.035, -0.022], [0, 0.026]]) mesh(cylY(0.009, y - 0.049, y - 0.04, 14).translate(x + dx, 0, z + dz), rb, g);
  for (const dx of [-0.04, 0.04]) mesh(f_hex(0.006, 0.006, 'z').translate(x + dx, y - 0.04, F_FW + 0.009), st, g);   // cıvatalar (70)
  return g;
};

// Fren boruları (D2F448A75A: klipsler 01/06, kılıf 08): ana merkez → ABS (2), ABS → ön kaliper hortumları (2),
// ABS → arka aks hizası (2; arka kaliperler henüz yok). Güzergâh temsili; boru Ø4,75.
BUILD.frenborulari = ({ mat }) => {
  const g = new THREE.Group(), p = mat('#a89f74', { roughness: 0.35, metalness: 0.75 }), st = mat('#a2a8ae', { roughness: 0.35, metalness: 0.85 }),
    cl = mat('#24272b', { roughness: 0.8 }), sv = mat('#2e3135', { roughness: 0.9 });
  const r = 0.0024, top = F_AB.y + 0.04 + 0.012, { x, y } = F_SV, P = F_ABS_PORTS;
  const run = (pts) => { mesh(tube(pts, r, 6), p, g); return pts; };
  const nut = (q) => mesh(f_hex(0.0055, 0.008).translate(q[0], q[1], q[2]), st, g);
  // ana merkez → ABS girişleri
  [[-0.33, P.in[0]], [-0.25, P.in[1]]].forEach(([zm, [px, pz]], i) => {
    const s = [x, y - 0.04, zm + 0.012];
    run([s, [x, y - 0.07, zm + 0.01], [x - 0.012 + i * 0.012, 0.25, -0.33 - i * 0.01], [px, 0.205, pz + 0.01], [px, top + 0.004, pz]]);
  });
  const up = ([px, pz]) => [[px, top + 0.004, pz], [px, top + 0.03, pz]];
  // ön sol / ön sağ
  const fl = f_hoseEnd(1), fr = f_hoseEnd(-1);
  run([...up(P.out.FL), [0.52, 0.16, -0.37], [0.62, 0.06, -0.40], [0.68, 0.02, -0.37], fl]);
  run([...up(P.out.FR), [0.30, 0.15, -0.445], [0.20, 0.05, -0.47], [0.0, 0.035, -0.475], [-0.40, 0.03, -0.47], [-0.50, 0.02, -0.40], fr]);
  for (const e of [fl, fr]) { nut(e); mesh(rbox(0.02, 0.006, 0.03, 0.002, e[0], e[1] - 0.008, e[2] - 0.006), st, g); }  // hortum bağlantı braketi
  // arka sol / arka sağ (tabandan arkaya)
  const RZ = AXLE.z - 2.725, f = FLOOR - 0.02;
  const rl = run([...up(P.out.RL), [0.385, top + 0.03, -0.44], [0.50, 0.10, -0.50], [0.56, -0.10, -0.54], [0.56, f, -0.64], [0.56, f, -1.5], [0.56, f, -2.45],
    [0.62, -0.22, -2.70], [0.68, -0.16, RZ]]);
  const rr = run([...up(P.out.RR), [0.41, top + 0.03, -0.445], [0.52, 0.10, -0.505], [0.58, -0.10, -0.545], [0.58, f, -0.65], [0.58, f, -1.5], [0.58, f, -2.45],
    [0.50, -0.20, -2.58], [0.30, -0.15, -2.61], [-0.30, -0.14, -2.62], [-0.48, -0.14, -2.68], [-0.52, -0.14, RZ]]);
  for (const e of [rl.at(-1), rr.at(-1)]) { mesh(f_hex(0.006, 0.012, 'z').translate(e[0], e[1], e[2]), st, g); }   // arka uç rakorları
  // arka esnek hortumlar: boru rakorundan (gövdeye braketli) arka kaliperin banjo girişine (BUILD.arkakaliper ile aynı hesap)
  const hb = mat('#1d2024', { roughness: 0.85 });
  for (const [e, [xc, sd]] of [[rl.at(-1), R_SIDES[0]], [rr.at(-1), R_SIDES[1]]]) {
    const xi = r_xd(xc, sd) - sd * 0.036, B = r_cal([xi - sd * 0.03, 0.13, 0.03]), B1 = r_cal([xi - sd * 0.06, 0.13, 0.03]);
    mesh(rbox(0.026, 0.006, 0.034, 0.002, e[0], e[1] - 0.009, e[2]), st, g);                                 // hortum braketi
    mesh(tube([[e[0], e[1], e[2] - 0.006], [e[0], e[1], e[2] - 0.03], [e[0] + sd * 0.04, (e[1] + B[1]) / 2 + 0.03, (e[2] + B[2]) / 2], B1, B], 0.005, 8), hb, g);
    mesh(f_hex(0.0065, 0.01, 'x').translate(B1[0], B1[1], B1[2]), st, g);                                   // hortum ucu somunu
  }
  // taban klipsleri (01: çift boru), tek klipsler (06)
  for (const z of [-0.8, -1.2, -1.6, -2.0, -2.35]) {
    mesh(rbox(0.04, 0.012, 0.014, 0.003, 0.57, f + 0.002, z), cl, g);
    mesh(cylY(0.003, f + 0.008, FLOOR + 0.002, 6).translate(0.57, 0, z), st, g);
  }
  for (const [cx, cy, cz] of [[0.1, -0.142, -2.612], [-0.2, -0.14, -2.618], [0.06, 0.035, -0.475], [-0.25, 0.032, -0.472]])
    mesh(rbox(0.012, 0.014, 0.016, 0.003, cx, cy + 0.006, cz), cl, g);
  // koruma kılıfı (08) ön borularda tekerlek yakınında
  mesh(tube([[0.62, 0.06, -0.40], [0.68, 0.02, -0.37], [fl[0] - 0.012, fl[1] + 0.004, fl[2] - 0.012]], 0.0045, 8), sv, g);
  mesh(tube([[-0.40, 0.03, -0.47], [-0.50, 0.02, -0.40], [fr[0] + 0.012, fr[1] + 0.004, fr[2] - 0.012]], 0.0045, 8), sv, g);
  return g;
};
