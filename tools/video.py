#!/usr/bin/env python3
"""Faz 6.1 demo videosu: sayfa saati adım adım ilerletilerek kare kare çekim (ekran kaydı değil).

Yöntem
- Playwright `page.clock.install()` sayfa yüklenmeden kurulur; yükleme bitince saat durdurulur (`pause_at`) ve her karede
  `run_for(ms)` ile tam kare süresi kadar ilerletilir (performance.now, Date, setTimeout sahte saatte).
- Sahte saat rAF'yi 16 ms ızgarasında (62,5 Hz) çağırıyor; tam 60/30 fps için uygulamanın döngüsü durdurulur
  (`renderer.setAnimationLoop(null)`) ve döngü gövdesi (Çalıştır'da krank açısı, akis.tick, hooks.tick, çizim) burada her kare
  dt = 1/FPS ile çağrılır. CSS animasyonları (harita parlaması) Web Animations API ile aynı sanal saate bağlanır.
- Sahne düzeni yalnız bu betikte (page.evaluate); uygulama dosyalarına dokunulmaz. Kamera kendi anahtar karelerimizle,
  yumuşak (smootherstep) geçişlerle sürülür; uygulamanın 450 ms'lik uçuşu kullanılmaz.
- Yazılım GPU'sunda (swiftshader) MSAA kare başına ~5 kat pahalı: kenar yumuşatma kapalı, bunun yerine DSF (cihaz piksel oranı,
  DSF > 1 verilirse büyük çekilip ffmpeg'de 1280×720'ye lanczos ile küçültülür (süper örnekleme; 1,5'te kare ~2 kat yavaş).

Kullanım: PORT=8871 THREE_DIR=node_modules/three CHROME=/usr/bin/google-chrome python3 tools/video.py
Ortam: FPS (60), DSF (1), KAREDIR (ara kareler), ORNEK=n (her n. kareyi çek: hızlı deneme), SON (sn, erken dur),
       CIKTI (docs/medya), CRF (26). Çıktı: <CIKTI>/demo.mp4 ve demo.gif. Senaryo: seslendirme taslağı (repoda tutulmuyor).
"""
import os, sys, subprocess, time, shutil, pathlib
from playwright.sync_api import sync_playwright

SITE = pathlib.Path(__file__).resolve().parents[1]
THREE = os.environ.get('THREE_DIR', str(SITE / 'node_modules/three'))
PORT = os.environ.get('PORT', '8871')
FPS = int(os.environ.get('FPS', '60'))
DSF = float(os.environ.get('DSF', '1'))
ORNEK = int(os.environ.get('ORNEK', '1'))
KAREDIR = pathlib.Path(os.environ.get('KAREDIR', '/tmp/atlas_video_kareler'))
CIKTI = pathlib.Path(os.environ.get('CIKTI', str(SITE / 'docs/medya')))
CRF = os.environ.get('CRF', '26')
FFMPEG = os.environ.get('FFMPEG', shutil.which('ffmpeg') or '/usr/local/bin/ffmpeg')
W, H = 1280, 720

# (ad, başlangıç sn, bitiş sn) — seslendirme senaryosu tablosuyla aynı
SAHNELER = [
    ('Açılış: fotoğraftan 3D modele', 0.0, 4.0),
    ('X-ray: turbo', 4.0, 8.0),
    ('Patlatma', 8.0, 12.0),
    ('Çalıştır: krank ve supaplar', 12.0, 16.5),
    ('Akış: hava', 16.5, 20.0),
    ('Sistem akış haritası', 20.0, 23.5),
    ('Belirti rehberi: turbo basmıyor', 23.5, 28.0),
    ('Kaporta: kapılar ve bagaj', 28.0, 32.5),
    ('Kapanış', 32.5, 36.0),
]
SURE = float(os.environ.get('SON', SAHNELER[-1][2]))
GIF = (7.0, 15.6)   # X-ray (turbo) sonu + patlatma + Çalıştır (8,6 sn)

# ---- sayfa içi yönetmen: olaylar, sürekli değerler, kamera, döngü gövdesi ----
YONETMEN = r'''
(() => {
  const a = window.__atlas, { S, THREE, camera, controls, renderer, scene } = a;
  const $ = id => document.getElementById(id);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * k * (k * (k * 6 - 15) + 10);   // smootherstep
  const seg = (t, t0, t1) => ease((t - t0) / (t1 - t0));
  const tikla = sel => document.querySelector(sel)?.click();
  const merkez = ids => { const b = new THREE.Box3(); for (const id of ids) { const p = a.byId[id]; if (p?._e) b.expandByObject(p._e.obj); } return b.getCenter(V(0, 0, 0)); };

  // ek sistem: odak dışında da opak kalsın (Çalıştır sahnesinde krank + supap birlikte)
  let ek = null;
  a.hooks.look.push(() => {
    if (!ek || S.sel) return;
    for (const e of a.entries) {
      if (!ek.has(e.p.sistem) || !e.obj.visible) continue;
      for (const m of e.mats) { const sh = m.userData.shell, tr = sh > 0;
        if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
        m.opacity = tr ? sh : 1; m.depthWrite = !tr; m.forceSinglePass = false; }
    }
  });

  // başlangıç: ipucu gizli, kaporta açık, fotoğraf %100 (kamera fotoğrafın bakışında)
  $('hint').style.display = 'none';
  a.nav?.kapat();                                   // sol menü videoda kapalı (geniş ekranda varsayılan açık)
  S.body = true; a.applyLook();
  a.foto.ac(100); a.flyNow();
  const kat = document.querySelector('.foto-kat'); if (kat) kat.style.transition = 'none';
  const P = a.foto.poz, fotoFov = camera.fov;
  const POZ = { p: V(...P.kamera), q: V(...P.hedef), f: fotoFov };

  // başlık (kapanış)
  const bas = document.createElement('div');
  bas.style.cssText = 'position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:20;text-align:center;opacity:0;' +
    'background:rgba(12,14,18,.78);border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:14px 30px;pointer-events:none;' +
    'font-family:Barlow,system-ui,sans-serif;color:#eef2f6;white-space:nowrap';
  bas.innerHTML = '<div style="font-size:34px;font-weight:600;letter-spacing:.3px">Peugeot 407 2.0 HDi · dijital ikiz</div>' +
    '<div style="font-size:21px;margin-top:6px;color:#ff8a6a">torzilla0.github.io/407digitaltwin</div>';
  document.body.appendChild(bas);

  // kamera anahtar kareleri (araç çerçevesi, m)
  const cT = merkez(['turbo']);
  const dT = POZ.p.clone().sub(cT).normalize();
  const rotY = (v, deg) => v.clone().applyAxisAngle(V(0, 1, 0), deg * Math.PI / 180);
  const cK = V(-0.08, 0.6, 0.16);                                          // krank + silindirler + supaplar
  const cR = merkez(['egrvakum', 'turbogiris', 'ichortum', 'turbo', 'debimetre', 'egrvalf']);
  const cA = V(0.0, 0.45, -1.4);                                          // aracın ortası
  const K = [
    { t: 0.0, p: POZ.p, q: POZ.q, f: POZ.f },
    { t: 3.1, p: POZ.p, q: POZ.q, f: POZ.f },
    { t: 5.2, p: cT.clone().addScaledVector(rotY(dT, -12), 0.95), q: cT, f: 40 },
    { t: 7.9, p: cT.clone().addScaledVector(rotY(dT, 14), 0.9), q: cT, f: 40 },
    { t: 9.2, p: V(1.55, 1.45, 1.75), q: V(-0.05, 0.42, -0.25), f: 40 },
    { t: 11.9, p: V(1.95, 1.35, 1.15), q: V(-0.05, 0.42, -0.25), f: 40 },
    { t: 13.0, p: cK.clone().add(V(0.42, 0.22, 0.95)), q: cK, f: 40 },
    { t: 16.4, p: cK.clone().add(V(0.12, 0.30, 1.02)), q: cK, f: 40 },
    { t: 17.6, p: V(0.85, 1.35, 1.35), q: V(-0.05, 0.6, 0.05), f: 40 },
    { t: 20.0, p: V(0.55, 1.42, 1.5), q: V(-0.05, 0.6, 0.05), f: 40 },
    { t: 23.3, p: cR.clone().add(V(-0.55, 0.95, 0.95)), q: cR, f: 40 },
    { t: 27.9, p: cR.clone().add(V(-0.2, 1.0, 1.1)), q: cR, f: 40 },
    { t: 29.5, p: cA.clone().add(V(4.5, 1.9, 4.1)), q: cA, f: 40 },
    { t: 32.5, p: cA.clone().add(V(5.3, 1.8, 3.0)), q: cA, f: 40 },
    { t: 36.5, p: cA.clone().add(V(5.9, 1.75, 1.6)), q: cA, f: 40 },
  ];
  function kamera(t) {
    let i = 0; while (i < K.length - 2 && t >= K[i + 1].t) i++;
    const k0 = K[i], k1 = K[i + 1], e = seg(t, k0.t, k1.t);
    camera.position.lerpVectors(k0.p, k1.p, e); controls.target.lerpVectors(k0.q, k1.q, e);
    const f = k0.f + (k1.f - k0.f) * e;
    if (Math.abs(camera.fov - f) > 1e-6) { camera.fov = f; camera.updateProjectionMatrix(); }
  }

  // olaylar (sn): bir kez, sırayla
  const olay = [
    [3.1, () => { a.foto.kapat(); }],
    [4.2, () => { S.body = false; a.showInfo(a.byId.turbo); }],
    [8.0, () => { a.closeInfo(); }],
    [12.0, () => { ek = new Set(['supap']); a.odakla('krank'); }],
    [12.4, () => { $('bRun').click(); }],
    [16.5, () => { ek = null; a.odakla('hava'); a.akis.show('hava'); a.akisAc(true); a.renderAkis(); }],
    [20.0, () => { a.harita.odak('turbin'); }],
    [23.4, () => { a.harita.kapat(); $('bRun').click(); a.akis.show('hava', false); a.akisAc(false); a.odakla(null); }],
    [23.5, () => { a.rehber.belirti('turbo'); }],
    [28.0, () => { a.rehber.kapat(); a.nav.goster('kaporta'); }],
    [29.0, () => { a.kapi.hepsi(true); }],
    [30.9, () => { a.kapi.hepsi(false); }],
  ];
  let oi = 0;

  // görüntü kaydırma (açık panel): uygulama anında kaydırır, burada yumuşatılır
  let off = 0;
  function istenenKayma() {
    const info = $('info'), rp = document.querySelector('.rh-panel, #rehber, [class*="rh-pan"]');
    if (info.classList.contains('show')) return info.getBoundingClientRect().width / 2;
    const v = camera.view;                                                  // rehber paneli kendi kaydırmasını yazar (kaydir)
    if (v && v.enabled) return v.offsetX;
    return 0;
  }
  // CSS animasyonları (harita parlaması) sanal saate bağlı
  const anims = new WeakMap();
  function cssSaat(now) {
    for (const an of document.getAnimations()) {
      if (!anims.has(an)) { anims.set(an, now - (an.currentTime || 0)); an.pause(); }
      an.currentTime = now - anims.get(an);
    }
  }

  let son = 0;
  window.__vid = {
    K, olay,
    kare(i, fps, ciz) {
      const t = i / fps, dt = 1 / fps, now = t * 1000;
      while (oi < olay.length && olay[oi][0] <= t + 1e-9) olay[oi++][1]();
      // sürekli değerler
      if (t <= 3.1) a.foto.ac((100 - 100 * seg(t, 0.8, 2.9)) / 100);      // 0–1 kesir: %100 → %0
      if (t >= 8.4 && t <= 12.0) {
        const x = seg(t, 8.6, 10.0) - seg(t, 10.6, 11.8);
        if (Math.abs(x - S.exp) > 1e-6) { S.exp = x; $('rExp').value = x; a.pose(); }
      }
      if (t >= 29.0 && t <= 32.0) {
        const s = 0.75 * Math.sin(2 * Math.PI * (t - 29.0) / 3.0) * Math.sin(Math.PI * Math.min(1, (t - 29.0) / 3.0));
        S.steer = Math.abs(s) < 1e-4 ? 0 : s; if ($('rSteer')) $('rSteer').value = -S.steer; a.pose();   // [U2] kaydırıcı arayüzden kalktı
      }
      bas.style.opacity = String(seg(t, 32.7, 33.4));
      // uygulama döngüsünün gövdesi (app.js setAnimationLoop ile aynı)
      if (S.run) { S.th += dt * Math.PI * 2 * 0.5; a.pose(); }
      a.akis.tick(dt);
      for (const h of a.hooks.tick) h(dt, now);
      kamera(t);
      const hedef = istenenKayma(); off += (hedef - off) * (1 - Math.exp(-dt / 0.12));
      if (Math.abs(off) < 0.5 && hedef === 0) { off = 0; camera.clearViewOffset(); }
      else camera.setViewOffset(innerWidth, innerHeight, off, 0, innerWidth, innerHeight);
      camera.updateProjectionMatrix();
      cssSaat(now);
      if (ciz) { controls.update(); renderer.render(scene, camera); }
      son = t;
      return { t, sel: S.sel?.id ?? null, focus: S.focus, exp: +S.exp.toFixed(2), run: S.run, harita: a.harita.acik, rehber: a.rehber.durum.cur };
    },
  };
})();
'''


def main():
    KAREDIR.mkdir(parents=True, exist_ok=True)
    for f in KAREDIR.glob('k*.jpg'): f.unlink()
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', PORT, '--bind', '127.0.0.1'], cwd=str(SITE),
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None,
                                  args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
            ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=DSF)

            def route(r):
                u = r.request.url
                if 'cdn.jsdelivr.net/npm/three@0.170.0/' in u:
                    return r.fulfill(path=THREE + '/' + u.split('three@0.170.0/')[1], headers={'content-type': 'text/javascript'})
                if 'fonts.g' in u:
                    return r.abort()
                return r.continue_()
            ctx.route('**/*', route)
            pg = ctx.new_page()
            logs = []
            pg.on('console', lambda m: logs.append(f'{m.type}: {m.text}') if 'GPU stall' not in m.text and 'ERR_FAILED' not in m.text else None)
            pg.on('pageerror', lambda e: logs.append(f'PAGEERROR: {e}'))
            # yazılım GPU'sunda MSAA çok pahalı: kenar yumuşatma kapalı, DSF ile süper örnekleme
            pg.add_init_script('''(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){
              if(t==='webgl2'||t==='webgl')o=Object.assign({},o,{antialias:false});return g.call(this,t,o);};})()''')
            pg.clock.install()
            pg.goto(f'http://127.0.0.1:{PORT}/index.html?giris=0&foto=1')   # [U2] giriş ekranı atlanır; fotoğraf katmanı yalnız ?foto=1 ile yüklenir
            pg.wait_for_function('window.__atlas && window.__atlas.foto && window.__atlas.harita && window.__atlas.rehber && window.__atlas.kapi', timeout=120000)
            pg.wait_for_timeout(500)
            pg.clock.pause_at(pg.evaluate('Date.now()') + 1000)
            pg.evaluate('window.__atlas.renderer.setAnimationLoop(null)')
            pg.evaluate(YONETMEN)
            n = int(round(SURE * FPS))
            print(f'{n} kare, {FPS} fps, DSF {DSF}', flush=True)
            t0 = time.time(); ms = 0; cek = 0
            for i in range(n):
                hedef = round((i + 1) * 1000 / FPS)
                if hedef > ms: pg.clock.run_for(hedef - ms); ms = hedef
                ciz = (i % ORNEK == 0)
                d = pg.evaluate(f'window.__vid.kare({i}, {FPS}, {"true" if ciz else "false"})')
                if ciz:
                    pg.screenshot(path=str(KAREDIR / f'k{i:05d}.jpg'), type='jpeg', quality=93)
                    cek += 1
                if i % (FPS * 2) == 0:
                    el = time.time() - t0
                    print(f'  {i}/{n} t={d["t"]:.2f} {d} · {el:.0f} sn', flush=True)
            print(f'çekim bitti: {cek} kare, {time.time() - t0:.0f} sn', flush=True)
            if logs: print('\n'.join(logs[:30]))
            b.close()
    finally:
        srv.terminate()
    if ORNEK != 1:
        return
    CIKTI.mkdir(parents=True, exist_ok=True)
    vf = f'scale={W}:{H}:flags=lanczos,format=yuv420p'
    subprocess.run([FFMPEG, '-y', '-v', 'error', '-framerate', str(FPS), '-i', str(KAREDIR / 'k%05d.jpg'), '-vf', vf,
                    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', CRF, '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
                    '-an', str(CIKTI / 'demo.mp4')], check=True)
    g0, g1 = GIF
    pal = str(KAREDIR / 'palet.png')
    gvf = 'fps=12,scale=640:-1:flags=lanczos'   # 15 fps / 720 px'te 16 MB çıktı; hedef ≤ 8 MB
    subprocess.run([FFMPEG, '-y', '-v', 'error', '-ss', str(g0), '-t', str(g1 - g0), '-i', str(CIKTI / 'demo.mp4'),
                    '-vf', gvf + ',palettegen=max_colors=96:stats_mode=diff', pal], check=True)
    subprocess.run([FFMPEG, '-y', '-v', 'error', '-ss', str(g0), '-t', str(g1 - g0), '-i', str(CIKTI / 'demo.mp4'), '-i', pal,
                    '-lavfi', gvf + ' [x]; [x][1:v] paletteuse=dither=none:diff_mode=rectangle', str(CIKTI / 'demo.gif')], check=True)
    for f in ('demo.mp4', 'demo.gif'):
        print(f, round((CIKTI / f).stat().st_size / 1e6, 2), 'MB')


if __name__ == '__main__':
    main()
