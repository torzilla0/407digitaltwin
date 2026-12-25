// Triger — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { BUILD, C, PI, PULLEYS, TAU, beltPath, box, circHole, circlePts, cylX, extX, gearX, holeZY, hull, latheX,
  mergeGeos, mesh, rbox, ribbon, roller, shapeZY } from './ortak.js';

const BELT_ORDER = ['krankdisli', 'pompadisli', 'gergi', 'kamdisli', 'avara', 'supompasi'];
const beltCircles = () => BELT_ORDER.map(k => [PULLEYS[k].u, PULLEYS[k].v, PULLEYS[k].r]);

// ---- triger ----
BUILD.kayis = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#1e2023', { roughness: 0.85, metalness: 0.05 }), tx = mat('#3a3d41', { roughness: 0.9 });
  const path = beltPath(beltCircles(), 0.003);
  mesh(ribbon(path, C.tX, 0.0254, -0.0018, 0.0032), m, g);
  // iç yüzde dişler (hatve 9,525 mm) — katalogda 116 diş
  const n = path.length, teeth = []; let acc = 0;
  for (let i = 0; i < n; i++) {
    const a = path[(i - 1 + n) % n], c = path[i], b = path[(i + 1) % n];
    const tu = b[0] - a[0], tv = b[1] - a[1], l = Math.hypot(tu, tv), nu = tv / l, nv = -tu / l;
    acc += Math.hypot(c[0] - a[0], c[1] - a[1]) / 2 + Math.hypot(b[0] - c[0], b[1] - c[1]) / 2;
    if (acc < C.belt) continue; acc -= C.belt;
    const t = new THREE.BoxGeometry(0.0244, 0.0016, 0.0042); t.rotateX(Math.atan2(nu, nv)); t.translate(C.tX, c[1] + nv * -0.0026, c[0] + nu * -0.0026);
    teeth.push(t);
  }
  mesh(mergeGeos(teeth), m, g);
  // dış yüzde yazı bandı (temsili)
  mesh(ribbon(path, C.tX, 0.006, 0.0031, 0.0035), tx, g);
  return g;
};
function toothedPulley(key, teeth, width, holes = []) {
  return ({ mat }) => {
    const P = PULLEYS[key], m = mat('#9ba1a7', { roughness: 0.4, metalness: 0.8 });
    const o = mesh(gearX(teeth, P.r - 0.0034, P.r - 0.0006, C.tX, width, holes));
    o.material = m; o.position.set(0, P.v, P.u);
    const ratio = PULLEYS.krankdisli.r / P.r;
    o.userData.anim = th => { o.rotation.x = th * ratio; };
    return o;
  };
}
// dişli kasnağa ön yüz ayrıntısı ekler (çocuk olarak, kasnakla birlikte döner): göbek, orta somun/cıvata, ayar cıvataları, işaret
function a_pulleyDetail(build, opts) {
  return (ctx) => {
    const o = build(ctx), st = ctx.mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 }), P = PULLEYS[opts.key];
    const xf = C.tX - 0.0135;                                                                 // ön yüz
    mesh(latheX([[0.0, 0], [opts.hub, 0], [opts.hub, 0.004], [0.0, 0.004]], 32).translate(xf - 0.004, 0, 0), o.material, o);
    const nut = cylX(opts.nut, xf - 0.0105, xf - 0.004, 6); mesh(nut, st, o);
    for (let i = 0; i < (opts.bolts || 0); i++) { const a = i * TAU / opts.bolts + 0.5;
      mesh(cylX(0.0045, xf - 0.003, xf, 6).translate(0, opts.br * Math.cos(a), opts.br * Math.sin(a)), st, o); }
    mesh(box(0.0015, 0.004, 0.0018, xf - 0.0006, P.r - 0.0045, 0), ctx.mat('#e8e4d0', { roughness: 0.6 }), o);   // ayar işareti
    return o;
  };
}
BUILD.kamdisli = a_pulleyDetail(toothedPulley('kamdisli', 42, 0.027,
  [...Array(5)].map((_, i) => circHole(0.037 * Math.cos(i * TAU / 5), 0.037 * Math.sin(i * TAU / 5), 0.012)).concat([circHole(0, 0, 0.012)])),
  { key: 'kamdisli', hub: 0.021, nut: 0.009, bolts: 3, br: 0.016 });
BUILD.pompadisli = a_pulleyDetail(toothedPulley('pompadisli', 22, 0.027, [circHole(0, 0, 0.01)]), { key: 'pompadisli', hub: 0.014, nut: 0.0085 });
// makara: dönen dış bilezik (children[0]) + sabit orta cıvata; gergide eksantrik plaka, ibre ve sabit işaret
// Kök C.tX'te durur (roller): ayrıntılar kökün YEREL çerçevesinde (x: ön yüz −0,0135). Gergide eksantrik plaka + ibre + ayar
// altıgeni plaka merkezinde dönen alt düğümdür; işlem rehberi S.islem.alt['gergi.ibre'] ile çevirir (−1 en gergin, 0 çentikte,
// +1 boşta/kilitli). Kanal yoksa (S.islem null) 0: bugünkü görünüm.
function a_roller(key, color) {
  return (ctx) => {
    const g = roller(key, color)(ctx), st = ctx.mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 }), P = PULLEYS[key];
    const xf = -0.0135;
    if (key === 'gergi') {
      g.remove(g.children[1]);                                                                  // eski kol
      const pl = ctx.mat('#3a3e43', { roughness: 0.6, metalness: 0.5 });
      const kol = new THREE.Group(); kol.position.set(0, 0.004, -0.003); g.add(kol);
      mesh(latheX([[0, 0], [0.0175, 0], [0.0175, 0.0025], [0, 0.0025]], 28).translate(xf - 0.0028, 0, 0), pl, kol);    // eksantrik plaka
      mesh(rbox(0.0025, 0.024, 0.005, 0.001, xf - 0.0016, 0.018, 0), pl, kol);                                         // ibre
      mesh(cylX(0.0028, xf - 0.0045, xf - 0.0028, 6).translate(0, 0, 0.012), st, kol);                                 // ayar altıgeni
      mesh(rbox(0.004, 0.012, 0.012, 0.002, 0.019, P.r + 0.008, -0.003), pl, g);                                       // sabit braket
      mesh(box(0.0012, 0.006, 0.0016, xf - 0.0032, 0.033, -0.003), ctx.mat('#e8e4d0', { roughness: 0.6 }), g);         // ayar işareti (çentik)
      const ibre = S => S?.islem?.alt?.['gergi.ibre'] ?? 0;
      kol.userData.anim = (th, S) => { kol.rotation.x = ibre(S) * 0.61; };                     // ±35°
      const ring = g.children[0], spin = g.userData.anim;                                        // boşta makara kayıştan içeri çekilir
      g.userData.anim = (th, S) => { spin(th, S); const v = ibre(S), d = v > 0 ? v * 0.005 : v * 0.0015; ring.position.set(0, -0.861 * d, -0.508 * d); };
    }
    mesh(latheX([[0.006, 0], [0.012, 0], [0.012, 0.0015], [0.006, 0.0015]], 20).translate(xf - 0.006, 0, 0), st, g);      // pul
    mesh(cylX(0.0085, xf - 0.0125, xf - 0.006, 6), st, g);                                                              // orta cıvata başı
    return g;
  };
}
BUILD.gergi = a_roller('gergi', '#c9ccd0');
BUILD.avara = a_roller('avara', '#c9ccd0');

// dışbükey çokgeni ([z, y] noktaları) y = y0 doğrusuyla kırp (ust: y ≥ y0 kalır)
function a_kes(pts, y0, ust) {
  const ic = p => ust ? p[1] >= y0 : p[1] <= y0, out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    if (ic(a)) out.push(a);
    if (ic(a) !== ic(b)) { const t = (y0 - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * t, y0]); }
  }
  return out;
}
// kırpılmış çokgenin kesim kenarı dışındaki yolu: bir kesim noktasından ötekine
function a_yay(P, y0) {
  let k = 0;
  for (let i = 0; i < P.length; i++) if (P[i][1] === y0 && P[(i + 1) % P.length][1] === y0) { k = i; break; }
  return Array.from({ length: P.length }, (_, j) => P[(k + 1 + j) % P.length]);
}
// Kapaklar: üst kapak (y > 0,205, eski birleşim çizgisi) ayrı alt düğümdür; işlem rehberi S.islem.alt['kapaklar.ust'] (0…1) ile
// önce yalnız üst kapağı söker. Kanal yoksa 0: bugünkü görünüm (aynı yüzeyler, yalnız iki parçaya bölünmüş).
BUILD.kapaklar = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#3a3f46', { roughness: 0.8, metalness: 0.05, kabuk: 0.22 }), st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85, kabuk: 0.22 });
  const Y0 = 0.205, ust = new THREE.Group(); g.add(ust);
  ust.userData.anim = (th, S) => { const v = S?.islem?.alt?.['kapaklar.ust'] ?? 0; ust.position.set(-0.16 * v, 0.1 * v, 0); };
  const yer = y => y > Y0 ? ust : g;
  const pts = hull(beltCircles().flatMap(([u, v, r]) => circlePts(u, v, r + 0.022, 20)));
  const xf = C.tX - 0.03;
  mesh(extX(shapeZY(a_kes(pts, Y0, true)), xf, 0.003), m, ust);                          // ön yüz (üst)
  mesh(extX(shapeZY(a_kes(pts, Y0, false), [holeZY(0, 0, 0.026)]), xf, 0.003), m, g);    // ön yüz (alt)
  const inner = hull(beltCircles().flatMap(([u, v, r]) => circlePts(u, v, r + 0.019, 20)));
  for (const u of [true, false]) {                                                         // yan duvar: dış yol + iç yol (ters) = U
    const o = a_yay(a_kes(pts, Y0, u), Y0), i = a_yay(a_kes(inner, Y0, u), Y0).reverse();
    mesh(extX(shapeZY(o.concat(i)), xf, 0.048), m, u ? ust : g);
  }
  mesh(box(0.046, 0.004, 0.24, C.tX - 0.004, 0.205, 0.0), mat('#15171a', { kabuk: 0.5 }), g); // üst/alt kapak birleşimi
  // ön yüzde kasnak çıkıntıları (eksantrik ve pompa kasnağı üstü kabartma halka) ve kaburgalar
  for (const k of ['kamdisli', 'pompadisli']) { const P = PULLEYS[k], t = new THREE.TorusGeometry(P.r + 0.008, 0.0018, 6, 48); t.rotateY(PI / 2); t.translate(xf - 0.0002, P.v, P.u); mesh(t, m, yer(P.v)); }
  for (const [u0, v0, u1, v1] of [[-0.12, 0.26, -0.05, 0.33], [0.1, 0.24, 0.17, 0.3], [-0.11, 0.06, -0.05, 0.16], [0.09, 0.05, 0.16, 0.13]]) {
    const L = Math.hypot(u1 - u0, v1 - v0), r = new THREE.BoxGeometry(0.003, 0.003, L); r.rotateX(-Math.atan2(v1 - v0, u1 - u0)); r.translate(xf - 0.0012, (v0 + v1) / 2, (u0 + u1) / 2); mesh(r, m, yer((v0 + v1) / 2));
  }
  // kenar boyunca alçak başlı flanşlı cıvatalar (katalog 71) ve klipsler
  const per = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; per.push([a, b, Math.hypot(b[0] - a[0], b[1] - a[1])]); }
  const total = per.reduce((q, e) => q + e[2], 0), cu = pts.reduce((q, p) => q + p[0], 0) / pts.length, cv = pts.reduce((q, p) => q + p[1], 0) / pts.length;
  const at = d => { for (const [a, b, l] of per) { if (d <= l) return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; d -= l; } return pts[0]; };
  const head = mergeGeos([new THREE.CylinderGeometry(0.0042, 0.0042, 0.0022, 6).translate(0, 0.0017, 0), new THREE.CylinderGeometry(0.0058, 0.0058, 0.0006, 18).translate(0, 0.0003, 0)]);
  head.rotateZ(PI / 2);                                                       // baş −X'e bakar
  for (let k = 0; k < 11; k++) {
    const [u, v] = at(total * (k + 0.5) / 11), du = cu - u, dv = cv - v, dl = Math.hypot(du, dv);
    const pu = u + du / dl * 0.011, pv = v + dv / dl * 0.011;
    if (Math.hypot(pu, pv) < 0.085) continue;                                 // kasnak bölgesi
    mesh(head.clone().translate(xf, pv, pu), st, yer(pv));
    if (k % 3 === 1) mesh(rbox(0.012, 0.008, 0.008, 0.002, xf + 0.03, v - dv / dl * 0.002, u - du / dl * 0.002), m, yer(v));   // klips
  }
  return g;
};
