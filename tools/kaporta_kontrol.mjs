// Faz 1.6 kontrolü (gece D2-A): kaporta modelinin kesitlerini docs/kaporta_olculer.md'deki 30 istasyonluk tabloyla karşılaştırır,
// kapalı kaputun motor bölmesi parçalarına değip değmediğini ve açık kapıların kabin parçalarına girip girmediğini ölçer.
// Model gerçekten kurulur (BUILD) ve üçgenler z düzlemiyle kesilir; yani tablo fonksiyonları değil, ekrana çizilen geometri ölçülür.
// Kullanım: node tools/kaporta_kontrol.mjs            (çıktı: Markdown tabloları, stdout)
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
const site = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const THREE = await import(pathToFileURL(path.join(site, 'node_modules/three/build/three.module.js')).href);
const { BUILD } = await import(pathToFileURL(path.join(site, 'builders.js')).href);
const { kaportaOlcu: K } = await import(pathToFileURL(path.join(site, 'builders/kaporta.js')).href);
const DATA = JSON.parse(fs.readFileSync(path.join(site, 'parts.json'), 'utf8'));
const MOTOR = new THREE.Vector3(-0.08, 0.42, 0.16);                  // motor grubunun araçtaki yeri (app.js)
const f2 = v => (v === null || v === undefined || !Number.isFinite(v)) ? '—' : v.toFixed(3).replace('.', ',');
const cm = v => (v === null || !Number.isFinite(v)) ? '—' : (v * 100).toFixed(1).replace('.', ',');

function kur(id, S) {                                                // parçayı kur, anim'leri S ile uygula, araç çerçevesine taşı
  const ctx = { mat: (c, o = {}) => { const m = new THREE.MeshStandardMaterial({ color: c }); m.userData = { hex: new THREE.Color(c).getHexString(), shell: o.kabuk || 0 }; return m; } };
  const o = BUILD[id](ctx);
  o.traverse(x => { if (x.userData.anim) x.userData.anim(0, S); });
  const root = new THREE.Group(); root.position.copy(MOTOR); root.add(o); root.updateMatrixWorld(true);
  return root;
}
function ucgenler(root, cb) {                                        // (a, b, c, malzeme rengi)
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  root.traverse(m => {
    if (!m.isMesh || !m.visible) return;
    let vis = true; for (let p = m; p; p = p.parent) if (!p.visible) vis = false; if (!vis) return;
    const g = m.geometry, P = g.attributes.position, I = g.index, n = I ? I.count : P.count, hex = m.material.userData.hex;
    for (let i = 0; i < n; i += 3) {
      const i0 = I ? I.getX(i) : i, i1 = I ? I.getX(i + 1) : i + 1, i2 = I ? I.getX(i + 2) : i + 2;
      a.fromBufferAttribute(P, i0).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(P, i1).applyMatrix4(m.matrixWorld); c.fromBufferAttribute(P, i2).applyMatrix4(m.matrixWorld);
      cb(a, b, c, hex);
    }
  });
}
const RENK = { paint: 'a9adb2', glass: '11171b', dark: '141618', lens: 'e8f0f6', red: '9a1820', plate: '2a2d31' };

// ---- 1. 30 istasyon ----
const md = fs.readFileSync(path.join(site, 'docs/kaporta_olculer.md'), 'utf8');
const tab = [];
for (const line of md.split('\n')) {
  const m = line.match(/^\| (−?\d,\d+) \| (\d,\d+) \| (\d,\d+) \| ([—\d,]+) \| (\d,\d+) \| (\d,\d+) \| (\d,\d+) \|/);
  if (!m) continue;
  const n = s => s === '—' ? null : parseFloat(s.replace('−', '-').replace(',', '.'));
  tab.push({ z: n(m[1]), ust: n(m[2]), bel: n(m[3]), ray: n(m[4]), alt: n(m[5]), W: n(m[6]), Wb: n(m[7]) });
  if (tab.length === 30) break;
}
const S0 = { kapi: { kaput: 0 } };                                   // kapılar, bagaj ve kaput kapalı
const GOVDE = ['onpanel', 'camurluklar', 'solkapilar', 'sagkapilar', 'tavan', 'camlar', 'bagaj', 'farlar', 'kaput'];
const kesit = tab.map(() => []);                                     // her istasyonda [x, y, renk] noktaları
for (const id of GOVDE) {
  const root = kur(id, S0);
  ucgenler(root, (a, b, c, hex) => {
    const zmin = Math.min(a.z, b.z, c.z), zmax = Math.max(a.z, b.z, c.z);
    tab.forEach((t, k) => {
      let z = t.z; if (z >= 1.0285) z = 1.026; if (z <= -3.6465) z = -3.644;   // uç istasyonlarında 3 mm içeriden
      if (z < zmin || z > zmax) return;
      const P = [a, b, c];
      for (let i = 0; i < 3; i++) {
        const p = P[i], q = P[(i + 1) % 3];
        if ((p.z - z) * (q.z - z) <= 0 && p.z !== q.z) { const u = (z - p.z) / (q.z - p.z); kesit[k].push([p.x + (q.x - p.x) * u, p.y + (q.y - p.y) * u, hex]); }
      }
    });
  });
}
const sonuc = tab.map((t, k) => {
  const pts = kesit[k], kemer = Math.abs(t.z) < 0.40 || Math.abs(t.z + 2.725) < 0.40;
  const uc = t.z >= 1.0285 || t.z <= -3.6465;                       // uç istasyon: kesit 3 mm içeriden, hava girişi deliği yüzünden tüm malzemeler
  const ustP = pts.filter(p => Math.abs(p[0]) < 0.04 && (uc || [RENK.paint, RENK.glass, RENK.lens, RENK.red].includes(p[2])));
  const ust = ustP.length ? Math.max(...ustP.map(p => p[1])) : (pts.filter(p => Math.abs(p[0]) < 0.04).reduce((m, p) => Math.max(m, p[1]), -1));
  const W = Math.max(...pts.filter(p => p[1] < 0.80 && p[2] === RENK.paint).map(p => Math.abs(p[0])));
  const altP = pts.filter(p => Math.abs(p[0]) > 0.3 && p[2] !== RENK.glass);
  const alt = kemer ? null : Math.min(...altP.map(p => p[1]));
  const yan = pts.filter(p => p[2] === RENK.glass && Math.abs(p[0]) > 0.5);
  let bel = t.z < -0.6 && t.z > -2.5 && yan.length ? Math.min(...yan.map(p => p[1])) : null;
  if (bel !== null && bel > t.bel + 0.1) bel = null;                 // B direği: bel hizasında cam yok
  const wbP = bel ? pts.filter(p => p[2] === RENK.paint && Math.abs(p[1] - (bel - 0.015)) < 0.012) : [];
  const Wb = wbP.length ? Math.max(...wbP.map(p => Math.abs(p[0]))) : null;
  return { t, ust, W, alt, bel, Wb, uc };
});
const d = (m, r) => (m === null || r === null || !Number.isFinite(m)) ? null : m - r;
let n = 0, ok = 0, enKotu = [0, ''];
const satir = sonuc.map(({ t, ust, W, alt, bel, Wb, uc }) => {
  // uçta kesit 3 mm içeriden alınır; karşılaştırma aynı z'deki tablo eğrisiyle (G_T, pchip) yapılır
  const zz = t.z >= 1.0285 ? 1.026 : t.z <= -3.6465 ? -3.644 : t.z, rU = uc ? (t.z > 0 ? null : K.yTop(zz)) : t.ust, rW = uc ? K.w(zz) : t.W;
  const ds = [['üst', d(ust, rU)], ['W', d(W, rW)], ['alt', uc ? null : d(alt, t.alt)], ['bel', d(bel, t.bel)], ['Wb', d(Wb, t.Wb)]];
  for (const [ad, v] of ds) if (v !== null) { n++; if (Math.abs(v) <= 0.02) ok++; if (Math.abs(v) > Math.abs(enKotu[0])) enKotu = [v, `${ad} z ${f2(t.z)}`]; }
  const bad = ds.filter(([, v]) => v !== null && Math.abs(v) > 0.02).map(([a]) => a);
  return `| ${f2(t.z)}${uc ? '*' : ''} | ${f2(ust)} | ${cm(ds[0][1])} | ${f2(bel)} | ${cm(ds[3][1])} | ${f2(alt)} | ${cm(ds[2][1])} | ${f2(W)} | ${cm(ds[1][1])} | ${f2(Wb)} | ${cm(d(Wb, t.Wb))} | ${bad.length ? '✘ ' + bad.join(', ') : '✔'} |`;
});
console.log('### Kesit karşılaştırması (model − tablo, cm; hedef ±2 cm)\n');
console.log('| z | üst | Δ | bel | Δ | alt | Δ | W | Δ | Wb | Δ | ±2 cm |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|---|');
console.log(satir.join('\n'));
console.log(`\n\* Uç istasyon: kesit 3 mm içeriden; fark aynı z'deki tablo eğrisine göre (önde orta hatta deri yok: en uç yüzey hava girişi deliğidir, ızgara 5,8 cm geride; bu yüzden ön uçta üst karşılaştırılmaz).\n`);
console.log(`Özet: ${ok}/${n} ölçü ±2 cm içinde (%${(100 * ok / n).toFixed(0)}). En büyük fark: ${cm(enKotu[0])} cm (${enKotu[1]}).\n`);

// ---- 2. kapalı kaput: motor bölmesindeki parçalar kaputun iç yüzeyine göre ----
// Kaput sacı (dış yüzey g_topY) ≈ 1 mm; iç takviye çerçevesi sacın 2,2 cm altında, boru çapı 2,2 cm → alt kenarı −3,3 cm.
const topGrid = new Map();
const topY = (x, z) => { const kz = Math.round(z * 100); let s = topGrid.get(kz); if (!s) { s = K.sec(kz / 100).pts; topGrid.set(kz, s); }
  const ax = Math.abs(x); for (let j = 21; j < s.length - 1; j++) { const [x0, y0] = s[j], [x1, y1] = s[j + 1]; if ((ax - x0) * (ax - x1) <= 0 && x1 !== x0) return y0 + (y1 - y0) * (ax - x0) / (x1 - x0); } return s[s.length - 1][1]; };
const icinde = (x, z) => z < K.hoodF(Math.abs(x)) && z > K.hoodR(Math.abs(x)) && Math.abs(x) < K.wb(z) - 0.012;
const kaputSonuc = [];
const v = new THREE.Vector3();
for (const p of DATA.parcalar) {
  if (p.sistem === 'kaporta' || p.gizli || !BUILD[p.id]) continue;
  const root = kur(p.id, { kapi: {}, th: 0, steer: 0 });
  let max = -1, at = null, maxS = -1, atS = null;
  root.traverse(m => {
    if (!m.isMesh) return;
    const P = m.geometry.attributes.position;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld);
      if (v.y < 0.6 || v.z > 1.0 || v.z < K.hoodR(Math.abs(v.x)) || Math.abs(v.x) > K.wb(v.z)) continue;
      const dd = v.y - (topY(v.x, v.z) - 0.001);
      if (icinde(v.x, v.z)) { if (dd > max) { max = dd; at = v.clone(); } }
      else if (dd > maxS) { maxS = dd; atS = v.clone(); }
    }
  });
  if (max > -0.033 || maxS > -0.01) kaputSonuc.push({ id: p.id, ad: p.ad, sistem: p.sistem, max, at, maxS, atS });
}
kaputSonuc.sort((a, b) => b.max - a.max);
console.log('### Kapalı kaput boşluğu (kaputun altına 3,3 cm\'den fazla yaklaşan parçalar)\n');
console.log('Pozitif = parça kaput sacının iç yüzeyinden yukarı taşar (kaput kapalıyken içinden geçer). −3,3 cm\'e kadar olanlar iç takviye çerçevesine değebilir.\n');
console.log('| Parça | Sistem | Kaput sacı iç yüzeyine göre (cm) | En yüksek nokta (x; y; z, araç çerçevesi) | Kaputun dışında: çamurluk/far üst yüzeyine göre (cm) |');
console.log('|---|---|---|---|---|');
const sg = v => v > -0.999 ? `${v > 0 ? '+' : ''}${cm(v)}` : '—';
for (const r of kaputSonuc) console.log(`| ${r.ad} (\`${r.id}\`) | ${r.sistem} | ${sg(r.max)} | ${r.at ? `${f2(r.at.x)}; ${f2(r.at.y)}; ${f2(r.at.z)}` : '—'} | ${sg(r.maxS)}${r.maxS > 0 ? ` (${f2(r.atS.x)}; ${f2(r.atS.y)}; ${f2(r.atS.z)})` : ''} |`);
console.log('');

// ---- 3. açık kapılar ve bagaj: kabin ve şasi parçalarına giriyor mu ----
const SA = { kapi: { 'on-sol': 1, 'arka-sol': 1, 'on-sag': 1, 'arka-sag': 1, bagaj: 1, kaput: 1 } };
const kutular = [];
for (const p of DATA.parcalar) {
  if (p.sistem === 'kaporta' || p.gizli || !BUILD[p.id]) continue;
  if (!['kabin', 'ontakim', 'arkatakim', 'fren', 'direksiyon'].includes(p.sistem)) continue;
  kutular.push({ id: p.id, box: new THREE.Box3().setFromObject(kur(p.id, { kapi: {}, th: 0, steer: 0 })) });
}
const kapiSonuc = {};
for (const id of ['solkapilar', 'sagkapilar', 'bagaj']) {
  const root = kur(id, SA);
  root.traverse(g => {
    if (!g.userData.kapi) return;
    const k = g.userData.kapi, hits = {};
    g.traverse(m => {
      if (!m.isMesh) return;
      const P = m.geometry.attributes.position;
      for (let i = 0; i < P.count; i += 2) {
        v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld);
        for (const b of kutular) if (b.box.containsPoint(v)) hits[b.id] = (hits[b.id] || 0) + 1;
      }
    });
    kapiSonuc[k] = hits;
  });
}
console.log('### Açık kapı/bagaj — kabin ve şasi parçalarının kutularına giren köşe sayısı\n');
for (const [k, h] of Object.entries(kapiSonuc)) console.log(`- ${k}: ${Object.keys(h).length ? Object.entries(h).map(([a, b]) => `${a} ${b}`).join(', ') : 'yok'}`);
