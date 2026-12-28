// [U2] Arayüzden kaldırıldı; yalnız adres parametresiyle yüklenir: index.html?foto=1 (yeni fotoğrafla karşılaştırma için).
// Faz F (gece D3-A) — araç fotoğrafıyla karşılaştırma: "📷 Fotoğraf" düğmesi kamerayı fotoğrafla aynı bakışa uçurur,
// kaportayı ve kaputu açar, kullanıcının aracının fotoğrafını tuvalin üstüne yarı saydam bindirir (saydamlık kaydırıcısı, kapat).
// Fotoğraf tuvale "contain" ile sığar; tuval oranı fotoğraftan farklıysa (tablet dikey 820×1180) dikey görüş açısı (fov), fotoğrafın
// kapladığı alan eşleşen fov'u görecek şekilde büyütülür → örtüşme her ekranda aynı kalır. Kaplama dokunuşları geçirir (pointer-events: none).
// Kamera değerleri docs/foto_gozlemleri.md "Sonuç (gece D3)" bölümünde: Playwright + Pillow ile 7 yer işaretine en küçük kareler uydurması.
// app.js'e dokunmadan kancalarla bağlanır: init(api) — api = window.__atlas + yardımcılar. Video ajanı için: window.__atlas.foto.
const FOTO = 'docs/arac_foto/motor_bolmesi_on_ust.jpg';
const ORAN = 932 / 699;                                                   // fotoğrafın en/boy oranı
const POZ = { kamera: [0.189, 1.639, 1.026], hedef: [-0.025, 0.747, 0.251], fov: 55.2 };   // araç çerçevesi (m), dikey fov (°)

export function init(api) {
  const { THREE, camera, controls, S, hooks, $ } = api, canvas = api.canvas || api.renderer.domElement;
  const css = document.createElement('style');
  css.textContent = `
#bFoto{white-space:nowrap}
.foto-kat{position:fixed;pointer-events:none;z-index:2;opacity:.5;background:center/contain no-repeat;transition:opacity .15s}
.foto-kat[hidden],.foto-pano[hidden]{display:none}
.foto-pano{position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:6;display:flex;align-items:center;gap:10px;background:var(--panel);
  border:1px solid var(--acc);border-radius:999px;padding:6px 8px 6px 14px;color:var(--ink);font-size:14px;white-space:nowrap}
.foto-pano input{width:140px;accent-color:var(--acc)}
.foto-pano output{min-width:3.2em;font-variant-numeric:tabular-nums;text-align:right}
.foto-pano button{border-radius:999px;padding:4px 12px}
@media (max-width:720px){.foto-pano{top:auto;bottom:calc(var(--dock-h,110px) + 22px);font-size:13px}.foto-pano input{width:110px}}`;
  document.head.appendChild(css);

  // düğme: alt kontrol satırına, durum yazısından önce (olcum.js gibi)
  const btn = document.createElement('button');
  btn.id = 'bFoto'; btn.type = 'button'; btn.textContent = '📷 Fotoğraf';
  btn.title = 'Aracın fotoğrafıyla aynı açıdan karşılaştır'; btn.setAttribute('aria-pressed', 'false');
  const ctrl = document.querySelector('.ctrl'), stat = $('stat');
  if (ctrl) { if (stat && stat.parentNode === ctrl) ctrl.insertBefore(btn, stat); else ctrl.appendChild(btn); }

  const kat = document.createElement('div'); kat.className = 'foto-kat'; kat.hidden = true; kat.setAttribute('aria-hidden', 'true');
  kat.style.backgroundImage = `url("${FOTO}")`; document.body.appendChild(kat);
  const pano = document.createElement('div'); pano.className = 'foto-pano'; pano.hidden = true;
  pano.innerHTML = `<span>Fotoğraf</span><input type="range" min="0" max="100" step="1" value="50" aria-label="Fotoğraf saydamlığı">`
    + `<output>%50</output><button type="button" data-foto="kapat">✕ Kapat</button>`;
  document.body.appendChild(pano);
  const kay = pano.querySelector('input'), yaz = pano.querySelector('output');

  let acik = false, onceki = null;                                         // onceki: açmadan önceki fov ve kaporta durumu
  // fotoğrafın tuvalde kapladığı dikdörtgen (contain) ve ona göre dikey fov
  function yerlestir() {
    const r = canvas.getBoundingClientRect(), W = r.width || innerWidth, H = r.height || innerHeight;
    let w = W, h = W / ORAN; if (h > H) { h = H; w = H * ORAN; }
    Object.assign(kat.style, { left: `${r.left + (W - w) / 2}px`, top: `${r.top + (H - h) / 2}px`, width: `${w}px`, height: `${h}px` });
    if (!acik) return;
    const t = Math.tan(THREE.MathUtils.degToRad(POZ.fov) / 2) * (H / h);   // fotoğraf yüksekliği h, tuval H: aynı açı h'ye düşsün
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(t)); camera.updateProjectionMatrix();
  }
  function opaklik(v) {
    const n = Math.max(0, Math.min(100, Math.round(v)));
    kay.value = n; yaz.textContent = `%${n}`; kat.style.opacity = String(n / 100);
  }
  function ac(o = 50) {
    if (o > 0 && o <= 1) o *= 100;                                    // 0–1 kesir de kabul (0.5 → %50)
    if (!acik) {
      onceki = { fov: camera.fov, body: S.body };
      acik = true;
      api.closeInfo?.();
      $('help')?.classList.remove('show'); if (api.nav?.dar) api.nav.kapat();   // [U2] eski #list yerine sol menü
      api.frame?.();
      if (!S.body) { S.body = true; }   // tarayıcıda hatırlanmaz (LS'ye yazılmaz)
      api.kapi?.ac('kaput', 1);
      api.applyLook();
      api.startFly(new THREE.Vector3(...POZ.kamera), new THREE.Vector3(...POZ.hedef));
    }
    opaklik(o);
    kat.hidden = false; pano.hidden = false;
    btn.classList.add('on'); btn.setAttribute('aria-pressed', 'true');
    yerlestir();
  }
  function kapat() {
    if (!acik) return;
    acik = false; kat.hidden = true; pano.hidden = true;
    btn.classList.remove('on'); btn.setAttribute('aria-pressed', 'false');
    if (onceki) {
      camera.fov = onceki.fov; camera.updateProjectionMatrix();
      if (!onceki.body) { S.body = false; api.applyLook(); }
    }
    onceki = null;
  }
  btn.addEventListener('click', () => (acik ? kapat() : ac()));
  kay.addEventListener('input', () => opaklik(+kay.value));
  pano.querySelector('[data-foto=kapat]').addEventListener('click', kapat);
  addEventListener('resize', () => requestAnimationFrame(yerlestir));
  new ResizeObserver(() => yerlestir()).observe(canvas);
  // bilgi/liste paneli açılınca app.js görüntüyü kaydırır (setViewOffset): örtüşme bozulur, kaplamayı kapat
  hooks.info?.push(() => { if (acik) kapat(); });
  yerlestir();

  api.foto = { ac, kapat, poz: POZ, get acik() { return acik; } };       // test/video: __atlas.foto.ac(60)
}
