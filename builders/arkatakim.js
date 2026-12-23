// Arka takım — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { AXLE, BUILD, FLOOR, HUB, PI, RY, RZ, R_CAL, R_CX, R_SIDES, R_TR, TAU, V, box, c_merge, cylX, cylY, cylZ,
  latheX, latheY, mesh, r_cal, r_face, r_xd, rbox, tube } from './ortak.js';

const r_kf = (xc, s) => r_face(xc, s) - s * 0.068;                 // porya ön yüzü (rulman flanşının arkası)
const R_RAIL = 0.28;                                                // travers yan kirişleri: x = R_CX ± R_RAIL
const r_xi = s => R_CX + s * (R_RAIL + 0.025);                      // kolların iç bağlantı ekseni
const R_SPR = 0.35;                                                 // yay ekseni: xc − s·0,35
const r_merge = list => { const l = list.filter(Boolean); return l.length === 1 ? l[0] : c_merge(l); };
function r_ring(r0, r1, x0, x1, seg = 48) { return latheX([[r0, x0], [r1, x0], [r1, x1], [r0, x1]], seg); }   // X eksenli halka (x0 < x1)
const r_span = (a, b) => [Math.min(a, b), Math.max(a, b)];
function r_hex(r, x0, x1) { const [a, b] = r_span(x0, x1); return cylX(r, a, b, 6); }
// Ön lastik/jant üreticisinin çıktısını arka aksa taşı: sol/sağ tekerlek ayrı ayrı (iz farkı), z aks mesafesi kadar geri.
function r_fromFront(build, ctx) {
  const src = build(ctx); src.updateMatrixWorld(true);
  const g = new THREE.Group(), dxL = (R_CX + R_TR) - HUB.L, dxR = (R_CX - R_TR) - HUB.R, dz = RZ - AXLE.z, mid = (HUB.L + HUB.R) / 2;
  src.traverse(o => {
    if (!o.isMesh) return;
    const geo = o.geometry.clone().applyMatrix4(o.matrixWorld), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setXYZ(i, x + (x > mid ? dxL : dxR), p.getY(i), p.getZ(i) + dz); }
    p.needsUpdate = true; geo.computeBoundingBox(); geo.computeBoundingSphere();
    g.add(new THREE.Mesh(geo, o.material));
  });
  return g;
}
BUILD.arkalastik = (ctx) => r_fromFront(BUILD.lastik, ctx);
BUILD.arkajant = (ctx) => r_fromFront(BUILD.jant, ctx);

// Arka göbek rulmanı ünitesi (2), M30 somun (3), göbek tapası (4), ABS çarkı (5)
BUILD.arkagobek = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#7f858b', { roughness: 0.45, metalness: 0.7 }), d = mat('#4d5258', { roughness: 0.6, metalness: 0.6 }),
    k = mat('#2a2d31', { roughness: 0.7, metalness: 0.4 });
  const fl = [], br = [], dk = [];
  for (const [xc, s] of R_SIDES) {
    const f = r_face(xc, s), x = t => f + s * t;   // t>0 dışa
    fl.push(latheX([[0.0, 0], [0.066, 0], [0.066, 0.009], [0.05, 0.013], [0.0, 0.013]], 40).translate(0, 0, 0));
    fl[fl.length - 1].applyMatrix4(new THREE.Matrix4().makeScale(-s, 1, 1)).translate(x(-0.0052), RY, RZ);   // flanş: disk şapkasının arkasında
    fl.push(r_ring(0.028, 0.0335, ...r_span(x(0), x(0.008)), 32).translate(0, RY, RZ));              // merkezleme omzu
    br.push(latheX([[0.04, 0], [0.046, 0.004], [0.046, 0.045], [0.04, 0.05], [0.03, 0.05], [0.03, 0]], 36).applyMatrix4(new THREE.Matrix4().makeScale(-s, 1, 1)).translate(x(-0.0175), RY, RZ)); // rulman gövdesi
    dk.push(r_ring(0.047, 0.052, ...r_span(x(-0.058), x(-0.064)), 48).translate(0, RY, RZ));         // ABS çarkı (5)
    for (let i = 0; i < 48; i += 2) { const a = i * TAU / 48; const b = box(0.006, 0.006, 0.0045, 0, 0.054, 0); b.rotateX(a); b.translate(x(-0.061), RY, RZ); dk.push(b); }
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + 0.3; dk.push(cylX(0.0065, ...r_span(x(0.0005), x(0.0015)), 12).translate(0, RY + 0.054 * Math.cos(a), RZ + 0.054 * Math.sin(a))); } // bijon delikleri
    br.push(r_hex(0.022, x(0.001), x(0.008)).translate(0, RY, RZ));                                   // M30 somun (3) — jant göbek kapağının altında
    br.push(latheX([[0.0, 0], [0.026, 0], [0.026, 0.003], [0.0, 0.004]], 24).applyMatrix4(new THREE.Matrix4().makeScale(s, 1, 1)).translate(x(0.008), RY, RZ)); // tapa (4)
  }
  mesh(r_merge(fl), m, g); mesh(r_merge(br), d, g); mesh(r_merge(dk), k, g);
  return g;
};
// Arka fren diski (dolu, temsili Ø290 × 12) + toz sacı (3)
BUILD.arkadisk = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8d9196', { roughness: 0.5, metalness: 0.75 }), h = mat('#6a5a4c', { roughness: 0.8, metalness: 0.3 }),
    sh = mat('#5d6268', { roughness: 0.6, metalness: 0.55 });
  const disc = [], hat = [], shield = [];
  for (const [xc, s] of R_SIDES) {
    const f = r_face(xc, s), xd = r_xd(xc, s);
    disc.push(r_ring(0.088, 0.145, xd - 0.006, xd + 0.006, 72).translate(0, RY, RZ));
    for (let i = 0; i < 2; i++) disc.push(r_ring(0.1 + i * 0.03, 0.1015 + i * 0.03, ...r_span(xd + s * 0.0061, xd + s * 0.0066), 72).translate(0, RY, RZ)); // taşlama izi halkaları
    hat.push(r_ring(0.035, 0.088, ...r_span(f, f - s * 0.004), 48).translate(0, RY, RZ));                 // şapka yüzü
    hat.push(r_ring(0.084, 0.088, ...r_span(f, xd), 48).translate(0, RY, RZ));                              // şapka duvarı
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + 0.3; hat.push(cylX(0.0068, ...r_span(f - s * 0.0045, f + s * 0.0005), 10).translate(0, RY + 0.054 * Math.cos(a), RZ + 0.054 * Math.sin(a))); }
    // toz sacı: kaliper bölgesinde açık halka (y = r sinθ, z = −r cosθ; kaliper θ = π/2 − R_CAL)
    const th0 = PI / 2 - R_CAL + 0.62, ring = new THREE.RingGeometry(0.06, 0.152, 56, 1, th0, TAU - 1.24);
    ring.rotateY(PI / 2); ring.translate(xd - s * 0.022, RY, RZ); shield.push(ring);
    const lip = new THREE.CylinderGeometry(0.152, 0.152, 0.012, 56, 1, true, PI / 2 + R_CAL + 0.62, TAU - 1.24);   // (y = r sinθ, z = r cosθ)
    lip.rotateZ(PI / 2); lip.translate(xd - s * 0.016, RY, RZ); shield.push(lip);
  }
  mesh(r_merge(disc), m, g); mesh(r_merge(hat), h, g); mesh(r_merge(shield), sh, g);
  return g;
};
// Arka kaliper: silindir gövdesi + el freni kolu (4), taşıyıcı (5), balatalar (2), kızak pimleri (6), hava alma (7, 8)
BUILD.arkakaliper = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#3c4248', { roughness: 0.6, metalness: 0.5 }), y = mat('#55595e', { roughness: 0.65, metalness: 0.5 }),
    p = mat('#8a6d4a', { roughness: 0.85 }), st = mat('#a2a7ac', { roughness: 0.4, metalness: 0.85 }), r = mat('#1f2226', { roughness: 0.9 });
  const body = [], yoke = [], pads = [], bolts = [], rub = [];
  const Mc = new THREE.Matrix4().makeRotationX(-R_CAL).premultiply(new THREE.Matrix4().makeTranslation(0, RY, RZ));
  const L = (geo) => geo.applyMatrix4(Mc);
  for (const [xc, s] of R_SIDES) {
    const xd = r_xd(xc, s), xi = xd - s * 0.036, xo = xd + s * 0.022;
    body.push(L(rbox(0.04, 0.055, 0.078, 0.008, xi, 0.124, 0)));                                // silindir gövdesi (iç)
    body.push(L(r_ring(0.0, 0.027, ...r_span(xi - s * 0.02, xi - s * 0.042), 28).translate(0, 0.122, 0)));   // el freni mekanizması kubbesi
    body.push(L(rbox(0.014, 0.04, 0.07, 0.005, xo, 0.13, 0)));                                  // dış pabuç
    body.push(L(box(Math.abs(xo - xi) + 0.012, 0.012, 0.06, (xo + xi) / 2, 0.158, 0)));          // köprü
    for (const dz of [-0.02, 0.02]) body.push(L(box(0.006, 0.02, 0.012, xo + s * 0.009, 0.13, dz)));   // pabuç parmakları
    // el freni kolu: kubbeden aşağı-arkaya
    const k0 = [xi - s * 0.042, 0.122, 0], k1 = [xi - s * 0.05, 0.11, -0.075];
    body.push(L(tube([k0, [xi - s * 0.047, 0.118, -0.04], k1], 0.006, 8)));
    body.push(L(rbox(0.012, 0.014, 0.014, 0.003, ...k1)));
    // taşıyıcı (5): diski saran iki kol + iç taban
    for (const dz of [-0.052, 0.052]) { yoke.push(L(rbox(0.016, 0.06, 0.014, 0.003, xi + s * 0.008, 0.122, dz))); yoke.push(L(rbox(Math.abs(xo - xi) + 0.02, 0.014, 0.014, 0.003, (xo + xi) / 2, 0.157, dz))); }
    yoke.push(L(rbox(0.012, 0.022, 0.12, 0.004, xi - s * 0.014, 0.092, 0)));
    for (const dz of [-0.045, 0.045]) bolts.push(L(r_hex(0.0075, xi - s * 0.02, xi - s * 0.03).translate(0, 0.092, dz)));  // bağlama cıvataları (9)
    // balatalar
    for (const xx of [xd - s * 0.0115, xd + s * 0.0115]) pads.push(L(box(0.007, 0.045, 0.072, xx, 0.124, 0)));
    // kızak pimleri (6) + körükler
    for (const dz of [-0.044, 0.044]) { bolts.push(L(r_hex(0.0065, xi - s * 0.02, xi - s * 0.032).translate(0, 0.14, dz))); rub.push(L(cylX(0.009, ...r_span(xi - s * 0.012, xi - s * 0.02), 12).translate(0, 0.14, dz))); }
    // hava alma vidası (7) + kapağı (8)
    bolts.push(L(cylY(0.004, 0.15, 0.164, 8).translate(xi - s * 0.008, 0, -0.026)));
    rub.push(L(cylY(0.0055, 0.162, 0.171, 10).translate(xi - s * 0.008, 0, -0.026)));
    // fren hortumu girişi (banjo)
    bolts.push(L(r_hex(0.0075, xi - s * 0.02, xi - s * 0.03).translate(0, 0.13, 0.03)));
  }
  mesh(r_merge(body), m, g); mesh(r_merge(yoke), y, g); mesh(r_merge(pads), p, g); mesh(r_merge(bolts), st, g); mesh(r_merge(rub), r, g);
  return g;
};
const r_kalTip = (xc, s) => { const xi = r_xd(xc, s) - s * 0.036; return r_cal([xi - s * 0.05, 0.11, -0.075]); };   // el freni kolu ucu
// Arka porya (salıncak pimi, 1): rulman yuvası, üst kol kulesi, alt kol kulakları, ayar (toe) kolu kulağı, amortisör kulağı
BUILD.arkaporya = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#6c7278', { roughness: 0.75, metalness: 0.45 }), b = mat('#8a9096', { roughness: 0.4, metalness: 0.75 });
  const cast = [], hw = [];
  for (const [xc, s] of R_SIDES) {
    const kf = r_kf(xc, s), x = t => kf - s * t;     // t>0 içe
    cast.push(latheX([[0.03, 0], [0.058, 0], [0.062, 0.006], [0.062, 0.03], [0.05, 0.04], [0.03, 0.04]], 36).applyMatrix4(new THREE.Matrix4().makeScale(-s, 1, 1)).translate(kf, RY, RZ)); // rulman yuvası
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + PI / 4; hw.push(r_hex(0.0075, x(0.04), x(0.052)).translate(0, RY + 0.05 * Math.cos(a), RZ + 0.05 * Math.sin(a))); } // göbek cıvataları
    cast.push(tube([[x(0.02), RY + 0.04, RZ], [x(0.03), RY + 0.1, RZ - 0.008], [x(0.035), RY + 0.155, RZ - 0.012]], 0.019, 10));      // üst kule
    cast.push(rbox(0.03, 0.03, 0.05, 0.008, x(0.035), RY + 0.158, RZ - 0.012));
    cast.push(tube([[x(0.02), RY - 0.04, RZ], [x(0.025), RY - 0.1, RZ - 0.005], [x(0.03), RY - 0.135, RZ - 0.01]], 0.019, 10));        // alt kulak (02)
    cast.push(tube([[x(0.02), RY - 0.03, RZ + 0.03], [x(0.028), RY - 0.09, RZ + 0.06], [x(0.032), RY - 0.12, RZ + 0.08]], 0.015, 10));   // ön alt kulak (03)
    cast.push(tube([[x(0.02), RY + 0.01, RZ + 0.04], [x(0.026), RY + 0.02, RZ + 0.1], [x(0.03), RY + 0.02, RZ + 0.125]], 0.013, 10));    // toe kolu kulağı (08)
    cast.push(tube([[x(0.03), RY - 0.04, RZ - 0.03], [x(0.06), RY - 0.08, RZ - 0.11], [xc - s * 0.13, RY - 0.1, RZ - 0.17]], 0.016, 10)); // amortisör kulağı
    for (const p of [[x(0.035), RY + 0.158, RZ - 0.012], [x(0.03), RY - 0.135, RZ - 0.01], [x(0.032), RY - 0.12, RZ + 0.08], [x(0.03), RY + 0.02, RZ + 0.125], [xc - s * 0.13, RY - 0.1, RZ - 0.17]])
      cast.push(cylZ(0.017, p[2] - 0.018, p[2] + 0.018, 16).translate(p[0], p[1], 0));                                                   // göz yuvaları
    // kaliper bağlama kulakları
    for (const dz of [-0.045, 0.045]) { const q = r_cal([x(0.0) + s * 0.0, 0.092, dz]); cast.push(tube([[x(0.01), RY + 0.03 * Math.cos(R_CAL), RZ - 0.03 * Math.sin(R_CAL) + dz * 0.3], [x(0.004), q[1], q[2]]], 0.011, 8)); }
    // ABS sensörü
    hw.push(cylX(0.009, ...r_span(x(-0.005), x(0.04)), 12).translate(0, RY + 0.054, RZ + 0.03));
    hw.push(tube([[x(0.04), RY + 0.054, RZ + 0.03], [x(0.08), RY + 0.08, RZ + 0.05], [xc - s * 0.2, RY + 0.12, RZ + 0.08]], 0.003, 6));
  }
  mesh(r_merge(cast), m, g); mesh(r_merge(hw), b, g);
  return g;
};
// Kollar (D2F551A60A): üst salıncak (01), alt enine kol (02, yay tablası), boyuna alt kol (03), toe ayar kolu (08), burçlar (09–11), darbe takozu (19)
BUILD.arkakollar = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#5d636a', { roughness: 0.7, metalness: 0.45 }), r = mat('#24272b', { roughness: 0.9 }),
    st = mat('#a2a7ac', { roughness: 0.4, metalness: 0.85 }), bf = mat('#3a3e43', { roughness: 0.85 });
  const arm = [], rub = [], hw = [], buf = [];
  const bush = (p, len, ro, axis = 'z') => {           // kauçuk burç + metal kovan + cıvata
    const mk = (rr, l) => axis === 'z' ? cylZ(rr, p[2] - l, p[2] + l, 16).translate(p[0], p[1], 0) : cylX(rr, p[0] - l, p[0] + l, 16).translate(0, p[1], p[2]);
    arm.push(mk(ro + 0.004, len * 0.85)); rub.push(mk(ro, len)); hw.push(mk(ro * 0.45, len + 0.008));
  };
  for (const [xc, s] of R_SIDES) {
    const kf = r_kf(xc, s), x = t => kf - s * t, xi = r_xi(s), xs = xc - s * R_SPR;
    // 01 üst salıncak (A kol): porya tepesinden gövdeye iki göz
    const top = [x(0.035), RY + 0.158, RZ - 0.012], P1 = [xc - s * 0.36, RY + 0.2, RZ + 0.1], P2 = [xc - s * 0.34, RY + 0.19, RZ - 0.2];
    arm.push(tube([top, [(top[0] + P1[0]) / 2, RY + 0.19, (top[2] + P1[2]) / 2], P1], 0.013, 10));
    arm.push(tube([top, [(top[0] + P2[0]) / 2, RY + 0.185, (top[2] + P2[2]) / 2], P2], 0.013, 10));
    arm.push(tube([[top[0] - s * 0.09, RY + 0.18, RZ + 0.02], [top[0] - s * 0.12, RY + 0.185, RZ - 0.07]], 0.009, 8));   // ara kemer
    arm.push(new THREE.SphereGeometry(0.02, 14, 10).translate(...top));
    for (const P of [P1, P2]) { bush(P, 0.022, 0.017); arm.push(rbox(0.05, 0.012, 0.06, 0.003, P[0], P[1] + 0.03, P[2])); hw.push(cylY(0.005, P[1] + 0.02, P[1] + 0.036, 8).translate(P[0], 0, P[2])); } // 09 + gövde braketleri
    // 02 alt enine kol: preslenmiş sac, ortada yay tablası
    const o2 = [x(0.03), RY - 0.135, RZ - 0.01], i2 = [xi, RY - 0.13, RZ - 0.01];
    const shp = new THREE.Shape(); const w0 = 0.022, w1 = 0.065, w2 = 0.03;
    const xs0 = Math.min(o2[0], i2[0]), len = Math.abs(o2[0] - i2[0]);
    const u = t => t;     // x boyunca 0..len (iç uçtan dışa)
    const sp = Math.abs(xs - i2[0]);
    shp.moveTo(0.026, -w2); shp.lineTo(sp - 0.07, -w1); shp.lineTo(sp + 0.07, -w1); shp.lineTo(len, -w0); shp.lineTo(len, w0); shp.lineTo(sp + 0.07, w1); shp.lineTo(sp - 0.07, w1); shp.lineTo(0.026, w2);
    const plate = new THREE.ExtrudeGeometry(shp, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1 });
    plate.rotateX(PI / 2);   // (x, z) düzlemi, y kalınlık
    if (s < 0) plate.scale(-1, 1, 1);
    plate.translate(i2[0], RY - 0.128, RZ - 0.01); arm.push(plate);
    for (const dz of [-1, 1]) { const lip = box(len - 0.02, 0.022, 0.004, (o2[0] + i2[0]) / 2, RY - 0.137, RZ - 0.01 + dz * 0.03); arm.push(lip); }  // kenar dudakları
    arm.push(latheY([[0.0, 0], [0.068, 0], [0.068, 0.012], [0.062, 0.012], [0.062, 0.004], [0.0, 0.004]], 32).translate(xs, RY - 0.13, RZ));   // yay tablası
    bush(o2, 0.02, 0.016); bush(i2, 0.024, 0.02);
    // ARB bağlantı kulağı
    arm.push(rbox(0.022, 0.018, 0.03, 0.004, xc - s * 0.4, RY - 0.128, RZ - 0.083));
    // 03 boyuna alt kol (kavisli)
    const o3 = [x(0.032), RY - 0.12, RZ + 0.08], i3 = [xi, RY - 0.11, RZ + 0.2];
    arm.push(tube([o3, [(o3[0] + i3[0]) / 2 + s * 0.02, RY - 0.13, (o3[2] + i3[2]) / 2 + 0.03], i3], 0.014, 10));
    arm.push(tube([o3, [(o3[0] + i3[0]) / 2 + s * 0.02, RY - 0.118, (o3[2] + i3[2]) / 2 + 0.03], i3], 0.01, 8));
    bush(o3, 0.016, 0.014); bush(i3, 0.028, 0.026, 'x');     // 11 (küçük), 10 (büyük)
    // 08 toe ayar kolu
    const o8 = [x(0.03), RY + 0.02, RZ + 0.125], i8 = [xi, RY + 0.025, RZ + 0.15];
    arm.push(tube([o8, i8], 0.009, 10));
    arm.push(r_hex(0.011, ...r_span(o8[0] - s * 0.05, o8[0] - s * 0.075)).translate(0, (o8[1] + i8[1]) / 2 - 0.002, o8[2] + 0.008));  // ayar somunu
    bush(o8, 0.013, 0.012); bush(i8, 0.015, 0.013);
    // 19 darbe takozu (yay içinde, gövdeye asılı)
    buf.push(latheY([[0.0, 0], [0.018, 0], [0.024, 0.012], [0.02, 0.024], [0.026, 0.036], [0.022, 0.05], [0.03, 0.056], [0.03, 0.062], [0.0, 0.062]], 20).translate(xs, RY + 0.08, RZ));
  }
  mesh(r_merge(arm), m, g); mesh(r_merge(rub), r, g); mesh(r_merge(hw), st, g); mesh(r_merge(buf), bf, g);
  return g;
};
// Arka travers (01) + esnek takozlar (05), tutucular (06), cıvatalar (07), tapa (20)
BUILD.arkatravers = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#4a4f55', { roughness: 0.75, metalness: 0.45 }), r = mat('#24272b', { roughness: 0.9 }),
    st = mat('#a2a7ac', { roughness: 0.4, metalness: 0.85 });
  const fr = [], rub = [], hw = [];
  const yb = RY - 0.07;
  fr.push(rbox(2 * R_RAIL, 0.07, 0.08, 0.012, R_CX, yb, RZ - 0.03));                                   // orta kutu kiriş
  for (let i = -3; i <= 3; i++) fr.push(box(0.006, 0.072, 0.082, R_CX + i * 0.07, yb, RZ - 0.03));        // presleme kaburgaları
  for (const s of [-1, 1]) {
    const xr = R_CX + s * R_RAIL;
    fr.push(tube([[xr, yb + 0.03, RZ + 0.23], [xr, yb + 0.005, RZ + 0.1], [xr, yb, RZ - 0.03], [xr, yb + 0.005, RZ - 0.16], [xr, yb + 0.03, RZ - 0.23]], 0.028, 12));  // yan kiriş
    for (const dz of [0.23, -0.23]) {
      const p = [xr, yb + 0.03, RZ + dz];
      fr.push(cylY(0.036, p[1] - 0.012, p[1] + 0.012, 20).translate(p[0], 0, p[2]));                    // takoz yuvası
      rub.push(cylY(0.03, p[1] + 0.012, p[1] + 0.05, 20).translate(p[0], 0, p[2]));                       // esnek takoz (05)
      hw.push(cylY(0.022, p[1] - 0.02, p[1] - 0.012, 20).translate(p[0], 0, p[2]));                       // tutucu (06)
      hw.push(cylY(0.007, p[1] - 0.03, p[1] + 0.08, 8).translate(p[0], 0, p[2]));                         // cıvata (07)
      hw.push(cylY(0.011, p[1] - 0.042, p[1] - 0.03, 6).translate(p[0], 0, p[2]));                     // somun
    }
    // kol bağlantı kulakları: 02 (alt, aks hizası), 03 (ön), 08 (toe, üst ön)
    const xi = r_xi(s);
    for (const dz of [-0.035, 0.035]) fr.push(rbox(0.06, 0.07, 0.01, 0.003, xi - s * 0.005, RY - 0.115, RZ - 0.01 + dz));
    for (const dx of [-0.036, 0.036]) fr.push(rbox(0.008, 0.07, 0.06, 0.003, xi + dx, RY - 0.1, RZ + 0.2));   // 03 burcu kulakları
    fr.push(rbox(0.08, 0.012, 0.06, 0.003, xi, RY - 0.068, RZ + 0.2));
    fr.push(rbox(0.012, 0.07, 0.05, 0.004, xi - s * 0.018, RY - 0.0, RZ + 0.15));
    fr.push(rbox(0.012, 0.07, 0.05, 0.004, xi + s * 0.018, RY - 0.0, RZ + 0.15));
  }
  hw.push(latheY([[0, 0], [0.018, 0], [0.018, 0.004], [0, 0.006]], 16).translate(R_CX + 0.1, yb + 0.035, RZ - 0.03));   // tapa (20)
  mesh(r_merge(fr), m, g); mesh(r_merge(rub), r, g); mesh(r_merge(hw), st, g);
  return g;
};
// Arka viraj demiri (02, 15100 N/mm), yataklar (03), bağlantı çubukları (04)
BUILD.arkavirajdemiri = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#383d42', { roughness: 0.55, metalness: 0.55 }), r = mat('#24272b', { roughness: 0.9 }),
    st = mat('#9aa0a6', { roughness: 0.4, metalness: 0.8 });
  const y = RY - 0.118, z = RZ - 0.135, xl = R_CX + R_TR - 0.4, xr = R_CX - R_TR + 0.4;
  mesh(tube([[xr, y + 0.004, z + 0.035], [xr + 0.02, y, z + 0.005], [xr + 0.07, y, z], [xl - 0.07, y, z], [xl - 0.02, y, z + 0.005], [xl, y + 0.004, z + 0.035]], 0.0095, 10), m, g);
  const rb = [], hw = [];
  for (const x of [R_CX - 0.2, R_CX + 0.2]) { rb.push(rbox(0.03, 0.026, 0.028, 0.006, x, y, z)); hw.push(rbox(0.036, 0.012, 0.036, 0.003, x, y + 0.016, z)); }  // yataklar (03)
  for (const x of [xl, xr]) {                                                                         // bağlantı çubukları (04)
    const a = [x, y + 0.004, z + 0.035], b = [x, RY - 0.112, RZ - 0.083];
    hw.push(tube([[a[0], a[1] - 0.008, a[2]], [b[0], b[1] + 0.012, b[2]]], 0.0045, 6));
    for (const p of [a, b]) rb.push(new THREE.SphereGeometry(0.009, 10, 8).translate(...p));
  }
  mesh(r_merge(rb), r, g); mesh(r_merge(hw), st, g);
  return g;
};
// Arka helezon yay (12) + üst tabla (14)
BUILD.arkayay = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2f3236', { roughness: 0.5, metalness: 0.4 }), cup = mat('#24272b', { roughness: 0.9 }), pt = mat('#d9d9d9', { roughness: 0.7 });
  const coils = [], cups = [], mk = [];
  for (const [xc, s] of R_SIDES) {
    const x0 = xc - s * R_SPR, y0 = RY - 0.118, y1 = RY + 0.148, R = 0.058, n = 5.5, pts = [];
    for (let i = 0; i <= 110; i++) {
      const t = i / 110, a = t * n * TAU;
      let h = t; const e = 0.75 / n;                             // uçlarda kapalı sarım (adım küçük)
      if (t < e) h = t * 0.35; else if (t > 1 - e) h = 1 - (1 - t) * 0.35; else h = e * 0.35 + (t - e) * (1 - 2 * e * 0.35) / (1 - 2 * e);
      pts.push(V(x0 + R * Math.cos(a), y0 + 0.007 + h * (y1 - y0 - 0.014), RZ + R * Math.sin(a)));
    }
    coils.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 220, 0.0062, 7, false));
    cups.push(latheY([[0.0, 0], [0.072, 0], [0.072, 0.006], [0.05, 0.012], [0.0, 0.012]], 28).translate(x0, y1 - 0.004, RZ));   // üst tabla (14)
    mk.push(box(0.003, 0.012, 0.01, x0 + R + 0.004, y0 + 0.11, RZ));                               // boya işareti
  }
  mesh(r_merge(coils), m, g); mesh(r_merge(cups), cup, g); mesh(r_merge(mk), pt, g);
  return g;
};
// Arka amortisör (1): gövde, mil, toz körüğü (6), üst göz (2), cıvatalar (3) ve pullar (4)
BUILD.arkaamortisor = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2c3035', { roughness: 0.55, metalness: 0.5 }), c = mat('#c7ccd2', { roughness: 0.2, metalness: 0.95 }),
    r = mat('#25282c', { roughness: 0.85 }), st = mat('#a2a7ac', { roughness: 0.4, metalness: 0.85 });
  const Y = V(0, 1, 0), A = { m: [], c: [], r: [], st: [] };
  for (const [xc, s] of R_SIDES) {
    const a = V(xc - s * 0.13, RY - 0.1, RZ - 0.17), b = V(xc - s * 0.165, RY + 0.31, RZ - 0.205), d = b.clone().sub(a), L = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(Y, d.clone().normalize());
    const place = geo => geo.applyQuaternion(q).translate(a.x, a.y, a.z);
    const body = [], rod = [], rub = [], hw = [];
    body.push(cylY(0.024, 0.02, 0.26, 24)); body.push(cylY(0.027, 0.03, 0.045, 24)); body.push(cylY(0.026, 0.255, 0.265, 24));   // gövde, kaynak bandı, keçe
    body.push(cylZ(0.016, -0.02, 0.02, 16));                                                          // alt göz
    rod.push(cylY(0.0085, 0.265, L - 0.02, 12));
    rub.push(latheY(Array.from({ length: 13 }, (_, i) => [i % 2 ? 0.02 : 0.025, 0.27 + i * 0.008]).concat([[0.012, 0.27 + 12 * 0.008 + 0.004]]), 18));  // toz körüğü (6)
    body.push(cylZ(0.018, L - 0.022, L + 0.022, 16).rotateX(PI / 2).translate(0, L, 0));              // üst göz (2) (ekseni yatay)
    rub.push(cylZ(0.012, L - 0.024, L + 0.024, 14).rotateX(PI / 2).translate(0, L, 0));
    for (const pp of [0, L]) hw.push(r_hex(0.009, -0.03, 0.03).translate(0, pp, 0));                 // cıvatalar (3) + pullar (4)
    for (const geo of body) A.m.push(place(geo)); for (const geo of rod) A.c.push(place(geo));
    for (const geo of rub) A.r.push(place(geo)); for (const geo of hw) A.st.push(place(geo));
    A.st.push(rbox(0.05, 0.012, 0.06, 0.003, b.x, b.y + 0.03, b.z));                                  // gövde braketi
  }
  mesh(r_merge(A.m), m, g); mesh(r_merge(A.c), c, g); mesh(r_merge(A.r), r, g); mesh(r_merge(A.st), st, g);
  return g;
};
// El freni (D2F447A01A): kol (1) + anahtar (2), dengeleyici ve kablo (3), kılavuzlar (4, 5, 9), lastik takozlar (12)
BUILD.elfreni = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2b2e32', { roughness: 0.6, metalness: 0.4 }), h = mat('#1a1c1f', { roughness: 0.9 }),
    cb = mat('#1f2226', { roughness: 0.85 }), st = mat('#a2a7ac', { roughness: 0.4, metalness: 0.85 });
  const piv = [R_CX, -0.03, -1.45], grip = [R_CX, 0.07, -1.18];
  mesh(rbox(0.06, 0.02, 0.16, 0.004, R_CX, piv[1] - 0.025, piv[2] - 0.02), m, g);                    // taban plakası
  mesh(tube([piv, [R_CX, 0.0, -1.32], grip], 0.012, 10), m, g);                                       // kol
  mesh(tube([[R_CX, 0.02, -1.28], [R_CX, 0.055, -1.2], [R_CX, 0.075, -1.13]], 0.018, 12), h, g);    // tutamak
  mesh(cylY(0.006, 0.05, 0.075, 8).translate(R_CX, 0, -1.11), st, g);                                // kilit düğmesi
  mesh(cylX(0.01, R_CX - 0.03, R_CX + 0.03, 12).translate(0, piv[1], piv[2]), st, g);                // pim
  mesh(rbox(0.016, 0.02, 0.014, 0.003, R_CX + 0.02, piv[1], piv[2] + 0.04), cb, g);                  // anahtar (2)
  // birincil çubuk + dengeleyici
  const eq = [R_CX, FLOOR - 0.035, -1.68];
  mesh(tube([[R_CX, piv[1] - 0.01, piv[2] - 0.05], [R_CX, -0.15, -1.58], eq], 0.004, 6), st, g);
  mesh(rbox(0.06, 0.012, 0.02, 0.003, ...eq), st, g);
  // ikincil kablolar (3): dengeleyiciden iki arka kalipere
  const cab = [], cl = [];
  for (const [xc, s] of R_SIDES) {
    const tip = r_kalTip(xc, s), xo = xc - s * 0.3;
    const P = [[eq[0] + s * 0.03, eq[1], eq[2]], [R_CX + s * 0.3, FLOOR - 0.035, -1.9], [R_CX + s * (s > 0 ? 0.43 : 0.45), FLOOR - 0.035, -2.0],
      [xo, FLOOR - 0.035, RZ + 0.55], [xc - s * 0.25, RY + 0.0, RZ + 0.32], [xc - s * 0.2, RY + 0.08, RZ + 0.12], [xc - s * 0.14, RY + 0.06, RZ - 0.05],
      [xc - s * 0.09, RY + 0.012, RZ - 0.12], tip];
    cab.push(tube(P, 0.0048, 6));
    for (const p of [P[1], P[3], P[5]]) cl.push(rbox(0.016, 0.012, 0.022, 0.003, p[0], p[1] + 0.012, p[2]));   // kılavuzlar (4, 5, 9)
  }
  mesh(r_merge(cab), cb, g); mesh(r_merge(cl), m, g);
  return g;
};
