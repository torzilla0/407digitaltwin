// Klima ve kalorifer — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { ACC, BUILD, F_FW, PI, RAD, TAU, V, box, cylX, cylY, cylZ, latheY, mesh, rbox, tube } from './ortak.js';

// Klima devresi ve kabin ısıtıcı ünitesi. Katalog: elektrik 65 "heating / air conditioning" (D2F667…).
// Kondenserin ve klima borularının numarası bu araç için katalogda yok (D2F667P01A yalnız takoz + etiket);
// şekiller çizimlerden, konumlar temsili. Torpido duvarı F_FW (z −0,56); ısıtıcı ünitesi onun arkasında, kabinde.
const k_Y = new THREE.Vector3(0, 1, 0), k_Z = new THREE.Vector3(0, 0, 1);
function k_merge(list) {                                   // konum + normal ile hızlı birleştirme
  const geos = list.map(g => g.index ? g.toNonIndexed() : g);
  let n = 0; for (const g of geos) n += g.attributes.position.array.length;
  const pos = new Float32Array(n), nor = new Float32Array(n); let o = 0;
  for (const g of geos) { pos.set(g.attributes.position.array, o); nor.set(g.attributes.normal.array, o); o += g.attributes.position.array.length; }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return out;
}
function k_at(geo, p, dir, from = k_Y) {                   // geometrinin 'from' eksenini 'dir' yönüne çevirip p'ye taşı
  geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(from, V(...dir).normalize())); geo.translate(p[0], p[1], p[2]); return geo;
}
const k_curve = pts => new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal');
function k_clamps(pts, ts, r, w = 0.008) {                 // eğri üzerinde t konumlarında bant kelepçe + vida yuvası
  const c = k_curve(pts), out = [];
  for (const t of ts) {
    const p = c.getPointAt(t), d = c.getTangentAt(t);
    out.push(k_at(latheY([[r, -w / 2], [r + 0.0014, -w / 2], [r + 0.0014, w / 2], [r, w / 2]], 24), [p.x, p.y, p.z], [d.x, d.y, d.z]));
    const side = new THREE.Vector3().crossVectors(d, Math.abs(d.y) < 0.9 ? k_Y : new THREE.Vector3(1, 0, 0)).normalize();
    const q = p.clone().addScaledVector(side, r + 0.0035);
    out.push(k_at(new THREE.BoxGeometry(0.007, w, 0.007), [q.x, q.y, q.z], [d.x, d.y, d.z]));
  }
  return k_merge(out);
}
function k_nutsOn(pts, ts, r, h) {                         // boru üzerinde altıgen rakor somunu
  const c = k_curve(pts), out = [];
  for (const t of ts) { const p = c.getPointAt(t), d = c.getTangentAt(t); out.push(k_at(new THREE.CylinderGeometry(r, r, h, 6), [p.x, p.y, p.z], [d.x, d.y, d.z])); }
  return k_merge(out);
}
// Ortak konumlar (motor çerçevesi)
const K_CD = { x: -0.05, y: -0.02, z: RAD.z + 0.052, W: 0.60, H: 0.36, D: 0.016 };   // kondenser çekirdeği: radyatörün önünde
const K_DR = { x: K_CD.x - K_CD.W / 2 - 0.035, z: K_CD.z, y0: -0.20, y1: 0.12, r: 0.026 }; // kurutucu şişesi (−X yanı)
const K_IN = [K_CD.x + K_CD.W / 2 + 0.012, -0.17, K_CD.z];                             // kondenser giriş bloğu (+X başlık, altta)
const K_TXV = { x: -0.10, y: 0.22, z: F_FW + 0.006 };                                   // genleşme valfi (torpido duvarında)
const K_CMP = { suc: [-0.19, ACC.komp[1] + 0.115, ACC.komp[0]], dis: [-0.15, ACC.komp[1] + 0.115, ACC.komp[0]] };  // kompresör rakor uçları
const K_HU = { x0: -0.14, x1: 0.24, y0: 0.10, y1: 0.44, z0: F_FW - 0.035, z1: F_FW - 0.30 };                    // ısıtıcı ünitesi ana gövdesi
const K_BL = { x0: -0.46, x1: -0.14, y0: 0.18, y1: 0.44, cx: -0.30, cz: F_FW - 0.17 };                         // fan (blower) gövdesi, yolcu tarafı
const K_HC = { x0: -0.04, x1: 0.20, y0: 0.15, y1: 0.33, z: F_FW - 0.215 };                                     // kalorifer peteği
const K_HP = { sup: [0.03, 0.205, F_FW], ret: [0.075, 0.245, F_FW] };                                           // kalorifer boruları torpido geçişi
// Klima boru güzergâhları
const K_PIPE = {
  dis: [K_CMP.dis, [-0.15, ACC.komp[1] + 0.15, ACC.komp[0] + 0.015], [-0.11, -0.04, 0.33], [-0.03, -0.24, 0.40], [0.10, -0.275, 0.48],
    [0.235, -0.275, 0.575], [K_IN[0] + 0.004, K_IN[1] - 0.035, K_IN[2]], [K_IN[0] + 0.004, K_IN[1] - 0.012, K_IN[2]]],
  suc: [K_CMP.suc, [-0.19, ACC.komp[1] + 0.152, ACC.komp[0] - 0.01], [-0.30, 0.012, 0.20], [-0.385, 0.03, 0.12], [-0.39, 0.10, -0.05],
    [-0.385, 0.13, -0.32], [-0.26, 0.20, -0.47], [-0.15, 0.235, -0.53], [K_TXV.x - 0.012, K_TXV.y + 0.017, K_TXV.z + 0.03]],
  liq: [[K_DR.x, K_DR.y0 - 0.012, K_DR.z], [K_DR.x - 0.02, K_DR.y0 - 0.02, K_DR.z - 0.04], [-0.425, -0.12, 0.45], [-0.42, -0.01, 0.25],
    [-0.415, 0.05, 0.06], [-0.415, 0.085, -0.10], [-0.41, 0.105, -0.33], [-0.28, 0.17, -0.48], [-0.15, 0.205, -0.53], [K_TXV.x - 0.012, K_TXV.y - 0.017, K_TXV.z + 0.03]],
};

// Kondenser ve kurutucu (D2F667P01A): kanatlı alüminyum çekirdek (tek birleşik geometri), iki başlık borusu,
// kurutucu şişesi (A) ve alt tapası, basınç müşürü (5) ve konnektör, giriş bloğu, üst/alt kauçuk takozlar (6, 7), etiket (10).
BUILD.kondenser = ({ mat }) => {
  const g = new THREE.Group(), core = mat('#6f767d', { roughness: 0.55, metalness: 0.6 }), al = mat('#aab0b6', { roughness: 0.4, metalness: 0.75 }),
    rb = mat('#1d1f22', { roughness: 0.9, metalness: 0 }), k = mat('#2a2d31', { roughness: 0.7, metalness: 0.2 });
  const { x, y, z, W, H, D } = K_CD;
  mesh(box(W, H, D * 0.7, x, y, z), core, g);
  const t = [];
  for (let i = 0; i < 34; i++) { const yy = y - H / 2 + 0.006 + i * (H - 0.012) / 33; for (const s of [-1, 1]) t.push(box(W, 0.0026, 0.001, x, yy, z + s * (D / 2))); }     // yassı borular
  for (let i = 0; i < 120; i++) for (const s of [-1, 1]) t.push(box(0.0006, H - 0.008, 0.0008, x - W / 2 + 0.003 + i * (W - 0.006) / 119, y, z + s * (D / 2 + 0.0004)));  // kanat çizgileri
  mesh(k_merge(t), al, g);
  for (const s of [-1, 1]) {                                                                               // başlık boruları + kapakları
    const hx = x + s * (W / 2 + 0.012);
    mesh(cylY(0.016, y - H / 2 - 0.012, y + H / 2 + 0.012, 20).translate(hx, 0, z), al, g);
    for (const yy of [y - H / 2 - 0.012, y + H / 2 + 0.012]) mesh(cylY(0.017, yy - 0.002, yy + 0.002, 20).translate(hx, 0, z), al, g);
    for (const sy of [-1, 1]) {                                                                            // takoz pimleri (6 üst, 7 alt)
      const yy = y + sy * (H / 2 + 0.014);
      mesh(cylY(0.0045, Math.min(yy, yy + sy * 0.022), Math.max(yy, yy + sy * 0.022), 10).translate(hx, 0, z), al, g);
      mesh(latheY([[0.0045, 0], [0.011, 0.002], [0.012, 0.012], [0.008, 0.016], [0.0045, 0.016]], 16).translate(hx, yy + (sy > 0 ? 0.006 : -0.022), z), rb, g);
    }
    mesh(rbox(0.012, 0.03, 0.012, 0.003, hx + s * 0.012, y + 0.08, z - 0.012), al, g);                   // yan bağlama kulağı
  }
  // kurutucu şişesi (−X): gövde, alt filtre tapası, bağlantı kelepçeleri
  mesh(cylY(K_DR.r, K_DR.y0, K_DR.y1, 28).translate(K_DR.x, 0, K_DR.z), al, g);
  mesh(latheY([[0, 0], [K_DR.r, 0], [K_DR.r + 0.002, 0.004], [K_DR.r, 0.008], [0.012, 0.014], [0, 0.014]], 28).translate(K_DR.x, K_DR.y1, K_DR.z), al, g);
  mesh(latheY([[0, 0], [0.018, 0], [0.018, 0.012], [0, 0.012]], 6).translate(K_DR.x, K_DR.y0 - 0.012, K_DR.z), al, g);              // alt tapa (altıgen)
  for (const yy of [K_DR.y0 + 0.05, K_DR.y1 - 0.06]) {
    mesh(cylY(K_DR.r + 0.0025, yy - 0.006, yy + 0.006, 28).translate(K_DR.x, 0, K_DR.z), al, g);
    mesh(box(0.03, 0.012, 0.008, K_DR.x + 0.025, yy, K_DR.z), al, g);                                    // başlığa bağlantı
  }
  // giriş bloğu (+X başlık, altta) + basınç müşürü (5) ve konnektörü
  mesh(rbox(0.026, 0.04, 0.03, 0.004, K_IN[0] + 0.004, K_IN[1], K_IN[2]), al, g);
  mesh(cylX(0.007, K_IN[0] + 0.017, K_IN[0] + 0.032, 6).translate(0, K_IN[1] + 0.008, K_IN[2]), al, g);
  mesh(cylX(0.009, K_IN[0] + 0.032, K_IN[0] + 0.05, 16).translate(0, K_IN[1] + 0.008, K_IN[2]), k, g);
  mesh(rbox(0.016, 0.018, 0.02, 0.003, K_IN[0] + 0.058, K_IN[1] + 0.008, K_IN[2]), k, g);
  mesh(tube([[K_IN[0] + 0.066, K_IN[1] + 0.012, K_IN[2] - 0.004], [K_IN[0] + 0.08, K_IN[1] + 0.05, K_IN[2] - 0.03], [K_IN[0] + 0.07, K_IN[1] + 0.12, K_IN[2] - 0.05]], 0.0025, 6), k, g);
  mesh(box(0.12, 0.022, 0.0015, x + 0.08, y + H / 2 - 0.03, z + D / 2 + 0.002), mat('#d9d3c0', { roughness: 0.8, metalness: 0 }), g);  // etiket (10)
  return g;
};
// Klima boruları: kompresör → kondenser (basma, ince), kurutucu → genleşme valfi (sıvı hattı, en ince),
// genleşme valfi → kompresör (emme, kalın). Rakor somunları, servis ventilleri (kırmızı H / mavi L kapak), plastik klipsler.
BUILD.klimaborulari = ({ mat }) => {
  const g = new THREE.Group(), al = mat('#b7bdc3', { roughness: 0.35, metalness: 0.8 }), hs = mat('#202326', { roughness: 0.85, metalness: 0.05 }),
    nut = mat('#8e9499', { roughness: 0.4, metalness: 0.8 }), clip = mat('#2b2e32', { roughness: 0.8, metalness: 0 });
  const P = K_PIPE;
  // basma hattı: kompresör çıkışında kauçuk hortum bölümü, sonra alüminyum boru
  const dA = P.dis.slice(0, 4), dB = P.dis.slice(3);
  mesh(tube(dA, 0.0075, 10), hs, g); mesh(tube(dB, 0.0055, 10), al, g);
  mesh(k_clamps(dA, [0.08, 0.97], 0.0075, 0.007), nut, g);                                                // kıvrık manşonlar
  mesh(k_nutsOn(P.dis, [0.012, 0.985], 0.009, 0.01), nut, g);
  // emme hattı: kalın, torpidoya yakın bölümde susturucu/titreşim hortumu
  const s1 = P.suc.slice(0, 5), s2 = P.suc.slice(4);
  mesh(tube(s1, 0.0085, 10), hs, g); mesh(tube(s2, 0.008, 10), al, g);
  mesh(k_clamps(s1, [0.05, 0.97], 0.0085, 0.008), nut, g);
  mesh(k_nutsOn(P.suc, [0.008, 0.99], 0.011, 0.012), nut, g);
  // sıvı hattı
  mesh(tube(P.liq, 0.0045, 8), al, g);
  mesh(k_nutsOn(P.liq, [0.01, 0.99], 0.0075, 0.01), nut, g);
  // servis ventilleri: yüksek basınç (basma hattı, kondenser yakını), alçak basınç (emme hattı, torpido yakını)
  for (const [pts, t, col] of [[P.dis, 0.8, '#b8322c'], [P.suc, 0.84, '#2f5fa8']]) {
    const c = k_curve(pts), p = c.getPointAt(t), d = c.getTangentAt(t);
    const up = new THREE.Vector3().crossVectors(d, new THREE.Vector3(1, 0, 0)).normalize(); if (up.y < 0) up.negate();
    const q = p.clone().addScaledVector(up, 0.012);
    mesh(k_at(new THREE.CylinderGeometry(0.006, 0.007, 0.018, 10), [q.x, q.y, q.z], [up.x, up.y, up.z]), nut, g);
    const r = p.clone().addScaledVector(up, 0.026);
    mesh(k_at(latheY([[0, 0], [0.0085, 0], [0.0085, 0.012], [0.006, 0.015], [0, 0.015]], 16), [r.x, r.y, r.z], [up.x, up.y, up.z]), mat(col, { roughness: 0.6 }), g);
  }
  // borular arası plastik tutucu klipsler (emme + sıvı hatları yan yana)
  const cs = k_curve(P.suc), cl = k_curve(P.liq), cl2 = [], lp = cl.getSpacedPoints(400);
  for (const t of [0.42, 0.55, 0.68]) {
    const a = cs.getPointAt(t); let b = lp[0]; for (const q of lp) if (q.distanceTo(a) < b.distanceTo(a)) b = q;
    const L = a.distanceTo(b); if (L > 0.06) continue;
    const m = a.clone().add(b).multiplyScalar(0.5);
    cl2.push(k_at(new THREE.BoxGeometry(0.012, L + 0.02, 0.009), [m.x, m.y, m.z], [b.x - a.x, b.y - a.y, b.z - a.z]));
  }
  mesh(k_merge(cl2), clip, g);
  return g;
};
// Genleşme valfi (D2F667H01A, 2: "refrigerant pressure relief valve" = genleşme/ekspansiyon valfi) ve bağlama plakası (5):
// torpido duvarındaki blok, 4 boru ağzı, plaka cıvatası, ses yalıtım contası.
BUILD.genlesmevalfi = ({ mat }) => {
  const g = new THREE.Group(), al = mat('#b9bfc5', { roughness: 0.35, metalness: 0.8 }), st = mat('#8e9499', { roughness: 0.4, metalness: 0.85 }),
    rb = mat('#1c1e21', { roughness: 0.95 });
  const { x, y, z } = K_TXV;
  mesh(rbox(0.04, 0.065, 0.03, 0.004, x, y, z + 0.016), al, g);                                         // valf gövdesi
  mesh(latheY([[0, 0], [0.012, 0], [0.012, 0.008], [0.008, 0.012], [0, 0.012]], 16).translate(x + 0.02, y + 0.012, z + 0.016).rotateZ(0), al, g); // diyafram başı
  mesh(cylX(0.012, x + 0.02, x + 0.03, 18).translate(0, y + 0.012, z + 0.016), al, g);
  mesh(box(0.05, 0.08, 0.004, x, y, z + 0.033), al, g);                                                  // bağlama plakası (5)
  mesh(cylZ(0.006, z + 0.035, z + 0.05, 6).translate(x, y, 0), st, g);                                   // plaka cıvatası
  for (const [dx, dy, r] of [[-0.012, 0.017, 0.0085], [-0.012, -0.017, 0.0045]]) mesh(cylZ(r + 0.002, z + 0.031, z + 0.04, 12).translate(x + dx, y + dy, 0), al, g);   // motor tarafı ağızlar
  mesh(box(0.07, 0.1, 0.006, x, y, z - 0.002), rb, g);                                                    // torpido geçiş contası
  for (const dy of [0.017, -0.017]) mesh(cylZ(dy > 0 ? 0.0085 : 0.0045, z - 0.06, z, 10).translate(x - 0.012, y + dy, 0), al, g);   // kabin tarafı (evaporatöre)
  return g;
};
// Isıtıcı / klima ünitesi (D2F667H01A, 1 evaporatör gövdesi; D2F667C10A ayrıntıları): kabinde torpido arkasında.
// Plastik gövde ve yarım kabuk birleşim dudağı, evaporatör bölmesi, üstte buz çözme ağzı, yan havalandırma ağızları,
// altta ayak kanalları, hava karışım klapelerinin redüktör motorları (C10A 1, 2), su tahliye borusu (3), braket (72).
BUILD.isiticiunitesi = ({ mat }) => {
  const g = new THREE.Group(), pl = mat('#3b3f45', { roughness: 0.85, metalness: 0.02, kabuk: 0.55 }), dk = mat('#26292d', { roughness: 0.85, metalness: 0.02 }),
    wh = mat('#c9c4b5', { roughness: 0.8, metalness: 0 }), st = mat('#8e9499', { roughness: 0.4, metalness: 0.8 });
  const H = K_HU, cx = (H.x0 + H.x1) / 2, cy = (H.y0 + H.y1) / 2, cz = (H.z0 + H.z1) / 2, W = H.x1 - H.x0, Hh = H.y1 - H.y0, D = H.z0 - H.z1;
  mesh(rbox(W, Hh, D, 0.025, cx, cy, cz), pl, g);                                                         // ana gövde
  mesh(box(W + 0.006, 0.006, D + 0.006, cx, cy + 0.02, cz), dk, g);                                       // yarım kabuk birleşim dudağı
  const rib = []; for (let i = 0; i < 6; i++) rib.push(box(0.005, Hh - 0.04, 0.012, H.x0 + 0.04 + i * (W - 0.08) / 5, cy, H.z0 + 0.004)); // ön yüz kaburgaları
  for (let i = 0; i < 4; i++) rib.push(box(W - 0.04, 0.004, 0.006, cx, H.y0 + 0.05 + i * 0.08, H.z1 - 0.002));                           // arka yüz kaburgaları
  mesh(k_merge(rib), dk, g);
  mesh(rbox(W - 0.06, 0.03, 0.05, 0.008, cx, H.y1 + 0.012, H.z1 + 0.09), pl, g);                          // buz çözme ağzı
  mesh(box(W - 0.08, 0.004, 0.038, cx, H.y1 + 0.028, H.z1 + 0.09), dk, g);
  mesh(rbox(0.05, 0.07, 0.09, 0.012, H.x1 + 0.02, H.y1 - 0.06, cz - 0.03), pl, g);                       // sürücü tarafı havalandırma ağzı
  mesh(rbox(0.08, 0.06, 0.08, 0.012, cx - 0.02, H.y1 - 0.02, H.z1 - 0.025), pl, g);                       // orta havalandırma kanalı
  for (const s of [-1, 1]) mesh(rbox(0.09, 0.05, 0.07, 0.012, cx + s * 0.12, H.y0 - 0.02, H.z1 + 0.03), pl, g);   // ayak kanalları
  for (const [xx, yy, zz] of [[H.x1 + 0.016, cy + 0.04, cz + 0.06], [H.x1 + 0.016, cy - 0.07, cz - 0.05]]) {        // redüktör motorları (1, 2)
    mesh(rbox(0.03, 0.05, 0.045, 0.006, xx, yy, zz), wh, g);
    mesh(rbox(0.012, 0.014, 0.018, 0.003, xx + 0.016, yy + 0.016, zz), dk, g);
  }
  mesh(rbox(0.024, 0.04, 0.035, 0.005, H.x0 + 0.06, H.y1 + 0.006, cz + 0.05), wh, g);                     // karışım klapesi motoru (üst)
  // evaporatör bölmesi (ön, motor tarafına yakın): hafif çıkıntı + boru flanşı
  mesh(rbox(W - 0.04, Hh - 0.06, 0.03, 0.01, cx, cy + 0.01, H.z0 + 0.002), pl, g);
  // su tahliye borusu (3): evaporatörün altından torpido duvarından dışarı, aşağı
  mesh(tube([[cx - 0.08, H.y0 + 0.01, H.z0 - 0.03], [cx - 0.08, H.y0 - 0.05, H.z0 + 0.0], [cx - 0.085, H.y0 - 0.09, F_FW + 0.03], [cx - 0.085, H.y0 - 0.15, F_FW + 0.05]], 0.0065, 8), dk, g);
  // braket (72) ve torpido cıvataları
  for (const xx of [H.x0 + 0.03, H.x1 - 0.03]) {
    mesh(box(0.03, 0.05, 0.004, xx, H.y1 - 0.02, F_FW - 0.002), st, g);
    mesh(cylZ(0.0055, F_FW - 0.002, F_FW + 0.012, 6).translate(xx, H.y1 - 0.02, 0), st, g);
  }
  // fan (blower) salyangozu: yolcu tarafı, temiz hava girişi üstte (torpido üst geçişinden), polen filtresi yuvası altta
  const B = K_BL, bw = B.x1 - B.x0;
  mesh(rbox(bw, B.y1 - B.y0, 0.2, 0.025, (B.x0 + B.x1) / 2, (B.y0 + B.y1) / 2, B.cz), pl, g);
  mesh(latheY([[0, 0], [0.105, 0], [0.112, 0.01], [0.112, 0.09], [0.1, 0.1], [0, 0.1]], 40).translate(B.cx, B.y0 + 0.03, B.cz - 0.02), pl, g);   // salyangoz
  mesh(rbox(0.2, 0.04, 0.12, 0.01, B.cx, B.y1 + 0.018, F_FW - 0.07), pl, g);                               // temiz hava ağzı
  const gr = []; for (let i = 0; i < 9; i++) gr.push(box(0.18, 0.002, 0.004, B.cx, B.y1 + 0.04, F_FW - 0.115 + i * 0.011));
  mesh(k_merge(gr), dk, g);                                                                                 // ızgara
  mesh(rbox(0.07, 0.06, 0.1, 0.012, B.x1 + 0.02, (B.y0 + B.y1) / 2 + 0.03, B.cz - 0.02), pl, g);          // fan → evaporatör geçişi
  mesh(rbox(0.06, 0.035, 0.05, 0.006, B.x0 + 0.045, B.y0 + 0.06, B.cz + 0.06), wh, g);                    // fan kontrol modülü (rezistans)
  return g;
};
// Kabin fanı (D2F667B01A, 1): salyangozun altına takılan motor + çark; çark klima açıkken döner (Çalıştır).
BUILD.kabinfani = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2a2d31', { roughness: 0.75, metalness: 0.15 }), mo = mat('#6f757b', { roughness: 0.5, metalness: 0.6 }),
    bl = mat('#40454b', { roughness: 0.8, metalness: 0.05 });
  const B = K_BL, y0 = B.y0 + 0.03, x = B.cx, z = B.cz - 0.02;
  mesh(latheY([[0, 0], [0.065, 0], [0.068, 0.006], [0.068, 0.012], [0, 0.012]], 32).translate(x, y0 - 0.012, z), m, g);   // bağlama flanşı
  mesh(cylY(0.04, y0 - 0.07, y0 - 0.012, 28).translate(x, 0, z), mo, g);                                 // motor
  mesh(rbox(0.02, 0.016, 0.02, 0.003, x + 0.05, y0 - 0.03, z), m, g);                                     // konnektör
  const rot = new THREE.Group(); rot.position.set(x, y0, z); g.add(rot);
  const bs = []; for (let i = 0; i < 36; i++) { const a = i * TAU / 36, gg = new THREE.BoxGeometry(0.003, 0.08, 0.016); gg.rotateY(-a + 0.5); gg.translate(0.085 * Math.cos(a), 0.045, 0.085 * Math.sin(a)); bs.push(gg); }
  const cage = k_merge(bs);
  mesh(cage, bl, rot);                                                                                      // sincap kafesi çark kanatları
  mesh(latheY([[0, 0], [0.095, 0], [0.095, 0.004], [0, 0.004]], 36), bl, rot);
  mesh(new THREE.TorusGeometry(0.087, 0.0025, 6, 36).rotateX(PI / 2).translate(0, 0.085, 0), bl, rot);
  g.userData.anim = th => { rot.rotation.y = th * 2.2; };
  return g;
};
// Polen (kabin) filtresi, aktif karbonlu (D2F667C10A, 5) ve kapağı (6): fan gövdesinin altındaki yuvaya yatay kayar.
BUILD.polenfiltresi = ({ mat }) => {
  const g = new THREE.Group(), fr = mat('#2f3236', { roughness: 0.85 }), md = mat('#4a4c4e', { roughness: 0.95 }), cp = mat('#26292d', { roughness: 0.85 });
  const B = K_BL, x = (B.x0 + B.x1) / 2 + 0.01, y = B.y0 + 0.012, z = B.cz - 0.02, L = 0.25, W = 0.2;
  mesh(box(L, 0.024, W, x, y, z), fr, g);
  const pl = []; for (let i = 0; i < 26; i++) pl.push(box(0.0025, 0.02, W - 0.012, x - L / 2 + 0.008 + i * (L - 0.016) / 25, y - 0.003, z));   // pileler
  mesh(k_merge(pl), md, g);
  mesh(rbox(0.012, 0.04, W + 0.02, 0.004, x - L / 2 - 0.008, y, z), cp, g);                              // yuva kapağı (6)
  mesh(box(0.004, 0.012, 0.05, x - L / 2 - 0.016, y, z), cp, g);                                          // tutamak
  return g;
};
// Kalorifer peteği (D2F667D16A, 1): borulu alüminyum petek, giriş/çıkış boruları (torpido geçişine), tapa (2),
// delikli boru plakası (3), kablo kılıfı (5) ve bağlama plakası (6).
BUILD.kaloriferpetegi = ({ mat }) => {
  const g = new THREE.Group(), core = mat('#7a7f84', { roughness: 0.55, metalness: 0.6 }), al = mat('#b3b9bf', { roughness: 0.35, metalness: 0.8 }),
    pl = mat('#2b2e32', { roughness: 0.85 });
  const H = K_HC, cx = (H.x0 + H.x1) / 2, cy = (H.y0 + H.y1) / 2, W = H.x1 - H.x0, Hh = H.y1 - H.y0;
  mesh(box(W, Hh, 0.024, cx, cy, H.z), core, g);
  const f = []; for (let i = 0; i < 18; i++) for (const s of [-1, 1]) f.push(box(W, 0.0025, 0.001, cx, H.y0 + 0.006 + i * (Hh - 0.012) / 17, H.z + s * 0.0125));
  for (let i = 0; i < 60; i++) for (const s of [-1, 1]) f.push(box(0.0006, Hh - 0.006, 0.0008, H.x0 + 0.003 + i * (W - 0.006) / 59, cy, H.z + s * 0.0128));
  mesh(k_merge(f), al, g);
  mesh(rbox(0.03, Hh + 0.02, 0.034, 0.006, H.x0 - 0.012, cy, H.z), al, g);                                // su deposu (boru tarafı)
  // borular: petekten torpido geçişine (giriş alt, çıkış üst)
  for (const [p, dy] of [[K_HP.sup, -0.03], [K_HP.ret, 0.04]]) {
    const pts = [[H.x0 - 0.012, cy + dy, H.z + 0.017], [H.x0 - 0.02, cy + dy, H.z + 0.07], [p[0] - 0.01, p[1], p[2] - 0.08], [p[0], p[1], p[2] - 0.004]];
    mesh(tube(pts, 0.0085, 10), al, g);
    mesh(cylZ(0.011, p[2] - 0.012, p[2] - 0.004, 16).translate(p[0], p[1], 0), al, g);                    // uç boncuğu
  }
  mesh(rbox(0.09, 0.07, 0.004, 0.0015, (K_HP.sup[0] + K_HP.ret[0]) / 2, (K_HP.sup[1] + K_HP.ret[1]) / 2, F_FW - 0.006), pl, g);   // delikli plaka (3) + conta
  mesh(cylX(0.006, H.x0 - 0.03, H.x0 - 0.026, 8).translate(0, H.y1 - 0.01, H.z), al, g);                  // tapa (2)
  return g;
};
// Kalorifer hortumları (D2F667D16A, 4 ileri otomatik / BVA4 satırları: 7, 8, 10; 9, 15; braket 20, 24):
// su çıkış gövdesinden torpido geçişine giden ve dönen iki hortum; yay kelepçeler (70), ara braket ve klipsler.
BUILD.kaloriferhortumlari = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#1c1e21', { roughness: 0.88, metalness: 0.03 }), st = mat('#9aa0a6', { roughness: 0.4, metalness: 0.8 }),
    br = mat('#5a6066', { roughness: 0.6, metalness: 0.5 });
  const SUP = [[0.255, 0.225, -0.068], [0.272, 0.225, -0.092], [0.325, 0.23, -0.16], [0.322, 0.235, -0.27], [0.24, 0.245, -0.38], [0.13, 0.225, -0.49], [K_HP.sup[0] + 0.015, K_HP.sup[1], K_HP.sup[2] + 0.03], [K_HP.sup[0], K_HP.sup[1], K_HP.sup[2] + 0.004]];
  const RET = [[0.312, 0.24, -0.02], [0.345, 0.243, -0.05], [0.36, 0.245, -0.12], [0.355, 0.25, -0.20], [0.27, 0.268, -0.36], [0.16, 0.262, -0.48], [K_HP.ret[0] + 0.012, K_HP.ret[1], K_HP.ret[2] + 0.03], [K_HP.ret[0], K_HP.ret[1], K_HP.ret[2] + 0.004]];
  mesh(tube(SUP, 0.0095, 12), m, g); mesh(tube(RET, 0.0095, 12), m, g);
  mesh(k_clamps(SUP, [0.012, 0.985], 0.0095, 0.008), st, g); mesh(k_clamps(RET, [0.012, 0.985], 0.0095, 0.008), st, g);
  // ara braket (20/24): iki hortumu birlikte tutan plastik klips + metal braket
  const cs = k_curve(SUP), cr = k_curve(RET), parts = [];
  for (const t of [0.55, 0.78]) {
    const a = cs.getPointAt(t), b = cr.getPointAt(t), mid = a.clone().add(b).multiplyScalar(0.5), L = a.distanceTo(b);
    parts.push(k_at(new THREE.BoxGeometry(0.018, L + 0.024, 0.012), [mid.x, mid.y, mid.z], [b.x - a.x, b.y - a.y, b.z - a.z]));
  }
  mesh(k_merge(parts), br, g);
  // torpido geçişindeki bağlantılar (hızlı bağlantı ağızları)
  for (const p of [K_HP.sup, K_HP.ret]) mesh(cylZ(0.012, p[2] + 0.004, p[2] + 0.02, 16).translate(p[0], p[1], 0), mat('#3b3f44', { roughness: 0.7 }), g);
  return g;
};
