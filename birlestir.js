// Performans (Faz 0.4): yüklemede her parçanın geometrisini birkaç çizim çağrısına indirir.
//
// SÖZLEŞME (diğer modüller ve yeni parçalar için):
//  - Parçanın kökü her zaman gerçek nesne olarak kalır (pose() kökün position'ını yazar).
//  - "Hareketli düğüm" = userData.anim / userData.kapi / userData.keep taşıyan alt nesne YA DA bir anim'in
//    deneme durumlarında (krank açısı, S.steer ±1, S.vites P…4, S.rpm, S.vgt, S.kapi/S.doors) konumunu, dönüşünü, ölçeğini,
//    görünürlüğünü, geometrisini ya da malzemesini değiştirdiği alt nesne. Hareketli düğümler ve kökle aralarındaki
//    ata zinciri aynen korunur (kapanışlardaki başvurular çalışmaya devam eder).
//  - Hareketsiz meshler en yakın hareketli atanın (yoksa kökün) yerel çerçevesinde TEK mesh'te birleşir: bütün
//    malzemeler köşe rengiyle (+ köşe başına pürüzlülük/metallik) tek malzemeye iner; yalnız saydamlık sınıfı (kabuk)
//    farklı olanlar ayrı mesh olur. Hareketsiz parça ≈ 1–2 çizim çağrısı.
//  - Birleştirilmiş malzeme: userData = { base: beyaz, shell, vc: true, uVC }. applyLook rengi beyaz (ya da Renkler'de
//    sistem rengi) yapar; uVC.value = 1 köşe renklerini, 0 düz rengi kullanır. Bir modül parçayı boyamak isterse
//    m.color'ı değiştirip m.userData.uVC.value = 0 yapmalı (geri almak: applyLook()).
//  - Birleştirilmesin istenen alt nesneye userData.keep = true koy. Silinen hareketsiz kardeşler, korunan bir kardeşten
//    önce geliyorsa boş Object3D ile yer tutulur (children[i] sırası bozulmaz).
//  - Kendi başına hareket eden mesh (supap, yay…) olduğu gibi kalır (kendi malzemesiyle 1 çizim çağrısı); altındaki
//    hareketsiz meshler onun çerçevesinde birleşir. InstancedMesh gerekmedi (toplam ≈ 270 mesh).
//  - anim'ler yüklemede deneme durumlarıyla ÇAĞRILIR (sonra konumlar geri yüklenir). Bu yüzden anim saf olmalı:
//    aynı (th, S) → aynı poz. Yumuşatma/iç durum gerekiyorsa durum S'te ya da tick kancasında tutulmalı; olmuyorsa
//    düğüme userData.denemeYok = true koy: o düğümün anim'i denenmez, düğüm ve bütün altı birleştirilmeden kalır.
//  - Parçanın yalnız bir alt mesh'i çalışma anında ayrı boyanacak/malzemesi değişecekse (ör. elektrik vurgusu)
//    o mesh'e userData.keep = true koy; yoksa parçanın birleşik mesh'i bütün olarak boyanır.
import * as THREE from 'three';

const KEEP = ['anim', 'kapi', 'keep'];
const anyKey = v => new Proxy({}, { get: (t, k) => (k === Symbol.toPrimitive || k === 'valueOf') ? () => v : v });
// anim deneme durumları (yalnız hangi düğümün oynadığını bulmak için)
export const PROBES = [
  { th: 1.1, steer: 1, vites: 'R', rpm: 2000, vgt: 0.4, kapi: anyKey(1), doors: anyKey(1), kaput: true },
  { th: 2.3, steer: -1, vites: 'N', rpm: 4500, vgt: 1, kapi: anyKey(0.5), doors: anyKey(0.5), kaput: false },
  { th: 3.7, steer: 0.5, vites: 'D', rpm: 1500, vgt: 0.1, kapi: anyKey(0), doors: anyKey(0), kaput: true },
  { th: 5.2, steer: -0.5, vites: '2', rpm: 3000, vgt: 0.7, kapi: 1, doors: {}, kaput: true },
  { th: 8.9, steer: 0, vites: 'P', rpm: 800, vgt: 0, kapi: 0, doors: {}, kaput: false },
  { th: 10.4, steer: 0.25, vites: '4', rpm: 2500, vgt: 0.55, kapi: anyKey(1), doors: anyKey(1), kaput: true },
  { th: 6.1, steer: 0, vites: '1', rpm: 1200, vgt: 0.25, kapi: 0, doors: {}, kaput: true },
  { th: 4.4, steer: 0, vites: '3', rpm: 3500, vgt: 0.85, kapi: 0, doors: {}, kaput: true },
].map(s => ({ sel: null, focus: null, xray: true, sysColor: false, exp: 0, run: false, body: true, ders: null, ...s }));

const snap = o => [o.position.x, o.position.y, o.position.z, o.quaternion.x, o.quaternion.y, o.quaternion.z, o.quaternion.w,
  o.scale.x, o.scale.y, o.scale.z, o.visible, o.geometry, o.geometry?.attributes?.position?.version, o.material,
  ...(o.matrixAutoUpdate ? [] : o.matrix.elements)];
const differs = (a, b) => a.length !== b.length || a.some((x, i) => typeof x === 'number' ? Math.abs(x - b[i]) > 1e-7 : x !== b[i]);
const restore = (o, s) => { o.position.set(s[0], s[1], s[2]); o.quaternion.set(s[3], s[4], s[5], s[6]); o.scale.set(s[7], s[8], s[9]); o.visible = s[10];
  if (!o.matrixAutoUpdate) o.matrix.fromArray(s.slice(14)); };

const renderable = o => o.isMesh || o.isLine || o.isPoints || o.isSprite;
function mergeable(o) {
  if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.isBatchedMesh) return false;
  const m = o.material, g = o.geometry;
  if (!m || Array.isArray(m) || !m.isMeshStandardMaterial || m.isMeshPhysicalMaterial || m.map || m.normalMap || m.alphaMap || m.userData?.vc || !m.userData?.base) return false;
  if (!g?.attributes?.position || g.attributes.position.itemSize !== 3 || Object.keys(g.morphAttributes || {}).length) return false;
  if (g.drawRange.start !== 0 || g.drawRange.count !== Infinity) return false;
  return true;
}
const matSig = m => [m.userData.shell || 0, m.side, m.flatShading, m.wireframe, m.envMapIntensity, m.depthTest, m.alphaTest, m.visible].join('|');

// ---- köşe renkli malzeme ----
function vcCompile(sh) {
  sh.uniforms.uVC = this.userData.uVC;
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec3 aCol;\nattribute vec2 aRM;\nvarying vec3 vCol;\nvarying vec2 vRM;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvCol = aCol; vRM = aRM;');
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vCol;\nvarying vec2 vRM;\nuniform float uVC;')
    .replace('#include <color_fragment>', '#include <color_fragment>\n\t{ vec3 lin = mix(vCol / 12.92, pow((vCol + 0.055) / 1.055, vec3(2.4)), step(0.04045, vCol)); diffuseColor.rgb *= mix(vec3(1.0), lin, uVC); }')
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vRM.x;')
    .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vRM.y;');
}
const vcKey = () => 'vc407';
export function vcMaterial(src) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, side: src.side, flatShading: src.flatShading, wireframe: src.wireframe,
    envMapIntensity: src.envMapIntensity, depthTest: src.depthTest, alphaTest: src.alphaTest });
  m.userData = { base: new THREE.Color(0xffffff), shell: src.userData.shell || 0, vc: true, uVC: { value: 1 } };
  m.onBeforeCompile = vcCompile; m.customProgramCacheKey = vcKey;
  return m;
}

// list: [{ geo, m4, mat }] → tek BufferGeometry (konum, normal, aCol sRGB bayt, aRM pürüzlülük/metallik bayt)
const _n3 = new THREE.Matrix3();
function bake(list) {
  let nv = 0, ni = 0;
  for (const { geo } of list) { nv += geo.attributes.position.count; ni += geo.index ? geo.index.count : geo.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Uint8Array(nv * 3), rm = new Uint8Array(nv * 2);
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let vo = 0, io = 0; const c = new THREE.Color();
  for (const { geo, m4, mat } of list) {
    if (!geo.attributes.normal) geo.computeVertexNormals();
    const pa = geo.attributes.position, na = geo.attributes.normal, n = pa.count, e = m4.elements, q = _n3.getNormalMatrix(m4).elements;
    const fast = !pa.isInterleavedBufferAttribute && pa.array instanceof Float32Array && !na.isInterleavedBufferAttribute && na.array instanceof Float32Array && na.itemSize === 3;
    const P = pa.array, N = na.array;
    for (let i = 0; i < n; i++) {
      const x = fast ? P[i * 3] : pa.getX(i), y = fast ? P[i * 3 + 1] : pa.getY(i), z = fast ? P[i * 3 + 2] : pa.getZ(i);
      const k = (vo + i) * 3;
      pos[k] = e[0] * x + e[4] * y + e[8] * z + e[12]; pos[k + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; pos[k + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      const a = fast ? N[i * 3] : na.getX(i), b = fast ? N[i * 3 + 1] : na.getY(i), d = fast ? N[i * 3 + 2] : na.getZ(i);
      let u = q[0] * a + q[3] * b + q[6] * d, v = q[1] * a + q[4] * b + q[7] * d, w = q[2] * a + q[5] * b + q[8] * d;
      const l = Math.hypot(u, v, w) || 1; nor[k] = u / l; nor[k + 1] = v / l; nor[k + 2] = w / l;
    }
    c.copy(mat.userData.base); const hex = c.getHex(), r8 = hex >> 16 & 255, g8 = hex >> 8 & 255, b8 = hex & 255;
    const ro = Math.round(THREE.MathUtils.clamp(mat.roughness, 0, 1) * 255), me = Math.round(THREE.MathUtils.clamp(mat.metalness, 0, 1) * 255);
    for (let i = vo; i < vo + n; i++) { col[i * 3] = r8; col[i * 3 + 1] = g8; col[i * 3 + 2] = b8; rm[i * 2] = ro; rm[i * 2 + 1] = me; }
    const flip = m4.determinant() < 0;                 // aynalanmış dönüşüm: üçgen sırasını çevir (çift yüz ışığı doğru kalsın)
    if (geo.index) {
      const I = geo.index.array, m = geo.index.count;
      for (let t = 0; t + 2 < m; t += 3) { idx[io++] = I[t] + vo; idx[io++] = I[flip ? t + 2 : t + 1] + vo; idx[io++] = I[flip ? t + 1 : t + 2] + vo; }
      for (let t = m - m % 3; t < m; t++) idx[io++] = I[t] + vo;
    } else {
      for (let t = 0; t + 2 < n; t += 3) { idx[io++] = t + vo; idx[io++] = (flip ? t + 2 : t + 1) + vo; idx[io++] = (flip ? t + 1 : t + 2) + vo; }
    }
    vo += n;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('aCol', new THREE.BufferAttribute(col, 3, true));
  g.setAttribute('aRM', new THREE.BufferAttribute(rm, 2, true));
  g.setIndex(new THREE.BufferAttribute(idx.subarray(0, io), 1));
  return g;
}

// root: BUILD çıktısı. Dönüş: aynı kök (yerinde değiştirilir) ya da birleştirme güvenli değilse dokunulmamış kök.
export function birlestir(root, { probes = PROBES } = {}) {
  const nodes = []; root.traverse(o => nodes.push(o));
  const s0 = new Map(nodes.map(o => [o, snap(o)]));
  const noProbe = new Set();                             // denemeYok: anim'i çağrılmaz, bütün altı korunur
  for (const n of nodes) if (n.userData.denemeYok && !noProbe.has(n)) n.traverse(o => noProbe.add(o));
  if (noProbe.has(root)) return root;
  const anims = nodes.filter(o => o.userData.anim && !noProbe.has(o));
  const dyn = new Set(nodes.filter(o => o !== root && (noProbe.has(o) || KEEP.some(k => o.userData[k] !== undefined))));
  if (anims.length) {
    let ok = 0;
    for (const st of probes) {
      try { for (const o of anims) o.userData.anim(st.th, st); ok++; } catch { /* bu durum desteklenmiyor: kalanlarla devam */ }
      for (const o of nodes) if (o !== root && !dyn.has(o) && differs(s0.get(o), snap(o))) dyn.add(o);
    }
    for (const o of nodes) restore(o, s0.get(o));
    if (!ok) return root;                                // anim hiçbir durumda çalışmadı: eski davranış (birleştirme yok)
  }
  root.updateMatrixWorld(true);
  // korunacaklar: kök, hareketli düğümler, birleştirilemeyen çizilebilirler ve bunların ataları
  const keep = new Set([root]);
  for (const o of nodes) {
    const hard = dyn.has(o) || (renderable(o) && !mergeable(o)) || (!renderable(o) && !o.isGroup && o.type !== 'Object3D');
    if (hard) for (let a = o; a && !keep.has(a); a = a.parent) keep.add(a);
  }
  const isFrame = o => o === root || dyn.has(o);
  const buckets = new Map(), invs = new Map(), mats = new Map();
  for (const o of nodes) {
    if (keep.has(o) || !mergeable(o)) continue;
    let f = o.parent; while (!isFrame(f)) f = f.parent;
    if (!invs.has(f)) invs.set(f, f.matrixWorld.clone().invert());
    const sig = matSig(o.material), key = f.uuid + '|' + sig;
    if (!buckets.has(key)) buckets.set(key, { f, sig, list: [] });
    buckets.get(key).list.push({ geo: o.geometry, m4: new THREE.Matrix4().multiplyMatrices(invs.get(f), o.matrixWorld), mat: o.material });
    if (!mats.has(sig)) mats.set(sig, vcMaterial(o.material));
  }
  // ağacı buda: korunmayan çocuklar çıkar; korunan bir kardeşten önce gelenlerin yerine boş tutucu
  for (const k of keep) {
    const ch = k.children; let last = -1;
    ch.forEach((c, i) => { if (keep.has(c)) last = i; });
    const out = [];
    ch.forEach((c, i) => {
      if (keep.has(c)) { out.push(c); return; }
      c.parent = null;
      if (i < last) { const t = new THREE.Object3D(); t.matrixAutoUpdate = false; t.parent = k; t.userData.tutucu = true; out.push(t); }
    });
    k.children = out;
  }
  for (const { f, sig, list } of buckets.values()) {
    const m = new THREE.Mesh(bake(list), mats.get(sig)); m.name = 'birlesik';
    f.add(m);
  }
  root.userData.birlesti = { dyn: dyn.size, frames: new Set([...buckets.values()].map(b => b.f)).size };
  return root;
}
