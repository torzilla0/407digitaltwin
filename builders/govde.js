// Motor gövdesi — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { BUILD, C, DOSER, PI, PULLEYS, TAU, a_boltGeo, box, cylX, cylY, cylZ, deck, earsX, extX, extY, extZ, holeXZ, holeZY,
  latheY, mesh, rbox, shapeXZ, shapeZY, tube } from './ortak.js';

// Blok yüzey ayrıntıları (katalog çizimi D2F001C73A'ya göre): silindir şişkinlikleri, duvarı izleyen dikey kaburgalar,
// yatay kaburga, karter oturma rayı, göbek tapaları (6, Ø27), yağ filtresi ve su pompası bağlantı yüzeyleri,
// aksesuar braketi ve yağ çubuğu kılavuzu kulakları, şanzıman flanşında cıvata delikleri. Ölçüler temsili.
function blokDetay(g, m, mat) {
  const pm = mat('#8b9096', { roughness: 0.45, metalness: 0.6 });         // işlenmiş yüzey / tapa
  for (const sd of [1, -1]) {
    // silindir şişkinlikleri: dışa bakan yay parçası (içe taşmaz)
    for (const x of C.cylX) {
      const r = 0.051, zc = 0.062, al = Math.acos((0.104 - zc) / r), pts = [];
      for (let i = 0; i <= 20; i++) { const f = -al + 2 * al * i / 20; pts.push([x + r * Math.sin(f), sd * (zc + r * Math.cos(f))]); }
      mesh(extY(shapeXZ(sd > 0 ? pts : pts.slice().reverse()), 0.118, deck - 0.004 - 0.118, 0.002), m, g);
    }
    // dikey kaburgalar: yatak duvarlarının hizasında, dış profili izler
    const rib = [[0.105, 0.118], [0.113, 0.112], [0.124, 0.05], [0.141, 0.0], [0.141, -0.072], [0.132, -0.072], [0.132, 0.0], [0.117, 0.05], [0.106, 0.11]]
      .map(([z, y]) => [sd * z, y]);
    for (const x of C.mainX) mesh(extX(shapeZY(sd > 0 ? rib : rib.slice().reverse()), x - 0.0045, 0.009, 0.0015), m, g);
    // yatay kaburga (y ≈ 0,05) ve karter oturma rayı (y −0,075)
    mesh(box(2 * C.bx - 0.02, 0.007, 0.008, 0, 0.05, sd * 0.121), m, g);
    mesh(box(2 * C.bx, 0.008, 0.012, 0, -0.071, sd * 0.137), m, g);
    // göbek tapaları (Ø27) her silindirin altında, kaburgaların arasında
    for (const x of C.cylX) {
      mesh(cylZ(0.017, 0.109, 0.116, 24).translate(x, 0.085, 0).scale(1, 1, sd), m, g);               // tapa yuvası
      mesh(cylZ(0.0135, 0.116, 0.118, 24).translate(x, 0.085, 0).scale(1, 1, sd), pm, g);            // tapa
    }
  }
  // yağ filtresi gövdesi oturma yüzeyi (ön, x −0,08) — yagfiltresi parçasıyla aynı konum
  mesh(rbox(0.08, 0.085, 0.01, 0.006, -0.08, 0.02, 0.133), pm, g);
  for (const [dx, dy] of [[-0.03, 0.033], [0.03, 0.033], [-0.03, -0.033], [0.03, -0.033]])
    mesh(cylZ(0.0045, 0.138, 0.141).translate(-0.08 + dx, 0.02 + dy, 0), m, g);
  // su pompası oturma yüzeyi (triger ucu) — supompasi parçasının ekseninde
  { const P = PULLEYS.supompasi, f = mesh(earsX(0.047, 3, 0.011, -C.bx - 0.004, -C.bx, 0.3), pm, g); f.position.set(0, P.v, P.u); }
  // aksesuar braketi kulakları (ön, triger tarafı) ve yağ çubuğu kılavuz kulağı
  for (const [x, y, z0] of [[-0.175, 0.13, 0.109], [-0.175, -0.04, 0.133], [-0.12, -0.04, 0.133]]) {
    mesh(cylZ(0.011, z0 - 0.004, z0 + 0.012, 16).translate(x, y, 0), m, g);
    mesh(cylZ(0.0045, z0 + 0.012, z0 + 0.0135, 12).translate(x, y, 0), pm, g);
  }
  mesh(cylY(0.0095, -0.045, 0.03, 16).translate(0.155, 0, 0.142), m, g);
  mesh(box(0.012, 0.075, 0.012, 0.155, -0.0075, 0.134), m, g);
  // tabla üstünde yağ dönüş / su kanalı ağızları (çizimdeki 7 tapa yerleri)
  for (const x of [-0.186, 0.186]) for (const z of [0.092, -0.092]) mesh(cylY(0.0045, deck - 0.0006, deck, 12).translate(x, 0, z), pm, g);
}
BUILD.blok = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#5b6066', { roughness: 0.85, metalness: 0.3 });
  const outer = [[0.105, deck], [0.107, 0.12], [0.118, 0.05], [0.133, 0.0], [0.133, -0.075]];
  const inner = [[0.125, -0.075], [0.125, 0.0], [0.111, 0.045], [0.099, 0.11], [0.097, deck]];
  const wall = outer.concat(inner);
  mesh(extX(shapeZY(wall), -C.bx, 2 * C.bx), m, g);
  mesh(extX(shapeZY(wall.map(([z, y]) => [-z, y]).reverse()), -C.bx, 2 * C.bx), m, g);
  // tabla: 4 silindir deliği + 10 cıvata deliği
  const holes = C.cylX.map(x => holeXZ(x, 0, C.bore / 2));
  for (const x of C.mainX) for (const z of [0.075, -0.075]) holes.push(holeXZ(x, z, 0.0065));
  mesh(extY(shapeXZ([[-C.bx, -0.105], [C.bx, -0.105], [C.bx, 0.105], [-C.bx, 0.105]], holes), deck - 0.012, 0.012), m, g);
  // silindir gömlekleri (içi görünür)
  const liner = latheY([[C.bore / 2, 0.085], [0.0505, 0.085], [0.0505, deck - 0.012], [C.bore / 2, deck - 0.012], [C.bore / 2, 0.085]], 40);
  for (const x of C.cylX) { const l = mesh(liner, m, g); l.position.x = x; }
  // uç duvarlar
  const endP = [[-0.105, deck], [0.105, deck], [0.107, 0.12], [0.118, 0.05], [0.133, 0], [0.133, -0.075],
    [-0.133, -0.075], [-0.133, 0], [-0.118, 0.05], [-0.107, 0.12]];
  mesh(extX(shapeZY(endP, [holeZY(0, 0, 0.034)]), -C.bx, 0.012), m, g);
  mesh(extX(shapeZY(endP, [holeZY(0, 0, 0.048)]), C.bx - 0.012, 0.012), m, g);
  // şanzıman bağlantı flanşı
  const fl = [[-0.15, 0.17], [0.15, 0.17], [0.165, 0.1], [0.165, -0.06], [0.13, -0.105], [-0.13, -0.105], [-0.165, -0.06], [-0.165, 0.1]];
  const flH = [holeZY(0, 0, 0.052)];
  for (const [z, y] of [[-0.145, 0.15], [0.145, 0.15], [-0.155, 0.04], [0.155, 0.04], [-0.15, -0.06], [0.15, -0.06], [-0.1, -0.095], [0.1, -0.095]]) flH.push(holeZY(z, y, 0.0055));
  mesh(extX(shapeZY(fl, flH), C.bx, 0.012, 0.002), m, g);                                     // şanzıman cıvata delikleri
  // yatak duvarları (5)
  const bh = new THREE.Shape(); const r = 0.031;
  bh.moveTo(0.125, -0.075); bh.lineTo(0.085, -0.075); bh.lineTo(0.085, 0); bh.lineTo(r, 0);
  bh.absarc(0, 0, r, 0, PI, false); bh.lineTo(-0.085, 0); bh.lineTo(-0.085, -0.075); bh.lineTo(-0.125, -0.075);
  bh.lineTo(-0.125, 0.085); bh.lineTo(0.125, 0.085); bh.lineTo(0.125, -0.075);
  for (const x of C.mainX) mesh(extX(bh, x - 0.011, 0.022), m, g);
  blokDetay(g, m, mat);
  return g;
};

BUILD.kepler = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#7a8087', { roughness: 0.7, metalness: 0.4 }), dk = mat('#5e646b', { roughness: 0.8, metalness: 0.3 });
  const s = new THREE.Shape(); const r = 0.031;
  s.moveTo(-0.06, 0); s.lineTo(-r, 0); s.absarc(0, 0, r, PI, TAU, false); s.lineTo(0.06, 0);
  s.lineTo(0.06, -0.032); s.lineTo(0.05, -0.042); s.lineTo(-0.05, -0.042); s.lineTo(-0.06, -0.032); s.lineTo(-0.06, 0);
  // yatak kabuğu (ince açık renk yarım halka) — katalogda 3/4
  const brg = mat('#c8b27a', { roughness: 0.35, metalness: 0.8 });
  const shell = new THREE.Shape(); shell.moveTo(-0.031, 0); shell.absarc(0, 0, 0.031, PI, TAU, false); shell.lineTo(0.0295, 0);
  shell.absarc(0, 0, 0.0295, TAU, PI, true); shell.lineTo(-0.031, 0);
  C.mainX.forEach((x, i) => {
    mesh(extX(s, x - 0.011, 0.022, 0.001), m, g);
    mesh(extX(shell, x - 0.0105, 0.021), brg, g);
    for (const z of [0.045, -0.045]) mesh(cylY(0.0115, -0.0425, -0.03, 20).translate(x, 0, z), m, g);   // cıvata göbekleri
    mesh(box(0.008, 0.004, 0.05, x, -0.0435, 0), m, g);                                                 // alt kaburga
    for (let k = 0; k <= i; k++) mesh(box(0.0012, 0.0008, 0.004, x - 0.006 + k * 0.003, -0.0456, -0.03), dk, g); // sıra işaretleri (1–5)
  });
  return g;
};

BUILD.karter = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#8f969e', { roughness: 0.6, metalness: 0.5 }), st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 }),
    dk = mat('#2c2f33', { roughness: 0.7, metalness: 0.2 });
  const prof = [[-0.212, -0.081], [0.212, -0.081], [0.212, -0.205], [0.2, -0.218], [-0.008, -0.218], [-0.05, -0.135],
    [-0.2, -0.135], [-0.212, -0.123]];
  mesh(extZ(prof, -0.118, 0.236, 0.008), m, g);
  mesh(box(0.432, 0.006, 0.27, 0, -0.078, 0), m, g);                       // flanş
  // flanş cıvataları (alttan, başlar aşağıda) — katalogda 71
  const bg = a_boltGeo(0.0055, 0.0035, 0.02);
  for (const z of [0.127, -0.127]) for (let i = 0; i < 7; i++) { const b = mesh(bg, st, g); b.rotation.x = PI; b.position.set(-0.19 + i * 0.0633, -0.081, z); }
  // yan yüz kaburgaları: derin hazne ve sığ bölüm
  for (const z of [0.1275, -0.1275]) {                                                         // pahlı dış yüz z ±0,126
    for (const x of [0.03, 0.09, 0.15]) mesh(rbox(0.005, 0.12, 0.004, 0.0015, x, -0.146, z), m, g);
    for (const x of [-0.17, -0.11]) mesh(rbox(0.005, 0.044, 0.004, 0.0015, x, -0.105, z), m, g);
    mesh(rbox(0.41, 0.006, 0.004, 0.002, 0, -0.094, z), m, g);                                 // flanş altı yatay kaburga
  }
  // alt yüz kaburgaları (derin hazne)
  for (const x of [0.05, 0.12, 0.18]) mesh(rbox(0.005, 0.004, 0.2, 0.0015, x, -0.2275, 0), m, g);   // alt yüz −0,226
  // boşaltma tapası (M14×1,25): pul + altı köşe. Ayrı düğüm: Rehber > İşlemler > yağ değişiminde dönerek aşağı iner
  // (S.islem.alt['karter.tapa'] 0…1; işlem yokken 0 → bugünkü yerinde). Kendi ekseni etrafında dönsün diye düğüm tapa ekseninde.
  const tapa = new THREE.Group(); tapa.position.set(0.12, 0, 0.04); g.add(tapa);
  mesh(cylY(0.0105, -0.2285, -0.2255, 20), mat('#b07a4a', { roughness: 0.4, metalness: 0.8 }), tapa);
  mesh(cylY(0.0085, -0.2365, -0.2285, 6), st, tapa);
  tapa.userData.anim = (th, S) => {
    const v = +(S?.islem?.alt?.['karter.tapa'] ?? 0) || 0;
    tapa.position.set(0.12, -0.075 * v, 0.04); tapa.rotation.set(0, -v * 4 * PI, 0);
  };
  // yağ seviye sensörü (katalog 9) ve konnektörü
  mesh(cylY(0.013, -0.233, -0.2255, 24).translate(0.06, 0, -0.05), dk, g);
  mesh(rbox(0.014, 0.01, 0.018, 0.002, 0.06, -0.238, -0.05), dk, g);
  return g;
};

// Silindir kapağı ayrıntıları — katalog çizimi D2F002A72A ("A"): ön yüzde silindir başına iki yuvarlak emme kanalı
// çıkıntısı, alt kenarda döküm dudağı, içte kapak cıvatası kuyuları, arka yüzde manifold saplamaları ve somunları,
// arka üstte döküm kaburgaları, uç duvarlarda tapalar (5, 7), şanzıman ucunda su çıkışı yüzeyi ve kaldırma kulağı.
// Ana ölçüler, delikler ve komşu parçaların konumları değişmedi; ayrıntıların ölçüleri temsili.
function detayKafa(g, m, mat, hb, ht) {
  const st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 }), dk = mat('#7d848b', { roughness: 0.65, metalness: 0.4 });
  const zF = 0.112, zR = -0.112;
  // ön yüz: emme kanalı çıkıntıları (yarım silindir + kubbe üst), yakıt rayının altında kalır
  for (const x of C.cylX) for (const dx of [-0.018, 0.018]) {
    const y0 = hb + 0.012, y1 = 0.322, r = 0.0135;
    const c = new THREE.CylinderGeometry(r, r, y1 - y0, 20); c.translate(0, (y0 + y1) / 2, 0); c.scale(1, 1, 0.55); c.translate(x + dx, 0, zF);
    mesh(c, m, g);
    const d = new THREE.SphereGeometry(r, 20, 10, 0, TAU, 0, PI / 2); d.scale(1, 0.7, 0.55); d.translate(x + dx, y1, zF); mesh(d, m, g);
  }
  // alt kenar dudağı (conta yüzeyinde hafif taşan döküm kenar)
  mesh(rbox(2 * C.bx, 0.009, 0.232, 0.003, 0, hb + 0.0045, 0), m, g);
  // içte kapak cıvatası kuyuları (cıvata başları y 0.318'de)
  const well = latheY([[0.0075, hb + 0.022], [0.0125, hb + 0.022], [0.0125, 0.312], [0.0105, 0.317], [0.0075, 0.317]], 18);
  for (const x of C.mainX) for (const z of [0.075, -0.075]) mesh(well.clone().translate(x, 0, z), m, g);
  // arka yüz: manifold saplamaları + somunları (manifold flanşı z −0.134…−0.124)
  const PY = hb + 0.055;
  for (const x of [-0.186, -0.093, 0, 0.093, 0.186]) for (const dy of [-0.028, 0.028]) {
    mesh(cylZ(0.004, -0.142, zR - 0.012), st, g).position.set(x, PY + dy, 0);
    const n = new THREE.CylinderGeometry(0.0065, 0.0065, 0.006, 6); n.rotateX(PI / 2); n.translate(x, PY + dy, -0.137); mesh(n, st, g);
  }
  // arka üst: flanşın üstünde döküm kaburgaları
  for (const x of C.mainX) mesh(rbox(0.008, 0.03, 0.006, 0.002, x, 0.352, zR - 0.003), m, g);
  // uç duvar tapaları (çizimde 5 ve 7)
  const plug = (x, y, z, r, sx) => { const p = cylX(r, 0, 0.0016, 20); p.translate(x - (sx < 0 ? 0.0016 : 0), y, z); mesh(p, dk, g); };
  for (const sx of [1, -1]) { plug(sx * C.bx, 0.29, -0.065, 0.011, sx); plug(sx * C.bx, 0.255, 0.07, 0.006, sx); }
  // şanzıman ucu: su çıkış gövdesinin oturduğu yüzey (sucikis bu yüzeye bağlanır)
  mesh(rbox(0.004, 0.054, 0.092, 0.003, C.bx + 0.002, 0.267, 0.0), m, g);
  // şanzıman ucu: kaldırma kulağı (ön üst köşe)
  const ear = new THREE.Shape(); ear.moveTo(-0.018, 0); ear.lineTo(0.018, 0); ear.lineTo(0.012, 0.03); ear.absarc(0, 0.03, 0.012, 0, PI, false); ear.lineTo(-0.018, 0);
  const h = new THREE.Path(); h.absarc(0, 0.03, 0.0055, 0, TAU, true); ear.holes.push(h);
  const eg = new THREE.ExtrudeGeometry(ear, { depth: 0.006, bevelEnabled: false, curveSegments: 16 });
  eg.rotateY(PI / 2); eg.translate(C.bx, ht - 0.028, 0.088); mesh(eg, m, g);
}

BUILD.kafa = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#a9b0b8', { roughness: 0.6, metalness: 0.4 });
  const hb = C.headBot, ht = C.headTop;
  const prof = [[-0.11, hb], [0.11, hb], [0.112, hb + 0.014], [0.112, ht - 0.016], [0.104, ht], [-0.104, ht],
    [-0.112, ht - 0.016], [-0.112, hb + 0.014]];
  // içi görünsün diye ortası boş kafa: alt plaka + yan duvarlar + uç duvarlar
  mesh(extY(shapeXZ([[-C.bx, -0.11], [C.bx, -0.11], [C.bx, 0.11], [-C.bx, 0.11]],
    C.cylX.map(x => holeXZ(x, 0, 0.012))), hb, 0.022), m, g);
  const side = s => [[s * 0.112, hb], [s * 0.112, ht - 0.016], [s * 0.104, ht], [s * 0.092, ht], [s * 0.092, hb]];
  mesh(extX(shapeZY(side(1)), -C.bx, 2 * C.bx), m, g);
  mesh(extX(shapeZY(side(-1).reverse()), -C.bx, 2 * C.bx), m, g);
  mesh(extX(shapeZY(prof), -C.bx, 0.012), m, g);
  mesh(extX(shapeZY(prof), C.bx - 0.012, 0.012), m, g);
  // supap yuvaları arası enine duvarlar (yatak altları)
  for (const x of C.mainX) mesh(box(0.012, 0.05, 0.184, x, ht - 0.025, 0), m, g);
  // egzoz kanal flanşları (arka) ve manifold yüzeyi
  for (const x of C.cylX) mesh(new THREE.BoxGeometry(0.036, 0.028, 0.012).translate(x, hb + 0.055, -0.118), m, g);
  mesh(box(0.42, 0.05, 0.006, 0, hb + 0.055, -0.113), m, g);
  // enjektör kuyuları (üstte yaka)
  for (const x of C.cylX) {
    mesh(latheY([[0.008, hb + 0.02], [0.0115, hb + 0.02], [0.0115, ht + 0.026], [0.0135, ht + 0.026], [0.0135, ht + 0.03], [0.008, ht + 0.03], [0.008, hb + 0.02]], 20)
      .translate(x, 0, 0), m, g);
  }
  detayKafa(g, m, mat, hb, ht);
  return g;
};

BUILD.conta = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#3b3f45', { roughness: 0.4, metalness: 0.6 }), fr = mat('#c9cdd2', { roughness: 0.3, metalness: 0.9 });
  const holes = C.cylX.map(x => holeXZ(x, 0, C.bore / 2 + 0.001));
  for (const x of C.mainX) for (const z of [0.075, -0.075]) holes.push(holeXZ(x, z, 0.007));
  for (const [x, z] of [[-0.2, 0.06], [-0.2, -0.06], [0.2, 0.06], [0.2, -0.06], [-0.14, 0.09], [0.0, -0.095], [0.14, 0.09]]) holes.push(holeXZ(x, z, 0.004)); // su/yağ geçişleri
  mesh(extY(shapeXZ([[-C.bx, -0.106], [C.bx, -0.106], [C.bx, 0.106], [-C.bx, 0.106]], holes), C.deck, 0.0013), m, g);
  // ateş halkaları ve kabartma (bead) çizgileri — çok katmanlı çelik conta
  for (const x of C.cylX) {
    mesh(latheY([[C.bore / 2 + 0.001, C.deck], [C.bore / 2 + 0.0035, C.deck], [C.bore / 2 + 0.0035, C.deck + 0.0014], [C.bore / 2 + 0.001, C.deck + 0.0014]], 48).translate(x, 0, 0), fr, g);
    const bead = new THREE.TorusGeometry(C.bore / 2 + 0.0065, 0.0007, 4, 48); bead.rotateX(PI / 2); bead.translate(x, C.deck + 0.0013, 0); mesh(bead, m, g);
  }
  // kalınlık sınıfı dili: öndeki çentik sayısı contanın kalınlığını gösterir (1,25 / 1,30 / 1,35 / 1,40)
  mesh(box(0.03, 0.0013, 0.012, 0.15, C.deck + 0.00065, 0.112), m, g);
  for (let k = 0; k < 3; k++) mesh(box(0.003, 0.0016, 0.004, 0.142 + k * 0.006, C.deck + 0.00065, 0.1165), fr, g);
  return g;
};

BUILD.kamyatagi = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#aeb4bb', { roughness: 0.55, metalness: 0.45 }), dk = mat('#6d737a', { roughness: 0.6, metalness: 0.5 });
  const ht = C.headTop, t = C.carTop;
  // çerçeve + yatak köprüleri (içindeki eksantrikler görünsün)
  const r = 0.0145, dy = C.camY - ht, dx = Math.sqrt(r * r - dy * dy), e = Math.asin(dy / r);
  const s = new THREE.Shape(); s.moveTo(-0.098, ht);
  for (const c of [-C.camZin, -C.camZex].sort((a, b) => a - b)) { s.lineTo(c - dx, ht); s.absarc(c, C.camY, r, PI + e, -e, true); }
  s.lineTo(0.098, ht); s.lineTo(0.098, t - 0.01); s.lineTo(0.09, t); s.lineTo(-0.09, t); s.lineTo(-0.098, t - 0.01); s.lineTo(-0.098, ht);
  for (const x of [...C.mainX, -0.209, 0.207]) mesh(extX(s, x - 0.008, 0.016), m, g);
  for (const sd of [1, -1]) {
    mesh(box(0.43, t - ht, 0.01, 0, (t + ht) / 2, sd * 0.093), m, g);
    for (const x of C.mainX) mesh(rbox(0.007, t - ht - 0.006, 0.004, 0.0015, x, (t + ht) / 2, sd * 0.1), m, g);            // dış kaburgalar
    mesh(rbox(0.41, 0.004, 0.004, 0.0015, 0, t - 0.006, sd * 0.1), m, g);                                                  // üst kenar dudağı
  }
  // uç tapaları (eksantrik delikleri) ve köprü numaraları
  for (const [x0, x1] of [[0.215, 0.2165]]) for (const z of [C.camZin, C.camZex]) mesh(cylX(0.0135, x0, x1, 24).translate(0, C.camY, z), dk, g);
  mesh(cylX(0.0135, -0.2185, -0.217, 24).translate(0, C.camY, C.camZin), dk, g);
  return g;
};

// Emme manifoldu (kullanıcının fotoğrafları, 28 Ara 2026): motorun üstünü Y biçiminde, kaburgalı siyah plastik bir manifold
// kaplar. Geniş gövde enjektörlerin hemen önünde başlar, öne ve ortaya doğru daralıp önde (x ≈ 0,045) aşağı inen bir boyunla
// biter. Arka kenarından 4 kol, enjektörlerin arasından kafa kapağının üstüne iner. Gövdenin altı kapaktan 1 cm yukarıda:
// yüksek basınç boruları buradan geçip enjektörlere ulaşır (fotoğrafta enjektörlerin önünde, kolların arasında görünür).
// Boyundan dozaj kelebeğine (DOSER) bir bağlantı kanalı gider; DOSER boynun altına taşınırsa kanal kendiliğinden kısalır.
export const M1_EMME = { alt: 0.4705, ust: 0.499, boyunX: 0.045, boyunZ: 0.135, boyunY: 0.44, kolX: C.cylX.map(x => x - 0.045) };
function m1_emmeManifold(g, m, rb) {
  const E = M1_EMME, bv = 0.006;
  // gövde (üstten Y görünüşü; bevel kenarları büyüttüğü için çizgi içeriden çizildi): alt levha + içe çekilmiş kubbe katı
  const Y = [[-0.199, 0.041], [0.144, 0.041], [0.129, 0.064], [0.09, 0.097], [E.boyunX + 0.034, 0.119], [E.boyunX - 0.034, 0.119],
    [-0.022, 0.097], [-0.125, 0.07], [-0.199, 0.056]];
  const ic = (pts, d) => { const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cz = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    return pts.map(([x, z]) => { const dx = x - cx, dz = z - cz, L = Math.hypot(dx, dz) || 1; return [x - d * dx / L, z - d * dz / L]; }); };
  mesh(extY(shapeXZ(Y), E.alt + bv, 0.014 - 2 * bv, bv), m, g);                                        // alt levha (alt … alt+14 mm)
  mesh(extY(shapeXZ(ic(Y, 0.012)), E.alt + 0.012, E.ust - E.alt - 0.012 - 0.008, 0.008), m, g);         // kubbe (… ust)
  // üst yüzde boyuna kaburgalar (fotoğraftaki önden arkaya çizgiler) ve arka kenara yakın enine kaburga
  const kab = [[-0.15, 0.05, 0.068], [-0.095, 0.05, 0.08], [-0.042, 0.05, 0.094], [0.01, 0.05, 0.11], [0.06, 0.05, 0.112], [0.105, 0.05, 0.085]];
  for (const [x, z0, z1] of kab) mesh(rbox(0.0035, 0.005, z1 - z0, 0.0015, x, E.ust + 0.001, (z0 + z1) / 2), m, g);
  mesh(rbox(0.3, 0.005, 0.0035, 0.0015, -0.03, E.ust + 0.001, 0.056), m, g);
  // 4 kol: arka kenardan enjektörlerin arasından kapağın üstüne iner (yassı oval kesit)
  for (const xr of E.kolX) {
    const k = tube([[xr, 0.479, 0.055], [xr, 0.4775, 0.03], [xr, 0.469, 0.012], [xr, 0.456, 0.004]], 0.0175, 18);
    k.translate(-xr, 0, 0).scale(1.35, 1, 1).translate(xr, 0, 0); mesh(k, m, g);
  }
  // boyun: gövdenin önünden aşağı iner; altında flanş
  const bx = E.boyunX;
  { const nk = tube([[bx, E.alt + 0.006, 0.098], [bx, E.alt + 0.002, 0.118], [bx, 0.457, E.boyunZ], [bx, E.boyunY + 0.006, E.boyunZ + 0.006]], 0.022, 24);
    nk.translate(-bx, 0, 0).scale(1.45, 1, 1).translate(bx, 0, 0); mesh(nk, m, g); }                      // geniş, yassı boyun
  mesh(cylY(0.033, E.boyunY - 0.004, E.boyunY + 0.006, 28).translate(bx, 0, E.boyunZ + 0.006), m, g);
  // boyundan dozaj kelebeğine bağlantı kanalı (DOSER ağzı: x, y aynı; z − 0,025)
  const I = [DOSER[0], DOSER[1], DOSER[2] - 0.025], N = [bx, E.boyunY, E.boyunZ + 0.006];
  if (Math.hypot(I[0] - N[0], I[1] - N[1], I[2] - N[2]) > 0.04) {
    const pts = [N, [bx + 0.012, E.boyunY - 0.01, N[2] + 0.035], [bx + 0.4 * (I[0] - bx), E.boyunY - 0.004, I[2] - 0.01],
      [I[0] - 0.045, I[1] - 0.002, I[2] - 0.003], I];
    mesh(tube(pts, 0.024, 22), m, g);
    const bd = new THREE.TorusGeometry(0.0243, 0.0017, 8, 28); bd.rotateY(PI / 2); bd.translate(I[0] - 0.012, I[1], I[2]); mesh(bd, m, g); // kelepçe boncuğu
  }
  // gövdeyi kafa kapağına bağlayan titreşim burçlu cıvatalar (ön köşeler)
  for (const [x, z] of [[-0.17, 0.064], [0.118, 0.07]]) mesh(cylY(0.0065, E.ust - 0.002, E.ust + 0.004, 16).translate(x, 0, z), rb, g);
}

BUILD.kapak = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#33373c', { roughness: 0.7, metalness: 0.15 });   // videoda siyah plastik
  const st = mat('#9aa0a6', { roughness: 0.35, metalness: 0.85 }), rb = mat('#1b1d20', { roughness: 0.95, metalness: 0 });
  const b = C.carTop, t = C.covTop;
  const prof = [[-0.092, b], [0.092, b], [0.092, b + 0.025], [0.08, t - 0.01], [0.05, t], [-0.05, t], [-0.08, t - 0.01], [-0.092, b + 0.025]];
  mesh(extX(shapeZY(prof), -0.205, 0.41, 0.004), m, g);
  m1_emmeManifold(g, m, rb);                                                                 // Y emme manifoldu (fotoğraf)
  // üst yüzde arka kaburga (enjektörlerin arkasında) ve enine kaburgalar
  mesh(rbox(0.38, 0.004, 0.004, 0.0015, 0, t + 0.0015, -0.038), m, g);
  for (const x of [-0.186, -0.093, 0.093, 0.186]) mesh(rbox(0.004, 0.004, 0.06, 0.0015, x, t - 0.006, -0.06), m, g);
  // arka kenarda ve uçlarda titreşim burçlu cıvatalar
  const bg = a_boltGeo(0.005, 0.003, 0.02);
  for (const x of [-0.17, -0.06, 0.06, 0.17]) { mesh(cylY(0.0075, b, b + 0.02, 18).translate(x, 0, -0.098), m, g);
    mesh(cylY(0.0065, b + 0.02, b + 0.023, 18).translate(x, 0, -0.098), rb, g); mesh(bg, st, g).position.set(x, b + 0.023, -0.098); }
  for (const x of [-0.211, 0.211]) { mesh(cylY(0.0075, b, b + 0.02, 18).translate(x, 0, -0.04), m, g); mesh(bg, st, g).position.set(x, b + 0.02, -0.04); }
  // karter gazı (PCV) çıkışı, arka eğimde
  mesh(tube([[0.05, t - 0.012, -0.062], [0.05, t + 0.004, -0.085], [0.05, t - 0.004, -0.12]], 0.0075, 14), m, g);
  mesh(latheY([[0.0075, 0], [0.0095, 0], [0.0095, 0.004], [0.0075, 0.004]], 18).translate(0.05, t - 0.016, -0.06), m, g);
  // yağ doldurma (videodan: ön, şanzıman tarafı) — boyun + kanatlı kapak
  mesh(cylY(0.02, t - 0.012, t + 0.022, 24).translate(0.19, 0, 0.045), m, g);
  const cap = mat('#25282c');
  mesh(cylY(0.026, t + 0.022, t + 0.034, 24).translate(0.19, 0, 0.045), cap, g);
  mesh(rbox(0.046, 0.01, 0.008, 0.003, 0.19, t + 0.039, 0.045), cap, g);                     // tutma kanadı
  for (let i = 0; i < 16; i++) { const a = i * TAU / 16; mesh(box(0.002, 0.01, 0.003, 0.19 + 0.0262 * Math.cos(a), t + 0.028, 0.045 + 0.0262 * Math.sin(a)), cap, g); } // tırtıl
  return g;
};

BUILD.motorkapagi = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#2b2e33', { roughness: 0.75, metalness: 0.1 }), rb = mat('#141618', { roughness: 0.95 });
  const y0 = C.covTop + 0.022;
  const top = [[-0.2, -0.085], [-0.15, -0.115], [0.17, -0.115], [0.225, -0.07], [0.225, 0.12], [0.18, 0.15], [-0.15, 0.15], [-0.2, 0.1]];
  mesh(extY(shapeXZ(top), y0, 0.022, 0.012), m, g);
  for (let i = 0; i < 4; i++) {
    const r = mesh(new THREE.BoxGeometry(0.035, 0.014, 0.2), m, g);
    r.position.set(-0.11 + i * 0.075, y0 + 0.038, 0.02); r.rotation.y = 0.35;
  }
  mesh(box(0.11, 0.008, 0.045, 0.1, y0 + 0.036, -0.075), mat('#6d737a', { roughness: 0.4, metalness: 0.7 }), g); // HDi plakası
  for (let k = 0; k < 4; k++) mesh(box(0.012, 0.002, 0.026, 0.066 + k * 0.022, y0 + 0.041, -0.075), m, g);   // plakada harf kabartmaları (temsili)
  for (const [x, z] of [[-0.17, 0.1], [0.19, 0.1], [0.05, -0.1]]) mesh(cylY(0.012, y0 - 0.014, y0, 18).translate(x, 0, z), rb, g); // bağlantı lastikleri (katalog 2)
  mesh(box(0.03, 0.003, 0.02, 0.165, y0 + 0.0345, 0.11), rb, g);                                             // yağ kapağı penceresi çevresi
  return g;
};
