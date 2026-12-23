// Krank mekanizması — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { BUILD, C, PI, PULLEYS, TAU, VZ, a_boltGeo, box, circHole, circlePts, cylTheta, cylX, cylY, cylZ, extX, gearX,
  holeZY, hull, latheX, latheY, mergeGeos, mesh, placeRod, shapeZY, slider, v2 } from './ortak.js';

// ---- krank mekanizması (hareketli) ----
BUILD.krank = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#c4bfb5', { roughness: 0.35, metalness: 0.8 }), ms = mat('#e0ddd6', { roughness: 0.18, metalness: 0.95 }),
    dk = mat('#3c3f43', { roughness: 0.6, metalness: 0.4 });
  // muylular taşlanmış (parlak); kenarlarda radyüs halkaları
  const fil = (x, y, r) => { const t = new THREE.TorusGeometry(r, 0.0016, 6, 32); t.rotateY(PI / 2); t.translate(x, y, 0); mesh(t, m, g); };
  for (const x of C.mainX) { mesh(cylX(0.030, x - 0.012, x + 0.012, 32), ms, g); fil(x - 0.0115, 0, 0.0295); fil(x + 0.0115, 0, 0.0295);
    mesh(cylZ(0.0028, -0.0306, -0.0296, 10).translate(x, 0, 0), dk, g); }                       // ana muylu yağ deliği
  const pinUp = [1, -1, -1, 1];          // 1 ve 4 yukarı, 2 ve 3 aşağı
  C.cylX.forEach((x, i) => {
    const py = pinUp[i] * C.R;
    mesh(cylX(0.025, x - 0.013, x + 0.013, 32).translate(0, py, 0), ms, g);
    fil(x - 0.0125, py, 0.0245); fil(x + 0.0125, py, 0.0245);
    mesh(cylZ(0.0026, 0.0244, 0.0254, 10).translate(x, py, 0), dk, g);                            // muylu yağ deliği
    for (const side of [-1, 1]) {
      const mx = x + side * 0.0465;
      const a = side < 0 ? mx + 0.012 : x + 0.013, b = side < 0 ? x - 0.013 : mx - 0.012;
      const cw = py > 0 ? -PI / 2 : PI / 2;
      // kol: pim ve ana muylu çevresi + karşı ağırlık (geniş yelpaze, katalogdaki gibi yuvarlak)
      const pts = [...circlePts(0, py, 0.034, 24), ...circlePts(0, 0, 0.038, 24), ...circlePts(0, 0, 0.074, 28, cw - 1.25, cw + 1.25),
        ...circlePts(0, 0, 0.066, 4, cw - 1.42, cw + 1.42)];
      mesh(extX(shapeZY(hull(pts)), a + 0.002, b - a - 0.004, 0.002), m, g);
      // karşı ağırlık dış yüzünde işleme izi (balans delikleri) — bazı kollarda
      if ((i + (side > 0 ? 1 : 0)) % 2 === 0) mesh(cylX(0.006, side < 0 ? b - 0.0005 : a - 0.0005, side < 0 ? b + 0.0005 : a + 0.0005, 14)
        .translate(0, 0.062 * Math.sin(cw), 0.062 * Math.cos(cw)), dk, g);
    }
  });
  // ön uç: kademeli uç + kama yuvası (kasnak/triger dişlisi), uçta cıvata deliği
  mesh(cylX(0.021, -0.30, -0.198, 28), m, g);
  mesh(box(0.03, 0.0012, 0.006, -0.25, 0.0207, 0), dk, g);
  mesh(cylX(0.009, -0.3008, -0.2998, 16), dk, g);
  mesh(cylX(0.047, 0.198, 0.233, 40), m, g);                  // arka flanş
  mesh(cylX(0.015, 0.233, 0.2334, 20), dk, g);                 // pilot yuvası
  mesh(gearX(18, 0.0155, 0.0175, -0.207, 0.009), m, g);   // yağ pompası dişlisi (18 diş)
  g.userData.anim = th => { g.rotation.x = th; };
  return g;
};

function pistonGeo() {
  const h = C.compH, R = C.bore / 2 - 0.0002;
  const pts = [[0, 0.012], [0.035, 0.009], [0.035, -0.033], [R, -0.033]];
  let y = 0.021;
  pts.push([R, y]);
  for (let i = 0; i < 3; i++) { pts.push([R - 0.002, y], [R - 0.002, y + 0.0025], [R, y + 0.0025]); y += 0.007; pts.push([R, y]); }
  pts.push([R, h], [0.023, h], [0.025, h - 0.006], [0.022, h - 0.013], [0.012, h - 0.018], [0, h - 0.015]);
  return latheY(pts, 48);
}

BUILD.pistonlar = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#d3d6da', { roughness: 0.4, metalness: 0.6 }), gr = mat('#787c81', { roughness: 0.85, metalness: 0.2 }),
    rel = mat('#bfc3c8', { roughness: 0.5, metalness: 0.6 }), st = mat('#9aa0a6', { roughness: 0.3, metalness: 0.9 });
  const pg = pistonGeo(), pin = cylX(0.014, -0.031, 0.031, 20), R = C.bore / 2 - 0.0002, h = C.compH;
  // etek grafit kaplaması (itki yüzleri ±z), pim uçları ve segmanları (pim ekseni x)
  const coat = new THREE.CylinderGeometry(R + 0.0002, R + 0.0002, 0.026, 16, 1, true, -0.42, 0.84); coat.translate(0, -0.017, 0);
  const coat2 = coat.clone().rotateY(PI);
  const pinEnd = cylX(0.012, R - 0.0004, R + 0.0003, 20), pinEnd2 = pinEnd.clone().translate(-2 * R + 0.0001, 0, 0);
  const clip = new THREE.TorusGeometry(0.0128, 0.0006, 4, 24); clip.rotateY(PI / 2);
  // tepe: supap cepleri (4) — emme önde, egzoz arkada
  const reliefs = [];
  for (const dx of [-0.0165, 0.0165]) for (const z of [VZ, -VZ]) {
    const d = new THREE.CylinderGeometry(z > 0 ? 0.0135 : 0.0115, z > 0 ? 0.0135 : 0.0115, 0.0003, 20); d.translate(dx, h + 0.00015, z); reliefs.push(d);
  }
  const relGeo = mergeGeos(reliefs);
  const ps = C.cylX.map(x => { const p = new THREE.Group(); mesh(pg, m, p); mesh(pin, st, p);
    mesh(coat, gr, p); mesh(coat2, gr, p); mesh(pinEnd, m, p); mesh(pinEnd2, m, p); mesh(relGeo, rel, p);
    for (const sx of [-1, 1]) mesh(clip.clone().translate(sx * 0.0305, 0, 0), st, p);
    p.position.x = x; g.add(p); return p; });
  g.userData.anim = th => ps.forEach((p, i) => { p.position.y = slider(cylTheta(th, i)).yp; });
  return g;
};

BUILD.segmanlar = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#55595e', { roughness: 0.35, metalness: 0.85 }), ex = mat('#8a6d3b', { roughness: 0.5, metalness: 0.6 });
  const R = C.bore / 2;
  // halka (uç boşluklu): dikdörtgen kesit [r0, r1] × [y0, y1]
  const ringG = (r0, r1, y0, y1, a0) => new THREE.LatheGeometry([v2(r0, y0), v2(r1, y0), v2(r1, y1), v2(r0, y1), v2(r0, y0)], 40, a0, TAU - 0.05);
  const top = ringG(R - 0.0032, R - 0.0003, -0.001, 0.001, 0.3);                                  // 1. kompresyon
  const sec = new THREE.LatheGeometry([v2(R - 0.0032, -0.001), v2(R - 0.0003, -0.001), v2(R - 0.0006, 0.001), v2(R - 0.0032, 0.001), v2(R - 0.0032, -0.001)], 40, 2.4, TAU - 0.05); // 2. (konik yüz)
  const rail = (y) => ringG(R - 0.0026, R - 0.0003, y - 0.0003, y + 0.0003, 4.5);
  const oil = mergeGeos([rail(-0.00085), rail(0.00085)]), expd = ringG(R - 0.0032, R - 0.0024, -0.0011, 0.0011, 4.6);   // yağ segmanı: 2 ray + yaylı ayırıcı
  const ps = C.cylX.map(x => {
    const p = new THREE.Group(); p.position.x = x;
    const ys = [0.02225, 0.02925, 0.03625];
    mesh(top, m, p).position.y = ys[0]; mesh(sec, m, p).position.y = ys[1];
    mesh(oil, m, p).position.y = ys[2]; mesh(expd, ex, p).position.y = ys[2];
    g.add(p); return p;
  });
  g.userData.anim = th => ps.forEach((p, i) => { p.position.y = slider(cylTheta(th, i)).yp; });
  return g;
};

function rodShape() {
  const s = new THREE.Shape(), L = C.L;
  s.moveTo(0.0105, L - 0.018);
  s.absarc(0, L, 0.0215, -0.5, PI + 0.5, false);
  s.lineTo(-0.0105, L - 0.018);
  s.lineTo(-0.0135, 0.05); s.lineTo(-0.045, 0.012); s.lineTo(-0.045, -0.012);
  s.absarc(0, 0, 0.0475, PI + 0.26, TAU - 0.26, false);
  s.lineTo(0.045, 0.012); s.lineTo(0.0135, 0.05); s.lineTo(0.0105, L - 0.018);
  s.holes.push(circHole(0, 0, 0.0268), circHole(0, L, 0.0145));
  return s;
}
// Biyel: I kesitli gövde (ince gövde + kalın çerçeve), kep ayrım çizgisi, kabuklar, küçük uç burcu ve yağ deliği (D2F006A72A).
function a_rodRim() {
  const s = rodShape(), L = C.L, p = new THREE.Path();
  const pts = [[-0.0072, 0.06], [-0.0055, L - 0.032], [0.0055, L - 0.032], [0.0072, 0.06]];
  p.moveTo(...pts[0]); for (const q of pts.slice(1)) p.lineTo(...q); p.lineTo(...pts[0]);
  s.holes.push(p); return s;
}
BUILD.biyeller = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#99a0a7', { roughness: 0.45, metalness: 0.75 }), dk = mat('#3c4045', { roughness: 0.6, metalness: 0.4 }),
    brg = mat('#c8b27a', { roughness: 0.35, metalness: 0.8 }), brz = mat('#b5884a', { roughness: 0.4, metalness: 0.8 });
  const ext = (sh, d) => { const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: 0.0008, bevelSize: 0.0008, bevelSegments: 1, curveSegments: 18 });
    geo.translate(0, 0, -d / 2); geo.rotateY(PI / 2); return geo; };
  const rim = ext(a_rodRim(), 0.0204), web = ext(rodShape(), 0.011);
  const split = mergeGeos([box(0.0232, 0.0007, 0.02, 0, 0, 0.037), box(0.0232, 0.0007, 0.02, 0, 0, -0.037)]);
  const shells = latheX([[0.0252, -0.0105], [0.0268, -0.0105], [0.0268, 0.0105], [0.0252, 0.0105], [0.0252, -0.0105]], 32);
  const bush = latheX([[0.014, -0.0105], [0.0146, -0.0105], [0.0146, 0.0105], [0.014, 0.0105], [0.014, -0.0105]], 24).translate(0, C.L, 0);
  const oilH = cylY(0.0022, C.L + 0.0212, C.L + 0.0222, 10);
  const rods = C.cylX.map(x => { const r = new THREE.Group(); r.userData.x = x;
    mesh(rim, m, r); mesh(web, m, r); mesh(split, dk, r); mesh(shells, brg, r); mesh(bush, brz, r); mesh(oilH, dk, r);
    g.add(r); return r; });
  g.userData.anim = th => rods.forEach((r, i) => placeRod(r, cylTheta(th, i), r.userData.x));
  return g;
};

BUILD.krankdisli = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#9aa0a6', { roughness: 0.4, metalness: 0.8 }), r = PULLEYS.krankdisli.r;
  mesh(gearX(21, r - 0.0032, r - 0.0006, C.tX, 0.0285, [circHole(0, 0, 0.021)]), m, g);
  for (const dx of [-0.0148, 0.0148]) mesh(latheX([[0.021, -0.0007], [r + 0.0042, -0.0007], [r + 0.0042, 0.0007], [0.021, 0.0007], [0.021, -0.0007]], 40).translate(C.tX + dx, 0, 0), m, g); // kayış kılavuz flanşları
  mesh(box(0.0285, 0.0015, 0.0028, C.tX, 0.0215, 0), mat('#2f3236'), g);                     // kama
  mesh(box(0.0012, 0.004, 0.0016, C.tX - 0.0158, r + 0.001, 0), mat('#e8e4d0', { roughness: 0.6 }), g); // ayar işareti
  g.userData.anim = th => { g.rotation.x = th; }; return g;
};
BUILD.hedef = ({ mat }) => {
  const m = mat('#8b9096', { roughness: 0.4, metalness: 0.8 });
  const o = mesh(gearX(60, 0.046, 0.05, -0.2575, 0.0098, [circHole(0, 0, 0.021)], 2), m);
  o.userData.anim = th => { o.rotation.x = th; }; return o;
};
BUILD.kasnak = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#5d6268', { roughness: 0.6, metalness: 0.5 }), rb = mat('#17191b', { roughness: 0.95, metalness: 0 }),
    dk = mat('#2c3034', { roughness: 0.7, metalness: 0.3 });
  const pts = [[0.021, -0.016], [0.034, -0.016], [0.034, -0.004], [0.054, -0.004], [0.054, -0.0125]];
  const n = 12;
  pts.push([0.0605, -0.0125]);
  for (let i = 0; i <= n; i++) pts.push([i % 2 ? 0.0685 : 0.072, -0.0125 + 0.025 * i / n]);
  pts.push([0.0605, 0.0125], [0.054, 0.0125], [0.054, 0.004], [0.034, 0.004], [0.034, 0.012], [0.021, 0.012], [0.021, -0.016]);
  mesh(latheX(pts, 56).translate(-0.282, 0, 0), m, g);
  // sönümleyici kauçuk halka (göbek ile dış çember arası) — katalog 15
  mesh(latheX([[0.054, -0.012], [0.0605, -0.012], [0.0605, 0.012], [0.054, 0.012], [0.054, -0.012]], 56).translate(-0.282, 0, 0), rb, g);
  // göbek tarafında 4 hafifletme deliği, ön yüzde
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + PI / 4; mesh(cylX(0.0065, -0.2865, -0.2855, 16).translate(0, 0.044 * Math.cos(a), 0.044 * Math.sin(a)), dk, g); }
  mesh(box(0.003, 0.003, 0.0015, -0.2945, 0.0715, 0), mat('#e8e4d0', { roughness: 0.6 }), g);                  // ayar (ÜÖN) işareti
  mesh(a_boltGeo(0.011, 0.007, 0.07, 0.3).rotateZ(PI / 2).translate(-0.299, 0, 0), mat('#b9ad86', { metalness: 0.7, roughness: 0.4 }), g);
  g.userData.anim = th => { g.rotation.x = th; }; return g;
};
BUILD.flexplate = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#7c8288', { roughness: 0.55, metalness: 0.6 }), st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 });
  // sac plaka: merkez delik, 6 hafifletme deliği, 4 tork konvertörü cıvata deliği (katalog 11)
  const holes = [holeZY(0, 0, 0.03)];
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.26; holes.push(holeZY(0.088 * Math.cos(a), 0.088 * Math.sin(a), 0.0115)); }
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4; holes.push(holeZY(0.122 * Math.cos(a), 0.122 * Math.sin(a), 0.0045)); }
  mesh(extX(shapeZY(circlePts(0, 0, 0.138, 96).slice(0, -1), holes), 0.2328, 0.0024, 0, 16), m, g);
  // preslenmiş basamak halkası
  mesh(latheX([[0.052, 0], [0.06, 0], [0.06, 0.0016], [0.052, 0.0016], [0.052, 0]], 64).translate(0.2352, 0, 0), m, g);
  mesh(gearX(135, 0.141, 0.1455, 0.238, 0.011, [circHole(0, 0, 0.136)]), m, g);
  mesh(latheX([[0.136, -0.0055], [0.141, -0.0055], [0.141, 0.0055], [0.136, 0.0055], [0.136, -0.0055]], 96).translate(0.238, 0, 0), m, g);   // çember gövdesi
  // takviye pulu + 8 krank cıvatası (flanşlı baş)
  mesh(latheX([[0.03, 0], [0.047, 0], [0.047, 0.002], [0.03, 0.002], [0.03, 0]], 48).translate(0.2352, 0, 0), st, g);
  const bg = a_boltGeo(0.0062, 0.004, 0.02); bg.rotateZ(-PI / 2);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8; mesh(bg.clone().translate(0.2372, 0.037 * Math.cos(a), 0.037 * Math.sin(a)), st, g); }
  g.userData.anim = th => { g.rotation.x = th; }; return g;
};
