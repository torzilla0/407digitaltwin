// Elektrik tesisatı — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı). Gece D2-B: BSM/BSI sigorta kutuları, kablo demetleri, akü kabloları.
// Güzergâhlar temsilidir (PSA devre şeması herkese açık değil): mevcut parçaların konnektör noktalarından, boş hacimlerden geçirildi.
// YOL: adlandırılmış kablo dalları. Hem şekil hem de elektrik.js'teki "demeti göster" vurgusu bu noktaları kullanır.
import * as THREE from 'three';
import { BUILD, C, box, mesh, rbox, tube } from './ortak.js';

// Kutuların merkezleri (motor çerçevesi)
export const TES = {
  bsm: [0.78, 0.35, 0.04],      // motor bölmesi sigorta kutusu: akünün arka-dış köşesinde, beyin kutusu kapağının altında (araç fotoğrafları)
  bsi: [0.66, 0.30, -0.88],     // BSI: sürücü tarafı, gösterge paneli altında (sol direksiyon)
  bagaj: [-0.64, 0.22, -3.36],  // bagaj sigorta kutusu: bagajın sağ yan panelinde
};

// Dallar. Her dal bir uçtan (sigorta kutusu / ana demet kavşağı) parçanın konnektörüne gider.
const J = {
  bsmOn: [0.80, 0.32, 0.125], g: [0.845, 0.29, 0.33], fl: [0.80, 0.25, 0.55], horn: [0.56, 0.24, 0.62], fan: [0.20, 0.24, 0.625],
  gl: [-0.40, 0.24, 0.615], bsmG: [0.80, 0.40, -0.05], a: [0.84, 0.50, -0.26],   // bsmG: BSM arka yüzü (M2: kapak altından çıkar)
  m1: [0.325, 0.445, 0.27], m2: [0.325, 0.445, 0.03], m3: [0.27, 0.52, -0.08], k: [-0.25, 0.48, -0.08],
  d: [0.77, -0.145, -2.08], r: [0.70, 0.34, -3.38], b: [-0.52, 0.29, -3.42],
};
export const YOL = {
  // akü kabloları
  aku_arti: [[0.765, 0.36, 0.17], [0.80, 0.345, 0.155], [0.797, 0.325, 0.128]],
  mars: [[0.79, 0.30, -0.02], [0.76, 0.285, -0.06], [0.72, 0.27, -0.11], [0.64, 0.22, -0.17], [0.53, 0.19, -0.20], [0.44, 0.16, -0.195], [0.405, 0.122, -0.18]],
  aku_eksi: [[0.765, 0.36, 0.39], [0.80, 0.30, 0.42], [0.81, 0.21, 0.32], [0.79, 0.205, 0.14], [0.70, 0.215, 0.09], [0.575, 0.208, 0.10]],
  sase: [[0.765, 0.36, 0.39], [0.835, 0.36, 0.415], [0.875, 0.33, 0.40]],
  // ön (motor bölmesi ana) demet
  on1: [J.bsmOn, [0.835, 0.30, 0.22], J.g],
  on2: [J.g, [0.84, 0.27, 0.45], J.fl],
  on3: [J.fl, [0.70, 0.24, 0.61], J.horn],
  on4: [J.horn, [0.35, 0.24, 0.625], J.fan],
  on5: [J.fan, [0.0, 0.24, 0.63], J.gl],
  on6: [J.gl, [-0.56, 0.25, 0.58], [-0.585, 0.28, 0.51], [-0.56, 0.30, 0.47]],
  gep: [J.gl, [-0.50, 0.235, 0.59], [-0.60, 0.215, 0.535], [-0.645, 0.16, 0.45], [-0.60, 0.12, 0.42], [-0.50, 0.125, 0.415], [-0.45, 0.14, 0.42], [-0.432, 0.135, 0.42]],   // M3: GEP sağ önde; dal sağ ön kavşaktan iç çamurluk boyunca iner, elektronik kutusunun üstündeki konnektöre
  far_sol: [J.fl, [0.76, 0.28, 0.49], [0.71, 0.30, 0.47]],
  korna: [J.horn, [0.58, 0.15, 0.655], [0.58, 0.10, 0.665]],
  fan: [J.fan, [0.245, 0.235, 0.52], [0.22, 0.20, 0.43], [0.17, 0.135, 0.455]],
  genlesme: [J.gl, [-0.33, 0.20, 0.56], [-0.305, 0.175, 0.45], [-0.32, 0.17, 0.38]],
  tcu: [[0.735, 0.29, 0.07], [0.73, 0.25, 0.105], [0.64, 0.235, 0.112], [0.50, 0.232, 0.12], [0.43, 0.246, 0.10], [0.42, 0.235, 0.08]],   // M2: beyin yuvasının önünden, akü kutusunun arkasından
  gecis1: [J.bsmG, [0.83, 0.44, -0.115], J.a],
  gecis2: [J.a, [0.81, 0.52, -0.45], [0.75, 0.50, -0.585], [0.70, 0.43, -0.72], [0.67, 0.37, -0.835]],
  abs: [J.a, [0.79, 0.30, -0.36], [0.64, 0.19, -0.38], [0.53, 0.155, -0.40]],
  // motor demeti
  // M2 (araç fotoğrafları): motor beyni BSM'nin yanındaki beyin kutusunda; BSM → beyin kısa, beyin → motor debimetrenin önünden
  beyin: [[0.735, 0.423, 0.09], [0.70, 0.432, 0.085], [0.66, 0.431, 0.078], [0.64, 0.43, 0.075]],
  motor_ecu: [[0.578, 0.422, -0.005], [0.55, 0.42, -0.015], [0.52, 0.45, -0.03], [0.47, 0.466, -0.042], [0.40, 0.462, -0.02], [0.345, 0.45, 0.012], J.m2],   // hava kutusu kapağının arkasından (kapak açılabilsin)
  motor_on: [J.m1, [0.325, 0.445, 0.12], J.m2],
  motor_arka: [J.m2, [0.325, 0.49, -0.03], J.m3, [0.0, 0.522, -0.088], [-0.20, 0.52, -0.085], J.k],
  alt: [J.m1, [0.22, 0.32, 0.315], [0.02, 0.25, 0.315], [-0.08, 0.20, 0.295], [-0.105, 0.17, 0.28]],
  debimetre: [J.m2, [0.39, 0.46, 0.012], [0.44, 0.463, -0.004], [0.461, 0.452, -0.014]],
  kizdirma: [J.k, [-0.27, 0.44, -0.075], [-0.28, 0.41, -0.07]],
  enj: C.cylX.map(x => [[x, 0.521, -0.087], [x, 0.50, -0.05], [x, 0.479, -0.027]]),   // 4 ayrı damla (dizi dizisi)
  // kabin demeti (BSI'dan)
  gosterge: [[0.62, 0.365, -0.845], [0.58, 0.47, -0.80], [0.50, 0.56, -0.805], [0.45, 0.58, -0.82]],
  kolon: [[0.60, 0.33, -0.915], [0.56, 0.40, -0.975], [0.525, 0.42, -1.0]],
  pedal: [[0.59, 0.30, -0.845], [0.56, 0.36, -0.76], [0.535, 0.40, -0.70]],
  vites: [[0.62, 0.235, -0.89], [0.50, 0.02, -0.98], [0.30, -0.13, -1.04], [0.17, -0.10, -1.02], [0.155, -0.03, -1.01]],
  // arka demet (BSI'dan tabana, depoya, bagaja ve stoplara)
  arka1: [[0.70, 0.24, -0.885], [0.77, 0.02, -0.95], [0.77, -0.145, -1.12], J.d],
  arka_depo: [J.d, [0.72, -0.02, -2.22], [0.62, 0.06, -2.29], [0.42, 0.06, -2.30], [0.345, 0.036, -2.30]],
  arka2: [J.d, [0.76, -0.08, -2.32], [0.71, 0.30, -2.50], [0.70, 0.36, -2.90], J.r],
  stop_sol: [J.r, [0.72, 0.48, -3.48], [0.74, 0.56, -3.55]],
  arka3: [J.r, [0.30, 0.31, -3.43], J.b],
  bagaj: [J.b, [-0.60, 0.27, -3.37], [-0.625, 0.255, -3.36]],
  stop_sag: [J.b, [-0.56, 0.48, -3.50], [-0.58, 0.56, -3.55]],
};
// Bir dalın nokta listeleri (enj gibi çoklu dallar düzleştirilir) — elektrik.js vurgusu için
export const yolParcalari = id => { const y = YOL[id]; return !y ? [] : Array.isArray(y[0][0]) ? y : [y]; };

const R = { ana: 0.0105, dal: 0.0062, ince: 0.0045 };      // demet yarıçapları (ana demet ≈ Ø21, dal ≈ Ø12, tek kablo ≈ Ø9)
const tel = (pts, r) => tube(pts, r, 6);
const V3 = p => new THREE.Vector3(...p);
// konnektör: ucun yönüne bakan küçük kutu
function konn(pts, m, g, s = 1) {
  const a = V3(pts[pts.length - 1]), d = a.clone().sub(V3(pts[pts.length - 2])).normalize();
  const k = mesh(rbox(0.022 * s, 0.016 * s, 0.026 * s, 0.003, 0, 0, 0), m, g);
  k.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d); k.position.copy(a).addScaledVector(d, -0.006);
}
// demet kelepçesi: dal boyunca birkaç halka
function kelepce(pts, r, m, g, n = 2) {
  const c = new THREE.CatmullRomCurve3(pts.map(V3), false, 'centripetal');
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1), p = c.getPointAt(t), d = c.getTangentAt(t);
    const h = mesh(new THREE.CylinderGeometry(r * 1.35, r * 1.35, 0.008, 6, 1, true), m, g);
    h.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); h.position.copy(p);
  }
}
const demetMat = mat => [mat('#3a3e44', { roughness: 0.75, metalness: 0.1 }), mat('#626870', { roughness: 0.6, metalness: 0.15 })];

// ---- Motor bölmesi sigorta kutusu (BSM) — D2F665H01A: kutu, röle kutusu, maxi sigorta bloğu; kapak açık ----
BUILD.bsm = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#202327', { roughness: 0.7, metalness: 0.05 }), f = mat('#cfae4f', { roughness: 0.5, metalness: 0.1 }),
    rl = mat('#4b5058', { roughness: 0.55, metalness: 0.35 });
  const [x, y, z] = TES.bsm, top = y + 0.065;
  mesh(rbox(0.10, 0.13, 0.17, 0.008, x, y, z), m, g);                                                          // gövde
  mesh(rbox(0.106, 0.012, 0.176, 0.004, x, top - 0.012, z), m, g);                                           // üst dudak
  mesh(box(0.004, 0.09, 0.12, x + 0.052, y - 0.01, z), m, g);                                                // dış yan kaburga
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) mesh(box(0.011, 0.009, 0.004, x - 0.03 + i * 0.022, top + 0.003, z + 0.06 + j * 0.0105), f, g);   // mini sigortalar 1–9
  for (let i = 0; i < 5; i++) mesh(box(0.029, 0.011, 0.009, x - 0.018, top + 0.004, z - 0.062 + i * 0.022), f, g);   // maxi sigortalar 10–14
  for (const dz of [-0.04, 0.0]) mesh(rbox(0.026, 0.026, 0.03, 0.003, x + 0.028, top + 0.01, z + dz), rl, g);   // röleler
  mesh(rbox(0.03, 0.02, 0.03, 0.004, x + 0.028, top + 0.006, z + 0.045), rl, g);                             // anahtarlama-koruma ünitesi (dizel)
  mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.02, 8).translate(x + 0.017, 0.33, z + 0.09), rl, g);       // + saplaması (akü kablosu; YOL.aku_arti ucu)
  mesh(rbox(0.024, 0.03, 0.018, 0.004, x - 0.03, y - 0.06, z + 0.07), rl, g);                               // demet konnektörleri (alt; aküye değmesin)
  mesh(rbox(0.024, 0.03, 0.018, 0.004, x + 0.005, y - 0.06, z + 0.07), rl, g);
  // Kapak: araç fotoğraflarında BSM ayrı kapaklı değil, beyin kutusuyla ortak büyük basamaklı kapağın altında (BUILD.beyinkutusu).
  mesh(tube([[x + 0.03, y - 0.06, z - 0.05], [x + 0.035, y - 0.095, z - 0.06], [x + 0.03, y - 0.13, z - 0.035]], 0.004, 6), m, g);   // havalandırma borusu (12; motor takozundan uzakta)
  return g;
};

// Kapalı kaputun iç yüzü (motor çerçevesi; kaporta modelinden ışın taraması, x ≈ 0,56–0,88). Bkz. elektrik.js m2_H0.
const m2_H0 = [[-0.2, 0.5], [-0.15, 0.494], [-0.1, 0.487], [-0.05, 0.479], [0, 0.471], [0.05, 0.463], [0.1, 0.455], [0.15, 0.446],
  [0.2, 0.438], [0.25, 0.429], [0.3, 0.42]];
const m2_kaputY = (x, z) => { const T = m2_H0; let i = 1; while (i < T.length - 1 && z > T[i][0]) i++;
  const [z0, a] = T[i - 1], [z1, b] = T[i], t = (z - z0) / (z1 - z0); return a + (b - a) * t + (-0.058 + 0.2 * z) * (x - 0.68) - Math.max(0, x - 0.8) * 0.06; };
function m2_kutu(x0, x1, z0, z1, yb, ust, r = 0.01) {                // üstü yükseklik fonksiyonlu, tabanı açık kutu kabuğu (elektrik.js ile aynı)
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
// ---- Beyin kutusu (D2F119G73A, 17 braket, 22 beyin kutusu, 23 kapağı, 24 kilit klipsi): akünün arkasında, BSM ile motor
//      beynini birlikte örten büyük basamaklı siyah kapak + altında beyin yuvası. Araç fotoğrafları (28 Ara 2026): kapakta
//      diyot simgesi (▶|), "E" biçimli işaret ve turuncu uyarı etiketi (temsili çizim, logo yok). Kapak kaputun iç yüzünü
//      izler (arka bölüm 5 mm, ön bölüm 9 mm aşağıda); iç kenarı kaput kaburgası için pahlı. Yarı saydam kabuk: BSM veya beyin
//      seçilince içi görünür. ----
BUILD.beyinkutusu = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#1d1f23', { roughness: 0.78, metalness: 0.03, kabuk: 0.9 }), k = mat('#131417', { roughness: 0.85 }),
    h = mat('#2a2d31', { roughness: 0.8, metalness: 0.03, kabuk: 0.9 });
  const X0 = 0.556, X1 = 0.858, Z0 = -0.095, Z1 = 0.133, YB = 0.395, ZB = 0.045;            // kapak; ZB: basamak çizgisi
  const off = z => z < ZB - 0.004 ? 0.007 : z > ZB + 0.004 ? 0.011 : 0.007 + (z - ZB + 0.004) / 0.008 * 0.004;
  const ust = (x, z) => m2_kaputY(Math.max(x, 0.6), z) - off(z) - (x < 0.6 ? (0.6 - x) / 0.044 * 0.038 : 0);
  const { top, wg, yy } = m2_kutu(X0, X1, Z0, Z1, YB, ust, 0.012);
  mesh(top, m, g); mesh(wg, m, g);
  const s = Math.atan(0.16), uz = (x, z) => yy(x, z) + 0.0004;
  const yat = (geo, x, z, w = 0) => { if (w) geo.rotateY(w); geo.rotateX(s); geo.translate(x, uz(x, z), z); return geo; };
  // basamak çizgisi (ön bölüm alçak) ve kapak kenarı nervürü
  for (let x = 0.635; x < X1 - 0.02; x += 0.03) mesh(yat(new THREE.BoxGeometry(0.03, 0.003, 0.004), x, ZB), k, g);   // yüzeyi izleyen parçalar
  for (let z = Z0 + 0.04; z < Z1 - 0.02; z += 0.03) mesh(yat(new THREE.BoxGeometry(0.004, 0.0025, 0.03), X1 - 0.03, z), m, g);
  // diyot simgesi ▶| (iç-arka köşe)
  const tri = new THREE.Shape([new THREE.Vector2(-0.011, -0.011), new THREE.Vector2(0.011, 0), new THREE.Vector2(-0.011, 0.011)]);
  const tg = new THREE.ExtrudeGeometry(tri, { depth: 0.0022, bevelEnabled: false }); tg.rotateX(-Math.PI / 2);
  mesh(yat(tg, 0.635, -0.058), m, g);
  mesh(yat(new THREE.BoxGeometry(0.003, 0.0024, 0.026), 0.648, -0.058), m, g);
  mesh(yat(new THREE.BoxGeometry(0.03, 0.0018, 0.0025), 0.635, -0.058), m, g);                                 // simgenin uç çizgisi
  // "E" biçimli işaret (iç kenar, ortada)
  mesh(yat(new THREE.BoxGeometry(0.03, 0.0024, 0.004), 0.635, 0.018), m, g);
  for (const dx of [-0.013, 0, 0.013]) mesh(yat(new THREE.BoxGeometry(0.004, 0.0024, 0.02), 0.635 + dx, 0.008), m, g);
  // turuncu uyarı etiketi (dış-arka): turuncu zemin, koyu çerçeve, temsili piktogram (çizgiler)
  mesh(yat(new THREE.BoxGeometry(0.056, 0.0012, 0.05), 0.79, -0.052), k, g);
  mesh(yat(new THREE.BoxGeometry(0.05, 0.0016, 0.044), 0.79, -0.052), mat('#d9772b', { roughness: 0.6 }), g);
  for (const [w, dx, dz] of [[0.6, 0, 0], [-0.6, 0, 0]]) mesh(yat(new THREE.BoxGeometry(0.046, 0.0022, 0.003), 0.79 + dx, -0.052 + dz, w), k, g);
  mesh(yat(new THREE.BoxGeometry(0.008, 0.0024, 0.02), 0.782, -0.05), mat('#e8e6df', { roughness: 0.7 }), g);
  // kilit klipsleri (24): iç pah kenarında
  for (const z of [-0.05, 0.07]) mesh(rbox(0.008, 0.028, 0.018, 0.002, X0 - 0.003, YB + 0.01, z), k, g);
  // lastik geçmeler: motor demeti (iç kenar) ve kabin geçiş demeti (arka duvar)
  mesh(new THREE.TorusGeometry(0.013, 0.003, 6, 16).rotateY(Math.PI / 2).translate(X0, 0.42, -0.012), k, g);
  mesh(new THREE.TorusGeometry(0.013, 0.003, 6, 16).translate(0.821, 0.428, Z0), k, g);
  // beyin yuvası (22): taban + dört duvar, BSM'nin iç yanında; kapak üstten oturur
  const hx0 = 0.565, hx1 = 0.722, hz0 = -0.088, hz1 = 0.09, hy0 = 0.264, hy1 = 0.40, t = 0.004;
  mesh(box(hx1 - hx0, t, hz1 - hz0, (hx0 + hx1) / 2, hy0 + t / 2, (hz0 + hz1) / 2), h, g);
  mesh(box(t, hy1 - hy0, hz1 - hz0, hx0 + t / 2, (hy0 + hy1) / 2, (hz0 + hz1) / 2), h, g);
  mesh(box(t, hy1 - hy0, hz1 - hz0, hx1 - t / 2, (hy0 + hy1) / 2, (hz0 + hz1) / 2), h, g);
  mesh(box(hx1 - hx0, hy1 - hy0, t, (hx0 + hx1) / 2, (hy0 + hy1) / 2, hz0 + t / 2), h, g);
  mesh(box(hx1 - hx0, hy1 - hy0, t, (hx0 + hx1) / 2, (hy0 + hy1) / 2, hz1 - t / 2), h, g);
  for (const z of [hz0 + 0.03, hz1 - 0.03]) mesh(box(0.11, 0.008, 0.012, (hx0 + hx1) / 2, hy0 + 0.008, z), h, g);   // beyin kızakları
  return g;
};

// ---- BSI — kabin sigorta kutusu ve akıllı ara birim (D2F665G01A): sigorta yüzü sürücüye bakar ----
BUILD.bsi = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2a2d31', { roughness: 0.7, metalness: 0.05 }), f = mat('#cfae4f', { roughness: 0.5, metalness: 0.1 }),
    k = mat('#626870', { roughness: 0.6, metalness: 0.15 });
  const [x, y, z] = TES.bsi, fz = z - 0.035;
  mesh(rbox(0.15, 0.13, 0.07, 0.008, x, y, z), m, g);                                                         // gövde
  mesh(rbox(0.13, 0.085, 0.006, 0.003, x - 0.005, y - 0.01, fz - 0.002), k, g);                              // sigorta yüzü çerçevesi
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) mesh(box(0.011, 0.004, 0.007, x - 0.06 + i * 0.022, y - 0.04 + j * 0.02, fz - 0.007), f, g);   // mini sigortalar
  mesh(box(0.02, 0.008, 0.007, x + 0.065, y + 0.03, fz - 0.007), k, g);                                     // PARC şöntü
  for (let i = 0; i < 3; i++) mesh(rbox(0.034, 0.022, 0.03, 0.004, x - 0.045 + i * 0.045, y + 0.072, z + 0.005), k, g);   // demet konnektörleri (üst)
  mesh(rbox(0.006, 0.05, 0.1, 0.002, x + 0.078, y + 0.02, z + 0.02), k, g);                                  // bağlama braketi (yan panele)
  return g;
};

// ---- Bagaj sigorta kutusu (D2F886A80A): sağ yan panelde, 5 sigorta ----
BUILD.bagajsigorta = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2a2d31', { roughness: 0.7, metalness: 0.05 }), f = mat('#cfae4f', { roughness: 0.5, metalness: 0.1 });
  const [x, y, z] = TES.bagaj;
  mesh(rbox(0.04, 0.07, 0.10, 0.006, x, y, z), m, g);
  for (let i = 0; i < 4; i++) mesh(box(0.007, 0.011, 0.004, x + 0.023, y - 0.012, z - 0.03 + i * 0.02), f, g);   // 15 A mini sigortalar
  mesh(box(0.009, 0.016, 0.02, x + 0.024, y + 0.018, z), f, g);                                               // 40 A (arka cam rezistansı)
  return g;
};

// ---- Akü kabloları: + aküden BSM'ye, BSM'den marşa; − gövdeye ve şanzımana (D2F556A01A, 02 ve 03) ----
BUILD.akukablolari = ({ mat }) => {
  const g = new THREE.Group(), red = mat('#b8322a', { roughness: 0.6 }), blk = mat('#25282c', { roughness: 0.7 });
  const ring = (p, m) => mesh(new THREE.TorusGeometry(0.008, 0.0025, 6, 10).rotateX(Math.PI / 2).translate(...p), m, g);
  const last = a => a[a.length - 1];
  mesh(tel(YOL.aku_arti, 0.0075), red, g);
  mesh(tel(YOL.mars, 0.0075), red, g); ring(last(YOL.mars), red);
  mesh(rbox(0.02, 0.016, 0.02, 0.004, YOL.mars[0][0], YOL.mars[0][1] + 0.004, YOL.mars[0][2]), red, g);       // BSM çıkış başlığı
  mesh(tel(YOL.aku_eksi, 0.0075), blk, g); ring(last(YOL.aku_eksi), blk);
  mesh(tel(YOL.sase, 0.0065), blk, g); ring(last(YOL.sase), blk);
  return g;
};

// ---- Ön demet (motor bölmesi ana demeti, D2F660C10A): BSM → farlar, korna, fan, GEP, genleşme kabı, şanzıman beyni;
//      torpido geçişinden BSI'ya; ABS beyni dalı ----
BUILD.ondemet = ({ mat }) => {
  const g = new THREE.Group(), [m, k] = demetMat(mat);
  for (const id of ['on1', 'on2', 'on3', 'on4', 'on5', 'on6', 'gecis1', 'gecis2']) mesh(tel(YOL[id], R.ana), m, g);
  for (const id of ['gep', 'far_sol', 'korna', 'fan', 'genlesme', 'tcu', 'abs']) { mesh(tel(YOL[id], R.dal), m, g); konn(YOL[id], k, g); }
  konn(YOL.on6, k, g, 1.2);                                                                                  // sağ far konnektörü
  for (const id of ['on3', 'on5', 'gecis2']) kelepce(YOL[id], R.ana, k, g);
  const gr = mesh(new THREE.TorusGeometry(0.018, 0.007, 6, 14), k, g);                                      // torpido geçiş lastiği
  gr.position.set(0.75, 0.50, -0.585);
  const kr = YOL.korna[YOL.korna.length - 1];                                                               // korna (temsili disk)
  mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.022, 14).rotateX(Math.PI / 2).translate(kr[0], kr[1] - 0.04, kr[2] + 0.006), m, g);
  mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 10).rotateX(Math.PI / 2).translate(kr[0], kr[1] - 0.04, kr[2] + 0.022), k, g);
  return g;
};

// ---- Motor demeti (D2F660D55A): motor beyninden debimetreye, enjektörlere (enjektör sırası boyunca), kızdırma kutusuna,
//      alternatöre; BSM ile motor beyni arası besleme ----
BUILD.motordemeti = ({ mat }) => {
  const g = new THREE.Group(), [m, k] = demetMat(mat);
  for (const id of ['beyin', 'motor_ecu', 'motor_on', 'motor_arka']) mesh(tel(YOL[id], R.ana), m, g);
  for (const id of ['alt', 'debimetre', 'kizdirma']) { mesh(tel(YOL[id], R.dal), m, g); konn(YOL[id], k, g, 0.8); }
  for (const d of YOL.enj) mesh(tel(d, R.ince), m, g);
  for (const id of ['motor_arka', 'motor_ecu']) kelepce(YOL[id], R.ana, k, g, 3);
  mesh(rbox(0.03, 0.016, 0.03, 0.004, ...YOL.beyin[0]), k, g);                                              // BSM çıkış konnektörü
  return g;
};

// ---- Kabin demeti (D2F660T50A, sol direksiyon): BSI → gösterge kümesi, direksiyon altı kumandalar, stop müşürü, vites konsolu ----
BUILD.kabindemeti = ({ mat }) => {
  const g = new THREE.Group(), [m, k] = demetMat(mat);
  for (const id of ['gosterge', 'kolon', 'pedal', 'vites']) { mesh(tel(YOL[id], id === 'vites' ? R.dal : R.dal * 1.2), m, g); konn(YOL[id], k, g); }
  kelepce(YOL.vites, R.dal, k, g, 3);
  return g;
};

// ---- Arka demet (D2F660V05A): BSI'dan sol marşpiyel boyunca tabanda, depo pompasına, bagaj sigorta kutusuna, stoplara ----
BUILD.arkademet = ({ mat }) => {
  const g = new THREE.Group(), [m, k] = demetMat(mat);
  for (const id of ['arka1', 'arka2', 'arka3']) mesh(tel(YOL[id], R.ana * 0.9), m, g);
  for (const id of ['arka_depo', 'stop_sol', 'stop_sag', 'bagaj']) { mesh(tel(YOL[id], R.dal), m, g); konn(YOL[id], k, g); }
  for (const id of ['arka1', 'arka2']) kelepce(YOL[id], R.ana * 0.9, k, g, 4);
  return g;
};
