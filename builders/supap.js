// Supap mekanizması — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { BUILD, C, PI, TAU, VALVES, VZ, beltPath, box, cylX, cylZ, gearX, latheY, mergeGeos, mesh, ribbon, roller, v2 } from './ortak.js';

// ---- kam profili ----
const CAM = { base: 0.0175, lift: 0.0045, k: 1.45 };
function camR(phi) { // phi: burundan açı
  const a = Math.atan2(Math.sin(phi), Math.cos(phi)) * CAM.k;
  return CAM.base + (Math.abs(a) < PI / 2 ? CAM.lift * Math.cos(a) ** 2 : 0);
}
function lobeAngle(evDeg) { return PI - (evDeg * PI / 180) / 2; }
export function camLift(evDeg, theta) {
  const nose = lobeAngle(evDeg) + theta / 2;           // dünya açısı
  return camR(nose - PI) - CAM.base;
}
const vBase = C.headBot + 0.0014, vTip = vBase + 0.105, RATIO = 2.0;
const valveLift = (v, th) => RATIO * camLift(v.ev, th);

function valveGeo(rHead) {
  return latheY([[0, 0], [rHead, 0], [rHead, 0.0018], [rHead - 0.002, 0.004], [0.0045, 0.012], [0.003, 0.02],
    [0.003, 0.105], [0, 0.105]], 28);
}
function buildValves(kind, color) {
  return ({ mat }) => {
    const g = new THREE.Group(), m = mat(color, { roughness: 0.3, metalness: 0.85 });
    const geo = valveGeo(kind === 'in' ? 0.015 : 0.0125);
    const vs = VALVES.filter(v => v.kind === kind).map(v => { const o = mesh(geo, m, g); o.position.set(v.x, vBase, v.z); o.userData.v = v; return o; });
    g.userData.anim = th => vs.forEach(o => { o.position.y = vBase - valveLift(o.userData.v, th); });
    return g;
  };
}
BUILD.emmesupap = buildValves('in', '#d9d9d6');
BUILD.egzozsupap = buildValves('ex', '#c9b9a6');

BUILD.yaylar = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#4f8fbf', { roughness: 0.4, metalness: 0.6 }), st = mat('#a9aeb3', { roughness: 0.35, metalness: 0.85 }),
    rb = mat('#3a2f2a', { roughness: 0.9, metalness: 0 });
  const H = 0.038, turns = 6.5, rr = 0.0098;
  // uçlarda kapalı (sık) sarımlı yay: yükseklik fonksiyonu kenarlarda yavaş
  const pts = Array.from({ length: 141 }, (_, i) => { const t = i / 140, y = (t - Math.sin(t * TAU) * 0.06) * H; return new THREE.Vector3(rr * Math.cos(t * turns * TAU), y, rr * Math.sin(t * turns * TAU)); });
  const spring = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.0016, 6);
  const ret = mergeGeos([latheY([[0.003, 0], [0.0105, 0], [0.0105, 0.002], [0.006, 0.006], [0.003, 0.006], [0.003, 0]], 20),
    latheY([[0.0026, -0.001], [0.0034, -0.001], [0.0048, 0.005], [0.0026, 0.005]], 12)]);                          // üst tabla + tırnaklar
  const seat = latheY([[0.0045, 0], [0.012, 0], [0.012, 0.0012], [0.0045, 0.0012], [0.0045, 0]], 20);                // alt oturma pulu (9)
  const seal = latheY([[0.003, 0], [0.0058, 0], [0.0058, 0.006], [0.0045, 0.0085], [0.003, 0.0085]], 14);             // supap gövde keçesi (11)
  const items = VALVES.map(v => {
    mesh(seat, st, g).position.set(v.x, 0.2988, v.z); mesh(seal, rb, g).position.set(v.x, 0.3, v.z);
    const s = mesh(spring, m, g); s.position.set(v.x, 0.300, v.z);
    const r = mesh(ret, st, g); r.position.set(v.x, 0.300 + H, v.z);
    return { s, r, v };
  });
  g.userData.anim = th => items.forEach(({ s, r, v }) => {
    const l = valveLift(v, th); s.scale.y = (H - l) / H; r.position.y = 0.300 + H - l;
  });
  return g;
};

const ADJ_Z = 0.055;
BUILD.itici = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b5b9bd', { roughness: 0.35, metalness: 0.8 }), dk = mat('#55595e', { roughness: 0.5, metalness: 0.7 });
  // hidrolik itici (katalog 1): gövde, yağ kanalı yivi + deliği, piston başı ve küre
  const geo = latheY([[0, 0], [0.006, 0], [0.006, 0.014], [0.0055, 0.0145], [0.0055, 0.0175], [0.006, 0.018], [0.006, 0.03], [0.0045, 0.0305],
    [0.0045, 0.031], [0.004, 0.0315], [0.0035, 0.0329], [0, 0.0329]], 20);
  const hole = cylZ(0.0011, 0.0054, 0.0062, 8).translate(0, 0.016, 0);
  for (const v of VALVES) { const y = vTip - 0.0329 + 0.001, z = Math.sign(v.z) * ADJ_Z;
    mesh(geo, m, g).position.set(v.x, y, z); mesh(hole, dk, g).position.set(v.x, y, z); }
  return g;
};
BUILD.kulbutor = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8c9298', { roughness: 0.45, metalness: 0.75 });
  // yan profil (z, y): ayarlayıcı ucundan supap ucuna; pivot ayarlayıcı topunda
  const len = ADJ_Z - VZ;
  const prof = [[0, 0.002], [0, 0.009], [len * 0.35, 0.0105], [len * 0.65, 0.0105], [len, 0.009], [len + 0.004, 0.006],
    [len + 0.004, 0.002], [len * 0.65, -0.001], [len * 0.35, -0.001]];
  const fingerGeo = new THREE.ExtrudeGeometry(new THREE.Shape(prof.map(([u, y]) => v2(-u, y))),
    { depth: 0.0105, bevelEnabled: false });
  fingerGeo.translate(0, 0, -0.00525); fingerGeo.rotateY(PI / 2);
  const roller = cylX(0.0085, -0.004, 0.004, 18).translate(0, 0.003, 0);
  const items = VALVES.map(v => {
    const s = Math.sign(v.z), f = new THREE.Group();
    f.position.set(v.x, vTip, s * ADJ_Z);
    const fm = mesh(fingerGeo, m, f); fm.scale.z = -s;          // supaba doğru uzansın
    const rl = mesh(roller.clone().translate(0, 0, -s * len * 0.5), m, f);
    g.add(f); return { f, v, s };
  });
  g.userData.anim = th => items.forEach(({ f, v, s }) => { f.rotation.x = s * Math.asin(Math.min(0.5, valveLift(v, th) / len)) * -1; });
  return g;
};

BUILD.kamlar = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#c9c2b2', { roughness: 0.35, metalness: 0.8 });
  const lobePts = Array.from({ length: 72 }, (_, i) => { const a = i * TAU / 72; const r = camR(a); return v2(r * Math.cos(a), r * Math.sin(a)); });
  const lobeGeo = new THREE.ExtrudeGeometry(new THREE.Shape(lobePts), { depth: 0.012, bevelEnabled: false });
  lobeGeo.translate(0, 0, -0.006); lobeGeo.rotateZ(PI / 2); lobeGeo.rotateY(PI / 2);   // burun yerel +Y
  // lobe yerel açısı: şekil +X'te (yerel) burun; döndürme X ekseni etrafında
  const cams = [];
  for (const kind of ['in', 'ex']) {
    const c = new THREE.Group(); c.position.set(0, C.camY, kind === 'in' ? C.camZin : C.camZex);
    const x0 = kind === 'ex' ? -0.25 : -0.212;
    mesh(cylX(0.0115, x0, 0.205, 20), m, c);
    for (const x of [...C.mainX, -0.209]) mesh(cylX(0.0135, x - 0.008, x + 0.008, 24), m, c);
    for (const x of [-0.217, -0.201]) mesh(cylX(0.0152, x - 0.0015, x + 0.0015, 24), m, c);              // eksenel baskı yakaları
    mesh(cylX(0.0095, 0.205, 0.207, 6), m, c);                                                           // uçta altıgen
    for (const v of VALVES.filter(v => v.kind === kind)) {
      const l = mesh(lobeGeo, m, c); l.position.x = v.x;
      // yerel +Y'den +Z'ye ölçülen açı: şekilde burun (şeklin +x'i) dünya +Y'ye denk → döndürme = lobeAngle
      l.rotation.x = lobeAngle(v.ev);
    }
    g.add(c); cams.push(c);
  }
  g.userData.anim = th => cams.forEach(c => { c.rotation.x = th / 2; });
  return g;
};

BUILD.kamzincir = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#4a4f55', { roughness: 0.5, metalness: 0.8 }), pn = mat('#a7adb3', { roughness: 0.3, metalness: 0.9 });
  const x = -0.195;
  const path = beltPath([[C.camZex, C.camY, 0.022], [C.camZin, C.camY, 0.022]], 0.003);
  mesh(ribbon(path, x - 0.0035, 0.002, -0.002, 0.004), m, g);                                     // iç ve dış bakla plakaları
  mesh(ribbon(path, x + 0.0035, 0.002, -0.002, 0.004), m, g);
  // bakla pimleri (8 mm adım)
  const pins = []; let acc = 0;
  for (let i = 0; i < path.length; i++) {
    const a = path[i], b = path[(i + 1) % path.length]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    acc += d; if (acc >= 0.008) { acc -= 0.008; pins.push(cylX(0.0016, x - 0.0048, x + 0.0048, 8).translate(0, a[1], a[0])); }
  }
  mesh(mergeGeos(pins), pn, g);
  const sprockets = [C.camZin, C.camZex].map(z => {
    const s = mesh(gearX(22, 0.0195, 0.0225, x, 0.007), m, g); s.position.set(0, C.camY, z); return s;
  });
  mesh(box(0.008, 0.006, 0.05, x, C.camY + 0.027, 0), mat('#2f3236'), g);   // kızak
  g.userData.anim = th => sprockets.forEach(s => { s.rotation.x = th / 2; });
  return g;
};
