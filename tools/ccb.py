#!/usr/bin/env python3
"""catcar.info sayfasını headless Chromium ile açar; HTML, ekran görüntüsü ve linkleri data/catcar_html/ altına kaydeder.
Kullanım: python3 tools/ccb.py <url> <ad>   ya da   python3 tools/ccb.py @<önceki ad>:<link no> <ad>"""
import sys, os, re, html, base64, urllib.parse
from playwright.sync_api import sync_playwright

DL = str(__import__('pathlib').Path(__file__).resolve().parents[1] / 'data' / 'catcar_html')
os.makedirs(DL, exist_ok=True)
if sys.argv[1].startswith('@'):  # @sayfa:indeks -> önceki sayfanın linki
    import json
    pn, ix = sys.argv[1][1:].split(':')
    _lp = f'{DL}/{pn}.links.json'
    if not os.path.exists(_lp):
        _lp = str(__import__('pathlib').Path(__file__).resolve().parents[1] / 'docs' / 'catcar_linkler' / f'{pn}.links.json')
    sys.argv[1] = json.load(open(_lp))[int(ix)]['h']
url = html.unescape(sys.argv[1]).replace('http://', 'https://', 1)
name = sys.argv[2]

def decode(u):
    q = urllib.parse.urlparse(html.unescape(u)).query
    l = urllib.parse.parse_qs(q).get('l', [''])[0]
    if not l:
        return ''
    try:
        return base64.b64decode(l + '=' * (-len(l) % 4)).decode('utf-8', 'replace')
    except Exception:
        return '?'

with sync_playwright() as p:
    px = os.environ.get('HTTPS_PROXY')
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None, **({'proxy': {'server': px}} if px else {}))
    ctx = b.new_context(viewport={'width': 1400, 'height': 1000}, ignore_https_errors=False)
    # reklam/izleyici isteklerini kes
    ctx.route(re.compile(r'(googlesyndication|doubleclick|google-analytics|googletagmanager|yandex|mc\.yandex)'), lambda r: r.abort())
    pg = ctx.new_page()
    resp = pg.goto(url, wait_until='domcontentloaded', timeout=60000)
    print('STATUS', resp.status if resp else None)
    try:
        pg.wait_for_load_state('networkidle', timeout=15000)
    except Exception:
        pass
    s = pg.content()
    open(f'{DL}/{name}.html', 'w').write(s)
    pg.screenshot(path=f'{DL}/{name}.png', full_page=True)
    import json
    out = []
    for a in pg.query_selector_all('a[href*="l="]'):
        h = a.get_attribute('href') or ''
        t = re.sub(r'\s+', ' ', a.inner_text() or '').strip()
        d = decode(h)
        tail = '||'.join(x for x in d.split('||') if not x.startswith('sts=='))
        out.append({'t': t, 'd': d, 'h': h})
        print(f'[{len(out)-1}] {t} || {tail}')
    json.dump(out, open(f'{DL}/{name}.links.json', 'w'), ensure_ascii=False, indent=1)
    imgs = [i.get_attribute('src') for i in pg.query_selector_all('img')]
    print('IMGS', [i for i in imgs if i and 'catcar' in i and 'logo' not in i][:20])
    print('TEXT', re.sub(r'\s+', ' ', pg.inner_text('body'))[:1500])
    b.close()
