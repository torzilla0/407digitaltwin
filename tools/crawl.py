#!/usr/bin/env python3
"""catcar.info: 407 sedan 2.0 HDi 138 FAP motor alt gruplarındaki tüm çizimleri indirir.
Çıktı: data/catcar/<grup>/<refdoc>.json + .jpg ve index.json
Kullanım: python3 tools/crawl.py [alt grup indeksleri]  (önce tools/ccb.py ile mech sayfası kaydedilmeli)"""
import os, re, json, time, html, base64, urllib.parse, subprocess, sys
from playwright.sync_api import sync_playwright

DL = str(__import__('pathlib').Path(__file__).resolve().parents[1] / 'data' / 'catcar_html')
OUT = str(__import__('pathlib').Path(__file__).resolve().parents[1] / 'data' / 'catcar')
os.makedirs(OUT, exist_ok=True)
ARGS = sys.argv[1:]
LINKS = ARGS.pop(0)[1:] if ARGS and ARGS[0].startswith('@') else 'mech'   # @sayfa: hangi kategori sayfasının linkleri
SUBGROUPS = [int(x) for x in ARGS] or list(range(3, 15))

def decode(u):
    q = urllib.parse.urlparse(html.unescape(u)).query
    l = urllib.parse.parse_qs(q).get('l', [''])[0]
    try:
        return base64.b64decode(l + '=' * (-len(l) % 4)).decode('utf-8', 'replace')
    except Exception:
        return ''

def https(u):
    return html.unescape(u).replace('http://', 'https://', 1)

def slug(t):
    return re.sub(r'[^a-z0-9]+', '_', t.lower()).strip('_')

_lp = f'{DL}/{LINKS}.links.json'
if not os.path.exists(_lp):   # repoda saklanan gezinme linkleri
    _lp = str(__import__('pathlib').Path(__file__).resolve().parents[1] / 'docs' / 'catcar_linkler' / f'{LINKS}.links.json')
mech = json.load(open(_lp))
index = json.load(open(f'{OUT}/index.json')) if os.path.exists(f'{OUT}/index.json') else {}

EXTRACT = r"""() => {
  const info = {};
  document.querySelectorAll('.modal-content-scroll table tr').forEach(tr => {
    const td = tr.querySelectorAll('td');
    if (td.length >= 2) info[td[0].innerText.replace(':','').trim()] = td[1].innerText.trim();
  });
  const img = document.querySelector('.img_wrapper img');
  const rows = [];
  document.querySelectorAll('table.hovered tr[name]').forEach(tr => {
    const td = [...tr.querySelectorAll('td')].map(x => x.innerText.replace(/\s+/g,' ').trim());
    rows.push({code: td[0], pn: td[1], qty: td[2], name: td[3], applicable: td[4], supplier: td[5]});
  });
  return {info, img: img ? img.getAttribute('src') : null, rows};
}"""

with sync_playwright() as p:
    px = os.environ.get('HTTPS_PROXY')
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None, **({'proxy': {'server': px}} if px else {}))
    ctx = b.new_context(viewport={'width': 1300, 'height': 900})
    ctx.route(re.compile(r'(googlesyndication|doubleclick|google-analytics|googletagmanager|yandex|tradesoft|ci\.catcar\.info)'),
              lambda r: r.abort())
    pg = ctx.new_page()

    def goto(u, tries=3):
        for k in range(tries):
            try:
                pg.goto(https(u), wait_until='domcontentloaded', timeout=60000)
                return True
            except Exception as e:
                print('  retry', k, str(e)[:80]); time.sleep(5)
        return False

    for gi in SUBGROUPS:
        g = mech[gi]
        gname = slug(g['t'])
        gdir = f'{OUT}/{gname}'
        os.makedirs(gdir, exist_ok=True)
        if not goto(g['h']):
            continue
        dlinks = []
        for a in pg.query_selector_all('a[href*="l="]'):
            h = a.get_attribute('href') or ''
            d = decode(h)
            if d.startswith('st==80'):
                dlinks.append((re.sub(r'\s+', ' ', a.inner_text()).strip(), h, d))
        print(f'== {g["t"]}: {len(dlinks)} çizim', flush=True)
        for t, h, d in dlinks:
            ref = re.search(r'refdoc==([^|]+)', d).group(1)
            jpath = f'{gdir}/{ref}.json'
            if os.path.exists(jpath):
                continue
            time.sleep(1.0)
            if not goto(h):
                continue
            data = pg.evaluate(EXTRACT)
            data.update({'group': g['t'], 'title': t, 'refdoc': ref, 'url': https(h)})
            if data['img']:
                fn = data['img'].rsplit('/', 1)[1]
                ipath = f'{gdir}/{ref}_{fn}'
                subprocess.run(['curl', '-s', '--max-time', '30', '-o', ipath, https(data['img'])])
                data['img_file'] = ipath
            json.dump(data, open(jpath, 'w'), ensure_ascii=False, indent=1)
            index.setdefault(gname, []).append({'ref': ref, 'title': t, 'app': data['info'].get('Application', ''),
                                                'date': data['info'].get('Date', ''), 'n': len(data['rows'])})
            print(f'  {ref} | {t} | {data["info"].get("Application","")} | {len(data["rows"])} parça', flush=True)
            json.dump(index, open(f'{OUT}/index.json', 'w'), ensure_ascii=False, indent=1)
    b.close()
