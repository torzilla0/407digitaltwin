// Ölçüm aracı (Faz 2.5 / C5): "Ölç" açıkken parçaya dokun → 1. nokta, tekrar dokun → 2. nokta, çizgi ve "123 mm".
// Üçüncü dokunuş yeni ölçüme başlar (boşluğa dokunmak ölçümü siler); "Ölç" kapanınca ölçüm silinir ve dokunuş yine
// parça seçer. Noktalar dokunulan parçaya bağlıdır: patlatma/çalıştırmada parçayla birlikte gider, mesafe güncellenir.
// Çizgi X-ray hayaletlerinin üstünde çizilir. app.js'e dokunmadan kancalarla bağlanır: init(api) — api = window.__atlas + yardımcılar.
export function init(api) {
  const { THREE, scene, camera, hooks, $ } = api, canvas = api.canvas || api.renderer.domElement;
  const css = document.createElement('style');
  css.textContent = `
#bOlc{white-space:nowrap}
.olc-etiket{position:fixed;left:0;top:0;transform:translate(-50%,-140%);pointer-events:none;background:var(--panel);border:1px solid var(--acc);
  color:var(--ink);border-radius:10px;padding:3px 10px;font-size:15px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;z-index:5}
.olc-etiket[hidden],.olc-ipucu[hidden]{display:none}
.olc-ipucu{position:fixed;left:50%;top:84px;transform:translateX(-50%);color:var(--ink);font-size:14px;background:var(--panel);border:1px solid var(--acc);
  border-radius:999px;padding:6px 14px;pointer-events:none;white-space:nowrap;z-index:5}
@media (max-width:720px){.olc-ipucu{top:auto;bottom:calc(var(--dock-h,110px) + 22px);white-space:normal;width:86%;text-align:center}}`;
  document.head.appendChild(css);

  // düğme: alt çubuktaki kontrol satırına, vites düğmesinin yanına (üstteki araç satırı dar ekranda kalabalık)
  const btn = document.createElement('button');
  btn.id = 'bOlc'; btn.type = 'button'; btn.textContent = '📏 Ölç';
  btn.title = 'İki noktaya dokunarak mesafe ölç (mm)'; btn.setAttribute('aria-pressed', 'false');
  const ctrl = document.querySelector('.ctrl'), stat = $('stat');
  if (stat && stat.parentNode === ctrl) ctrl.insertBefore(btn, stat); else ctrl.appendChild(btn);
  const etiket = document.createElement('div'); etiket.className = 'olc-etiket'; etiket.hidden = true; document.body.appendChild(etiket);
  const ipucu = document.createElement('div'); ipucu.className = 'olc-ipucu'; ipucu.hidden = true; ipucu.setAttribute('aria-live', 'polite'); document.body.appendChild(ipucu);

  // 3D işaretler: her zaman üstte (derinlik testi yok), ekranda sabit boyda kalsın diye her karede ölçeklenir
  const mat = new THREE.MeshBasicMaterial({ color: 0xff6b4a, depthTest: false, depthWrite: false, transparent: true, opacity: 0.95 });
  const matIc = new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, depthWrite: false, transparent: true });
  const grp = new THREE.Group(); grp.name = 'olcum'; grp.visible = false; scene.add(grp);
  const sphere = new THREE.SphereGeometry(1, 16, 12), rod = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true);
  const uc = [0, 1].map(() => { const m = new THREE.Mesh(sphere, mat), ic = new THREE.Mesh(sphere, matIc); ic.scale.setScalar(0.45); ic.renderOrder = 1001; m.add(ic); m.renderOrder = 1000; m.visible = false; grp.add(m); return m; });
  const cizgi = new THREE.Mesh(rod, mat); cizgi.renderOrder = 999; cizgi.visible = false; grp.add(cizgi);
  for (const o of [...uc, cizgi]) o.raycast = () => {};             // dokunmada seçilmesin

  // P[i] = { w: dünya konumu, o: dokunulan mesh, l: o'nun yerel çerçevesinde nokta }
  let acik = false, P = [], sonMm = null;
  const Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), mid = new THREE.Vector3();
  const mm = () => Math.round(P[0].w.distanceTo(P[1].w) * 1000);
  const mmYaz = n => `${n.toLocaleString('tr-TR')} mm`;
  function metin() {
    ipucu.textContent = !P.length ? 'Ölç: ilk noktaya dokun' : P.length === 1 ? 'Şimdi ikinci noktaya dokun'
      : `${mmYaz(mm())} · yeni ölçüm için tekrar dokun`;
    if (P.length === 2) etiket.textContent = mmYaz(mm());
  }
  function yaz() {
    ipucu.hidden = !acik;
    uc.forEach((m, i) => { m.visible = !!P[i]; });
    cizgi.visible = P.length === 2; grp.visible = acik && P.length > 0;
    etiket.hidden = P.length !== 2;
    sonMm = P.length === 2 ? mm() : null;
    metin(); tick();
  }
  function ac(on) {
    acik = on; P = [];
    btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', String(on));
    if (on) api.closeInfo?.();
    yaz();
  }
  btn.addEventListener('click', () => ac(!acik));

  // her karede: noktaları parçalarıyla taşı, işaretleri ekranda ~sabit boyda tut, etiketi orta noktanın ekrandaki yerine koy
  function tick() {
    if (!acik || !P.length) return;
    for (const p of P) if (p.o.parent) { p.o.updateWorldMatrix(true, false); p.w.copy(p.l).applyMatrix4(p.o.matrixWorld); }
    const px = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) / Math.max(1, canvas.clientHeight);   // 1 piksel / uzaklık
    for (let i = 0; i < P.length; i++) { uc[i].position.copy(P[i].w); uc[i].scale.setScalar(camera.position.distanceTo(P[i].w) * px * 7); }
    if (P.length < 2) return;
    const n = mm(); if (n !== sonMm) { sonMm = n; metin(); }
    mid.copy(P[0].w).add(P[1].w).multiplyScalar(0.5);
    const d = v.copy(P[1].w).sub(P[0].w), L = d.length();
    cizgi.position.copy(mid); if (L > 1e-9) cizgi.quaternion.setFromUnitVectors(Y, d.normalize());
    cizgi.scale.set(camera.position.distanceTo(mid) * px * 2.2, Math.max(L, 1e-6), camera.position.distanceTo(mid) * px * 2.2);
    camera.updateMatrixWorld(); v.copy(mid).project(camera);
    const r = canvas.getBoundingClientRect(), on = v.z < 1 && Math.abs(v.x) < 1.2 && Math.abs(v.y) < 1.2;
    etiket.hidden = !on;
    if (on) { etiket.style.left = `${r.left + (v.x + 1) / 2 * r.width}px`; etiket.style.top = `${r.top + (1 - v.y) / 2 * r.height}px`; }
  }
  hooks.tick.push(tick);

  // dokunuş: Ölç açıkken seçim yapılmaz; noktayı görünen geometriden al (hit.point)
  hooks.pick.unshift((hit) => {
    if (!acik) return false;
    if (!hit) {                                                        // boşluğa dokunuş
      if (P.length === 2) { P = []; yaz(); }                           // bitmiş ölçümü sil
      else ipucu.textContent = P.length ? 'İkinci nokta için bir parçanın üstüne dokun' : 'Bir parçanın üstüne dokun';
      return true;
    }
    if (P.length >= 2) P = [];
    const o = hit.object; o.updateWorldMatrix(true, false);
    P.push({ w: hit.point.clone(), o, l: o.worldToLocal(hit.point.clone()) });
    yaz();
    return true;
  });

  api.olcum = { ac, get acik() { return acik; }, get noktalar() { return P.map(p => p.w.toArray()); }, get mm() { return P.length === 2 ? mm() : null; } };
}
