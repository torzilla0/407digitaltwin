#!/usr/bin/env python3
"""Otomatik kontrol (Faz 0.2). Tek komut, metin rapor; sorun varsa çıkış kodu 1.

Kullanım:  python3 tools/check.py              # tam kontrol (≈ 2 dk; Node ≈ 10 sn + tarayıcı)
           python3 tools/check.py --guncelle   # tam kontrol + beyaz listeyi (tools/check_beyaz.json) şimdiki duruma göre yeniden yaz
           python3 tools/check.py --hizli      # yalnız Node bölümü (tarayıcısız, ≈ 15 sn)
Ortam: PORT (varsayılan 8765; yalnız bu port kullanılır), CHROME, THREE_DIR (yoksa node_modules/three).
Çıkış kodu: 0 = TEMİZ, 1 = en az bir HATA (uyarılar çıkış kodunu değiştirmez).

BEYAZ LİSTE (--guncelle) — ANA AJAN İÇİN:
  check_beyaz.json, bugün bilinen ve kabul edilmiş temas/çakışmaları ("a|b": ortak voksel sayısı) ve o anki parça
  listesini tutar. Yeni parça eklendiğinde (ya da bir parçanın şekli/yeri bilerek değiştirildiğinde):
    1. python3 tools/check.py  → yeni parçanın temasları yalnız "uyarı" olarak listelenir; eski parçalar arasındaki
       yeni/büyüyen çakışmalar "HATA" olur.
    2. Uyarı/hataları gözden geçir: gerçek iç içe geçme mi (düzelt), yoksa bilinen bağlantı mı (cıvata, flanş, hortum ucu)?
    3. Kabul edilecekse ana ajan:  python3 tools/check.py --guncelle   → liste ve parça listesi yeniden yazılır;
       check_beyaz.json değişiklikle birlikte commit edilir. Alt ajanlar --guncelle ÇALIŞTIRMAZ (birleştirmede çakışır).
  --guncelle istisna/NaN/konsol hatalarını ve çizim çağrısı bütçesini gizlemez; yalnız çakışma karşılaştırmasını sıfırlar.

Bölümler:
 a) Her parça oluşuyor mu: istisna, NaN, boş parça; anim'ler birkaç durumda (krank açıları, S.steer ±1, S.vites P…4, S.rpm, S.vgt,
    S.kapi kapalı/yarım/açık) hatasız ve NaN'sız; birlestir.js aynı köşe sayısını koruyor mu.  (tools/check_build.mjs)
 b) Sayfa konsol hatası / sayfa hatası olmadan açılıyor mu; temel etkileşimler (dokun, patlat, çalıştır, direksiyon,
    vites, kaporta, renkler, akışlar, tur, ölç) hata üretiyor mu.
 c) Çakışma: her parçanın hacmi 8 mm vokselle örneklenir (kapalı meshlerde X ışını paritesi). İki parçanın iç/dolu
    voksel kesişimi beyaz listeye (tools/check_beyaz.json) göre karşılaştırılır; yalnız YENİ ya da belirgin BÜYÜYEN
    çakışmalar raporlanır. Beyaz listede olmayan (yeni eklenmiş) parçaların çakışmaları yalnız uyarıdır.
 d) Sayılar: parça, mesh, köşe, çizim çağrısı ve üçgen (kaput önü, kaporta kapalı/açık), kare süresi, yükleme süresi.
    Kaput önü (kaportasız) çizim çağrısı 400'ü geçerse hata (performans bütçesi).
"""
import os, sys, json, subprocess, time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BEYAZ = ROOT / 'tools/check_beyaz.json'
PORT = os.environ.get('PORT', '8765')
GUNCELLE = '--guncelle' in sys.argv
HIZLI = '--hizli' in sys.argv
CALL_BUDGET = 400
NEW_MIN, NEW_WARN, GROW_K, GROW_ADD = 40, 8, 2.0, 40       # voksel (8 mm³ = 0,5 cm³): yeni ≥40 hata, 8–39 uyarı; büyüme > 2×+40 hata

fails, warns, out = [], [], []
def say(s=''): out.append(s); print(s, flush=True)
def fmt(n): return f'{n:,}'.replace(',', '.')
t_all = time.time()

# ---------------- a) + c) Node ----------------
say('== a) parça oluşturma, anim, birleştirme (Node)')
nm = ROOT / 'node_modules'
if not nm.exists() and Path('/root/atlas_tools/node_modules').exists():
    nm.symlink_to('/root/atlas_tools/node_modules')
try:
    r = subprocess.run(['node', '--max-old-space-size=3000', str(ROOT / 'tools/check_build.mjs'), str(ROOT)], capture_output=True, text=True, timeout=240)
    node = json.loads(r.stdout.strip().splitlines()[-1])
except Exception as e:
    say(f'  HATA: Node bölümü çalışmadı: {e}\n{(r.stderr if "r" in dir() else "")[-1500:]}')
    sys.exit(1)
for e in node['errors']:
    fails.append(f"parça {e['id']}: {e['kind']} — {e['msg']}")
    say(f"  HATA {e['id']}: {e['kind']} — {e['msg']}")
say(f"  {node['built']}/{node['parts']} parça oluştu · {len(node['errors'])} hata · mesh {node['meshes']} → birleşince {node['meshesMerged']} · "
    f"köşe {fmt(node['verts'])} · üçgen {fmt(node['tris'])} · {node['totalMs'] / 1000:.1f} sn")

say('== c) çakışmalar (8 mm voksel, beyaz listeye göre)')
pairs = node['pairs']
known_parts = None
if GUNCELLE or not BEYAZ.exists():
    ids = sorted(json.load(open(ROOT / 'parts.json'))['parcalar'], key=lambda p: p['id'])
    json.dump({'aciklama': 'tools/check.py bilinen çakışmalar: "a|b": ortak voksel sayısı (8 mm). Yeniden üret: python3 tools/check.py --guncelle',
               'H': node['H'], 'parcalar': [p['id'] for p in ids if not p.get('gizli')], 'ciftler': dict(sorted(pairs.items()))},
              open(BEYAZ, 'w'), ensure_ascii=False, indent=0)
    say(f"  beyaz liste {'güncellendi' if GUNCELLE else 'yoktu, oluşturuldu'}: {len(pairs)} bilinen temas/çakışma → {BEYAZ.relative_to(ROOT)}")
else:
    base = json.load(open(BEYAZ)); bp = base['ciftler']; known_parts = set(base.get('parcalar', []))
    new, grow, gone = [], [], [k for k in bp if k not in pairs]
    for k, n in sorted(pairs.items(), key=lambda x: -x[1]):
        a, b = k.split('|')
        fresh = known_parts and (a not in known_parts or b not in known_parts)
        if k not in bp:
            if n >= NEW_MIN and not fresh: new.append((k, n)); fails.append(f'yeni çakışma {k} ({n} voksel)')
            elif n >= NEW_WARN: warns.append(f"yeni {'parça ' if fresh else ''}teması {k} ({n} voksel)")
        elif n > bp[k] * GROW_K + GROW_ADD:
            grow.append((k, bp[k], n)); fails.append(f'çakışma büyüdü {k} ({bp[k]} → {n} voksel)')
    for k, n in new: say(f'  HATA yeni çakışma: {k.replace("|", " ↔ ")} · {n} voksel ≈ {n * node["H"] ** 3 * 1e6:.1f} cm³')
    for k, a, b in grow: say(f'  HATA büyüyen çakışma: {k.replace("|", " ↔ ")} · {a} → {b} voksel')
    say(f'  {len(pairs)} temas/çakışma çifti · beyaz listede {len(bp)} · yeni {len(new)} · büyüyen {len(grow)} · kaybolan {len(gone)}'
        + (f' ({", ".join(gone[:6])}{"…" if len(gone) > 6 else ""})' if gone else ''))
    if new or grow: say('  Kabul edilecekse: python3 tools/check.py --guncelle')

# ---------------- b) + d) tarayıcı ----------------
browser = {}
if not HIZLI:
    say(f'== b) sayfa ve etkileşim (port {PORT})')
    from playwright.sync_api import sync_playwright
    THREE = os.environ.get('THREE_DIR') or str(ROOT / 'node_modules/three')
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', PORT, '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    SMOKE = """async () => {
      const a = window.__atlas, S = a.S, r = a.renderer, steps = [];
      const step = (ad, f) => { try { f(); steps.push([ad, null]); } catch (e) { steps.push([ad, String(e && e.stack || e).split('\\n').slice(0, 2).join(' | ')]); } };
      const draw = () => { a.controls.update(); r.render(a.scene, a.camera); };
      r.setAnimationLoop(null);
      step('dokun', () => { const c = r.domElement.getBoundingClientRect(); a.pick(c.left + c.width / 2, c.top + c.height * 0.52); draw(); });
      step('bilgi', () => { a.showInfo(a.byId.pistonlar || a.entries[0].p, true); a.flyNow?.(); draw(); });
      step('xray', () => { document.getElementById('bXray').click(); draw(); document.getElementById('bXray').click(); draw(); });
      step('renkler', () => { document.getElementById('bColor').click(); draw(); document.getElementById('bColor').click(); draw(); });
      step('kaporta', () => { document.getElementById('bBody').click(); draw(); document.getElementById('bBody').click(); draw(); });
      step('patlat', () => { S.exp = 1; a.pose(); draw(); S.exp = 0; a.pose(); draw(); });
      step('çalıştır', () => { for (const th of [0, 1.7, 3.3, 5.1, 7.9]) { S.th = th; a.pose(); draw(); } });
      step('direksiyon', () => { for (const s of [-1, 1, 0]) { S.steer = s; a.pose(); draw(); } });
      step('vites', () => { for (let i = 0; i < 8; i++) { document.getElementById('bVites').click(); a.pose(); draw(); } a.vitesSec?.('P'); });
      step('sistem çipi', () => { const b = document.querySelector('#chips button[data-s="krank"]'); b && b.click(); draw(); document.querySelector('#chips button[data-s=""]')?.click(); });
      step('akışlar', () => { a.akisAc(true); for (const d of a.akis.defs) a.akis.show(d.id, true); a.renderAkis(); a.akis.tick(0.1); draw(); a.akisAc(false); });
      step('tur', () => { a.kart.goster('krank'); a.kart.turBaslat(); a.kart.turGit(1); a.kart.turDur(); a.kart.goster(null); });
      step('kaput önü', () => { document.getElementById('bFront').click(); a.flyNow?.(); draw(); });
      step('ölç', () => { const b = document.getElementById('bOlc'); if (!b) return; b.click();
        const c = r.domElement.getBoundingClientRect(); a.pick(c.left + c.width / 2, c.top + c.height * 0.5); a.pick(c.left + c.width * 0.45, c.top + c.height * 0.55); draw(); b.click(); });
      step('liste', () => { document.getElementById('bList').click(); document.getElementById('bList').click(); });
      // ---- [G2-A] şanzıman içi / vites adımları ----
      // ---- [/G2-A] ----
      //
      //
      //
      // ---- [G2-B] ders adımları ----
      // ---- [/G2-B] ----
      //
      //
      //
      // ---- [G2-C] devir / eğri adımları ----
      // ---- [/G2-C] ----
      //
      //
      //
      // ---- [G2-D2] işlem adımları ----
      // ---- [/G2-D2] ----
      return steps; }"""
    MEAS = """async () => {
      const a = window.__atlas, r = a.renderer, gl = r.getContext(), S = a.S, res = {};
      r.setAnimationLoop(null);
      document.querySelector('[data-close=info]')?.click();
      Object.assign(S, { sel: null, focus: null, xray: true, sysColor: false, exp: 0, th: 0.35, steer: 0, vites: 'P', rpm: 800, ders: null });
      a.camera.clearViewOffset(); a.camera.position.set(0.15, 1.38, 1.3); a.controls.target.set(0, 0.6, 0.14); a.controls.update(); a.camera.updateProjectionMatrix();
      const meas = (name) => { r.render(a.scene, a.camera); const calls = r.info.render.calls, tris = r.info.render.triangles, ts = [];
        for (let i = 0; i < 9; i++) { const t = performance.now(); r.render(a.scene, a.camera); gl.finish(); ts.push(performance.now() - t); }
        ts.sort((x, y) => x - y); res[name] = { calls, tris, ms: +ts[4].toFixed(1) }; };
      const body = S.body;
      S.body = false; a.applyLook(); a.pose(); meas('govdesiz');
      S.body = true; a.applyLook(); meas('govdeli');
      S.body = body; a.applyLook();
      let meshes = 0, verts = 0, nodes = 0; a.scene.traverse(o => { nodes++; if (o.isMesh) { meshes++; verts += o.geometry.attributes.position.count * (o.count || 1); } });
      Object.assign(res, { parts: a.entries.length, meshes, verts, nodes, pickables: a.pickables?.length });
      return res; }"""
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path=os.environ.get('CHROME') or ('/usr/bin/google-chrome' if Path('/usr/bin/google-chrome').exists() else None),
                                  args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
            ctx = b.new_context(viewport={'width': 1280, 'height': 820}, device_scale_factor=1)
            def route(rq):
                u = rq.request.url
                if 'cdn.jsdelivr.net/npm/three@0.170.0/' in u:
                    return rq.fulfill(path=THREE + '/' + u.split('three@0.170.0/')[1], headers={'content-type': 'text/javascript'})
                if 'fonts.g' in u: return rq.abort()
                return rq.continue_()
            ctx.route('**/*', route)
            pg = ctx.new_page(); errs = []
            def on_console(m):
                if m.type != 'error': return
                url = (m.location or {}).get('url', '')
                if 'fonts.g' in url or ('ERR_FAILED' in m.text and not url.startswith(f'http://127.0.0.1:{PORT}')): return
                errs.append(f'konsol: {m.text[:300]}' + (f' ({url.rsplit("/", 1)[-1]}:{(m.location or {}).get("lineNumber")})' if url else ''))
            pg.on('console', on_console)
            pg.on('pageerror', lambda e: errs.append(f'sayfa hatası: {str(e)[:300]}'))
            pg.on('requestfailed', lambda rq: None if 'fonts.g' in rq.url else errs.append(f'yüklenemedi: {rq.url}'))
            # yakalanmamış hata olursa 90 sn beklemeden bırak (modül değerlendirme hatası window 'error' olayı üretir)
            pg.add_init_script("addEventListener('error', () => { window.__yukHata = 1; }); addEventListener('unhandledrejection', () => { window.__yukHata = 1; });")
            t0 = time.time(); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); load = None
            try:
                pg.wait_for_function('window.__atlas || window.__yukHata', timeout=90000)
                if not pg.evaluate('!!window.__atlas'): pg.wait_for_function('window.__atlas', timeout=4000)
                load = time.time() - t0
            except Exception: pass
            if load is None: errs.append(f'window.__atlas gelmedi (sayfa açılmadı, {time.time() - t0:.0f} sn)')
            if load is not None:
                pg.wait_for_timeout(700)
                n0 = len(errs)
                say(f'  yükleme {load:.1f} sn · açılışta {n0} hata')
                steps = pg.evaluate(SMOKE); pg.wait_for_timeout(300)
                bad = [(s, e) for s, e in steps if e]
                for s, e in bad: errs.append(f'etkileşim "{s}": {e}')
                say(f"  etkileşim: {len(steps) - len(bad)}/{len(steps)} adım hatasız ({', '.join(s for s, _ in steps)})")
                browser = pg.evaluate(MEAS); browser['load'] = round(load, 1)
            for e in errs: fails.append(e); say(f'  HATA {e}')
            b.close()
    finally:
        srv.terminate()
    if browser:
        say('== d) sayılar')
        g0, g1 = browser['govdesiz'], browser['govdeli']
        say(f"  parça {browser['parts']} · sahnede mesh {browser['meshes']} · köşe {fmt(browser['verts'])} · düğüm {browser['nodes']} · seçilebilir mesh {browser['pickables']}")
        say(f"  kaput önü, kaportasız: {g0['calls']} çizim çağrısı · {fmt(g0['tris'])} üçgen · {g0['ms']} ms/kare")
        say(f"  kaput önü, kaportalı : {g1['calls']} çizim çağrısı · {fmt(g1['tris'])} üçgen · {g1['ms']} ms/kare")
        say(f"  yükleme {browser['load']} sn (yazılım GPU'su; tablette farklı)")
        if g0['calls'] > CALL_BUDGET: fails.append(f"çizim çağrısı bütçesi aşıldı: {g0['calls']} > {CALL_BUDGET}"); say(f"  HATA çizim çağrısı {g0['calls']} > {CALL_BUDGET}")

say('')
for w in warns[:20]: say(f'  uyarı: {w}')
if len(warns) > 20: say(f'  … {len(warns) - 20} uyarı daha')
say(f"SONUÇ: {'TEMİZ' if not fails else f'{len(fails)} SORUN'} · {time.time() - t_all:.0f} sn")
sys.exit(1 if fails else 0)
