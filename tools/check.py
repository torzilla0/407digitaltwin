#!/usr/bin/env python3
"""Otomatik kontrol (Faz 0.2). Tek komut, metin rapor; sorun varsa çıkış kodu 1.

Kullanım:  python3 tools/check.py              # tam kontrol (≈ 3–4 dk; Node ≈ 10 sn + tarayıcı)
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
 b) Sayfa konsol hatası / sayfa hatası olmadan açılıyor mu; temel etkileşimler (giriş ekranı, dokun, patlat, çalıştır,
    direksiyon (yalnız model), vites, kaporta, Görünüm menüsü, akışlar, tur, sıfırla, katlanır alt çubuk, bağlama göre
    Vites / Devir; ikinci gece: şanzıman içi, dersler, devir, işlemler — toplam 25) hata üretiyor mu.
    U2 sonrası arayüzde olmaması gerekenler (Kaput önü, Ölç, Fotoğraf, Direksiyon kaydırıcısı) da denetlenir.
 c) Çakışma: her parçanın hacmi 8 mm vokselle örneklenir (kapalı meshlerde X ışını paritesi). İki parçanın iç/dolu
    voksel kesişimi beyaz listeye (tools/check_beyaz.json) göre karşılaştırılır; yalnız YENİ ya da belirgin BÜYÜYEN
    çakışmalar raporlanır. Beyaz listede olmayan (yeni eklenmiş) parçaların çakışmaları yalnız uyarıdır.
 d) Sayılar: parça, mesh, köşe, çizim çağrısı ve üçgen (başlangıç kamerası, kaporta kapalı/açık), kare süresi, yükleme süresi.
    Başlangıç kamerasında (kaportasız) çizim çağrısı 400'ü geçerse hata (performans bütçesi).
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
      const astep = async (ad, f) => { try { await f(); steps.push([ad, null]); } catch (e) { steps.push([ad, String(e && e.stack || e).split('\\n').slice(0, 2).join(' | ')]); } };
      const draw = () => { a.controls.update(); r.render(a.scene, a.camera); };
      const bekle = async (f, ms = 8000) => { const t = performance.now(); while (!f()) { if (performance.now() - t > ms) return false; await new Promise(z => setTimeout(z, 50)); } return true; };
      const kare = () => new Promise(z => requestAnimationFrame(() => requestAnimationFrame(() => z())));
      const gorunur = el => !!el && el.getClientRects().length > 0;   // gizli ata (display:none, hidden) dahil
      r.setAnimationLoop(null);
      // ---- [U2] giriş ekranı: kartlar doğru yeri açıyor mu, "Bir daha gösterme", başlıktan geri açma ----
      await astep('giriş', async () => { const g = a.giris, el = document.getElementById('giris'); if (!g) throw new Error('__atlas.giris yok');
        if (el.hidden) throw new Error('ilk açılışta giriş ekranı görünmüyor');
        if (!await bekle(() => a.harita && a.rehber && a.dersler && a.islemler)) throw new Error('harita / rehber / dersler / işlemler hazır olmadı');
        el.querySelector('[data-gr=kapat]').click(); if (!el.hidden) throw new Error('"Doğrudan modele geç" kapatmadı');
        document.querySelector('.top .title').click(); if (el.hidden) throw new Error('başlığa dokununca giriş ekranı açılmadı');
        el.querySelector('[data-g=harita]').click(); if (!el.hidden || !await bekle(() => a.harita.acik)) throw new Error('Sistem haritası kartı haritayı açmadı');
        if (a.nav.durum.acik) throw new Error('geniş ekranda harita kartından sonra sol menü açık kaldı');
        a.harita.kapat();
        for (const [k, t] of [['ders', 'ders'], ['rehber', 'belirti'], ['islem', 'islem']]) {
          g.ac(); el.querySelector(`[data-g=${k}]`).click();
          if (!el.hidden || !await bekle(() => a.rehber.durum.acik && a.rehber.durum.sekme === t)) throw new Error(`${k} kartı Rehber > ${t} açmadı: ` + JSON.stringify(a.rehber.durum));
          a.rehber.kapat(); }
        g.ac(); el.querySelector('[data-g=kesif]').click(); if (!el.hidden || !a.nav.durum.acik) throw new Error('Motoru keşfet sol menüyü açmadı');
        g.ac(); const cb = document.getElementById('grGizle'); cb.click(); if (localStorage.getItem('atlas407.giris.gizle') !== 'true') throw new Error('Bir daha gösterme kaydedilmedi');
        cb.click(); if (localStorage.getItem('atlas407.giris.gizle') !== 'false') throw new Error('Bir daha gösterme kaldırılamadı');
        g.kapat(); if (!el.hidden) throw new Error('giris.kapat() kapatmadı'); draw(); });
      // ---- [/U2] ----
      step('dokun', () => { const c = r.domElement.getBoundingClientRect(); a.pick(c.left + c.width / 2, c.top + c.height * 0.52); draw(); });
      step('bilgi', () => { a.showInfo(a.byId.pistonlar || a.entries[0].p, true); a.flyNow?.(); draw(); });
      step('xray', () => { document.getElementById('bXray').click(); draw(); document.getElementById('bXray').click(); draw(); });
      step('görünüm menüsü', () => { const gb = document.getElementById('bGorunum'), gm = document.getElementById('gmMenu'), x0 = S.xray, c0 = S.sysColor, b0 = S.body;
        gb.click(); if (gm.hidden || !gorunur(document.getElementById('bColor'))) throw new Error('Görünüm menüsü açılmadı');
        document.getElementById('bColor').click(); draw(); if (S.sysColor === c0) throw new Error('Sistem renkleri değişmedi');
        document.getElementById('bColor').click(); document.getElementById('bXray').click(); draw(); if (S.xray === x0) throw new Error('X-ray değişmedi');
        document.getElementById('bXray').click(); document.getElementById('gmKaporta').click(); draw(); if (S.body === b0) throw new Error('Kaporta değişmedi');
        document.getElementById('gmKaporta').click(); draw(); if (S.body !== b0 || S.xray !== x0 || S.sysColor !== c0) throw new Error('menü durumu geri dönmedi');
        document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); if (!gm.hidden) throw new Error('dışarı dokununca menü kapanmadı');
        gb.click(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); if (!gm.hidden) throw new Error('Esc menüyü kapatmadı'); });
      step('kaporta', () => { const n = a.nav, b0 = S.body; n.goster('kaporta'); draw(); if (!S.body) throw new Error('Gövde gözü kaportayı açmadı');
        n.gizle('kat:govde'); draw(); if (S.body) throw new Error('Gövde gözü kaportayı kapatmadı'); if (b0) n.goster('kaporta'); });
      step('patlat', () => { S.exp = 1; a.pose(); draw(); S.exp = 0; a.pose(); draw(); });
      step('çalıştır', () => { for (const th of [0, 1.7, 3.3, 5.1, 7.9]) { S.th = th; a.pose(); draw(); } });
      step('direksiyon (model)', () => { for (const s of [-1, 1, 0]) { S.steer = s; a.pose(); draw(); } });   // [U2] kaydırıcı yok; tekerlek animasyonu modelde kalıyor
      step('vites', () => { for (let i = 0; i < 8; i++) { document.getElementById('bVites').click(); a.pose(); draw(); } a.vitesSec?.('P'); });
      step('menü sistem', () => { const n = a.nav; n.ac(); const b = document.querySelector('#nav [data-sys="krank"]'); if (!b) throw new Error('menüde krank sistemi yok');
        b.click(); draw(); if (S.focus !== 'krank') throw new Error('sistem satırı odaklamadı: ' + S.focus);
        document.querySelector('#nav [data-nv="odaksiz"]').click(); if (S.focus) throw new Error('Tüm sistemler odağı kaldırmadı'); });
      step('akışlar', () => { a.akisAc(true); for (const d of a.akis.defs) a.akis.show(d.id, true); a.renderAkis(); a.akis.tick(0.1); draw(); a.akisAc(false); });
      step('tur', () => { a.kart.goster('krank'); a.kart.turBaslat(); a.kart.turGit(1); a.kart.turDur(); a.kart.goster(null); });
      step('sıfırla', () => { a.camera.position.set(1.2, 0.9, -0.8); a.controls.target.set(0.1, 0.5, 0); a.controls.update();
        document.getElementById('bReset').click(); a.flyNow?.(); draw();
        const p = a.camera.position, t = a.controls.target;
        if (p.distanceTo(new a.THREE.Vector3(0.15, 1.38, 1.3)) > 1e-3 || t.distanceTo(new a.THREE.Vector3(0, 0.6, 0.14)) > 1e-3) throw new Error('Görünümü sıfırla başlangıç kamerasına dönmedi'); });
      step('kaldırılanlar', () => { for (const id of ['bFront', 'bOlc', 'bFoto', 'rSteer']) if (document.getElementById(id)) throw new Error(`arayüzde kalmamalı: #${id}`);
        const sira = [...document.querySelector('.top .tools').children].map(e => e.id).join(',');
        if (sira !== 'bHarita,bRehber,gorunum,bReset,bHelp') throw new Error('üst çubuk sırası: ' + sira);
        if (a.akis.carpan !== 0.4) throw new Error('akış hız çarpanı: ' + a.akis.carpan); });
      await astep('alt çubuk', async () => { const ac = document.getElementById('bAltAc'), dh = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dock-h'));
        await kare(); const h0 = dh();
        document.getElementById('bKatla').click(); await kare(); const h1 = dh();
        if (!a.alt.katli || gorunur(document.getElementById('bRun')) || !gorunur(ac)) throw new Error('alt çubuk katlanmadı');
        if (!(h1 < h0 && h1 <= 70)) throw new Error(`--dock-h katlanınca küçülmedi: ${h0} → ${h1}`);
        if (localStorage.getItem('atlas407.alt.katli') !== 'true') throw new Error('katlı durum kaydedilmedi');
        ac.click(); await kare(); if (a.alt.katli || !gorunur(document.getElementById('bRun')) || gorunur(ac)) throw new Error('simge alt çubuğu geri açmadı');
        if (localStorage.getItem('atlas407.alt.katli') !== 'false') throw new Error('açık durum kaydedilmedi');
        a.showInfo(a.byId.pistonlar); if (a.alt.katli) throw new Error('geniş ekranda bilgi paneli alt çubuğu katlamamalı'); a.closeInfo(); draw(); });
      step('vites bağlam', () => { const bV = document.getElementById('bVites'), g = () => (a.arayuz.guncelle(), gorunur(bV));
        a.closeInfo(); S.focus = null; a.applyLook(); if (g()) throw new Error('vites düğmesi varsayılan görünür');
        for (const id of ['sanziman', 'konvertor', 'akslar', 'viteskolu', 'viteskonsolu', 'secicikol']) { if (!a.byId[id]) continue; a.showInfo(a.byId[id]); if (!g()) throw new Error('vites düğmesi görünmedi: ' + id); }
        a.showInfo(a.byId.pistonlar); if (g()) throw new Error('pistonlar seçiliyken vites düğmesi görünür');
        a.closeInfo(); S.focus = 'aktarma'; a.applyLook(); if (!g()) throw new Error('aktarma odaktayken vites düğmesi görünmedi');
        S.focus = null; a.applyLook(); if (g()) throw new Error('odak kalkınca vites düğmesi kaldı'); draw(); });
      step('devir bağlam', () => { const dv = document.querySelector('.ctrl label.dv'), bE = document.getElementById('bEgri'), bR = document.getElementById('bRun');
        if (S.run) bR.click(); a.arayuz.guncelle(); if (gorunur(dv) || gorunur(bE)) throw new Error('Devir / Eğriler Çalıştır kapalıyken görünür');
        bR.click(); if (!S.run || !gorunur(dv) || !gorunur(bE)) throw new Error('Çalıştır açılınca Devir / Eğriler görünmedi');
        a.devir.egriler(true); bR.click(); if (S.run || gorunur(dv) || !document.getElementById('egri').hidden) throw new Error('Çalıştır kapanınca Devir / eğri kartı kaldı');
        S.ders = { id: 'deneme' }; a.arayuz.guncelle(); if (!gorunur(dv)) throw new Error('ders oynarken Devir görünmedi');
        S.ders = null; a.arayuz.guncelle(); a.pose(); draw(); });
      step('menü görünürlük', () => { const n = a.nav, vis = id => a.byId[id]._e.obj.visible;
        const q = document.getElementById('nvAra'); q.value = '0375'; q.dispatchEvent(new Event('input', { bubbles: true }));
        if (!document.querySelector('#nav [data-p="turbo"]')) throw new Error('PSA no ile aramada turbo bulunamadı');
        q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true }));
        n.sistem('hava'); const tb = document.querySelector('#nav [data-p="turbo"]'); if (!tb) throw new Error('hava sistemi açılınca turbo satırı yok');
        tb.click(); if (S.sel?.id !== 'turbo') throw new Error('menüden parça seçilemedi'); n.sistem(null);
        document.querySelector('#info [data-iv="izole"]').click(); draw();
        if (a.entries.some(e => e.obj.visible && e.p.id !== 'turbo') || !vis('turbo')) throw new Error('Sadece bunu göster: başka parça görünür');
        document.querySelector('#info [data-iv="tumu"]').click(); draw(); if (S.izole || !vis('pistonlar')) throw new Error('Tümünü göster çalışmadı');
        document.querySelector('#nav [data-goz="sistem:krank"]').click(); draw();
        if (a.entries.some(e => e.p.sistem === 'krank' && e.obj.visible)) throw new Error('sistem gözü krank parçalarını gizlemedi');
        if (n.gizliler().length !== a.entries.filter(e => e.p.sistem === 'krank' && !e.p.gizli).length) throw new Error('gizli sayısı yanlış: ' + n.gizliler().length);
        n.goster('sistem:krank'); n.gizle('parca:krank'); draw(); if (vis('krank') || !vis('pistonlar')) throw new Error('parça:krank yalnız krank milini gizlemeli');
        n.parca('krank'); if (!vis('krank')) throw new Error('menüden seçilen gizli parça görünmedi');
        n.tumu(); a.closeInfo(); n.kapat(); draw(); });
      // ---- [G2-A] şanzıman içi / vites adımları ----
      const vt = a.vites, IC = ['konvertor', 'sanzimanpompasi', 'debriyajlar', 'planetsetleri', 'frenler', 'valfgovdesi', 'aradisli', 'diferansiyel'];
      const ekrana = (id) => { const b = new a.THREE.Box3().setFromObject(a.byId[id]._e.obj), c = b.getCenter(new a.THREE.Vector3());
        a.camera.updateMatrixWorld(); const v = c.clone().project(a.camera), rc = r.domElement.getBoundingClientRect();
        return [rc.left + (v.x + 1) / 2 * rc.width, rc.top + (1 - v.y) / 2 * rc.height, c]; };
      const onden = (id) => { const c = new a.THREE.Box3().setFromObject(a.byId[id]._e.obj).getCenter(new a.THREE.Vector3());
        a.camera.position.set(c.x + 0.04, c.y + 0.06, c.z + 0.34); a.controls.target.copy(c); a.controls.update(); a.camera.updateProjectionMatrix(); };
      step('vites iç görünüm', () => { if (!vt) throw new Error('__atlas.vites yok');
        a.showInfo(a.byId.sanziman); vt.ic(true); onden('sanziman'); draw();
        if (!a.byId.planetsetleri._e.obj.visible) throw new Error('iç görünümde planet setleri gizli');
        for (const v of ['P', 'R', 'N', 'D', '1', '2', '3', '4']) { vt.sec(v); for (const th of [0.4, 2.1]) { S.th = th; a.pose(); draw(); } }
        const d = vt.durum; if (!(Math.abs(d.oran - 0.7197) < 0.01) || d.kapali.join() !== 'E,C') throw new Error('4. vites durumu yanlış: ' + JSON.stringify(d));
        document.getElementById('bXray').click(); draw(); document.getElementById('bColor').click(); draw();
        document.getElementById('bColor').click(); document.getElementById('bXray').click(); draw(); });
      step('vites kabuktan seçim', () => {
        a.showInfo(a.byId.sanziman); vt.ic(true); onden('valfgovdesi'); a.applyLook(); draw();
        let [x, y] = ekrana('valfgovdesi'); a.pick(x, y);
        if (a.S.sel?.id !== 'valfgovdesi') throw new Error('seçili kabuğun arkasındaki valf gövdesi seçilemedi: ' + a.S.sel?.id);
        a.closeInfo(); vt.ic(true); S.focus = 'aktarma'; a.applyLook(); draw(); [x, y] = ekrana('valfgovdesi'); a.pick(x, y);
        if (a.S.sel?.id !== 'valfgovdesi') throw new Error('kabuk (seçili değil) arkasındaki valf gövdesi seçilemedi: ' + a.S.sel?.id);
        S.focus = null; a.showInfo(a.byId.planetsetleri); vt.ic(false); draw();
        if (a.byId.planetsetleri._e.obj.visible) throw new Error('iç görünüm kapanınca planet setleri görünür kaldı');
        a.showInfo(a.byId.frenler); if (!a.byId.frenler._e.obj.visible) throw new Error('listeden seçilen iç parça görünmüyor'); draw(); });
      step('vites otomatik geçiş', () => { const run = S.run; vt.otomatik(true);
        if (S.vites !== 'D' || S.vitesD !== '1' || !vt.durum.otomatik) throw new Error('otomatik gösterim başlamadı: ' + JSON.stringify(vt.durum));
        for (const th of [0.3, 1.1]) { S.th = th; a.pose(); draw(); }
        vt.otomatik(false); if (S.run !== run) document.getElementById('bRun').click();
        vt.sec('P'); vt.ic(false); a.closeInfo(); S.th = 0.35; a.pose(); draw(); });
      // ---- [/G2-A] ----
      //
      //
      //
      // ---- [G2-B] ders adımları ----
      step('dersler', () => { const d = a.dersler; if (!d) throw new Error('__atlas.dersler yok');
        for (const L of d.D.dersler) { d.ac(L.id); const k = Math.max(0, L.adimlar.findIndex(x => x.kesit));   // her ders uçtan uca; çizim ders başına bir kez (kesitli adımda)
          for (let i = 0; i < L.adimlar.length; i++) { d.git(i); d.ilerle(0.4); d.zaman(2); if (i === k) draw(); } }
        d.oynat(true); for (let i = 0; i < 4; i++) d.ilerle(30); d.oynat(false);
        const bos = () => { const k = d.durum; return !k.id && !k.clipMesh && !k.localClip && !k.kaplama && !S.ders && !r.clippingPlanes.length; };
        d.ac('dortzaman'); d.git(1); a.rehber.ac('belirti'); if (!bos()) throw new Error('sekme değişince ders/kesit kaldı ' + JSON.stringify(d.durum));
        d.ac('fap'); d.git(1); a.rehber.kapat(); if (!bos()) throw new Error('panel kapanınca ders/kesit kaldı ' + JSON.stringify(d.durum));
        d.ac('vgt'); d.git(2); d.kapat(); if (!bos()) throw new Error('ders bitince ders/kesit kaldı ' + JSON.stringify(d.durum));
        a.rehber.kapat(); draw(); });
      // ---- [/G2-B] ----
      //
      //
      //
      // ---- [G2-C] devir / eğri adımları ----
      step('devir', () => { const d = a.devir; if (!d) throw new Error('__atlas.devir yok (devir.js yüklenmedi)');
        const rDv = document.getElementById('rDevir'); if (!rDv) throw new Error('Devir kaydırıcısı yok');
        for (const n of [800, 2000, 4000, 4500]) { d.ayarla(n); draw(); if (S.rpm !== n || +rDv.value !== n) throw new Error(`ayarla(${n}) → S.rpm ${S.rpm}, kaydırıcı ${rDv.value}`); }
        if (!S.ders && S.vgt !== 1) throw new Error(`4500 dev/dk'da S.vgt ${S.vgt} (1 beklenir)`);
        const v2 = d.deger(2000), v4 = d.deger(4000);
        if (Math.abs(v2.tork - 320) > 0.01 || Math.abs(v2.guc - 67.0) > 0.1 || Math.abs(v4.guc - 100) > 0.5) throw new Error('eğri değerleri: ' + JSON.stringify([v2, v4]));
        rDv.value = 3000; rDv.dispatchEvent(new Event('input', { bubbles: true })); if (S.rpm !== 3000) throw new Error('kaydırıcı → S.rpm: ' + S.rpm);
        rDv.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); if (S.rpm !== 800 || S.vgt !== 0) throw new Error('çift dokunuş → 800: ' + S.rpm);
        d.egriler(true); draw();
        const svg = document.querySelector('#egri svg[data-pano=tork]'), yol = svg.querySelector('.eg-cizgi');
        const L = yol.getTotalLength(); let top = null;                       // çizilen tork eğrisinin tepesi 2000 dev/dk'da mı
        for (let i = 0; i <= 400; i++) { const p = yol.getPointAtLength(L * i / 400); if (!top || p.y < top.y) top = p; }
        const vb = svg.viewBox.baseVal, rr = svg.getBoundingClientRect();
        const ax = rr.left + top.x / vb.width * rr.width, ay = rr.top + top.y / vb.height * rr.height;
        svg.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: ax, clientY: ay, pointerId: 7 }));
        svg.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: ax, clientY: ay, pointerId: 7 }));
        if (Math.abs(S.rpm - 2000) > 50) throw new Error(`grafikte tork tepesine dokunuş → ${S.rpm} dev/dk (2000 beklenir)`);
        S.run = true; for (const n of [800, 4500]) { d.ayarla(n); a.akis.tick(0.05); a.pose(); draw(); }
        if (!/gösterim 1\\/\\d+ hız/.test(document.getElementById('stat').textContent)) throw new Error('durum satırında gösterim hızı yok');
        S.run = false; d.egriler(false); d.ayarla(800); a.pose(); });
      // ---- [/G2-C] ----
      //
      //
      //
      // ---- [G2-D2] işlem adımları ----
      step('işlemler', () => { const I = a.islemler; if (!I) throw new Error('__atlas.islemler yok');
        const D0 = I.D; let L = D0.islemler.filter(x => (x.adimlar || []).length);
        if (!L.length) { I.yukle({ uyari: 'test', kaynaklar: {}, islemler: [{ id: 't', ad: 'Test', adimlar: [            // gerçek işlem yoksa küçük deneme verisi
          { baslik: 'a', metin: 'b', hareket: [{ parca: 'motorkapagi', vektor: [0, 0.2, 0] }], isaret: [{ ad: 'x', parca: 'kayis' }], tork: { deger: null } },
          { baslik: 'c', metin: 'd', hareket: [{ parca: 'kapaklar', aci: [0, 0, 20] }], gizle: ['motorkapagi'], anim: { th: [0, 360], sure: 1 }, alt: { 'test.kanal': 1 } }] }] });
          L = I.D.islemler; }
        const P = id => a.byId[id]._e.obj.position.clone(), Q = id => a.byId[id]._e.obj.quaternion.clone();
        const ids = [...new Set(L.flatMap(x => x.adimlar.flatMap(s => (s.hareket || []).map(h => h.parca))))].filter(id => a.byId[id]?._e);
        const p0 = {}, q0 = {}; for (const id of ids) { p0[id] = P(id); q0[id] = Q(id); }
        for (const X of L) { I.ac(X.id); draw();                                                // her işlem uçtan uca, geri ve otomatik
          for (let i = 0; i < X.adimlar.length; i++) { I.git(i); I.ilerle(0.3); I.bitirGecis(); I.ilerle(0.05); }
          draw(); for (let i = X.adimlar.length - 1; i >= 0; i--) { I.git(i); I.bitirGecis(); }
          I.oynat(true); for (let k = 0; k < X.adimlar.length + 2; k++) I.ilerle(20); I.oynat(false); I.kapat(); }
        for (const id of ids) if (P(id).distanceTo(p0[id]) > 1e-6 || Q(id).angleTo(q0[id]) > 1e-5) throw new Error('işlem bitince parça yerine dönmedi: ' + id);
        if (a.S.islem) throw new Error('işlem bitince S.islem kaldı');
        if (document.querySelector('.is-etiket')) throw new Error('işlem bitince işaret yazısı kaldı');
        if (D0 !== I.D) I.yukle(D0);
        a.rehber.kapat(); draw(); });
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
        say(f"  başlangıç kamerası, kaportasız: {g0['calls']} çizim çağrısı · {fmt(g0['tris'])} üçgen · {g0['ms']} ms/kare")
        say(f"  başlangıç kamerası, kaportalı : {g1['calls']} çizim çağrısı · {fmt(g1['tris'])} üçgen · {g1['ms']} ms/kare")
        say(f"  yükleme {browser['load']} sn (yazılım GPU'su; tablette farklı)")
        if g0['calls'] > CALL_BUDGET: fails.append(f"çizim çağrısı bütçesi aşıldı: {g0['calls']} > {CALL_BUDGET}"); say(f"  HATA çizim çağrısı {g0['calls']} > {CALL_BUDGET}")

say('')
for w in warns[:20]: say(f'  uyarı: {w}')
if len(warns) > 20: say(f'  … {len(warns) - 20} uyarı daha')
say(f"SONUÇ: {'TEMİZ' if not fails else f'{len(fails)} SORUN'} · {time.time() - t_all:.0f} sn")
sys.exit(1 if fails else 0)
