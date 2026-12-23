#!/usr/bin/env python3
"""Her parçanın motor çerçevesindeki sınır kutusunu çıkarır → docs/yerlesim.json ve docs/yerlesim.md
Yeni parça yerleştirirken çakışma kontrolü için. Kullanım: CHROME=... THREE_DIR=... python3 tools/layout.py"""
import os, sys, json, subprocess, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
THREE = os.environ.get('THREE_DIR', 'node_modules/three')
PORT = str(int(os.environ.get('PORT', '8765')) + 1)   # paralel çalışma: shoot2'nin PORT'unun bir fazlası
srv = subprocess.Popen([sys.executable, '-m', 'http.server', PORT, '--bind', '127.0.0.1'], cwd=ROOT,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
JS = """() => {
  const a = window.__atlas, T = a.THREE, out = [];
  a.S.exp = 0; a.pose();
  for (const e of a.entries) {
    const vis = e.obj.visible; e.obj.visible = true;
    const b = new T.Box3().setFromObject(e.obj); e.obj.visible = vis;
    const m = e.obj.parent.position;                      // motor grubu (araç çerçevesinde)
    const r = v => Math.round(v * 1000) / 1000;
    out.push({ id: e.p.id, ad: e.p.ad, sistem: e.p.sistem, guven: e.p.guven,
      min: [r(b.min.x - m.x), r(b.min.y - m.y), r(b.min.z - m.z)], max: [r(b.max.x - m.x), r(b.max.y - m.y), r(b.max.z - m.z)] });
  }
  return out;
}"""
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None,
                              args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = b.new_context(viewport={'width': 800, 'height': 600})
        def route(r):
            u = r.request.url
            if 'cdn.jsdelivr.net/npm/three@0.170.0/' in u:
                return r.fulfill(path=THREE + '/' + u.split('three@0.170.0/')[1], headers={'content-type': 'text/javascript'})
            if 'fonts.g' in u:
                return r.abort()
            return r.continue_()
        ctx.route('**/*', route)
        pg = ctx.new_page(); pg.goto(f'http://127.0.0.1:{PORT}/index.html')
        pg.wait_for_function('window.__atlas', timeout=60000)
        boxes = pg.evaluate(JS)
        b.close()
finally:
    srv.terminate()
(ROOT / 'docs').mkdir(exist_ok=True)
json.dump(boxes, open(ROOT / 'docs/yerlesim.json', 'w'), ensure_ascii=False, indent=1)
f = lambda v: ' / '.join(f'{x:+.3f}' for x in v)
lines = ['# Parça yerleşimi (sınır kutuları)', '',
         'Motor çerçevesi, metre: orijin krank ekseni ortası; +X şanzıman tarafı, +Y yukarı, +Z aracın önü. '
         'Patlatma 0, krank açısı 0,35 rad. `tools/layout.py` ile üretildi; yeni parça eklerken çakışma kontrolü için kullan.', '',
         '| Parça | id | Sistem | Güven | min (x / y / z) | max (x / y / z) |', '|---|---|---|---|---|---|']
for e in boxes:
    lines.append(f"| {e['ad']} | `{e['id']}` | {e['sistem']} | {e['guven']} | {f(e['min'])} | {f(e['max'])} |")
open(ROOT / 'docs/yerlesim.md', 'w').write('\n'.join(lines) + '\n')
print(len(boxes), 'parça yazıldı')
