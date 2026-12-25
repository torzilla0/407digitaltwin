// tools/check.py'nin Node yarısı: her parçayı oluşturur, anim'leri birkaç durumda çalıştırır (NaN/istisna),
// birlestir.js'i dener ve hacim çakışmalarını voksel örneklemesiyle ölçer. Çıktı: tek satır JSON (stdout).
// Kullanım: node tools/check_build.mjs [site_dir] [--h=0.008]
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const site = path.resolve(process.argv.slice(2).find(a => !a.startsWith('--')) || '.');
const H = +(process.argv.find(a => a.startsWith('--h=')) || '--h=0.008').slice(4);
const imp = f => import(pathToFileURL(path.join(site, f)).href);
const THREE = await imp('node_modules/three/build/three.module.js');
const { BUILD } = await imp('builders.js');
const { birlestir } = await imp('birlestir.js');
const DATA = JSON.parse(fs.readFileSync(path.join(site, 'parts.json'), 'utf8'));

const errors = [], stats = {}, t0 = Date.now();
const err = (id, kind, msg) => errors.push({ id, kind, msg: String(msg).split('\n')[0].slice(0, 200) });
const mkCtx = () => ({ mat: (c, o = {}) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: o.roughness ?? 0.6, metalness: o.metalness ?? 0.3, side: THREE.DoubleSide });
  m.userData = { base: new THREE.Color(c), shell: o.kabuk || 0 }; return m; } });
const finite = o => [o.position.x, o.position.y, o.position.z, o.quaternion.x, o.quaternion.y, o.quaternion.z, o.quaternion.w, o.scale.x, o.scale.y, o.scale.z].every(Number.isFinite);
const anyKey = v => new Proxy({}, { get: (t, k) => (k === Symbol.toPrimitive || k === 'valueOf') ? () => v : v });
function states(kapiNames) {
  const named = v => Object.fromEntries(kapiNames.map(k => [k, v]));
  const base = { sel: null, focus: null, xray: true, sysColor: false, exp: 0, run: false, body: true, doors: {}, kaput: true };
  const out = [];
  const V = ['P', 'R', 'N', 'D', '1', '2', '3', '4'], RPM = [800, 1500, 2000, 3000, 4000, 4500];
  [0, 1.0, 2.5, 4.0, 6.0, 9.3].forEach((th, i) => out.push({ ...base, th, steer: [-1, 0, 1][i % 3], vites: V[i % 8], rpm: RPM[i], vgt: i / 5, kapi: {} }));
  V.forEach((v, i) => out.push({ ...base, th: 0.35 + i, steer: i % 2 ? 1 : -1, vites: v, rpm: RPM[i % 6], vgt: (i % 3) / 2, kapi: named(1) }));
  out.push({ ...base, th: 0.35, steer: 0, vites: 0, kapi: named(0.5) }, { ...base, th: 0.35, steer: 0, vites: 4, kapi: anyKey(1) });   // eski sayısal vites de çalışmalı
  return out;
}
const runAnims = (root, S) => { root.userData.anim?.(S.th, S); root.traverse(o => { if (o !== root && o.userData.anim) o.userData.anim(S.th, S); }); };
function countMesh(root) {
  let meshes = 0, verts = 0, tris = 0, nan = false;
  root.traverse(o => { if (!o.isMesh) return; meshes++; const p = o.geometry.attributes.position; verts += p.count;
    tris += (o.geometry.index ? o.geometry.index.count : p.count) / 3;
    const a = p.array; for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) { nan = true; break; } });
  return { meshes, verts, tris: Math.round(tris), nan };
}

// ---- voksel örnekleme ----
// Her parça için: yüzey vokselleri (üçgen üstünde örnek noktalar) + iç vokseller (kapalı her mesh için X doğrultusunda
// ışın paritesi; kapalılık = kaynaklanmış kenarların hepsi 2 üçgende). Çakışma(A,B) = |A içi ∩ B dolu| + |B içi ∩ A dolu|.
const OFF = [0.5 + 1.37e-4, 0.5 + 2.71e-4];                         // sütun merkezleri hafif kaydırılır (kenar üstü isabet olmasın)
const NX = 4096, NY = 4096, key = (i, j, k) => (i + 2048) + (j + 2048) * NX + (k + 2048) * NX * NY;
function triangles(o, m4) {                                           // dünya (motor) çerçevesinde üçgen köşeleri
  const g = o.geometry, p = g.attributes.position, n = g.index ? g.index.count : p.count, out = new Float64Array(n * 3), v = new THREE.Vector3();
  for (let t = 0; t < n; t++) { const i = g.index ? g.index.getX(t) : t; v.fromBufferAttribute(p, i).applyMatrix4(m4); out[t * 3] = v.x; out[t * 3 + 1] = v.y; out[t * 3 + 2] = v.z; }
  return out;
}
function closed(T) {                                                  // kaynaklı kenar sayımı
  const vid = new Map(), id = (x, y, z) => { const k = Math.round(x * 2e5) + ',' + Math.round(y * 2e5) + ',' + Math.round(z * 2e5); let r = vid.get(k); if (r === undefined) { r = vid.size; vid.set(k, r); } return r; };
  const edges = new Map(), n = T.length / 9;
  for (let t = 0; t < n; t++) {
    const a = id(T[t * 9], T[t * 9 + 1], T[t * 9 + 2]), b = id(T[t * 9 + 3], T[t * 9 + 4], T[t * 9 + 5]), c = id(T[t * 9 + 6], T[t * 9 + 7], T[t * 9 + 8]);
    if (a === b || b === c || a === c) continue;
    for (const [u, w] of [[a, b], [b, c], [c, a]]) { const k = u < w ? u * 4194304 + w : w * 4194304 + u; edges.set(k, (edges.get(k) || 0) + 1); }
  }
  if (!edges.size) return false;
  for (const c of edges.values()) if (c !== 2) return false;
  return true;
}
function voxelize(meshes) {                                           // meshes: [Float64Array üçgenler]
  const surf = new Set(), inn = new Set();
  for (const T of meshes) {
    const n = T.length / 9;
    for (let t = 0; t < n; t++) {                                     // yüzey
      const o = t * 9, ax = T[o], ay = T[o + 1], az = T[o + 2], bx = T[o + 3], by = T[o + 4], bz = T[o + 5], cx = T[o + 6], cy = T[o + 7], cz = T[o + 8];
      const L = Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - ax, cy - ay, cz - az), Math.hypot(cx - bx, cy - by, cz - bz));
      const s = Math.min(200, Math.max(1, Math.ceil(L / (H * 0.7))));
      for (let i = 0; i <= s; i++) for (let j = 0; j <= s - i; j++) {
        const u = i / s, w = j / s, x = ax + (bx - ax) * u + (cx - ax) * w, y = ay + (by - ay) * u + (cy - ay) * w, z = az + (bz - az) * u + (cz - az) * w;
        surf.add(key(Math.floor(x / H), Math.floor(y / H), Math.floor(z / H)));
      }
    }
    if (!closed(T)) continue;
    const cols = new Map();                                           // iç: (y,z) sütunlarında X ışını
    for (let t = 0; t < n; t++) {
      const o = t * 9, ay = T[o + 1], az = T[o + 2], by = T[o + 4], bz = T[o + 5], cy = T[o + 7], cz = T[o + 8];
      const det = (by - ay) * (cz - az) - (cy - ay) * (bz - az); if (Math.abs(det) < 1e-14) continue;
      const j0 = Math.ceil(Math.min(ay, by, cy) / H - OFF[0]), j1 = Math.floor(Math.max(ay, by, cy) / H - OFF[0]);
      const k0 = Math.ceil(Math.min(az, bz, cz) / H - OFF[1]), k1 = Math.floor(Math.max(az, bz, cz) / H - OFF[1]);
      for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) {
        const py = (j + OFF[0]) * H, pz = (k + OFF[1]) * H;
        const u = ((py - ay) * (cz - az) - (cy - ay) * (pz - az)) / det, w = ((by - ay) * (pz - az) - (py - ay) * (bz - az)) / det;
        if (u < 0 || w < 0 || u + w > 1) continue;
        const x = T[o] + (T[o + 3] - T[o]) * u + (T[o + 6] - T[o]) * w, ck = j * 100003 + k;
        let c = cols.get(ck); if (!c) cols.set(ck, c = { j, k, xs: [] }); c.xs.push(x);
      }
    }
    for (const { j, k, xs } of cols.values()) {
      if (xs.length % 2) continue;
      xs.sort((a, b) => a - b);
      for (let q = 0; q < xs.length; q += 2) for (let i = Math.ceil(xs[q] / H - 0.5); (i + 0.5) * H <= xs[q + 1]; i++) inn.add(key(i, j, k));
    }
  }
  return { surf, inn };
}

const vox = {}, boxes = {}, collide = process.argv.includes('--no-collide') ? false : true;
for (const p of DATA.parcalar) {
  const b = BUILD[p.id];
  if (!b) { err(p.id, 'yok', 'BUILD üreticisi yok'); continue; }
  let root;
  try { root = b(mkCtx()); } catch (e) { err(p.id, 'istisna', e.stack || e); continue; }
  if (!root || !root.isObject3D) { err(p.id, 'istisna', 'Object3D dönmedi'); continue; }
  const c0 = countMesh(root);
  if (c0.nan) err(p.id, 'NaN', 'geometride NaN/sonsuz köşe');
  if (!c0.meshes) err(p.id, 'bos', 'hiç mesh yok');
  const kapiNames = []; root.traverse(o => { if (typeof o.userData.kapi === 'string') kapiNames.push(o.userData.kapi); });
  let animN = 0; root.traverse(o => { if (o.userData.anim) animN++; });
  if (animN) {
    for (const S of states(kapiNames)) {
      try { runAnims(root, S); } catch (e) { err(p.id, 'anim', `th=${S.th} steer=${S.steer} vites=${S.vites}: ${e.message}`); break; }
      let bad = false; root.traverse(o => { if (!finite(o)) bad = true; });
      if (bad) { err(p.id, 'anim-NaN', `th=${S.th} steer=${S.steer} vites=${S.vites}: dönüşümde NaN`); break; }
    }
    try { runAnims(root, { th: 0.35, steer: 0, vites: 'P', rpm: 800, vgt: 0, kapi: {}, doors: {}, kaput: true, exp: 0 }); } catch { /* yukarıda raporlandı */ }
  }
  root.updateMatrixWorld(true);
  // çakışma için vokseller (varsayılan poz, patlatma 0); gizli parçalar hariç
  if (collide && !p.gizli) {
    const tris = []; const box = new THREE.Box3();
    root.traverse(o => { if (o.isMesh && o.visible !== false && o.geometry?.attributes?.position) { const T = triangles(o, o.matrixWorld); tris.push(T); } });
    for (const T of tris) for (let i = 0; i < T.length; i += 3) box.expandByPoint(new THREE.Vector3(T[i], T[i + 1], T[i + 2]));
    if (!box.isEmpty()) { vox[p.id] = voxelize(tris); boxes[p.id] = box; }
  }
  // birleştirme denemesi (yeni kopya)
  let c1 = null;
  try { const r2 = birlestir(b(mkCtx())); c1 = countMesh(r2);
    if (c1.nan) err(p.id, 'birlestir-NaN', 'birleşik geometride NaN');
    if (c1.verts !== c0.verts) err(p.id, 'birlestir', `köşe sayısı değişti ${c0.verts} → ${c1.verts}`);
    if (animN) runAnims(r2, { th: 1.3, steer: 1, vites: 'N', rpm: 2000, vgt: 0.5, kapi: {}, doors: {}, kaput: true, exp: 0 });
  } catch (e) { err(p.id, 'birlestir', e.stack || e); }
  stats[p.id] = { m: c0.meshes, v: c0.verts, t: c0.tris, mb: c1?.meshes ?? null, anim: animN };
}
const buildMs = Date.now() - t0;
// ---- çift çakışmaları ----
const pairs = {}, ids = Object.keys(vox);
for (let a = 0; a < ids.length; a++) for (let b = a + 1; b < ids.length; b++) {
  const A = ids[a], B = ids[b], ba = boxes[A], bb = boxes[B];
  if (!ba.intersectsBox(bb)) continue;
  const va = vox[A], vb = vox[B];
  let n = 0;
  const inter = (inS, other) => { for (const k of inS) if (other.surf.has(k) || other.inn.has(k)) n++; };
  inter(va.inn, vb); inter(vb.inn, va);
  if (n) pairs[`${A}|${B}`] = n;
}
const sum = (f) => Object.values(stats).reduce((s, x) => s + (f(x) || 0), 0);
console.log(JSON.stringify({ errors, pairs, H, parts: DATA.parcalar.length, built: Object.keys(stats).length,
  meshes: sum(x => x.m), meshesMerged: sum(x => x.mb), verts: sum(x => x.v), tris: sum(x => x.t), buildMs, totalMs: Date.now() - t0 }));
