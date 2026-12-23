#!/usr/bin/env python3
"""Atlas testi: yerel sunucu + three.js yerelden (THREE_DIR); ekran görüntüleri shots/ altına.
Kullanım: python3 tools/shoot2.py front krank piston explode portrait"""
import os, sys, subprocess, time, json
from playwright.sync_api import sync_playwright

SITE = str(__import__('pathlib').Path(__file__).resolve().parents[1])
OUT = str(__import__('pathlib').Path(__file__).resolve().parents[1] / 'shots'); os.makedirs(OUT, exist_ok=True)
THREE = os.environ.get('THREE_DIR', 'node_modules/three')  # npm install three@0.170.0
srv = subprocess.Popen([sys.executable, '-m', 'http.server', os.environ.get('PORT', '8765'), '--bind', '127.0.0.1'], cwd=SITE,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
steps = sys.argv[1:] or ['front', 'krank', 'piston', 'explode', 'portrait']
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        def route(r):
            u = r.request.url
            if 'cdn.jsdelivr.net/npm/three@0.170.0/' in u:
                path = THREE + '/' + u.split('three@0.170.0/')[1]
                return r.fulfill(path=path, headers={'content-type': 'text/javascript'})
            if 'fonts.g' in u:
                return r.abort()
            return r.continue_()
        def page(w, h):
            ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1)
            ctx.route('**/*', route)
            pg = ctx.new_page()
            logs = []
            pg.on('console', lambda m: logs.append(f'{m.type}: {m.text}'))
            pg.on('pageerror', lambda e: logs.append(f'PAGEERROR: {e}'))
            pg.goto(f"http://127.0.0.1:{os.environ.get('PORT', '8765')}/index.html")
            pg.wait_for_function('window.__atlas', timeout=60000)
            pg.wait_for_timeout(1200)
            # yazılım GPU'sunda sürekli döngü ekran görüntüsünü yavaşlatır: döngüyü durdur, her çekimde elle çiz
            pg.evaluate('window.__atlas.renderer.setAnimationLoop(null)')
            return pg, logs
        pg, logs = page(1280, 820)
        A = 'window.__atlas'
        RENDER = '(()=>{const a=window.__atlas; a.controls.update(); a.renderer.render(a.scene, a.camera);})()'
        def snap(name):
            pg.wait_for_timeout(150); pg.evaluate(RENDER); pg.wait_for_timeout(100)
            pg.screenshot(path=f'{OUT}/{name}.png'); print('shot', name)
        if 'front' in steps:
            snap('1_front')
        if 'krank' in steps:
            pg.evaluate('document.querySelector(\'#chips button[data-s="krank"]\').click()'); snap('2_krank')
        if 'piston' in steps:
            pg.evaluate(f'{A}.showInfo({A}.byId.pistonlar, true)'); pg.wait_for_timeout(700); snap('3_piston')
        if 'supap' in steps:
            pg.evaluate(f'{A}.S.sel=null; document.querySelector("[data-close=info]")?.click()')
            pg.evaluate('document.querySelector(\'#chips button[data-s="supap"]\').click()')
            pg.evaluate(f'''(()=>{{const a={A}; a.camera.position.set(-0.45,1.05,0.55); a.controls.target.set(-0.08,0.78,0.08); a.controls.update();}})()''')
            snap('4_supap')
        if 'triger' in steps:
            pg.evaluate(f'document.querySelector("[data-close=info]")?.click()')
            pg.evaluate('document.querySelector(\'#chips button[data-s="triger"]\').click()')
            pg.evaluate(f'''(()=>{{const a={A}; a.camera.position.set(-1.15,0.95,0.55); a.controls.target.set(-0.3,0.62,0.06); a.controls.update();}})()''')
            snap('5_triger')
        if 'explode' in steps:
            pg.evaluate(f'document.querySelector("[data-close=info]")?.click()')
            pg.evaluate('document.querySelector(\'#chips button[data-s=""]\').click()')
            pg.evaluate(f'''(()=>{{const a={A}; a.S.exp=1; document.getElementById("rExp").value=1; a.pose();
              a.camera.position.set(0.9,1.3,1.5); a.controls.target.set(-0.08,0.55,0.08); a.controls.update();}})()''')
            snap('6_explode')
        if 'run' in steps:
            pg.evaluate(f'document.querySelector("[data-close=info]")?.click()')
            pg.evaluate('document.querySelector(\'#chips button[data-s="krank"]\').click()')
            pg.evaluate(f'''(()=>{{const a={A}; a.S.exp=0; a.pose(); a.camera.position.set(0.55,0.75,0.75); a.controls.target.set(-0.08,0.55,0.08); a.controls.update();}})()''')
            for i, th in enumerate([0.0, 1.2, 2.4]):
                pg.evaluate(f'{A}.S.th={th}; {A}.pose()'); snap(f'7_run{i}')
        for st in steps:
            if st.startswith('steer:'):   # steer:<-1…1>  (artı = sola); sonraki sys:/part: adımları bu açıyla çekilir
                pg.evaluate(f'(()=>{{const a={A}; a.S.steer={float(st.split(":")[1])}; a.pose();}})()')
                continue
            if st.startswith('sys:'):
                _, sid, cam, tgt, name = st.split(':')
                pg.evaluate('document.querySelector("[data-close=info]")?.click()')
                pg.evaluate(f'document.querySelector(\'#chips button[data-s="{sid}"]\').click()')
                pg.evaluate(f'''(()=>{{const a={A}; a.camera.position.set({cam}); a.controls.target.set({tgt}); a.controls.update();}})()''')
                snap(name)
        for st in steps:
            if st.startswith('part:'):   # part:<id>:<kam>:<hedef>:<ad>  — sadece o parça, düz gri arka plan
                _, pid, cam, tgt, name = st.split(':')
                pg.evaluate('document.querySelector("[data-close=info]")?.click()')
                pg.evaluate(f'''(()=>{{const a={A}; for (const e of a.entries) e.obj.visible = (e.p.id === '{pid}');
                  a.camera.position.set({cam}); a.controls.target.set({tgt}); a.controls.update();}})()''')
                snap(name)
                pg.evaluate(f'''(()=>{{const a={A}; a.applyLook();}})()''')
        if 'video' in steps:
            pg.evaluate('document.querySelector("[data-close=info]")?.click()')
            pg.evaluate('document.querySelector(\'#chips button[data-s=""]\').click()')
            pg.evaluate(f'''(()=>{{const a={A}; a.byId.motorkapagi._e.obj.visible=false;
              a.camera.position.set(0.25,1.55,1.45); a.controls.target.set(0.0,0.62,0.12); a.camera.fov=55; a.camera.updateProjectionMatrix(); a.controls.update();}})()''')
            snap('30_video_karsilastirma')
        if 'tap' in steps:
            pg.evaluate(f'document.querySelector("[data-close=info]")?.click()')
            pg.evaluate('document.querySelector(\'#chips button[data-s=""]\').click()')
            pg.evaluate(f'''(()=>{{const a={A}; a.camera.position.set(0.05,1.42,1.38); a.controls.target.set(-0.06,0.6,0.06); a.controls.update();}})()''')
            pg.wait_for_timeout(300); pg.evaluate(RENDER)
            pg.mouse.click(640, 430); snap('8_tap')
            print('selected', pg.evaluate(f'{A}.S.sel && {A}.S.sel.id'))
        print('\n'.join(logs[:30]))
        if 'portrait' in steps:
            pg.context.close()
            pg2, logs2 = page(820, 1180)
            pg2.evaluate(f'{A}.showInfo({A}.byId.kayis)'); pg2.wait_for_timeout(300); pg2.evaluate(RENDER); pg2.wait_for_timeout(100)
            pg2.screenshot(path=f'{OUT}/9_portrait.png'); print('shot portrait')
            print('\n'.join(logs2[:20]))
        b.close()
finally:
    srv.terminate()
