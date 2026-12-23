#!/usr/bin/env python3
"""Faz 2.4 (C2): PSA çizimlerindeki çağrı numaralarının yerini OCR ile bulur.

Girdi : parts.json (cizimler[ref].img, satirlar[].code) ve img/<ref>.jpg
Çıktı : tools/cagrilar.json  { ref: { "01": [x, y], ... } }   (x, y = görsel genişliğine/yüksekliğine göre 0..1, rakamın merkezi)

Yöntem: görsel 3× büyütülür, gri + eşik; tesseract yalnız rakam (psm 11 ve 12, iki ölçek). Kutular boyut/oran ile süzülür,
sol alttaki tarih ve sağ alttaki çizim kodu bölgesi atlanır, yalnız çizimin satırlarında geçen kodlar kabul edilir
("1" → "01"). Aynı kod birden çok yerde bulunursa en güvenilir ve yalnız duran (yanında başka rakam olmayan) seçilir;
"2 + 4 + 5" gibi takım açıklaması satırlarındaki rakamlar bu yüzden geri planda kalır.
Elle düzeltme: cagrilar.json içindeki "_elle" = { ref: { "01": [x, y] | null } } tablosu OCR'nin yanlış ya da bulamadığı
konumları düzeltir (null = halka çizme). Gözle kontrol edilip yazıldı; betik yeniden çalışınca korunur, make_parts.py OCR
sonucunun üstüne uygular.
Kullanım: python3 tools/ocr_cagri.py [ref ...]     (gereken: tesseract, pytesseract, opencv)
"""
import json, os, sys
import cv2
import numpy as np
import pytesseract

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TESS = '/usr/local/bin/tesseract' if os.path.exists('/usr/local/bin/tesseract') else 'tesseract'
pytesseract.pytesseract.tesseract_cmd = TESS
WL = '-c tessedit_char_whitelist=0123456789'


def bloblar(gray):
    """Rakam boyutundaki bağlı bileşenleri bul, yan yana olanları sayı olarak grupla → [(x0, y0, x1, y1)]."""
    b = (gray < 150).astype(np.uint8)
    n, _, st, _ = cv2.connectedComponentsWithStats(b, 8)
    cc = [tuple(st[i][:4]) for i in range(1, n) if 6 <= st[i][3] <= 13 and 2 <= st[i][2] <= 11 and st[i][4] >= 8]
    cc.sort(key=lambda r: r[0])
    used, groups = [False] * len(cc), []
    for i, (x, y, w, h) in enumerate(cc):
        if used[i]:
            continue
        g = [i]; used[i] = True
        x1 = x + w
        for j in range(i + 1, len(cc)):
            if used[j]:
                continue
            X, Y, Wd, Hd = cc[j]
            if X - x1 > 0.6 * h + 1:
                break
            ov = min(y + h, Y + Hd) - max(y, Y)
            if ov >= 0.6 * min(h, Hd) and abs(Hd - h) <= 3 and X - x1 >= -1:
                g.append(j); used[j] = True; x1 = max(x1, X + Wd)
        if len(g) > 3:
            continue
        xs = [cc[k][0] for k in g]; ys = [cc[k][1] for k in g]
        xe = [cc[k][0] + cc[k][2] for k in g]; ye = [cc[k][1] + cc[k][3] for k in g]
        groups.append((min(xs), min(ys), max(xe), max(ye)))
    return groups


def kolaj_oku(gray, boxes, scale=4, psm=11, binar=True, cw=150, ch=80, per=12):
    """Aday kutuları beyaz bir kolaja diz, tek tesseract çağrısıyla oku → {kutu indisi: (metin, conf)}."""
    if not boxes:
        return {}
    rows = (len(boxes) + per - 1) // per
    K = np.full((rows * ch + 40, per * cw + 40), 255, np.uint8)
    H, W = gray.shape
    for k, (x0, y0, x1, y1) in enumerate(boxes):
        p = 2
        c = gray[max(0, y0 - p):min(H, y1 + p), max(0, x0 - p):min(W, x1 + p)]
        c = cv2.resize(c, None, fx=scale, fy=scale, interpolation=cv2.INTER_CUBIC)
        if binar:
            c = np.where(c < 150, 0, 255).astype(np.uint8)
        c = c[:ch - 20, :cw - 20]
        r, q = divmod(k, per)
        oy, ox = 20 + r * ch + (ch - c.shape[0]) // 2, 20 + q * cw + (cw - c.shape[1]) // 2
        K[oy:oy + c.shape[0], ox:ox + c.shape[1]] = c
    d = pytesseract.image_to_data(K, config=f'--psm {psm} --oem 1 {WL}', output_type=pytesseract.Output.DICT)
    res = {}
    for i, t in enumerate(d['text']):
        t = (t or '').strip()
        if not t.isdigit() or len(t) > 3:
            continue
        cx, cy = d['left'][i] + d['width'][i] / 2 - 20, d['top'][i] + d['height'][i] / 2 - 20
        q, r = int(cx // cw), int(cy // ch)
        k = r * per + q
        if 0 <= q < per and 0 <= k < len(boxes):
            c = float(d['conf'][i])
            if k not in res or c > res[k][1]:
                res[k] = (t, c)
    return res


def ocr(ref, codes, path):
    img = cv2.imread(path)
    if img is None:
        return {}, []
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    H, W = gray.shape
    boxes = bloblar(gray)
    # 8 geçiş (ölçek 3/4 × psm 6/11 × eşikli/eşiksiz): tesseract tek rakamlarda kararsız, oy çokluğu güvenilir
    votes = {}
    for scale in (3, 4):
        for psm in (6, 11):
            for binar in (False, True):
                try:
                    for k, (t, c) in kolaj_oku(gray, boxes, scale, psm, binar).items():
                        votes.setdefault(k, {}).setdefault(t, []).append(c)
                except Exception as e:
                    print('  ! ', ref, scale, psm, binar, e, file=sys.stderr)
    lab = {}
    for k, v in votes.items():
        t, cs = max(v.items(), key=lambda kv: (len(kv[1]), max(kv[1])))
        lab[k] = (t, max(cs), len(cs), sum(cs))
    cand = []
    for k, (t, c, nv, sc) in lab.items():
        x0, y0, x1, y1 = boxes[k]
        w, h = x1 - x0, y1 - y0
        cx, cy = (x0 + x1) / 2 / W, (y0 + y1) / 2 / H
        if c < 30 and nv < 4:                                    # zayıf ve az oylu okuma: gürültü
            continue
        if cy > 0.955 and (cx < 0.25 or cx > 0.62):              # sol alt tarih, sağ alt çizim kodu
            continue
        if cy < 0.03 and cx > 0.7:                              # sağ üst kod (bazı çizimlerde)
            continue
        code = t.zfill(2) if len(t) <= 2 else t
        cand.append({'t': t, 'code': code, 'c': c, 'cx': cx, 'cy': cy, 'h': h, 'box': (int(x0), int(y0), int(x1), int(y1)), 'votes': nv, 'score': sc})
    merged = cand
    # yalnız durmayan (aynı satırda yakında başka rakam olan) adaylar takım açıklaması olabilir
    for m in merged:
        near = 0
        for o in merged:
            if o is m:
                continue
            if abs(o['cy'] - m['cy']) * H < 0.5 * m['h'] and 0 < abs(o['cx'] - m['cx']) * W < 4.5 * m['h']:
                near += 1
        m['legend'] = near > 0
    # bu çizimdeki çağrı yazısının boyu (güvenilir okumaların ortancası); boyu çok farklı adaylar zayıflar
    hs = sorted(m['h'] for m in merged if m['c'] >= 80) or [9]
    hm = hs[len(hs) // 2]
    for m in merged:
        if abs(m['h'] - hm) > 2:
            m['score'] *= 0.3
    res = {}
    for code in sorted(codes):
        opts = [m for m in merged if m['code'] == code]
        if not opts:
            continue
        opts.sort(key=lambda m: (not m['legend'], m['score']), reverse=True)
        best = opts[0]
        res[code] = [round(best['cx'], 4), round(best['cy'], 4)]
    return res, merged


def main():
    data = json.load(open(f'{ROOT}/parts.json', encoding='utf-8'))
    out_path = f'{ROOT}/tools/cagrilar.json'
    old = json.load(open(out_path, encoding='utf-8')) if os.path.exists(out_path) else {}
    prev = old if len(sys.argv) > 1 else {k: v for k, v in old.items() if k.startswith('_')}   # elle tablo her zaman korunur
    refs = sys.argv[1:] or sorted(data['cizimler'])
    out = dict(prev)
    for ref in refs:
        d = data['cizimler'].get(ref)
        if not d:
            continue
        codes = {r['code'] for r in d['satirlar'] if r.get('code')}
        res, _ = ocr(ref, codes, f"{ROOT}/{d['img']}")
        out[ref] = res
        print(f'{ref}: {len(res)}/{len(codes)} kod bulundu', flush=True)
    out = {k: out[k] for k in sorted(out)}
    with open(out_path, 'w', encoding='utf-8') as f:
        # bir çizim bir satır: elle düzeltme ve gözden geçirme kolay olsun
        f.write('{\n' + ',\n'.join(f'{json.dumps(k, ensure_ascii=False)}:{json.dumps(v, ensure_ascii=False, separators=(",", ":"))}' for k, v in out.items()) + '\n}\n')
    tot = sum(len(v) for k, v in out.items() if not k.startswith('_'))
    print(f'yazıldı: {out_path} ({sum(1 for k in out if not k.startswith("_"))} çizim, {tot} konum; elle düzeltme {sum(len(v) for v in out.get("_elle", {}).values())})')


if __name__ == '__main__':
    main()
