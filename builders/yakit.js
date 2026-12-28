// Yakıt sistemi — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { BUILD, C, FLOOR, PI, PULLEYS, TAU, V, b_Y, b_curve, b_hexAt, b_merge, box, cylX, cylY, cylZ, earsX, extZ,
  latheY, mesh, rbox, tube } from './ortak.js';

// ---- yakıt ----
// Yüksek basınç pompası (D2F114N32N, 1): 3 kulaklı bağlantı flanşı, kaburgalı gövde, regülatör + konnektör, giriş/dönüş rakorları, çıkış somunu
BUILD.ybpompa = ({ mat }) => {
  const g = new THREE.Group(), P = PULLEYS.pompadisli, m = mat('#9aa0a6', { roughness: 0.5, metalness: 0.65 }), k = mat('#2b2e33'), st = mat('#b7bcc1', { roughness: 0.3, metalness: 0.85 });
  mesh(cylX(0.042, -0.222, -0.165, 32).translate(0, P.v, P.u), m, g);
  mesh(earsX(0.044, 3, 0.014, -0.2, -0.192, 0.3).translate(0, P.v, P.u), m, g);                           // bağlantı flanşı
  for (let i = 0; i < 3; i++) { const a = 0.3 + i * TAU / 3; mesh(cylX(0.0055, -0.192, -0.186, 6).translate(0, P.v + 0.052 * Math.sin(a), P.u - 0.052 * Math.cos(a)), st, g); }
  mesh(rbox(0.05, 0.075, 0.075, 0.012, -0.14, P.v, P.u), m, g);
  const r = []; for (const dy of [-0.025, 0, 0.025]) r.push(box(0.05, 0.004, 0.079, -0.14, P.v + dy, P.u)); mesh(b_merge(r), m, g); // kaburgalar
  mesh(cylY(0.011, P.v + 0.03, P.v + 0.062).translate(-0.14, 0, P.u), k, g);                              // basınç regülatörü
  mesh(rbox(0.018, 0.014, 0.022, 0.003, -0.14, P.v + 0.07, P.u + 0.008), k, g);                            // konnektör
  mesh(cylY(0.006, P.v + 0.03, P.v + 0.045).translate(-0.155, 0, P.u - 0.02), m, g);                    // çıkış
  mesh(b_hexAt([-0.155, P.v + 0.046, P.u - 0.02], [0, 1, 0], 0.0085, 0.008), st, g);                      // çıkış rakor somunu
  for (const [dz, c] of [[0.03, '#d8c48c'], [0.045, '#2b2e33']]) {                                          // giriş (bej) ve dönüş rakorları
    mesh(cylZ(0.005, P.u + dz - 0.005, P.u + dz + 0.012).translate(-0.12, P.v - 0.02, 0), st, g);
    mesh(cylZ(0.008, P.u + dz + 0.01, P.u + dz + 0.022).translate(-0.12, P.v - 0.02, 0), mat(c, { roughness: 0.6 }), g);
  }
  return g;
};
const RAIL = { y: 0.345, z: 0.128 };
// Common rail (D2F114N87K, 2): bağlantı kulakları ve cıvataları, çıkış rakorları, uç tapası, basınç sensörü + konnektör
BUILD.rail = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#a3a9af', { roughness: 0.35, metalness: 0.8 }), k = mat('#2b2e33');
  mesh(cylX(0.011, -0.19, 0.19, 24).translate(0, RAIL.y, RAIL.z), m, g);
  for (const x of C.cylX) { mesh(cylY(0.006, RAIL.y, RAIL.y + 0.017).translate(x, 0, RAIL.z), m, g); mesh(b_hexAt([x, RAIL.y + 0.012, RAIL.z], [0, 1, 0], 0.0085, 0.007), m, g); }
  mesh(cylX(0.006, -0.212, -0.19).translate(0, RAIL.y, RAIL.z), m, g); mesh(b_hexAt([-0.2, RAIL.y, RAIL.z], [1, 0, 0], 0.0095, 0.008), m, g);   // giriş rakoru (pompadan)
  mesh(cylX(0.009, 0.19, 0.225).translate(0, RAIL.y, RAIL.z), k, g);                                     // basınç sensörü
  mesh(b_hexAt([0.196, RAIL.y, RAIL.z], [1, 0, 0], 0.012, 0.01), m, g);
  mesh(rbox(0.016, 0.014, 0.02, 0.003, 0.232, RAIL.y + 0.004, RAIL.z), k, g);                              // konnektör
  for (const x of [-0.095, 0.095]) {                                                                         // bağlantı kulakları
    mesh(rbox(0.02, 0.028, 0.022, 0.004, x, RAIL.y - 0.006, RAIL.z - 0.014), m, g);
    mesh(cylY(0.0065, RAIL.y + 0.006, RAIL.y + 0.012).translate(x, 0, RAIL.z - 0.018), mat('#8f959b', { metalness: 0.8, roughness: 0.4 }), g);
  }
  return g;
};
// Enjektörler (D2F114N87K, 5): gövde, konnektör kilidi, yüksek basınç rakoru somunu, dönüş bağlantısı, bağlama çatalı (4)
BUILD.enjektorler = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#c3c7cb', { roughness: 0.35, metalness: 0.75 }), k = mat('#26292d'), st = mat('#8f959b', { metalness: 0.8, roughness: 0.4 });
  const geo = latheY([[0, 0.2425], [0.0035, 0.2425], [0.0035, 0.262], [0.0085, 0.266], [0.0085, 0.4], [0.011, 0.405], [0.011, 0.45],
    [0.009, 0.455], [0.009, 0.468], [0, 0.468]], 24);
  for (const x of C.cylX) {
    mesh(geo.clone().translate(x, 0, 0), m, g);
    mesh(box(0.018, 0.012, 0.03, x, 0.474, -0.006), k, g);
    mesh(box(0.02, 0.004, 0.012, x, 0.481, -0.016), mat('#5a6066'), g);                                    // kilit
    mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.012, 10).rotateX(PI / 2).translate(x, 0.462, 0.014), m, g);
    mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.006, 6).rotateX(PI / 2).translate(x, 0.462, 0.02), m, g); // YB rakor somunu
    mesh(new THREE.CylinderGeometry(0.0115, 0.0115, 0.004, 6).translate(x, 0.405, 0), m, g);               // gövde altıgeni
    mesh(box(0.026, 0.004, 0.012, x, 0.402, 0.016), st, g);                                                 // bağlama çatalı
    mesh(cylY(0.005, 0.398, 0.415).translate(x, 0, 0.026), st, g);                                         // çatal cıvatası
  }
  return g;
};
// Yüksek basınç boruları (D2F114N87K, 1–4): uç rakor somunları, titreşim klipsleri (15)
BUILD.ybborular = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b3b8bd', { roughness: 0.3, metalness: 0.85 }), P = PULLEYS.pompadisli, k = mat('#2b2e33', { roughness: 0.7 });
  const A = [[-0.155, P.v + 0.045, P.u - 0.02], [-0.17, 0.25, 0.15], [-0.2, 0.31, 0.14], [-0.2, RAIL.y, RAIL.z], [-0.19, RAIL.y, RAIL.z]];
  mesh(tube(A, 0.003, 8), m, g);
  const nut = [];
  for (const x of C.cylX) {
    // raydan yukarı, emme manifoldunun önünden kıvrılıp gövdesinin altından (kapakla arasındaki 1 cm boşluk) enjektörün önündeki
    // rakora: fotoğrafta borular enjektörlerin önünde, manifold kollarının arasından görünür. Manifoldun boynuna (x ≈ 0,045)
    // denk gelen 2. silindirin borusu boynun yanından (x 0,085) dolaşır.
    const xr = Math.abs(x - 0.045) < 0.045 ? 0.087 : x;
    const T = xr === x
      ? [[x, RAIL.y + 0.017, RAIL.z], [x, 0.392, 0.142], [x, 0.44, 0.138], [x, 0.4655, 0.105], [x, 0.4655, 0.05], [x, 0.464, 0.028], [x, 0.462, 0.02]]
      : [[x, RAIL.y + 0.017, RAIL.z], [x, 0.385, 0.14], [xr, 0.41, 0.15], [xr, 0.452, 0.125], [xr, 0.4655, 0.095], [0.062, 0.4655, 0.055], [x, 0.464, 0.03], [x, 0.462, 0.02]];
    mesh(tube(T, 0.003, 8), m, g);
    const c = b_curve(T); for (const t of [0.04, 0.97]) { const p = c.getPointAt(t), d = c.getTangentAt(t); nut.push(b_hexAt([p.x, p.y, p.z], [d.x, d.y, d.z], 0.0068, 0.009)); }
  }
  { const c = b_curve(A); for (const t of [0.03, 0.97]) { const p = c.getPointAt(t), d = c.getTangentAt(t); nut.push(b_hexAt([p.x, p.y, p.z], [d.x, d.y, d.z], 0.0068, 0.009)); } }
  mesh(b_merge(nut), m, g);
  for (const x of [C.cylX[0] - 0.046, C.cylX[2] - 0.046]) mesh(rbox(0.026, 0.01, 0.012, 0.003, x, 0.418, 0.141), k, g); // titreşim klipsleri (iki boruyu bir arada tutar)
  return g;
};
// Enjektör dönüş hattı (D2F114N87K, 8): her enjektörde T-bağlantı ve kilit, ara klipsler
BUILD.donus = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#1d1f22', { roughness: 0.8, metalness: 0.05 });
  const pts = [...C.cylX].sort((a, b) => b - a).map(x => [x, 0.481, -0.006]);
  mesh(tube([...pts, [-0.2, 0.47, -0.02], [-0.25, 0.4, -0.02], [-0.27, 0.2, 0.0]], 0.003, 6), m, g);
  for (const x of C.cylX) {
    mesh(cylX(0.0055, x - 0.009, x + 0.009, 12).translate(0, 0.481, -0.006), m, g);                         // T-gövde
    mesh(box(0.008, 0.004, 0.012, x, 0.4865, -0.006), mat('#8a6e3a', { roughness: 0.6 }), g);              // kilit
  }
  return g;
};
const FF = [-0.17, 0.28, 0.21];                  // videodan: ön, triger tarafı (el pompalı)
// İşlem kancaları (ikinci gece D2b, "Yakıt filtresi değişimi" işlemi): S.islem.alt kanalları; S.islem yokken hepsi 0 →
// görünüm bugünküyle birebir aynı (eleman düğümleri gizli). Varsayılan görünümde +3 çizim çağrısı (hatlar, el pompası, kapak).
//   'yakitfiltre.hat'    0→1  yakıt hatları (el pompası, hortumlar, bej bağlantı) kapaktan ayrılıp öne alınır
//   'yakitfiltre.kapak'  0→1  kapak bir tur döner (sökülür) ve kalkar; eleman kapağa takılı çıkar
//   'yakitfiltre.eleman' 0→1  eski eleman kapaktan çıkıp yana alınır · 1→2 yeni eleman yandan gelip kapağa takılır
//   'yakitfiltre.elcik'  0→N  el pompası basma sayacı: her tam sayıda bir bas-bırak; ~10. basmadan sonra pompa sertleşir (kısa strok)
const ffAlt = (S, k) => { const v = +(S?.islem?.alt?.['yakitfiltre.' + k] ?? 0); return Number.isFinite(v) ? v : 0; };
const ffSm = x => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
const ffKapak = k => { const a = ffSm(k / 0.4), b = ffSm((k - 0.4) / 0.6); return { ang: a * TAU, y: 0.012 * a + 0.1 * b }; };
const FF_YAN = [0.085, 0.012, 0];                 // çıkarılan eleman kapağın yanında (+X, motor ortasına doğru) bekler
// Yakıt filtresi (D2F119A60A): nervürlü kapak (A), giriş/çıkış rakorları, braket (2), su sensörü konnektörü, el pompası hortumları
BUILD.yakitfiltre = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8c9298', { roughness: 0.55, metalness: 0.5 }), k = mat('#2b2e33'), r = mat('#1c1e21', { roughness: 0.9 });
  mesh(latheY([[0, 0], [0.04, 0], [0.042, 0.01], [0.042, 0.1], [0, 0.1]], 32).translate(FF[0], FF[1] - 0.06, FF[2]), m, g);
  const ring = []; for (const y of [0.0, 0.03, 0.06]) ring.push(latheY([[0.042, 0], [0.0445, 0.002], [0.0445, 0.006], [0.042, 0.008]], 32).translate(FF[0], FF[1] - 0.05 + y, FF[2]));
  mesh(b_merge(ring), m, g);                                                                                 // gövde bantları
  // kapak (A): kendi düğümü, ekseni yerel orijinde (FF noktasında); işlemde döner ve kalkar
  const kap = new THREE.Group(); kap.position.set(FF[0], FF[1], FF[2]); g.add(kap);
  mesh(latheY([[0, 0], [0.046, 0], [0.046, 0.02], [0.03, 0.034], [0, 0.034]], 32).translate(0, 0.04, 0), k, kap);
  const kn = []; for (let i = 0; i < 12; i++) { const a = i * TAU / 12; kn.push(box(0.006, 0.018, 0.004, 0.047 * Math.cos(a), 0.05, 0.047 * Math.sin(a)).rotateY(0)); }
  mesh(b_merge(kn), k, kap);                                                                                 // kapak tırtılları
  for (const [dx, dz] of [[0.02, -0.02], [-0.02, -0.02]]) mesh(cylY(0.006, 0.074, 0.09).translate(dx, 0, dz), k, kap); // rakorlar
  kap.userData.anim = (th, S) => { const p = ffKapak(ffAlt(S, 'kapak')); kap.position.set(FF[0], FF[1] + p.y, FF[2]); kap.rotation.set(0, p.ang, 0); };
  // filtre elemanları (6): kapağın altına takılı; yalnız kapak kalkınca görünür (varsayılan gizli → çizim çağrısı yok)
  const elemanGeo = () => {
    const c = new THREE.CylinderGeometry(0.03, 0.03, 0.058, 48, 1, true), pa = c.attributes.position;
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i), a = Math.atan2(z, x), rr = Math.round(a / (TAU / 48)) % 2 ? 0.0275 : 0.0305; pa.setXYZ(i, rr * Math.cos(a), pa.getY(i), rr * Math.sin(a)); }
    c.computeVertexNormals();
    const u = latheY([[0.009, 0], [0.0315, 0], [0.0315, 0.006], [0.009, 0.006]], 32);
    return b_merge([c.translate(0, 0.004, 0), u.clone().translate(0, -0.031, 0), u.translate(0, 0.033, 0)]);
  };
  const eleman = (renk, yeni) => {
    const e = mesh(elemanGeo(), mat(renk, { roughness: 0.85, metalness: 0.05 }), kap); e.visible = false;
    e.userData.anim = (th, S) => {
      const kv = ffAlt(S, 'kapak'), ev = ffAlt(S, 'eleman'), ang = ffKapak(kv).ang;
      const t = yeni ? 1 - ffSm(ev - 1) : ffSm(ev);                                                   // 0: kapakta, 1: yanda
      e.visible = kv > 0.02 && (yeni ? ev > 1.001 : ev < 1.001);
      const x = FF_YAN[0] * t, y = FF_YAN[1] * t - 0.012 * Math.sin(Math.PI * t), z = FF_YAN[2] * t, c = Math.cos(-ang), s = Math.sin(-ang);
      e.position.set(c * x + s * z, y, -s * x + c * z);                                              // kapağın dönüşünü geri al (dünya ekseninde yana)
    };
    return e;
  };
  eleman('#6f5f3f', false);                                                                                  // eski (kirli)
  eleman('#e6dcb4', true);                                                                                   // yeni
  mesh(cylY(0.007, FF[1] - 0.085, FF[1] - 0.06).translate(FF[0], 0, FF[2]), k, g);                       // su sensörü
  mesh(rbox(0.014, 0.012, 0.016, 0.002, FF[0] + 0.008, FF[1] - 0.09, FF[2]), k, g);
  // yakıt hatları + el pompası: kendi düğümü (işlemde kapaktan ayrılıp öne alınır)
  const hat = new THREE.Group(); g.add(hat);
  const elc = new THREE.Group(); elc.position.set(FF[0] + 0.01, FF[1] + 0.02, FF[2] + 0.06); hat.add(elc);  // el pompası (elcik), merkezinde
  mesh(new THREE.SphereGeometry(0.02, 18, 12).scale(1, 1.4, 1), r, elc);
  const pr = []; for (let i = 0; i < 5; i++) pr.push(new THREE.TorusGeometry(0.0195 - Math.abs(i - 2) * 0.002, 0.0012, 6, 20).rotateX(PI / 2).translate(0, -0.014 + i * 0.007, 0));
  mesh(b_merge(pr), r, elc);                                                                                 // körük kıvrımları
  elc.userData.anim = (th, S) => {                                                                           // bas-bırak: tam sayılarda serbest
    const c = Math.max(0, ffAlt(S, 'elcik')), q = 0.5 - 0.5 * Math.cos(TAU * c), amp = 1 - 0.65 * ffSm((c - 9) / 5);
    elc.scale.set(1 + 0.1 * q * amp, 1 - 0.3 * q * amp, 1 + 0.1 * q * amp);
  };
  for (const s of [-1, 1]) mesh(tube([[FF[0] + 0.01, FF[1] + 0.02 + s * 0.028, FF[2] + 0.06], [FF[0] + 0.015, FF[1] + 0.03 + s * 0.04, FF[2] + 0.035], [FF[0] + 0.02 * (s > 0 ? 1 : -1), FF[1] + 0.085, FF[2] - 0.02]], 0.004, 8), r, hat);
  mesh(box(0.02, 0.012, 0.03, FF[0] + 0.035, FF[1] + 0.05, FF[2] + 0.02), mat('#d8c48c', { roughness: 0.7 }), hat);   // hızlı bağlantı
  hat.userData.anim = (th, S) => { const v = ffSm(ffAlt(S, 'hat')); hat.position.set(0, 0.014 * v, 0.05 * v); };
  mesh(box(0.006, 0.08, 0.05, FF[0] - 0.048, FF[1] - 0.02, FF[2]), mat('#5f656b', { metalness: 0.6, roughness: 0.5 }), g); // braket
  return g;
};
const TANK = { x: 0.08, z: -2.28 };
// Yakıt hatları (D2F115E70A): taban klipsleri (10, 12), kanatlı yakıt soğutucusu (11)
BUILD.yakithatti = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#3b3f44', { roughness: 0.6, metalness: 0.3 }), al = mat('#9aa0a6', { metalness: 0.7, roughness: 0.4 });
  const L0 = dx => [[FF[0] + dx, FF[1] - 0.085, FF[2]], [-0.1 + dx, 0.05, 0.24], [-0.06 + dx, -0.1, 0.2], [0.0 + dx, FLOOR - 0.06, 0.1], [0.05 + dx, FLOOR - 0.06, -0.3],
    [0.13 + dx, FLOOR - 0.07, -1.2], [0.13 + dx, FLOOR - 0.07, -1.9], [TANK.x + 0.05 + dx, FLOOR, TANK.z + 0.23]];
  for (const dx of [0, 0.02]) mesh(tube(L0(dx), 0.004, 6), m, g);
  mesh(box(0.06, 0.014, 0.2, 0.14, FLOOR - 0.085, -1.0), al, g);                                        // yakıt soğutucu
  const f = []; for (let i = 0; i < 18; i++) f.push(box(0.064, 0.004, 0.003, 0.14, FLOOR - 0.094, -1.09 + i * 0.0105)); mesh(b_merge(f), al, g); // kanatlar
  const c = b_curve(L0(0.01)), cl = [];
  for (const t of [0.42, 0.52, 0.62, 0.72, 0.82, 0.9]) { const p = c.getPointAt(t); cl.push(box(0.036, 0.01, 0.014, p.x, p.y + 0.004, p.z)); }
  mesh(b_merge(cl), mat('#1d1f22', { roughness: 0.8 }), g);                                               // taban klipsleri
  return g;
};
// Yakıt deposu (D2F115A25A): presli kaburgalar, pompa flanşı + kilit halkası (3) + konnektör, dolum boynu kapağı, havalandırma, bağlama kayışları
BUILD.depo = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#26292d', { roughness: 0.85, metalness: 0.05 }), st = mat('#5f656b', { metalness: 0.6, roughness: 0.5 });
  const x = TANK.x, y0 = FLOOR;
  const prof = [[-0.38, -0.02], [0.38, -0.02], [0.4, 0.14], [0.17, 0.2], [0.13, 0.12], [-0.13, 0.12], [-0.17, 0.2], [-0.4, 0.14]]
    .map(([a, b]) => [x + a, y0 + b]);
  mesh(extZ(prof, TANK.z - 0.22, 0.44, 0.02), m, g);
  const rib = [];
  for (const z of [-0.15, -0.05, 0.05, 0.15]) { rib.push(box(0.2, 0.008, 0.012, x + 0.28, y0 + 0.165, TANK.z + z)); rib.push(box(0.2, 0.008, 0.012, x - 0.28, y0 + 0.165, TANK.z + z)); }
  for (const z of [-0.12, 0.12]) rib.push(box(0.24, 0.006, 0.012, x, y0 + 0.125, TANK.z + z));
  mesh(b_merge(rib), m, g);                                                                                  // presli kaburgalar
  mesh(latheY([[0, 0], [0.06, 0], [0.06, 0.025], [0, 0.025]], 28).translate(x + 0.25, y0 + 0.2, TANK.z), mat('#4a4e53'), g);
  mesh(latheY([[0.058, 0], [0.072, 0], [0.072, 0.008], [0.058, 0.008]], 32).translate(x + 0.25, y0 + 0.215, TANK.z), st, g);   // kilit halkası
  const tab = []; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; tab.push(box(0.01, 0.01, 0.006, x + 0.25 + 0.074 * Math.cos(a), y0 + 0.22, TANK.z + 0.074 * Math.sin(a))); }
  mesh(b_merge(tab), st, g);
  mesh(rbox(0.024, 0.016, 0.02, 0.003, x + 0.25, y0 + 0.233, TANK.z - 0.02), mat('#1d1f22'), g);           // konnektör
  for (const dz of [0.015, 0.03]) mesh(cylY(0.004, y0 + 0.225, y0 + 0.24).translate(x + 0.27, 0, TANK.z + dz), mat('#8a6e3a'), g);  // gidiş/dönüş
  const FN = [[x - 0.35, y0 + 0.15, TANK.z - 0.12], [x - 0.48, y0 + 0.42, TANK.z - 0.4], [x - 0.8, y0 + 0.64, TANK.z - 0.75]];   // arka sağ çamurluğun üstünden
  mesh(tube(FN, 0.022), m, g);                                                                               // dolum borusu
  mesh(latheY([[0.022, 0], [0.034, 0.004], [0.034, 0.03], [0.028, 0.034], [0, 0.034]], 24).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(b_Y, V(-0.28, 0.2, -0.3).normalize())).translate(...FN[2]), m, g); // kapak boynu
  mesh(tube([[x - 0.3, y0 + 0.17, TANK.z - 0.1], [x - 0.44, y0 + 0.44, TANK.z - 0.36], [x - 0.76, y0 + 0.66, TANK.z - 0.72]], 0.005, 6), m, g); // havalandırma
  for (const z of [-0.16, 0.16]) mesh(tube([[x - 0.42, y0 + 0.16, TANK.z + z], [x - 0.41, y0 - 0.035, TANK.z + z], [x + 0.41, y0 - 0.035, TANK.z + z], [x + 0.42, y0 + 0.16, TANK.z + z]].map(p => p), 0.004, 4), st, g); // kayışlar
  mesh(rbox(0.13, 0.15, 0.2, 0.02, x + 0.5, y0 + 0.1, TANK.z + 0.05), mat('#3b5f8a', { roughness: 0.7, metalness: 0.05 }), g); // katkı deposu
  return g;
};
// Motor beyni (D2F119G73A, 1): kanatlı alüminyum gövde, iki konnektör ve kilit kolları, bağlama kulakları.
// M2 (araç fotoğrafları, 28 Ara 2026): beyin, akünün arkasında BSM'nin yanındaki beyin kutusunda (BUILD.beyinkutusu) dik durur;
// konnektörler üstte: öndeki (kahve) araç/BSM demeti (YOL.beyin), arkadaki (siyah) motor demeti (YOL.motor_ecu).
BUILD.beyin = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#33363b', { roughness: 0.7, metalness: 0.15 }), al = mat('#9aa0a6', { roughness: 0.5, metalness: 0.6 }), k = mat('#1d1f22', { roughness: 0.8 });
  const X = 0.62, Y = 0.335, Z = 0.0;
  mesh(rbox(0.045, 0.13, 0.15, 0.008, X, Y, Z), m, g);                                                     // gövde (dik)
  mesh(rbox(0.012, 0.11, 0.125, 0.004, X + 0.026, Y, Z), al, g);                                         // alüminyum kapak
  const f = []; for (let i = 0; i < 10; i++) f.push(box(0.008, 0.1, 0.003, X + 0.036, Y, Z - 0.054 + i * 0.012)); mesh(b_merge(f), al, g);   // soğutma kanatları
  for (const [z, c, uc] of [[-0.035, '#2a2d31', [[0.6, 0.43, -0.025], [0.578, 0.422, -0.005]]], [0.04, '#5a3b2a', [[0.625, 0.432, 0.06], [0.64, 0.43, 0.075]]]]) {
    mesh(rbox(0.036, 0.025, 0.055, 0.005, X, Y + 0.0775, Z + z), mat(c, { roughness: 0.7 }), g);           // konnektörler (siyah / kahve)
    mesh(box(0.03, 0.005, 0.05, X, Y + 0.0925, Z + z), mat('#6e7378'), g);                                  // kilit kolu
    mesh(tube([[X, 0.425, Z + z], ...uc], 0.0105, 10), k, g);                                              // demet çıkışı (YOL ile birleşir)
  }
  for (const z of [-0.06, 0.06]) mesh(box(0.03, 0.006, 0.016, X - 0.004, Y - 0.062, Z + z), m, g);          // alt kulaklar (yuvanın kızaklarına)
  return g;
};
