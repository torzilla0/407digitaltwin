#!/usr/bin/env python3
"""Parça ağacını üretir: parts.json + img/<ref>.jpg (depo kökünde)
Kaynak: data/catcar/<grup>/<ref>.json (PSA parça kataloğu, tools/crawl.py ile catcar.info'dan).
Çalıştır: python3 tools/make_parts.py"""
import json, glob, os, shutil, subprocess
from pathlib import Path

ROOT = str(Path(__file__).resolve().parents[1])
CAT = f'{ROOT}/data/catcar'
SITE = ROOT
os.makedirs(f'{SITE}/img', exist_ok=True)

DIAG = {}
for f in glob.glob(f'{CAT}/*/*.json'):
    if f.endswith('index.json'):
        continue
    d = json.load(open(f))
    DIAG[d['refdoc']] = d

def rows(ref, codes):
    out, seen = [], set()
    for r in DIAG[ref]['rows']:
        k = (r['code'], r['pn'], r['applicable'])
        if r['code'] in codes and k not in seen:
            seen.add(k); out.append(r)
    return out

SYSTEMS = [
    {'id': 'govde',  'ad': 'Motor gövdesi',       'renk': '#9aa6b2'},
    {'id': 'krank',  'ad': 'Krank mekanizması',   'renk': '#d98c3f'},
    {'id': 'supap',  'ad': 'Supap mekanizması',   'renk': '#e0b23c'},
    {'id': 'triger', 'ad': 'Triger',              'renk': '#a58be0'},
    {'id': 'sogutma','ad': 'Soğutma',             'renk': '#3fc1c9'},
    {'id': 'hava',   'ad': 'Hava ve turbo',       'renk': '#4da3ff'},
    {'id': 'egzoz',  'ad': 'Egzoz ve FAP',        'renk': '#e0605a'},
    {'id': 'egr',    'ad': 'EGR',                 'renk': '#d77fd0'},
    {'id': 'yakit',  'ad': 'Yakıt sistemi',       'renk': '#9bd35a'},
    {'id': 'yag',    'ad': 'Yağlama',             'renk': '#b8864b'},
    {'id': 'aksesuar','ad': 'Aksesuar kayışı',    'renk': '#2ec4a0'},
    {'id': 'elektrik','ad': 'Elektrik',           'renk': '#f2e24f'},
    {'id': 'aktarma','ad': 'Şanzıman ve aktarma', 'renk': '#7a8cff'},
    {'id': 'ontakim','ad': 'Ön takım ve fren',    'renk': '#ff9f5a'},
    {'id': 'direksiyon','ad': 'Direksiyon',        'renk': '#e86fa8'},
    {'id': 'fren',   'ad': 'Fren hidroliği',      'renk': '#d94848'},
    {'id': 'arkatakim','ad': 'Arka takım',        'renk': '#c9a14a'},
    {'id': 'klima',  'ad': 'Klima ve kalorifer',  'renk': '#5ad1e8'},
    {'id': 'tesisat','ad': 'Elektrik tesisatı',   'renk': '#ffd166'},
    {'id': 'kabin',  'ad': 'Kabin mekaniği',      'renk': '#b0a4ff'},
    {'id': 'kaporta','ad': 'Kaporta',             'renk': '#8fa3b8'},
    {'id': 'civata', 'ad': 'Cıvatalar',           'renk': '#c8ced6'},
]

# guven: D = doğrulanmış (ölçü/numara katalog ya da dokümandan), Y = yaklaşık (ölçü sabitlerden türetildi),
#        T = temsili (şekil/konum çizimden yorumlandı, ölçü yok)
EPC = 'PSA parça kataloğu (catcar.info)'
P = []
def part(id, ad, sistem, ref, codes, olcu, guven, not_='', kaynak='', patlat=(0, 0, 0), adet=''):
    P.append({'id': id, 'ad': ad, 'sistem': sistem, 'ref': ref, 'cagri': codes,
              'satirlar': rows(ref, codes) if ref else [], 'olcu': olcu, 'guven': guven,
              'not': not_, 'kaynak': kaynak or (f'{EPC}, çizim {ref}' if ref else ''),
              'patlat': list(patlat), 'adet': adet})

# --- gövde ---
part('blok', 'Silindir bloğu', 'govde', 'D2F001C73A', ['01'],
     'Çap 85 · strok 88 · silindir aralığı 93 mm · krank ekseninden tablaya ≈ 235 mm',
     'Y', 'Dökme demir. Pistonlarla birlikte yenisi gelir. Dış hatlar çizimden, yükseklik biyel boyu + strok + piston yüksekliğinden türetildi. Şekil katalog çiziminden detaylandırıldı (v3.4): silindir şişkinlikleri, kaburgalar, göbek tapaları, yağ filtresi ve su pompası oturma yüzeyleri, braket kulakları.',
     f'{EPC}, çizim D2F001C73A; çap/strok: mymotorlist.com; aralık: PSA DW10 eğitim dokümanı', (0, 0, 0))
part('kepler', 'Ana yatak kepleri (5)', 'govde', 'D2F001C73A', [],
     'Krank ana muylusunu alttan saran 5 kep', 'T',
     'Çizimde "C" harfiyle gösteriliyor; bloktan ayrı satılmıyor (A + B + C = 01).', '', (0, -0.09, 0), '5')
part('karter', 'Yağ karteri', 'govde', 'D2F111A32A', ['01', '02', '03'],
     'Yağ kapasitesi 5,25 L (filtre dahil)', 'T',
     'Derin haznesi şanzıman tarafına yakın. Boşaltma tapası M14×1,25.', '', (0, -0.30, 0))
part('kafa', 'Silindir kapağı', 'govde', 'D2F002A72A', ['01'],
     'Yükseklik 134 mm (blok yüzeyinden eksantrik yatak gövdesine)', 'D',
     'Alüminyum, 16 supaplı. Supaplarla birlikte gelir. Egzoz kanalları arkada (torpido tarafı). Şekil katalog çiziminden detaylandırıldı (v3.4): emme kanalı çıkıntıları, manifold saplamaları, cıvata kuyuları, uç tapaları, kaldırma kulağı.',
     f'{EPC}, çizim D2F002A72A; yükseklik: Revue Technique DW10BTED4', (0, 0.10, 0))
part('conta', 'Silindir kapağı contası', 'govde', 'D2F002A72A', ['03'],
     'Kalınlık 1,25 / 1,30 / 1,35 / 1,40 mm', 'D',
     'Kalınlık, pistonların bloktan ne kadar taştığına göre seçilir (contadaki çentik sayısı).', '', (0, 0.05, 0))
part('kamyatagi', 'Eksantrik yatak gövdesi', 'govde', 'D2F002A72A', [],
     'Eksantrik millerini üstten tutan gövde', 'T',
     'Çizimde "B". Silindir kapağıyla birlikte gelir (A + B = 01).', '', (0, 0.26, 0))
part('kapak', 'Üst kapak ve emme manifoldu', 'govde', 'D2F002A72A', ['02'],
     '—', 'Y', 'Bu motorda emme manifoldu üst kapağın üstüne oturur: kaburgalı, siyah plastik, üstten bakınca Y biçiminde. Hava önde, '
     'ortadaki boyundan girer; gövde arkaya doğru genişler ve 4 kol enjektörlerin arasından silindirlere iner. Yüksek basınç boruları '
     'manifoldun altından geçip enjektörlere ulaşır. Yağ doldurma kapağı sağ önünde. Biçim kullanıcının fotoğraflarından (28 Ara 2026); '
     'ölçüler temsili.', 'Kullanıcının araç fotoğrafları', (0, 0.33, 0))
part('motorkapagi', 'Motor üst koruma kapağı', 'govde', 'D2F001B71A', ['01', '02'],
     '—', 'T', 'Kaputu açınca gördüğün "HDi" yazılı plastik kapak; 4 lastik takozla oturur.', '', (0, 0.42, 0))

# --- krank mekanizması ---
part('krank', 'Krank mili', 'krank', 'D2F005A72L', ['01', '03', '04', '05'],
     'Strok 88 mm (muylu kaçıklığı 44) · 5 ana muylu · ana muylu ≈ Ø60, biyel muylusu ≈ Ø50', 'Y',
     'Muylu çapları biyel/yatak takımı ölçülerinden çıkarıldı. Yatak zarfları renk sınıflı (mavi/siyah/yeşil/kırmızı/sarı).',
     '', (0, -0.16, 0))
part('pistonlar', 'Pistonlar (4)', 'krank', 'D2F006A72A', ['03', '06'],
     'Ø85 · yanma çanağı pistonun içinde', 'Y',
     'Takım halinde (4 piston + pim + segman). Piston yüksekliği ve çanak derinliği temsili.', '', (0, 0.16, 0), '4')
part('segmanlar', 'Segmanlar (3 × 4)', 'krank', 'D2F006A72A', ['04'],
     'Ø85 · her pistonda 3 segman', 'D', '', '', (0, 0.20, 0), '12')
part('biyeller', 'Biyeller (4)', 'krank', 'D2F006A72A', ['01', '02'],
     'Merkezler arası 145 mm · büyük uç yatak yuvası Ø54', 'D',
     'Kep ayrılma çizgisi büyük ucun ortasından geçer.',
     f'{EPC}, çizim D2F006A72A; boy: PSA DW10 eğitim dokümanı', (0, 0.06, 0), '4')
part('krankdisli', 'Krank triger dişlisi (21 diş)', 'krank', 'D2F005A72L', ['19'],
     'Ø62 × 70 · 21 diş · 28,5 mm genişlik', 'D', 'Triger kayışını süren dişli.', '', (-0.10, 0, 0))
part('hedef', 'Krank göbeği / devir sensörü hedefi', 'krank', 'D2F005A72L', ['23'],
     'Ø100 × 30', 'D', 'Krank konum sensörü bu dişli halkayı okur.', '', (-0.14, 0, 0))
part('kasnak', 'Krank kasnağı (titreşim sönümleyici)', 'krank', 'D2F005A72L', ['15', '16', '17'],
     'Kayış: 6PK 1217 mm (V kayışı, aksesuar)', 'T',
     'Alternatör, klima ve direksiyon pompasını süren V kayışının kasnağı. Cıvata M14×1,5 – 70 mm.', '', (-0.20, 0, 0))
part('flexplate', 'Tahrik plakası (otomatik şanzıman)', 'krank', 'D2F005A72L', ['11', '13'],
     'Ø ≈ 290 mm (tahmini) · 8 cıvata M9×1,0', 'Y',
     'Otomatik şanzımanlı araçta volan yerine bu ince plaka var; marş dişlisi üzerinde.', '', (0.14, 0, 0))

# --- supap mekanizması ---
part('kamlar', 'Eksantrik milleri (emme + egzoz)', 'supap', 'D2F008A72A', ['08', '09', '10'],
     'Her milde 8 kam · keçe 27×47×7', 'T',
     'Kayış egzoz milini çevirir, emme mili zincirle egzozdan döner (hangi milin kayışlı olduğu temsili).', '', (0, 0.21, 0))
part('emmesupap', 'Emme supapları (8)', 'supap', 'D2F009A72A', ['05'],
     'Tabla Ø30 · sap Ø5,97 · boy 105 mm', 'D', 'Ön tarafta (araç önü).', '', (0, 0.13, 0.03), '8')
part('egzozsupap', 'Egzoz supapları (8)', 'supap', 'D2F009A72A', ['06'],
     'Tabla Ø25 · sap Ø5,92 · boy 105 mm', 'D', 'Arka tarafta (torpido tarafı).', '', (0, 0.13, -0.03), '8')
part('yaylar', 'Supap yayları ve tablaları (16)', 'supap', 'D2F009A72A', ['08', '09', '10', '11'],
     'Yay Ø20,6 · tabla Ø21,1', 'D', 'Konik tırnak, tabla ve sap keçesiyle birlikte.', '', (0, 0.16, 0), '16')
part('kulbutor', 'Makaralı parmak külbütörler (16)', 'supap', 'D2F009A72A', ['02', '03'],
     '17,5 × 58,7 mm', 'D', 'Kam, külbütörün ortasındaki makaraya basar; külbütör supabı iter.', '', (0, 0.18, 0), '16')
part('itici', 'Hidrolik boşluk ayarlayıcılar (16)', 'supap', 'D2F009A72A', ['01'],
     'Ø12 × 32,85 mm', 'D', 'Supap boşluğunu yağ basıncıyla sıfırlar; ayar gerektirmez.', '', (0, 0.18, 0), '16')
part('kamzincir', 'Eksantrikler arası zincir', 'supap', 'D2F008A72A', ['03', '06', '07'],
     '—', 'T', 'Kapağın içinde, triger tarafında; egzoz milinden emme milini çevirir.', '', (-0.05, 0.21, 0))

# --- triger ---
part('kayis', 'Triger kayışı (116 diş)', 'triger', 'D2F008A72A', ['02', '13'],
     '116 diş · 25,4 mm genişlik · hatve 9,525 mm (türetilmiş)', 'D',
     'Değişim seti: 0831 T5 (Dayco KTB455). Kayışın güzergâhı temsili.', '', (-0.12, 0, 0))
part('kamdisli', 'Eksantrik dişlisi (42 diş)', 'triger', 'D2F008A72A', ['01', '11', '12'],
     '42 diş · hatve çapı ≈ 127 mm (türetilmiş)', 'D', 'Krank dişlisinin tam 2 katı diş: eksantrik yarı devirde döner.', '', (-0.10, 0, 0))
part('gergi', 'Gergi makarası', 'triger', 'D2F008A72A', ['04', '15', '16'],
     'Ø60', 'D', 'Kayış gerginliğini otomatik ayarlar. Konumu temsili.', '', (-0.10, 0, 0))
part('avara', 'Avara makarası', 'triger', 'D2F008A72A', ['05', '70'],
     'Ø60', 'D', 'Kayışı yönlendirir. Konumu temsili.', '', (-0.10, 0, 0))
part('pompadisli', 'Yakıt pompası dişlisi', 'triger', '', [],
     '—', 'T', 'Yüksek basınç pompasını triger kayışı çevirir (pompa: Yakıt sistemi).', 'Temsili; diş sayısı ve konum çizimden yorumlandı.', (-0.10, 0, 0))
part('kapaklar', 'Triger kapakları (üst, alt, arka)', 'triger', 'D2F003C72A', ['01', '02', '03'],
     '—', 'T', 'Plastik koruma kapakları. Şekil kayış güzergâhından üretildi.', '', (-0.18, 0, 0))

# --- soğutma ---
part('supompasi', 'Su pompası', 'sogutma', 'D2F112A72A', ['01', '02'],
     'Pervane Ø75', 'D', 'Triger kayışıyla döner; kayış değişiminde birlikte değiştirilmesi önerilir (set 16095254 80).',
     '', (-0.08, 0, 0))

# --- hava ve turbo ---
part('turbo', 'Turbo (Garrett GT1749V, değişken geometrili)', 'hava', 'D2F003L16A', ['01', '08'],
     'Kompresör ve türbin gövdesi ölçüsü yayımlanmamış (temsili)', 'T',
     'Değişken kanatçıklarını vakum kapsülü (08) ve ayar çubuğu ayarlar. Türbin gövdesinin içinde türbin çarkı ve değişken kanat halkası var: kanatlar motor beyninin vakum komutuyla açılıp kapanır, çubuk ve ayar kolu birlikte oynar (modelde kanat sayısı 11 ve açılar temsili; Rehber > Dersler > Değişken kanatlı turbo). Şekil katalog çiziminden detaylandırıldı (v3.3): kompresör ve türbin salyangozları, 4 saplamalı giriş, 3 kulaklı çıkış flanşı, üstte yağ girişi, altta 2 cıvatalı dönüş flanşı. Garrett no 756047 / 753556. Şaft krank miliyle paralel varsayıldı.',
     f'{EPC}, çizim D2F003L16A; Garrett numarası: winparts.co.uk, opisto.fr', (0, -0.05, -0.30))
part('turboyag', 'Turbo yağ besleme ve dönüş boruları', 'hava', 'D2F003L16A', ['03', '04', '05'],
     '—', 'T', 'Turbo milini bloktan gelen motor yağı yağlar ve soğutur; yağ karterine geri döner.', '', (0, -0.05, -0.30))
part('havakutusu', 'Hava filtresi kutusu', 'hava', 'D2F114G75A', ['01', '02'],
     'Filtre elemanı 325 × 153 × 74 mm', 'Y',
     'Eleman ölçüsü doğrulanmış (Blue Print ADP152221). Araç fotoğraflarına göre akü/beyin kutusu ile motor arasında duran dar, uzun, '
     'kaburgalı kutu: hava önden (hava giriş kanalı) girer, kapağın arka üstündeki debimetreden çıkar.',
     f'{EPC}, çizim D2F114G75A; eleman ölçüsü: winparts.co.uk', (0.10, 0.25, 0))
part('debimetre', 'Hava debimetresi (MAF)', 'hava', 'D2F119G73A', ['11', '19'],
     'Ø72,7 × 80 – 96 mm', 'D', 'Motora giren hava miktarını ölçer; beyin yakıtı buna göre ayarlar.', '', (0.10, 0.30, 0))
part('turbogiris', 'Turbo emiş hortumu', 'hava', 'D2F114G75A', ['06', '07', '70', '71'],
     '—', 'T', 'Debimetreden yukarı-arkaya kalkan körüklü hortum; motorun üstünden torpido tarafına dönüp turbonun kompresör girişine iner.', '', (0.06, 0.15, -0.15))
part('havagiris', 'Hava giriş kanalı ve emiş borusu', 'hava', 'D2F114G75A', ['03', '04'],
     '—', 'Y',
     'Radyatör üst örtüsünün hemen arkasında kubbe biçimli siyah kanal (hava yönlendirici, 04): havayı ızgaranın arkasından alır, '
     'emiş borusu (03) ile hava kutusunun önüne götürür. Konum ve biçim araç fotoğraflarından (28 Ara 2026); ölçüler temsili.', '', (0, 0.10, 0.12))
part('intercooler', 'Intercooler (hava-hava soğutucu)', 'hava', 'D2F003L36A', ['01'],
     'Yaklaşık 147 × 300 × 76 mm (dikey)', 'Y',
     'Turbodan çıkan sıcak havayı soğutur. Ön tamponun arkasında, radyatörün yanında dikey durur; tarafı temsili.',
     f'{EPC}, çizim D2F003L36A; ölçü: 0384K8 kataloğundan (yakın model)', (0.15, -0.05, 0.25))
part('ichortum', 'Turbo basınç hortumları', 'hava', 'D2F003L64A', ['01', '02', '03', '04', '05', '14'],
     'Turbo çıkış rakoru Ø42', 'T', 'Turbo → intercooler → hava kelebeği. Güzergâh temsili.', '', (0.10, -0.05, 0.10))
part('dozaj', 'Hava kelebeği (dozaj valfi)', 'hava', 'D2F003L64A', ['07'],
     '—', 'T', 'Motoru stop ederken havayı keser; EGR oranını ayarlamaya da yardım eder. 0345 F0 (OPR 10688 öncesi) / 0345 E9.', '', (0.10, 0.12, 0.08))

# --- egzoz ---
part('egzozman', 'Egzoz manifoldu', 'egzoz', 'D2F117A70B', ['01', '02'],
     'Conta 394 × 79,3 mm · kanal Ø26,5', 'D',
     'Dökme demir; 4 kanalı turbo girişinde birleştirir. Üretim tarihine göre A70A/B/C sürümleri var; 2004 sonu varsayımıyla B.',
     '', (0, 0.02, -0.16))
part('isikalkani', 'Manifold ısı kalkanı', 'egzoz', 'D2F117H60A', ['01', '02'],
     '—', 'T', 'Manifoldun ısısını motor bölmesinden ayırır.', '', (0, 0.10, -0.24))
part('oncat', 'Ön katalizör (turbo çıkışı)', 'egzoz', 'D2F117A70B', ['10', '11'],
     '—', 'T', 'Turbonun hemen altındaki ilk katalizör; motor ısınınca hızlı devreye girer.', '', (0, -0.12, -0.20))
part('fap', 'Katalizör + partikül filtresi (FAP)', 'egzoz', 'D2F117A70B', ['15', '16', '17', '21'],
     'FAP boyu ≈ 550 mm · SiC "octo-square" gövde', 'Y',
     'İs parçacıklarını tutar, belirli aralıklarla yakarak temizlenir (rejenerasyon). Katkı sıvısı depodan gelir.',
     f'{EPC}, çizim D2F117A70B; boy: autodoc.co.uk (Walker 93001)', (0, -0.15, -0.25))
part('fapsensor', 'FAP fark basınç sensörü ve boruları', 'egzoz', 'D2F116J55B', ['01', '02', '06'],
     'Sıcaklık sondası 1250 mm', 'T', 'FAP öncesi ve sonrası basınç farkından filtrenin doluluğunu ölçer.', '', (0, 0.15, -0.20))
part('arkaegzoz', 'Ara boru ve arka susturucu', 'egzoz', 'D2F117E70A', ['01', '03'],
     '—', 'T', 'Araç altından arkaya uzanır. Katalogda yalnız erken üretim (OPR 10247 öncesi) sürümü listeli.', '', (0, -0.10, 0))

# --- EGR ---
part('egrvalf', 'EGR valfi', 'egr', 'D2F116J87A', ['01', '02'],
     '—', 'T', 'Egzoz gazının bir kısmını emme tarafına geri verir; yanma sıcaklığını ve NOx\'u düşürür. Vakumla açılır. Yeri temsili.',
     '', (0.12, 0.12, 0.06))
part('egrsogutucu', 'EGR soğutucusu ve boruları', 'egr', 'D2F116J87A', ['04', '05', '06', '07', '15'],
     'Boru iç çapı 26 mm', 'T', 'Geri dönen egzoz gazını motor suyu ile soğutur.', '', (0.14, 0.10, 0))
part('egrvakum', 'Vakum elektrovalfleri ve vakum deposu', 'egr', 'D2F116J87A', ['13', '18', '19', '20', '21', '23'],
     '—', 'T', 'Beyin bu valflerle EGR\'yi ve turbo kanatçıklarını vakumla kumanda eder.', '', (0.16, 0, 0.06))

# --- yakıt ---
part('ybpompa', 'Yüksek basınç pompası (Siemens)', 'yakit', 'D2F114N32N', ['01', '03'],
     '—', 'T', 'Yakıtı yaklaşık 1600 bara kadar basar. Triger kayışıyla döner. Basınç regülatörü üstünde (1933 41).', '', (-0.12, 0.04, 0.10))
part('rail', 'Common rail (yakıt rampası)', 'yakit', 'D2F114N87K', ['02', '20'],
     '—', 'T', 'Basınçlı yakıtı 4 enjektöre dağıtan boru; ucunda basınç sensörü var. Emme manifoldunun altında, motorun önünde, '
     'enjektörlerden alçakta durur; araçta üstten görünmez (katalog çizimi D2F114N87K: rail alçakta, borular ondan yukarı kıvrılır).', '', (0, 0.08, 0.12))
part('enjektorler', 'Enjektörler (4)', 'yakit', 'D2F114N87K', ['05', '09', '10'],
     'Sınıf 4 / 5 / 6', 'T', 'Her silindirin tam ortasında dik durur. Sınıf numarası enjektörün akış sınıfıdır, değişimde aynısı takılır.', '', (0, 0.28, 0), '4')
part('ybborular', 'Yüksek basınç boruları', 'yakit', 'D2F114N87K', ['01', '03', '04'],
     '—', 'Y', 'Pompa → rail → enjektörler. Raydan yukarı kıvrılıp emme manifoldunun altından enjektörlere gider; fotoğrafta gümüş borular '
     'enjektörlerin önünde, manifold kollarının arasından görünür (28 Ara 2026). Söküldüğünde yenisi takılması önerilir.', '', (0, 0.20, 0.10))
part('donus', 'Enjektör dönüş hattı', 'yakit', 'D2F114N87K', ['08'],
     '—', 'T', 'Enjektörlerden artan yakıtı depoya geri götürür.', '', (0, 0.34, 0))
part('yakitfiltre', 'Yakıt filtresi (su sensörlü)', 'yakit', 'D2F119A60A', ['01', '05', '06'],
     '—', 'T', 'Kartuş tipi; altında su sensörü var. Yeri temsili.', '', (0.10, 0, 0.12))
part('yakithatti', 'Yakıt gidiş-dönüş hatları ve yakıt soğutucu', 'yakit', 'D2F115E70A', ['01', '04', '11'],
     'Ø6×8 – 8×10 mm', 'T', 'Depodan filtreye; dönüş yakıtı araç altındaki soğutucudan geçer.', '', (0, -0.08, 0))
part('depo', 'Yakıt deposu ve FAP katkı deposu', 'yakit', 'D2F115A25A', ['01', '02', '15', '16'],
     'Depo ≈ 66 L (genel bilgi, katalogda yok)', 'T',
     'FAP\'lı araçta yanında katkı sıvısı (Eolys) deposu var; her dolumda yakıta az miktar katkı ekler. Konum arka koltuk altı.',
     '', (0, -0.12, 0))
part('beyin', 'Motor beyni (enjeksiyon kontrol ünitesi)', 'yakit', 'D2F119G73A', ['01'],
     '—', 'T', 'Sensörleri okuyup enjeksiyonu, turboyu, EGR\'yi yönetir. OBD cihazının konuştuğu ünite. Akünün arkasında, BSM\'nin yanındaki '
     'beyin kutusunda dik durur (araç fotoğraflarından çıkarım; kutunun kapağı kapalıyken görünmez).', '', (0.10, 0.15, 0.10))
part('beyinkutusu', 'Beyin kutusu ve kapağı', 'yakit', 'D2F119G73A', ['17', '22', '23', '24', '25'],
     '≈ 300 × 230 mm kapak (temsili)', 'Y',
     'Akünün arkasında motor beynini ve BSM\'yi birlikte örten büyük basamaklı siyah kapak (diyot simgesi, "E" işareti, turuncu uyarı '
     'etiketi) ve altındaki beyin yuvası. Katalogda yuva (22), kapak (23), kilit klipsi (24), braket (17) ve BSM havalandırma borusu (25) ayrı '
     'satır. Biçim araç fotoğraflarından; kapak kapalı kaputun iç yüzünü izleyecek biçimde temsili.', '', (0.08, 0.24, 0.02))

# --- soğutma (3. dalga) ---
part('radyator', 'Radyatör', 'sogutma', 'D2F113A73A', ['01', '02', '03'],
     'Petek ≈ 557 × 380 × 27 mm', 'Y',
     'Motor suyunu soğutur. OPR 11238 öncesi 1330 J8. Önde, intercooler\'ın yanında.',
     f'{EPC}, çizim D2F113A73A; petek ölçüsü: spareto.co.uk (NRF 50438)', (0, 0, 0.25))
part('fan', 'Elektrikli soğutma fanı', 'sogutma', 'D2F112C75A', ['01', '04'],
     'Ø ≈ 380 mm (temsili) · 150 W', 'T',
     'Radyatörün arkasında. Katalogda 150 W ve 160 W iki sürüm var; hangisi olduğu donanıma bağlı (160 W: D2F112C76A, 1253 N8).', '', (0, 0, 0.15))
part('genlesme', 'Genleşme (su) kabı', 'sogutma', 'D2F113G72A', ['01', '02', '03'],
     'Kapak 1,4 bar', 'Y', 'Soğutma suyu buradan eklenir; seviye sensörü var. Büyük kapak basınçlı (sıcakken açılmaz), yanındaki küçük kapak hava alma içindir.', '', (-0.08, 0.10, 0.05))
part('sucikis', 'Su çıkış gövdesi ve termostat', 'sogutma', 'D2F113E95B', ['01', '02', '03', '06'],
     'Termostat contası Ø19,6 × 26,9', 'T',
     'Silindir kapağından çıkan sıcak su buradan radyatöre gider; termostat ve su sıcaklık sensörü (yeşil) burada.', '', (0.10, 0.05, 0))
part('hortumlar', 'Radyatör hortumları', 'sogutma', 'D2F113E67B', ['01', '02', '03', '04'],
     'Giriş hortumu Ø36 – 32 mm', 'T',
     '4 ileri otomatik ve OPR 10311–10555 sürümü. Bu aralık, 4 ileri otomatiğin üretildiği son dönem; aracın büyük olasılıkla burada.', '', (0, 0, 0.12))

# --- yağlama ---
part('yagpompasi', 'Yağ pompası ve zinciri', 'yag', 'D2F110A72A', ['01', '02', '05', '06', '08'],
     'Basınç tahliye yayı 5 bar', 'T', 'Krank milindeki 18 dişli dişliden zincirle döner; karterdeki yağı emip motora basar.', '', (0, -0.18, 0))
part('yagfiltresi', 'Yağ filtresi gövdesi ve kartuşu', 'yag', 'D2F111A32A', ['12', '13', '16', '17', '07'],
     '—', 'T', 'Kartuş tipi filtre (Ø65 × 69); üstteki kapak açılarak değişir. Yağ basınç müşürü gövdede.', '', (0, 0.04, 0.12))
part('yagcubugu', 'Yağ çubuğu ve kılavuzu', 'yag', 'D2F111A32A', ['04', '05', '06'],
     '—', 'T', 'Yağ seviyesi buradan bakılır. Yeri temsili.', '', (0, 0.2, 0.06))
part('fiskiyeler', 'Piston yağ fıskiyeleri (4)', 'yag', 'D2F111A32A', ['22', '24'],
     'Ø6', 'T', 'Pistonların altına yağ püskürterek soğutur.', '', (0, -0.05, 0), '4')

# --- aksesuar kayışı ---
part('alternator', 'Alternatör (şarj dinamosu)', 'aksesuar', 'D2F557A55A', ['01', '02'],
     '150 A (180 A sürümü de var)', 'T', 'Aküyü şarj eder. Kayışla krank kasnağından döner. Yeri temsili.', '', (-0.10, 0.06, 0.10))
part('kompresor', 'Klima kompresörü', 'aksesuar', 'D2F667N10A', ['01', '02', '03'],
     '—', 'T', 'Elektromanyetik kavramalı; klima kapalıyken kasnak boşta döner. Yeri temsili.', '', (-0.10, -0.06, 0.10))
part('akskayis', 'Aksesuar (V) kayışı', 'aksesuar', 'D2F557A55A', ['12'],
     '6PK × 1217 mm', 'D', 'Krank kasnağı → alternatör → klima kompresörü. Direksiyon pompası elektrikli olduğu için kayışta yok.', '', (-0.14, 0, 0))
part('akgergi', 'Aksesuar kayışı gergi makarası', 'aksesuar', 'D2F557A55A', ['06'],
     'Ø70', 'D', 'Kayışı otomatik gerer.', '', (-0.12, 0.04, 0.05))

# --- elektrik ---
part('mars', 'Marş motoru', 'elektrik', 'D2F558A55A', ['01'],
     'Sınıf 5', 'T', 'Tahrik plakasının dişlisini çevirerek motoru çalıştırır. Şanzıman çanına bağlı; yeri temsili.', '', (0.08, -0.05, -0.12))
part('aku', 'Akü', 'elektrik', 'D2F556A01A', ['01', '10'],
     'L3 ≈ 278 × 175 × 190 mm (temsili)', 'T', 'Donanıma göre L1–L3 sürümleri var. Sol önde, kapalı akü kutusunun içinde.', '', (0.10, 0.10, 0.08))
part('akukutusu', 'Akü kutusu ve kapağı', 'elektrik', '', [],
     '≈ 305 × 220 mm (temsili)', 'T',
     'Aküyü tümüyle saran siyah plastik kutu; kapakta "+" ve "−" kabartması, kablolar dış yan duvardaki lastik geçmelerden çıkar. '
     'Katalogda ayrı satırı bulunamadı (D2F556A01A\'da yalnız tepsi ve bağlama parçası var); biçim araç fotoğraflarından, temsili.',
     'Kullanıcının araç fotoğrafları (28 Ara 2026)', (0.10, 0.20, 0.08))
part('kizdirma', 'Kızdırma bujileri (4) ve kontrol kutusu', 'elektrik', 'D2F559K70A', ['01', '03'],
     'Buji M10 × 1,0 · boy 116,4 mm', 'D', 'Soğuk çalıştırmada yanma odasını ısıtır (gösterge panelindeki "helezon" lambası).', '', (0, 0.22, 0.04))

# --- şanzıman ve aktarma ---
part('sanziman', 'Otomatik şanzıman (ZF 4HP20)', 'aktarma', 'D2F222B05A', ['01'],
     '4 ileri · tork konvertörlü', 'T',
     'Katalogda "HP20": 4 ileri otomatik, yani ZF 4HP20 doğrulandı. Gövde şekli temsili. Bilgi panelindeki "İçini göster" gövdeyi yarı saydam yapar ve iç parçaları (tork konvertörü, yağ pompası, debriyajlar, planet setleri, frenler, valf gövdesi, ara mil, diferansiyel) gösterir; vites düğmeleriyle her vitesin oranı ve kapalı elemanları görülür. Şekil katalog çiziminden detaylandırıldı (v3.4): çan flanşı ve cıvata kulakları, hidrolik blok kapağı (yüzü temsili), filtre karteri, tapalar, diferansiyel şişkinliği, sensörler. Vites seçici kolu ayrı hareketli parça (Şanzıman vites seçici kolu).',
     f'{EPC}, çizimler D2F222B05A, D2F222E01A, D2F222E50A', (0.25, 0, 0))
part('sanzimanbeyni', 'Şanzıman beyni (TCU)', 'aktarma', 'D2F225C40A', ['01'],
     '—', 'T', 'Vites geçişlerini yönetir. OPR 10800 öncesi sürüm. Yeri temsili.', '', (0.25, 0.10, 0.05))
part('sanzimansogutucu', 'Şanzıman yağ soğutucusu', 'aktarma', 'D2F222G01A', ['01', '05'],
     'Kalınlık 70 mm', 'T', 'Şanzıman yağını motor suyuyla soğutan küçük eşanjör.', '', (0.25, 0, 0.08))
part('akslar', 'Aks milleri (sol, sağ)', 'aktarma', 'D2F332E36A', ['01', '02', '05'],
     'Ara yatak 35 × 62 × 16', 'Y',
     'Sağ aks motorun arkasından geçer ve ara yatağa sahiptir. Tekerlek konumları aks mesafesinden; şanzıman çıkışı temsili.', '', (0, -0.08, 0))
part('takozsag', 'Sağ motor takozu (hidrolik)', 'aktarma', 'D2F118A66L', ['08', '10', '14', '18'],
     'Takoz Ø93', 'T', 'Motoru triger tarafından gövdeye bağlar.', '', (-0.12, 0.10, 0))
part('takozsol', 'Sol takoz (şanzıman)', 'aktarma', 'D2F118A66L', ['12', '13', '23'],
     '—', 'T', 'Şanzımanı gövdeye bağlar.', '', (0.15, 0.10, 0))
part('torkkolu', 'Tork kolu (alt bağlantı)', 'aktarma', 'D2F118A66L', ['03', '17', '01'],
     'Üst kol boyu 163,5 mm · Ø52', 'T', 'Motorun ileri-geri sallanmasını sınırlar.', '', (0, -0.10, -0.10))
# Şanzıman içi (ikinci gece D1-A): ZF 4HP20 iç parçaları (şekiller builders/aktarma.js, vites tablosu ve kaynaklar vites.json).
# Konvertör dışındakiler varsayılan gizli: "İçini göster" (vites.js) açıkken ya da listeden seçilince görünür. 'gizli' bayrağı
# kullanılmadı (araçta takılı parçalar; çakışma denetimine girsinler). Diş sayıları çizim satırlarından (DTS = diş).
SIC = 'Şanzıman gövdesinin içinde: bilgi panelindeki "İçini göster" ile görünür, gövde yarı saydam olur.'
part('konvertor', 'Tork konvertörü', 'aktarma', 'D2F222E01A', [],
     'Ø ≈ 278 mm (temsili) · pompa çarkı, türbin, stator, kilitleme debriyajı', 'T',
     'Motorla şanzıman arasındaki yağlı kavrama. Pompa çarkı motorla döner ve yağı türbine üfler; türbin giriş milini çevirir. '
     'Stator, türbinden dönen yağı geri yönlendirip kalkışta torku artırır. Kalkışta türbin pompadan geri kalır (kayma); kilitleme '
     'debriyajı yüksek viteste ve devirde kapanınca kayma biter. Kabuğu yarı saydam çizildi. Çizim konvertör gövdesinin (çan); '
     'konvertörün kendi satırı indirilen çizimlerde yok.',
     f'{EPC}, çizim D2F222E01A (konvertör gövdesi); kilitleme: go4trans.com 4HP20', (0.12, 0, 0))
part('sanzimanpompasi', 'Şanzıman yağ pompası', 'aktarma', 'D2F223F03A', ['01', '03'],
     'Keçe Ø178 mm (katalog) · iç dişli 11 / dış çember 12 diş (temsili)', 'Y',
     'Tork konvertörünün göbeği çevirir; motor çalıştıkça şanzımana basınçlı yağ verir. Debriyajlar ve frenler bu yağ basıncıyla kapanır. ' + SIC,
     '', (0.2, 0, 0))
part('planetsetleri', 'Planet dişli setleri (2)', 'aktarma', 'D2F223F40A', ['01', '02', '03', '06', '09'],
     '1. takım: güneş 39, çember 81 · 2. takım: güneş 37, çember 95 diş (katalog) · planetler 21 / 29 diş (türetildi)', 'Y',
     'Her takımda ortada güneş dişlisi, çevresinde planet dişlileri (taşıyıcıya takılı) ve dışta iç dişli çember var. '
     'Bir eleman tutulup diğeri çevrilince üçüncüsü başka hızda döner; vitesleri bu verir. 1. taşıyıcı 2. çembere bağlı (çıkış), '
     '1. çember 2. taşıyıcıya bağlı. Planet diş sayıları çember ile güneş farkından türetildi; planet sayısı (4) temsili. ' + SIC,
     '', (0.40, 0, 0))
part('debriyajlar', 'B ve E debriyajları', 'aktarma', 'D2F223F07A', ['01', '03', '10', '11', '15', '20'],
     'Diskler dış Ø185 / iç Ø155 mm, 30 diş (katalog)', 'Y',
     'Debriyaj (kavrama) iki dönen parçayı birleştirir. Giriş milindeki tambur B ile 2. güneşi, E ile 1. çemberi (ve 2. taşıyıcıyı) çevirir. '
     'Diskler yağ basıncıyla sıkışınca kapanır. Kapalı debriyaj yeşil yanar. B debriyajının diskleri D2F223F15A çiziminde. ' + SIC,
     f'{EPC}, çizimler D2F223F07A, D2F223F15A', (0.48, 0, 0))
part('frenler', 'C, D ve F frenleri', 'aktarma', 'D2F223F65A', ['01', '03', '04', '05', '09', '15', '16'],
     'D balatası 155 × 214 mm · C ve F balatası 137 × 168,5 mm (katalog)', 'Y',
     'Fren burada bir dişli elemanını şanzıman gövdesine tutar, dönmesini durdurur. C 2. güneşi, D 1. çemberi (ve 2. taşıyıcıyı), '
     'F 1. güneşi tutar. Kapalı fren yeşil yanar. F freni D2F223F76A çiziminde. ' + SIC,
     f'{EPC}, çizimler D2F223F65A, D2F223F76A', (0.34, 0, 0))
part('valfgovdesi', 'Valf gövdesi (hidrolik blok)', 'aktarma', 'D2F225C01A', ['01'],
     '—', 'T',
     'Yağ kanalları ve sürgülü valflerden oluşan blok. Şanzıman beyni elektrovalfleri sürer; valfler yağı ilgili debriyaja ya da frene '
     'gönderir, vites böyle değişir. Gövdenin ön yüzündeki kapağın içinde. Elektrovalfler D2F225C25A çiziminde. ' + SIC,
     f'{EPC}, çizimler D2F225C01A, D2F225C25A', (0.25, 0, 0.12))
part('aradisli', 'Çıkış dişlisi ve ara mil', 'aktarma', 'D2F223F57A', ['02', '09'],
     'Çıkış 58 → ara mil 71 diş · ara mil pinyonu 23 → diferansiyel 66 diş (katalog)', 'Y',
     'Planet setinden çıkan hareket çıkış dişlisiyle ara mile, ara milin pinyonuyla diferansiyele geçer. Park (P) konumunda kilit tırnağı '
     'çıkıştaki park dişlisine girer, tekerlekler kilitlenir. Ara milin yeri dişli yarıçaplarından hesaplandı (temsili). ' + SIC,
     f'{EPC}, çizimler D2F223F57A, D2F222B05A ("CP 23X66 - CD 58X71")', (0.27, -0.06, 0))
part('diferansiyel', 'Diferansiyel', 'aktarma', 'D2F331A75A', ['01', '04'],
     'Çember 66 diş · son çevrim 71/58 × 66/23 ≈ 3,51 (katalog)', 'Y',
     'Gücü iki aks miline böler. Virajda dıştaki tekerleğin daha hızlı dönmesine izin verir (içindeki küçük dişliler sayesinde). '
     'Düz yolda bütün grup çemberle birlikte döner. ' + SIC,
     f'{EPC}, çizimler D2F331A75A, D2F222B05A', (0.25, -0.10, -0.12))

# --- ön takım, tekerlek ve fren (4. dalga · B1) ---
ONT = ('Ön aks çizimi OPR 10373/10374 arasında ikiye bölünüyor; araç bu aralıkta olabilir. '
       'Ana parçaların numaraları iki sürümde aynı; alt rotil (14) ve göbek somunu kodları farklı (D2F550B02A).')
part('lastik', 'Ön lastikler (205/60 R16)', 'ontakim', 'D2F554D01A', ['01'],
     '205/60 R16 · Ø ≈ 652 mm · genişlik 205 mm', 'Y',
     'Ebat varsayım: 16 inç jantın katalogdaki lastiği. Katalog çizimi OPR 11481 sonrası için; ebat aynı. Lastik yanağındaki yazıyla doğrulanacak.',
     '', (0, 0, 0), '2')
part('jant', 'Ön jantlar (6,5J16)', 'ontakim', 'D2F554A20A', ['01', '02', '10', '15'],
     '6,5J × 16 · ET44 · 5 bijon (12×1,25)', 'Y',
     'Çelik ya da alüminyum 16 inç; katalogda ikisi de 6,5J16 ET44. Kol deseni temsili. Desen: katalogdaki 16 inç "Univers" alüminyum jant (çağrı 01) varsayıldı; gerçek jant profili (flanş, oturma, hump, kanal) ve supap eklendi (v3.4).', '', (0, 0, 0), '2')
part('frendiski', 'Ön fren diskleri', 'ontakim', '', [],
     'Ø ≈ 290 mm, havalandırmalı (temsili)', 'T',
     'Bu motor-gövde için katalogda ön fren sayfası boş ("not found"); numara verilmedi, ölçü temsili. Diğer 407 motorlarında: 1.6 HDi, 1.8 ve 2.0 benzinli → Ø283×26 havalandırmalı (4246 P7); 2.2 HDi → Ø330×30. 2.0 HDi 136 için hangisi olduğu doğrulanmadı (docs/sasi_numaralar.md).', 'Katalogda sayfa yok', (0, 0, 0), '2')
part('kaliper', 'Ön fren kaliperleri ve balatalar', 'ontakim', '', [],
     'Tek pistonlu kayar kaliper (temsili)', 'T',
     'Disk gibi katalogda sayfası yok. Aksın arkasında, üstte varsayıldı. Diğer 407 motorlarında kaliper 4401 H2/H3 (Ø283 disk) ya da 4401 H4/H5 (Ø330 disk); bu araç için doğrulanmadı.', 'Katalogda sayfa yok', (0, 0.06, -0.06), '2')
part('gobek', 'Ön göbekler ve rulmanlar', 'ontakim', 'D2F550B03A', ['03', '04', '05', '29', '30'],
     'Göbek Ø83 · segman 85,4 × 77,2 × 2,5', 'Y', ONT, '', (0, 0, 0), '2')
part('porya', 'Porya (aks taşıyıcı) ve salıncak pimi', 'ontakim', 'D2F550B03A', ['01', '02', '27'],
     '—', 'T',
     '407 önde "salıncak pimi" kullanır: amortisör pime sabit, tekerlek taşıyıcı pimin etrafında döner. Şekil temsili. ' + ONT,
     '', (0, 0, 0), '2')
part('altsalincak', 'Alt salıncaklar ve burçlar', 'ontakim', 'D2F550B03A', ['06', '08', '10', '11', '13'],
     'Cıvatalar 14×1,5 ve 12×1,25', 'T',
     'Alt salıncak (06) preslenmiş sac üçgen; iç uçları ön aks şasisine (beşik) burçlarla bağlanır. Katalogdaki 07 alt değil, salıncak pimi tepesindeki üst salıncaktır (ayrı parça: Üst salıncaklar). Çizime göre 10 (C braketi + 11 burçları) üst salıncağın gövde braketidir, 13 burçları salıncak piminde (B) durur; bu satırlar burada da listeli. Aks şasisi kaporta grubunda bulundu (D2F335A21A).',
     '', (0, -0.06, 0), '2')
part('rotiller', 'Rotiller', 'ontakim', 'D2F550B03A', ['12', '14'],
     '—', 'T', 'Alt rotil (14) salıncağı taşıyıcıya, üst mafsal (12) taşıyıcıyı salıncak pimine bağlar. ' + ONT, '', (0, -0.03, 0), '4')
part('amortisor', 'Ön amortisörler', 'ontakim', 'D2F552A30A', ['01', '02'],
     '—', 'T', 'Normal süspansiyon (değişken süspansiyon yok). Üst ucu kuleye takozla bağlı; boy temsili.', '', (0, 0.10, 0), '2')
part('yay', 'Ön helezon yaylar', 'ontakim', 'D2F550A30A', ['01', '03', '04'],
     'İşaret: 1 kırmızı + 2 yeşil', 'Y',
     'Katalogda otomatik şanzımana ("HP AUTOMATIC GEARBOX") özel yay: senin aracın şanzımanını da doğruluyor. Sarım sayısı ve çap temsili.',
     '', (0, 0.14, 0), '2')
part('virajdemiri', 'Ön viraj demiri ve bağlantı çubukları', 'ontakim', 'D2F550C01A', ['01', '02', '03', '04'],
     'Çap 23,5 / 24 / 24,5 / 25 mm (hangisi olduğu bilinmiyor; 24 çizildi)', 'T',
     'Virajda gövdenin yatmasını azaltır. Uçları bağlantı çubuklarıyla amortisörlere gider (temsili).', '', (0, -0.08, -0.1))

# --- direksiyon (5. dalga · B2) ---
DIR_NOT = ('Elektro-hidrolik direksiyon: direksiyon motor kayışından değil, kendi elektrik motorlu pompasından (GEP) güç alır. '
           'Sol direksiyon, OPR 10597 öncesi sürüm.')
part('direksiyonkutusu', 'Direksiyon kutusu (kremayer)', 'direksiyon', 'D2F440A65A', ['01', '02', '03'],
     'Kremayer stroku 174 ya da 184 mm (iki sürüm var) · 2 bağlantı saplaması M14', 'T',
     DIR_NOT + ' Pinyon ve döner valf sürücü tarafında (sol). Hidrolik silindir sağ (boru) tarafında. 16 inç tekerlekte 3 mm ayar pulu (03). '
     'Ön aksın arkasında, aks şasisi üstünde varsayıldı; aks şasisi katalogda olmadığı için çizilmedi.', '', (0, -0.10, -0.06))
part('rotkollari', 'Rot kolları, rot başları ve körükler', 'direksiyon', 'D2F440D01A', ['03', '04', '05', '70'],
     'Rot başı somunu M10×1,25', 'T',
     'İç rot (03) kremayerin ucuna bilyayla bağlanır; körük (04) bu mafsalı korur. Rot başı (05) poryadaki rot kolu gözüne aşağıdan somunla (70) bağlanır. '
     'Rot ayarı kontra somunla yapılır (ön düzen).', '', (0, -0.05, -0.08), '2')
part('gep', 'Elektro-hidrolik direksiyon pompası (GEP)', 'direksiyon', 'D2F440G05A', ['01', '02', '05', '70', '71'],
     'Elektrik motoru + pompa + elektronik + yağ deposu tek ünite', 'T',
     'Direksiyon yağı basıncını elektrik motoru üretir; araç hızına ve direksiyon hareketine göre devir ayarlanır. '
     'Yeri: sağ önde, far arkasında alçakta, genleşme kabının altında (araç fotoğrafı + D2F440H51A boru düzeni). '
     'Bağlantıları: yüksek basınç ve dönüş boruları motorun önünden sola, kremayer valfine gider; dönüş yolu üzerinde ön alttaki soğutucu var. '
     'Elektrik: kalın güç kablosu 70 A maxi sigortadan (MF3, 407 sigorta listesine göre) ve BSM 7 numaralı 10 A sigortadan beslenir; '
     'araç hızı bilgisini hattan alır, hız arttıkça destek azalır. Arızasında direksiyon ağırlaşır (Rehber > Belirtiler > Direksiyon ağır). '
     'Depo kapağı (02) seviye çubukludur.', '', (-0.10, -0.04, 0.10))
part('direksiyonboru', 'Direksiyon boruları ve yağ soğutucusu', 'direksiyon', 'D2F440H51A', ['01', '02', '04', '07', '10', '80'],
     '—', 'T',
     'Yüksek basınç borusu (01) pompadan valfe, alçak basınç dönüşü (02) valften ön alttaki soğutucuya (04) ve oradan depoya gider. '
     'OPR 10555 öncesi sürüm. Güzergâh temsili.', '', (0.04, -0.06, 0))
part('direksiyonmili', 'Direksiyon ara mili ve kardan', 'direksiyon', 'D2F441C01A', ['01', '04', '05', '06'],
     'Kardan sıkma cıvatası M8×1,25 × 35', 'T',
     'Direksiyon kolonu (01, otomatik şanzımanlı sürüm 4123 ES) tek parça gelir; burada sadece motor bölmesindeki ara mil, kardanlar ve torpido geçiş contası (04) çizildi. '
     'Alt kardan pinyona sıkma cıvatası (05) ve emniyet klipsiyle (06) bağlanır.', '', (0, 0.06, -0.08))
# --- /direksiyon ---


# --- fren hidroliği (5. dalga · B5) ---
FRK = 'Konum temsili: sol direksiyon, sürücü tarafı (+X, şanzıman tarafı), torpido duvarı motorun ~40 cm arkasında varsayıldı.'
part('frenservosu', 'Fren servosu (Ø250)', 'fren', 'D2F445C25H', ['01', '02', '05', '06', '70'],
     'Ø250 mm · tek diyaframlı', 'Y',
     'Pedal kuvvetini motor vakumuyla büyütür. Sol direksiyon, OPR 11192 öncesi sürüm 4535 V7 (OPR 11193–12046 arası 4535 Z5). '
     'Arkasında döküm ara braket (2) ile torpidoya bağlanır. ' + FRK, '', (0, 0.12, -0.14))
part('anamerkez', 'Fren ana merkezi', 'fren', 'D2F446A01A', ['01', '05', '07', '70'],
     'Tandem · Ø22,2 mm (katalogdaki satır)', 'T',
     'Pedal basıncını iki ayrı devreye dağıtır. Dikkat: bu çizimdeki ana merkez satırı OPR 11683 sonrası (283×26 disk) içindir; '
     'bu aracın ana merkez numarası katalogda bulunamadı, çap doğrulanmalı. Şekil ve konum temsili.', '', (0, 0.06, 0.12))
part('hidrolikdeposu', 'Fren hidroliği deposu', 'fren', 'D2F446A01A', ['02', '03', '04'],
     '—', 'Y',
     'Ana merkezin üstüne oturur; MIN/MAX çizgileri ve seviye anahtarı var. Videoda torpidoda sol tarafta görülen hazne büyük olasılıkla bu.',
     '', (0, 0.22, 0.06))
part('vakumpompasi', 'Vakum pompası', 'fren', 'D2F445E12A', ['01', '02', '03', '70'],
     '3 cıvata M6', 'T',
     'Dizelde emme vakumu olmadığı için servo vakumunu bu pompa üretir. Katalog çiziminde silindir kapağının ucuna bağlı ve eksantrikten tahrikli; '
     'şanzıman tarafındaki uçta, egzoz eksantriği ekseninde varsayıldı.', '', (0.12, 0.04, 0))
part('vakumhortumu', 'Servo vakum hortumu ve çek valf', 'fren', 'D2F445C25H', ['03'],
     '—', 'T', 'Vakum pompasından servonun çek valfine gider (OPR 11192 öncesi sürüm). Güzergâh temsili.', '', (0.04, 0.14, -0.04))
part('absblogu', 'ABS hidrolik bloğu ve beyni', 'fren', 'D2F445J30A', [],
     '2 giriş · 4 çıkış (temsili)', 'T',
     'Tekerlek kilitlenmesini önler. Katalogdaki blok sayfası yalnız OPR 11074 sonrası ESP (Bosch 8.1) içindir; bu aracın (OPR ≈ 10311–10555) '
     'ABS bloğunun sayfası yok, numara verilmedi. Şekil Bosch 8.x benzeri, konum (servo altında) temsili.', '', (0, -0.04, -0.14))
part('frenborulari', 'Fren boruları ve klipsleri', 'fren', 'D2F448A75A', ['01', '06', '08'],
     'Boru Ø4,75 mm (temsili)', 'T',
     'Ana merkez → ABS (2), ABS → ön kaliper hortumları (2) ve tabandan arka aksa (2). Arka borular arka takım eklenince kaliperlere bağlanacak; '
     'şimdilik arka aks hizasında bitiyor. Güzergâh temsili.', '', (0, -0.06, 0))
# --- /fren ---


# --- arka takım (5. dalga) ---
ARK = 'Arka aks: araçta aks mesafesi 2725 mm, iz ≈ 1,51 m (temsili). '
part('arkalastik', 'Arka lastikler (205/60 R16)', 'arkatakim', 'D2F554D01A', ['01'],
     '205/60 R16 · Ø ≈ 652 mm', 'Y', 'Ön lastiklerle aynı ebat varsayıldı (ön lastik modeli arka aksa taşındı). ' + ARK, '', (0, 0, 0), '2')
part('arkajant', 'Arka jantlar (6,5J16)', 'arkatakim', 'D2F554A20A', ['01', '15'],
     '6,5J × 16 · ET44 · 5 bijon', 'Y', 'Ön jantlarla aynı ("Univers" deseni varsayımı).', '', (0, 0, 0), '2')
part('arkagobek', 'Arka göbek rulmanları ve ABS çarkı', 'arkatakim', 'D2F551G01A', ['02', '03', '04', '05'],
     'Göbek somunu M30 × 1,5', 'Y', 'Rulman flanşlı göbekle tek parça (2). Somun (3) ve tapa (4) jant göbek kapağının altında. ABS çarkı (5) sensörün okuduğu dişli halka.', '', (0, 0, 0), '2')
part('arkaporya', 'Arka porya (salıncak pimi)', 'arkatakim', 'D2F551G01A', ['01'],
     '—', 'T', 'Göbeği taşır; üst salıncak, iki alt kol, toe ayar kolu ve amortisör buna bağlanır. Döküm şekli temsili.', '', (0, 0, 0), '2')
part('arkadisk', 'Arka fren diskleri ve toz sacları', 'arkatakim', 'D2F442E01A', ['03', '70', '71'],
     'Dolu disk · Ø ≈ 290 × 12 mm (temsili)', 'T', 'Diskin kendi satırı bu katalog sayfasında listelenmiyor; numara verilmedi. Toz sacı (3) 31.12.2011 öncesi araçlarda var.', '', (0, 0, 0), '2')
part('arkakaliper', 'Arka kaliperler (el frenli) ve balatalar', 'arkatakim', 'D2F442E01A', ['02', '04', '05', '06', '07', '08', '09'],
     'Kaliper cıvatası 12 × 1,5 – 30', 'Y', 'Kaliper silindirinde el freni mekanizması ve kolu var; el freni teli bu kola bağlanır. Balata seti OPR 11633 öncesi sürüm.', '', (0, 0.06, -0.06), '2')
part('arkakollar', 'Arka kollar ve burçlar', 'arkatakim', 'D2F551A60A', ['01', '02', '03', '08', '09', '10', '11', '19'],
     'Cıvatalar 12 × 1,25 ve 12 × 1,75', 'T',
     'Çok kollu arka süspansiyon: üst salıncak (01), yay tablalı alt enine kol (02), boyuna alt kol (03), toe ayar kolu (08), burçlar (09–11), darbe takozu (19). Kol geometrisi temsili.',
     '', (0, -0.05, 0))
part('arkatravers', 'Arka travers (aks şasisi)', 'arkatakim', 'D2F551A26A', ['01', '05', '06', '07', '20'],
     'Travers cıvatası 12 × 1,75 – 115', 'T', 'Kolları taşır, gövdeye 4 esnek takozla (05) bağlanır. OPR 10940 öncesi sürüm. Şekil temsili.', '', (0, -0.12, 0))
part('arkavirajdemiri', 'Arka viraj demiri ve bağlantı çubukları', 'arkatakim', 'D2F551A26A', ['02', '03', '04'],
     'Sertlik 15 100 N/mm', 'T', 'Traverse yataklarla (03) bağlı; uçları bağlantı çubuklarıyla (04) alt kollara gider.', '', (0, -0.1, -0.08))
part('arkayay', 'Arka helezon yaylar', 'arkatakim', 'D2F551A26A', ['12', '14'],
     '—', 'T', 'Yay alt enine kolun tablasıyla gövde arasında, amortisörden ayrı. Numara donanıma göre 5102 K7 ya da K6 (CD çalar / sunroof); senin araçta hangisi olduğu bilinmiyor.', '', (0, 0.12, 0), '2')
part('arkaamortisor', 'Arka amortisörler', 'arkatakim', 'D2F552C01A', ['01', '02', '03', '04', '06'],
     '—', 'T', 'Normal süspansiyon. Numara üretim tarihine göre değişiyor (OPR 10339 öncesi 5206 AY, sonrası 5206 FG). Alt göz poryada, üst göz gövdede.', '', (0, 0.1, -0.05), '2')
part('elfreni', 'El freni kolu ve telleri', 'arkatakim', 'D2F447A01A', ['01', '02', '03', '04', '05', '09'],
     '—', 'T', 'Kol (1) ön koltuklar arasında; dengeleyiciden iki tel (3) arka kaliperlerin kollarına gider. Güzergâh temsili (depo ve egzozun yanından).', '', (0, 0.1, 0))
# --- /arka takım ---

# --- şasi eksikleri (gece D1-C: üst salıncak, ön aks şasisi) ---
part('ustsalincak', 'Üst salıncaklar ve gövde braketleri', 'ontakim', 'D2F550B03A', ['07', '10', '19', '21'],
     'Dış cıvata 12×1,25 – 195 mm (19)', 'T',
     'Salıncak piminin (B) tepesindeki kulaklara uzun cıvatayla (19), iç uçları gövdeye cıvatalı C braketine (10) burçlarla bağlanır. '
     'Salıncak pimi direksiyonla dönmediği için bu kol da dönmez. Kol amortisör kelepçesinin iç yanından ve yay tablasının altından geçer; '
     'hava kutusu, sol takoz ve vites seçici koluyla çakışmasın diye alçakta çizildi (konum temsili, diğer parçalar taşınmadı). ' + ONT,
     '', (0, 0.10, 0), '2')
part('onakssasisi', 'Ön aks şasisi (beşik) ve ön çerçeve', 'ontakim', 'D2F335A21A', ['01', '02', '04', '05', '07', '08', '09', '12', '21', '22'],
     'Gövde cıvataları 14×2,0 – 95 ve 45 mm', 'T',
     'Alt salıncakları, direksiyon kutusunu ve alt tork kolunu taşır; gövdeye dört esnek takozla (09 arka, 12 ön) bağlanır. '
     'Katalogda kaporta grubunda ("subframe") bulundu: OPR 11983 öncesi çizim. Arka travers (01) OPR 10181–11346 arası 3502 CQ (daha eskisi 3502 AK), '
     'ön çerçeve (02) OPR 11318 öncesi 3502 AG. Şekil temsili: bağlantı noktaları mevcut parçalardan (salıncak burçları, kremayer ayakları, tork kolu) alındı; '
     'viraj demiri, egzoz iniş borusu ve yakıt boruları için boşluk bırakıldı.',
     f'{EPC}, çizim D2F335A21A (kaporta: subframe)', (0, -0.18, 0))
# --- /şasi eksikleri ---

# --- kabin mekaniği (gece D1-C: kolon ve simit, pedallar, vites kolu, gösterge paneli iskeleti) ---
KBN = 'Konum temsili: sol direksiyon, sürücü tarafı solda (+X); torpido duvarı motorun yaklaşık 56 cm arkasında varsayıldı.'
part('direksiyonkolonu', 'Direksiyon kolonu (üst)', 'kabin', 'D2F441C01A', ['01', '72'],
     'Kolon eğimi ≈ 23° (temsili) · 4 bağlama somunu 8×1,25', 'T',
     'Ara milin üst kardanından simide uzanır; taşıyıcı plakasıyla kabin traversine 4 somunla (72) bağlanır. Elle ayarlı: ayar kolu sürücünün solunda, '
     'kontak kilidi sağ yanda. Otomatik şanzımanlı araçta kolon 4123 ES; ara milde birlikte gelir (motor bölmesindeki kısmı: Direksiyon ara mili ve kardan). '
     'Çizim OPR 10555 öncesi için. ' + KBN, '', (0, 0.10, -0.12))
part('direksiyonsimidi', 'Direksiyon simidi, hava yastığı ve kolon kapakları', 'kabin', 'D2F441A01A', ['01', '02', '04', '05', '07'],
     'Simit Ø ≈ 372 mm (temsili) · simit cıvatası 12×1,75 – 30', 'T',
     'Bu dönemde simit 4 kollu: kauçuk 4109 HS (OPR 10069 sonrası) ya da deri 4109 HT (OPR 10081–11191); 3 kollu simit OPR 10920 sonrası. '
     'Hava yastığı modülünün numarası bu çizimde yok; göbek düz bir şekil olarak, amblemsiz çizildi. Simit sabit (dönmesi gerekli değil). Kolon kapakları yarı saydam.',
     '', (0, 0.16, -0.25))
part('pedalbraketi', 'Pedal braketi, fren itme çubuğu ve stop müşürü', 'kabin', 'D2F445A10A', ['01', '04', '05', '07', '10', '71', '72'],
     '4 somun 8×1,25 (servo saplamaları)', 'T',
     'Otomatik şanzımanlı (BVA4), sol direksiyon, OPR 10577 öncesi çizim (sonrası D2F445A10B). Kutu fren servosunun 4 saplamasıyla torpido duvarına bağlanır, '
     'üstten kabin traversine destek alır. Servo itme çubuğu pedal pimine (07) bağlı; stop lambası müşürü (10) pedal koluna dayanır. ' + KBN,
     '', (0, 0.0, -0.12))
part('frenpedali', 'Fren pedalı', 'kabin', 'D2F445A10A', ['02', '03'],
     'Otomatikte geniş tek pedal (kapak 4504 13)', 'T',
     'Pedal kuvveti itme çubuğuyla fren servosuna gider. Kol, direksiyon milinin yanından geçmek için içe (araç ortasına doğru) kıvrılır; şekil temsili.',
     '', (0, -0.04, -0.18))
part('gazpedali', 'Gaz pedalı (elektronik)', 'kabin', 'D2F116A01A', ['01', '02', '70', '71'],
     '—', 'T',
     'Pedalda tel yok: konum sensörü motor beynine sinyal verir. Hız sabitleyici/sınırlayıcı yoksa 1601 N5, varsa 1601 Q4 (OPR 11559/11561 öncesi). '
     'Torpido duvarına 3 cıvatayla (70/71) asılı; altında taban tamponu (02). ' + KBN, f'{EPC}, çizim D2F116A01A (hava ve yakıt besleme grubu)', (0, -0.04, -0.15))
part('viteskonsolu', 'Vites kolu konsolu (P-R-N-D / M)', 'kabin', 'D2F224D55A', ['01', '03', '04', '05', '70'],
     'Yollar: P-R-N-D, sürücü tarafında M (+/−)', 'T',
     'HP otomatik şanzıman (4HP20) kumandası. Izgara (03) OPR 10615 öncesi 2461 E3, sonrası 2456 F4. Gövde yarı saydam çizildi: içindeki kol pivotu ve kablo bağlantısı görünür. '
     'Tünel üstünde, el freninin önünde varsayıldı.', '', (0, 0.10, -0.08))
part('viteskolu', 'Vites kolu ve topuzu', 'kabin', 'D2F224D55A', ['02'],
     '—', 'T',
     'Vites seçilince (P → R → N → D) kol oynar; kablo şanzımandaki seçici kolu da çevirir. M (sıralı) konumunda kol D yolundan sürücü tarafına geçer, '
     'şanzıman kolu D\'de kalır (+/− vitesler elektrikle). Topuz: deri 2403 Z8 ya da kromlu 2403 EF.', '', (0, 0.20, -0.08))
part('viteskablosu', 'Vites kumanda kablosu ve şanzıman braketi', 'kabin', 'D2F224D62A', ['02', '03', '71'],
     'Kılıf Ø11 (temsili)', 'T',
     'Kabindeki koldan şanzımandaki seçici kola gider. Isıtıcı ünitesinin altından torpido duvarına (lastik geçiş), motor bölmesinde şanzımanın arkasından geçer; '
     'güzergâh temsili. Kılıf ucu şanzıman braketine (02) klipsle (71) tutturulur. İç tel, iki uçtaki hareketli kollarda çubuk olarak görünür.', '', (0.05, -0.04, -0.06))
part('secicikol', 'Şanzıman vites seçici kolu', 'aktarma', 'D2F224D62A', ['01', '70'],
     '—', 'T',
     'Şanzımanın üstündeki dikey seçici miline sıkılır. Kumanda kablosu bu kolu çevirerek P, R, N, D konumlarını seçer (konum başına ≈ 9°, temsili); '
     'kabindeki vites koluyla birlikte döner.', '', (0.25, 0, 0))
part('kabintraversi', 'Kabin traversi (gösterge paneli kirişi)', 'kabin', '', [],
     'Sürücü tarafı Ø60, yolcu tarafı Ø46 boru (temsili)', 'T',
     'Ön direkler arasında, torpidonun arkasında enine kiriş: direksiyon kolonu, pedal braketi desteği, gösterge kümesi ve orta konsol buna bağlanır. '
     'Isıtıcı ünitesinin üstünden ve arkasından geçer. Katalogda bu kirişin sayfası bulunamadı; numara verilmedi.',
     'Katalogda sayfa yok (equip 10 yalnız anahtarlar; kaporta "crossmember" grubu torpido sacları)', (0, 0.22, -0.05))
part('gostergekumesi', 'Gösterge kümesi', 'kabin', 'D2F661A01A', [],
     '≈ 300 × 120 mm (temsili)', 'T',
     'Hız ve devir kadranları, ortada ekran, iki küçük kadran (yakıt, su sıcaklığı). Katalog çizimi km/h ve standart yağ seviyesi göstergeli, OPR 11556 öncesi; '
     'bu çizimde numara satırı yok (OPR 11557 sonrası 6103 95). Yazı ve amblem çizilmedi.', '', (0, 0.28, -0.05))
part('ortakonsol', 'Orta konsol iskeleti', 'kabin', '', [],
     '—', 'T',
     'Traversten inen taşıyıcılar, konsol rayları ve tünele/tabana ayaklar; döşeme çizilmedi. Vites konsolu ve el freni kolu rayların arasında. Numara katalogda yok.',
     'Temsili; katalogda iskelet sayfası bulunamadı', (0, 0.05, -0.22))
# --- /kabin ---



# --- elektrik tesisatı (gece D2-B: sistem 'tesisat', BSM/BSI, demetler) ---
# Katalog: elec 8 (units / connector boards), 16–18 (ön, orta, arka demetler), 13 (akü kabloları). Sigorta haritası: sigortalar.json
# (el kitabı kaynaklı yayınlar; ayrıntı docs/elektrik_kaynaklar.md). Şekil ve güzergâh temsili.
import re as _re
def _tes_uygun(a):                                 # satır bu araca uyar mı? (BVA4, sol direksiyon, Siemens, OPR 10311–10555)
    a = _re.sub(r'Except [^|]*?(?= And | Or |$)', '', a or '')
    if _re.search(r'BVA AM6|BVM6|BVM5|\bAL4\b|RIGHT HAND DRIVE|MOUNTING DELPHI|BSI EVOLUTION', a): return False
    if any(int(n) > 10555 for n in _re.findall(r'Since OPR (\d+)', a)): return False
    if any(int(n) < 10311 for n in _re.findall(r'Until OPR (\d+)', a)): return False
    return True
def _tes_suz(rows):                                # uymayan satırları at; bir kodun hiç satırı kalmıyorsa hepsini bırak
    out = []
    for c in dict.fromkeys(r['code'] for r in rows):
        rs = [r for r in rows if r['code'] == c]
        ok = [r for r in rs if _tes_uygun(r['applicable'])]
        out += ok or rs
    return out
def tpart(*a, suz=True, arac=''):
    part(*a)
    if suz: P[-1]['satirlar'] = _tes_suz(P[-1]['satirlar'])
    if arac: P[-1]['arac'] = arac
TES_T = 'Güzergâh ve konnektör yerleri temsili: PSA devre şeması herkese açık değil (docs/elektrik_kaynaklar.md). '
part_tes = tpart
part_tes('akukablolari', 'Akü kabloları (+ ve şase)', 'tesisat', 'D2F556A01A', ['02', '03'],
     'Kesit ≈ 25–35 mm² (temsili)', 'T',
     'Artı kablo (03; BVA4, OPR 10311 sonrası, Bosch ESP 8.1 hariç: 5642 HF) aküden motor bölmesi sigorta kutusuna (BSM) ve oradan marş motoruna gider. '
     'Eksi kablo (02, BVA4: 5638 K5) akünün eksi ucunu şanzımana ve gövdeye bağlar (şase). Eksi kablo sökülünce tüm araç akımsız kalır. ' + TES_T,
     '', (0, 0, 0))
part_tes('bsm', 'Motor bölmesi sigorta kutusu (BSM)', 'tesisat', 'D2F665H01A', ['01', '04', '05', '06', '08', '12'],
     '≈ 100 × 130 × 170 mm (temsili) · 9 mini + 5 maxi sigorta', 'T',
     'BSM ("Boîtier de Servitude Moteur"): motor tarafının sigorta ve röle kutusu; akünün artı kablosu buraya gelir. Motor beyni, korna, silecek, '
     'şanzıman beyni ve direksiyon pompası sigortaları burada. Kutunun satırı (01) bu aracın aralığı (OPR 10311–10555) için boş: 10067\'ye kadar ve '
     '10801–11192 arası 6500 CG, 10670–10800 arası 6500 AY (yenisi 6500 CG); büyük olasılıkla 6500 CG. Röle kutusu (04), maxi sigorta bloğu (05) ve '
     'dizel anahtarlama-koruma ünitesi (06) ayrı parça. Kendi kapağı çizilmedi: beyin kutusuyla ortak büyük kapağın altında (araç fotoğrafları). ' + TES_T, '', (0.06, 0.12, 0.04),
     arac='Fotoğrafta görüldü: akünün yanında siyah sigorta kutusu (sol ön). Tam yeri ve biçimi temsili.')
part_tes('motordemeti', 'Motor kablo demeti', 'tesisat', 'D2F660D55A', ['01', '02', '15', '16', '17'],
     'Ana demet Ø ≈ 20 mm (temsili)', 'T',
     'Motor beynini sensörlere ve aktüatörlere bağlar: enjektörler (demet enjektör sırası boyunca, torpido tarafında), debimetre, kızdırma kutusu, alternatör; '
     'motor beyninin beslemesi BSM\'den gelir. Bu araç için satır: 6569 85 (BVA4, OPR 10311 sonrası). Ek kablo (02) 1920 JJ (OPR 10164 sonrası). ' + TES_T,
     '', (0, 0.06, 0))
part_tes('ondemet', 'Ön demet (motor bölmesi ana demeti)', 'tesisat', 'D2F660C10A', ['01', '08', '50', '55'],
     'Ana demet Ø ≈ 20 mm (temsili)', 'T',
     'BSM\'den farlara, kornaya, soğutma fanına, direksiyon pompasına (GEP), genleşme kabı seviye sensörüne ve şanzıman beynine gider; '
     'torpido duvarındaki lastik geçişten kabine girip BSI\'ya bağlanır, ABS beyni dalı da buradan ayrılır. Halojen farlı, BVA4, OPR 10283–10555: '
     '6568 EY (lastik basınç uyarılı) ya da 6568 EZ (uyarısız). Korna diski temsili olarak bu parçada çizildi. ' + TES_T, '', (0, 0, 0.04))
part_tes('bsi', 'BSI (kabin sigorta kutusu ve akıllı ara birim)', 'tesisat', 'D2F665G01A', ['01', '10', '15', '16', '20', '21', '22', '25'],
     '≈ 150 × 130 × 70 mm (temsili) · mini sigortalar + PARC şöntü', 'T',
     'BSI = "Boîtier de Servitude Intelligent": aracın gövde beyni. Kabin sigortalarını taşır; kapı kilitleri, camlar, silecekler, lambalar ve gösterge '
     'gibi işleri yönetir, diğer beyinlerle çok-yollu (multipleks/CAN) hatla konuşur. Sol direksiyonda sürücü tarafında, gösterge paneli altında. '
     'Dokununca sigorta haritası açılır. Kutunun satırı (01) OPR 10311–10555 için boş: 10233\'e kadar Siemens 6580 FW, 10738–10919 arası JCAE; '
     'yazılımı araca göre yapılandırılır (VIN ile sipariş). Katalogdaki sigorta takımı: 10 A × 3, 15 A × 6, 20 A × 1, 30 A × 4, 40 A × 1 ve yeşil şönt. ' + TES_T,
     '', (0, -0.06, -0.06))
part_tes('kabindemeti', 'Kabin demeti (gösterge paneli)', 'tesisat', 'D2F660T50A', ['01', '55', '57'],
     '—', 'T',
     'Sol direksiyon. BSI\'dan gösterge kümesine, direksiyon altı kumandalara, fren pedalındaki stop müşürüne ve vites konsoluna gider (yolcu tarafı dalları çizilmedi). '
     'Numara donanıma göre değişir: yan/perde hava yastığı tipi, ses amfisi ve hafızalı koltuk (OPR 10283–10555 için 6513 XN, XP, XQ, XR …). ' + TES_T,
     '', (0, 0, -0.04))
part_tes('arkademet', 'Arka demet (taban, depo, bagaj)', 'tesisat', 'D2F660V05A', ['01'],
     '—', 'T',
     'BSI\'dan sol marşpiyel boyunca tabandan geçer: yakıt deposu pompası/şamandırası, bagaj sigorta kutusu ve stop lambaları. '
     'Bu araç için 6534 PQ (OPR 10283 sonrası). ' + TES_T, '', (0, 0, 0))
part_tes('bagajsigorta', 'Bagaj sigorta kutusu', 'tesisat', 'D2F886A80A', ['01', '20', '21'],
     '5 sigorta (temsili kutu)', 'T',
     'Bagajın sağ yan panelinde. Arka cam rezistansı (40 A), FAP katkı sistemi, yakıt kapağı kilidi, arka 12 V priz. Katalogda kutuyla 15 A × 3 ve 40 A × 1 sigorta geliyor. '
     'Dokununca sigorta haritası açılır. Konum temsili.', '', (0, 0, 0))
next(s for s in SYSTEMS if s['id'] == 'tesisat')['anlatim'] = (
    'Elektrik tesisatı, aküden ve alternatörden gelen akımı sigortalardan geçirip beyinlere, motorlara ve lambalara dağıtır. '
    'Akünün yanındaki sigorta kutusu (BSM) motor tarafını, sürücü tarafında gösterge paneli altındaki BSI ise kabin tarafını besler ve yönetir. '
    'Kablolar demet hâlinde gider: motor demeti enjektörlere ve sensörlere, ön demet farlara ve fana, arka demet depoya ve stoplara uzanır. '
    'Sigorta kutusuna dokununca sigorta haritası açılır; demet güzergâhları temsilidir.')
# --- /elektrik tesisatı ---


# --- klima ve kalorifer (6. dalga) ---
KLN = 'Kondenser ve klima borularının kendi numaraları bu araç için katalogda yok; şekil çizimden, konum temsili.'
part('kondenser', 'Klima kondenseri ve kurutucu', 'klima', 'D2F667P01A', ['07', '10'],
     'Çekirdek ≈ 600 × 360 × 16 mm (temsili)', 'T',
     'Radyatörün önünde; kompresörden gelen sıcak gazı soğutup sıvılaştırır. Yanındaki şişe kurutucu (nem tutucu). '
     'Giriş bloğunda basınç müşürü var. Katalogda yalnız takoz (7) ve etiket (10) satırları çıktı. ' + KLN, '', (0, 0, 0.15))
part('klimaborulari', 'Klima boruları ve servis ventilleri', 'klima', '', [],
     'Basma Ø11 · emme Ø16 · sıvı Ø9 (temsili)', 'T',
     'Kompresör → kondenser (basma), kurutucu → genleşme valfi (sıvı hattı), evaporatör → kompresör (emme). '
     'Kırmızı kapaklı ventil yüksek, mavi kapaklı alçak basınç dolum ağzı. ' + KLN, 'Katalogda sayfa yok', (0, 0.04, 0))
part('genlesmevalfi', 'Genleşme valfi (ekspansiyon valfi)', 'klima', 'D2F667H01A', ['02', '05'],
     '—', 'Y',
     'Torpido duvarında, evaporatör girişinde. Sıvı soğutucunun basıncını düşürüp evaporatöre püskürtür; katalogda '
     '"refrigerant pressure relief valve" adıyla geçiyor. Bağlama plakası (5) ile birlikte. Yeri temsili.', '', (0, 0, 0.08))
part('isiticiunitesi', 'Isıtıcı / klima ünitesi (evaporatör gövdesi)', 'klima', 'D2F667H01A', ['01'],
     '≈ 380 × 340 × 265 mm + fan gövdesi (temsili)', 'T',
     'Kabinde, torpidonun arkasında. İçinde evaporatör ve kalorifer peteği var; klapeler havayı ön cama, havalandırma '
     'ağızlarına ve ayaklara dağıtır. Numara klima tipine göre değişir (tek/çift bölge, ek ısıtıcı var/yok). '
     'Klape motorları ve tahliye borusu D2F667C10A çiziminde.', f'{EPC}, çizimler D2F667H01A, D2F667C10A', (0, 0.15, -0.15))
part('kabinfani', 'Kabin fanı (kalorifer motoru)', 'klima', 'D2F667B01A', ['01'],
     'Çark Ø ≈ 190 mm (temsili)', 'Y',
     'Fan gövdesinin altına takılır, havayı polen filtresinden geçirip üniteye üfler. OPR 11437 öncesi sürüm. '
     'Çark "Çalıştır" ile döner.', '', (0, -0.15, 0))
part('polenfiltresi', 'Polen filtresi (aktif karbonlu)', 'klima', 'D2F667C10A', ['05', '06'],
     '—', 'Y',
     'Kabine giren havayı süzer; yolcu tarafında, fan gövdesinin altındaki yuvaya kayar. Kapak (6) ile kapanır. '
     'Yılda bir ya da 15 000 km\'de değişir.', '', (-0.15, -0.05, 0))
part('kaloriferpetegi', 'Kalorifer peteği', 'klima', 'D2F667D16A', ['01', '02', '03', '05', '06'],
     '≈ 240 × 180 × 24 mm (temsili)', 'T',
     'Ünitenin içinde; motor suyu içinden geçerek kabin havasını ısıtır. Boruları torpido duvarından motor bölmesine çıkar. '
     'Çizim ek ısıtıcılı sürüm (D16A); ek ısıtıcısız araçta D2F667D15A (aynı petek).', '', (0, -0.05, -0.25))
part('kaloriferhortumlari', 'Kalorifer hortumları', 'klima', 'D2F667D16A', ['07', '08', '09', '10', '15', '20', '24'],
     'İç çap ≈ 16 mm (temsili)', 'T',
     'Su çıkış gövdesinden kalorifer peteğine giden ve dönen iki hortum. Otomatik şanzımanlı (BVA4) satırlar: 07, 08 (6466 CS), '
     '10 (6466 CA), braket 20. Güzergâh hava kutusunun altından ve fren servosunun yanından temsili.', '', (0, 0.06, 0))
# --- /klima ---


# --- kaporta (6. dalga) ---
KAP = ('Gövde, ölçü çiziminden ve fotoğraflardan ölçülen 30 istasyonluk kesit tablosuyla kuruldu (docs/kaporta_olculer.md). '
       'Siluet ±2 cm; kapı, far ve cam çizgileri fotoğraftan yorum. Varsayılan gizli, Kaporta düğmesiyle görünür.')
KSRC = ('Ölçüler: Peugeot 407 sedan (2004–2008) resmî ölçü çizimi — 4676 × 1811 × 1447, aks 2725, ön çıkıntı 1029, arka çıkıntı 922, '
        'iz 1560/1526 mm — ve Wikimedia Commons fotoğrafları; kesit tablosu docs/kaporta_olculer.md')
part('kaput', 'Kaput', 'kaporta', '', [], 'Menteşe ekseni cam altında; açılma ~48°', 'T',
     'Motoru görmek için varsayılan açık; bilgi panelindeki düğmeyle ya da seçiliyken kaputa yeniden dokununca kapanır/açılır. Kaput çubuğu yalnız tam açıkken takılı görünür. Ön kenarı üstten bakınca V biçiminde, farların üstünden geçer. '
     'İç takviye çerçevesi, menteşeler ve sol öndeki kaput çubuğu var. ' + KAP, KSRC, (0, 0.35, 0))
part('onpanel', 'Ön tampon ve ızgara', 'kaporta', '', [], 'Ön çıkıntı 1029 mm; hava girişi ≈ 1,0 × 0,19 m', 'T',
     'Alçak, trapez büyük hava girişi ("kedi ağzı") ve yatay krom çıtalar, farlar arasında ince üst ızgara yarığı, '
     'sis farı cepleri, yan yarıklar, plaka yeri ve alt dudak. Amblem çizilmedi. ' + KAP, KSRC, (0, 0, 0.4))
part('camurluklar', 'Çamurluklar, marşpiyeller ve davlumbazlar', 'kaporta', '', [], 'Kemer açıklığı yarıçapı ≈ 390 mm', 'T',
     'Ön ve arka çamurluklar, kapı altı marşpiyeller, daire kesimli kemerler, içe kıvrık kemer dudakları ve plastik iç davlumbazlar. '
     'Sağ arka çamurlukta yakıt kapağı. ' + KAP, KSRC, (0, 0.05, 0))
part('solkapilar', 'Sol kapılar (ön ve arka)', 'kaporta', '', [], 'Kapı aralıkları z −0,42 / −1,52 / −2,53 m (araç çerçevesi)', 'T',
     'Sürücü tarafı. Her kapı kendi menteşe ekseninde ~65° açılır (seçiliyken kapıya yeniden dokun, paneldeki düğme ya da alttaki Kapılar düğmesi). Kapı camları, siyah B direği, alt koruma şeridi, '
     'gövde renkli kollar ve dikiz aynası dahil. ' + KAP, KSRC, (0.35, 0, 0), '2')
part('sagkapilar', 'Sağ kapılar (ön ve arka)', 'kaporta', '', [], 'Kapı aralıkları z −0,42 / −1,52 / −2,53 m (araç çerçevesi)', 'T',
     'Yolcu tarafı. Her kapı kendi menteşe ekseninde ~65° açılır (seçiliyken kapıya yeniden dokun, paneldeki düğme ya da alttaki Kapılar düğmesi). Kapı camları, siyah B direği, alt koruma şeridi, kollar ve dikiz aynası dahil. '
     + KAP, KSRC, (-0.35, 0, 0), '2')
part('tavan', 'Tavan ve direkler', 'kaporta', '', [], 'Tavan yüksekliği 1447 mm (z ≈ −1,8 m)', 'T',
     'Tavan, A ve C direkleri, cam çerçeveleri, cam altı ızgarası, silecekler ve tavandaki anten. ' + KAP, KSRC, (0, 0.4, 0))
part('camlar', 'Camlar', 'kaporta', '', [], 'Ön cam yandan ≈ 22° yatık', 'T',
     'Ön cam ve arka cam; koyu saydam, kenarlarında siyah conta. Kapı camları kapı parçalarında. ' + KAP, KSRC, (0, 0.25, 0))
part('bagaj', 'Bagaj kapağı ve arka tampon', 'kaporta', '', [], 'Arka çıkıntı 922 mm', 'T',
     'Kısa bagaj kapağı (arka cam altındaki menteşe ekseninde ~70° açılır), arka tampon, koyu şerit, plaka yeri '
     've alt difüzör. ' + KAP, KSRC, (0, 0.1, -0.4))
part('farlar', 'Farlar ve stop lambaları', 'kaporta', '', [], 'Ön far boyu ≈ 0,6 m (cam altından çamurluk üstüne)', 'T',
     '407\'ye özgü uzun, geriye kaçan ön farlar (koyu krom iç gövde, projektör merceği ve yansıtıcı çanağı camın arkasında, arka ucunda sinyal), sis farları, yan sinyaller, yatay stop lambaları '
     've tampon reflektörleri. ' + KAP, KSRC, (0, 0.05, 0.15))
part('govdeiskeleti', 'Gövde iskeleti', 'kaporta', '', [], 'Torpido duvarı z ≈ −0,41 m (araç çerçevesi)', 'T',
     'Torpido duvarı, cam altı sacı, amortisör kule tablaları (ön amortisör üst noktasında), egzoz tünelli kabin tabanı, '
     'ön ve arka tampon kirişleri. ' + KAP, KSRC, (0, -0.1, 0))
# --- /kaporta ---


# --- cıvatalar ---
part('kafacivata', 'Silindir kapağı cıvataları (10)', 'civata', 'D2F002A72A', ['10'],
     'M12×1,5 · boy 126 mm', 'D', 'Tek kullanımlık; sökülünce yenisi takılır.', '', (0, 0.46, 0), '10')
part('kepcivata', 'Ana yatak cıvataları (10)', 'civata', 'D2F001C73A', ['08'],
     'M12×1,5 · boy 81 mm', 'D', '', '', (0, -0.22, 0), '10')
part('biyelcivata', 'Biyel cıvataları (8)', 'civata', 'D2F006A72A', ['05'],
     'M9×1,0', 'D', '', '', (0, 0.06, 0), '8')

# Aracın kendi videosundan (IMG_3608, 18.12.2026) görülenler
ARAC = {
    'havakutusu': 'Videoda görüldü: şanzıman tarafında, üstte, torpidodan öne uzanan büyük kutu.',
    'debimetre': 'Videoda görüldü: hava kutusunun çıkışında, kablolu.',
    'turbogiris': 'Videoda görüldü: debimetreden arkaya, torpido tarafındaki turboya giden körüklü hortum.',
    'turbo': 'Videoda turbo torpido tarafında, ortanın biraz şanzıman tarafında (hortumun gittiği yer).',
    'aku': 'Videoda görüldü: sol önde, hava kutusunun önünde.',
    'kapaklar': 'Videoda görüldü: triger tarafında üstte siyah plastik kapak.',
    'yakitfiltre': 'Videodan düzeltildi: önde, triger tarafında; siyah el pompası ve bej hızlı bağlantı görünüyor.',
    'yagcubugu': 'Videodan düzeltildi: önde, şanzıman tarafında; sap sarı.',
    'kapak': 'Videodan düzeltildi: yağ doldurma kapağı önde, şanzıman tarafında, yağ çubuğunun yanında.',
    'egrvalf': 'Videoda EGR borusu motorun üstünden arkadan öne geçiyor; valf önde, şanzıman tarafında.',
    'enjektorler': 'Videoda görüldü: 4 enjektör ve üstlerindeki dönüş hattı, motorun torpido tarafına yakın.',
    'motorkapagi': 'Videodaki araçta bu plastik kapak takılı değil.',
    'intercooler': 'Videoda intercooler hortumu sol öne gidiyor; intercooler büyük olasılıkla sol önde.',
    'genlesme': 'Videoda sağ önde silindirik bir kap görülüyor; muhtemelen bu.',
}
GIZLI = {'motorkapagi'}   # senin araçta takılı değil: varsayılan olarak gizli, listeden seçilince görünür
for p in P:
    if p['id'] in GIZLI:
        p['gizli'] = True
    if p['id'] in ARAC:
        p['arac'] = ARAC[p['id']]
        if p['id'] in ('havakutusu', 'debimetre', 'turbogiris', 'aku', 'yakitfiltre', 'yagcubugu', 'kapaklar') and p['guven'] == 'T':
            p['guven'] = 'Y'

# ---- Faz F (gece D3-A): kullanıcının araç fotoğrafı (docs/arac_foto/motor_bolmesi_on_ust.jpg) ile doğrulama ----
# Yeni parçalar: katalogdan satırı indirilmedi (data/catcar'da yok) → satırsız, temsili (T)
part('radyatorortu', 'Radyatör üst örtüsü', 'sogutma', '', [],
     '≈ 1,38 m × 17 cm plastik panel (temsili)', 'T',
     'Izgaranın arkasında, farların arasını boydan boya kaplayan geniş siyah plastik panel; ortasında kaput kilidi, solunda dikdörtgen servis '
     'etiketi. Hemen arkasında kubbe biçimli hava giriş kanalı durur. '
     'Katalog satırı henüz indirilmedi; şekil ve ölçü temsili.', 'Kullanıcının araç fotoğrafı (Faz F)', (0, 0.12, 0.10))
part('camsuyu', 'Cam suyu deposu', 'elektrik', '', [],
     'Gövde ≈ 90 × 200 × 160 mm (temsili)', 'T',
     'Ön cam yıkama suyu buradan eklenir (lila/mor kapak). Depo gövdesi çamurluk içinde, far arkasında; yalnız dolum boynu yukarıda görünür. '
     'Yıkama pompası depoya takılıdır. Katalog satırı henüz indirilmedi; şekil ve ölçü temsili.', 'Kullanıcının araç fotoğrafı (Faz F)', (-0.10, 0.10, 0.10))
FOTO = {   # fotoğrafla örtüşen parçalar: arac notuna eklenir; T → Y
    'genlesme': 'Fotoğraflarla düzeltildi (28 Ara 2026): aracın sağ ön köşesinde, amortisör kulesinin önünde; koyu yeşilimsi yarı saydam, uzun ve yassı; uyarı işaretli siyah basınç kapağı ve küçük hava alma kapağı.',
    'gep': 'Fotoğraflarda görüldü (28 Ara 2026): sağ ön alt köşede, genleşme kabının altında siyah kapaklı hazne ve yanında etiketli alüminyum ünite.',
    'camsuyu': 'Fotoğraflarda görüldü (28 Ara 2026): lila/mor dolum kapağı ön sağda, radyatör örtüsünün yanında.',
    'enjektorler': 'Fotoğrafta doğrulandı: 4 enjektör emme manifoldunun torpido tarafında, kolların arasında; yüksek basınç boruları önlerinden yükselir, dönüş hattı üstlerinde.',
    'kapak': 'Fotoğrafla düzeltildi (28 Ara 2026, 4 fotoğraf): motorun üstünde Y biçimli, kaburgalı siyah emme manifoldu; boyun önde ortada, 4 kol enjektörlerin arasında. Plastik motor üst kapağı yok.',
    'yakitfiltre': 'Fotoğrafta doğrulandı: yuvarlak bej gövde, siyah kapak ve el pompası motorun önünde, triger tarafına yakın.',
    'yagcubugu': 'Fotoğrafla düzeltildi (Faz F): sarı halka emme odasının önünde, yağ doldurma kapağının yanında; ağız 4,5 cm alçaltıldı.',
    'hidrolikdeposu': 'Fotoğrafla düzeltildi (Faz F): sol arkada, torpido dibinde, cam altı ızgarasının hemen önünde; depo basıklaştırıldı (kapak 3,8 cm alçak).',
    'bsm': 'Fotoğraflarda görüldü (28 Ara 2026): akünün arkasında, beyin kutusuyla ortak büyük basamaklı kapağın altında. Tam biçimi temsili.',
    'aku': 'Fotoğraflarla düzeltildi (28 Ara 2026): akü sol önde, kapalı siyah plastik kutunun içinde; kutuya sığması için 1,5 cm alçaltıldı.',
    'akukutusu': 'Fotoğraflarda görüldü (28 Ara 2026): kapakta "+" ve "−" kabartması, iç kenarı pahlı.',
    'beyinkutusu': 'Fotoğraflarda görüldü (28 Ara 2026): akünün arkasında diyot simgeli, basamaklı büyük kapak; turuncu uyarı etiketi dış-arka köşede.',
    'havagiris': 'Fotoğraflarda görüldü (28 Ara 2026): ön panelin arkasında kubbe biçimli siyah kanal, boru hava kutusunun önüne iner.',
    'radyatorortu': 'Fotoğraflarla düzeltildi (28 Ara 2026): farların arasında geniş panel, ortada kaput kilidi, solda servis etiketi.',
    'havakutusu': 'Fotoğraflarla düzeltildi (28 Ara 2026): akü/beyin kutusu ile motor arasında dar, uzun, kaburgalı kutu; debimetre kapağın arka üstünde.',
    'turbogiris': 'Fotoğraflarla düzeltildi (28 Ara 2026): körüklü hortum debimetreden yukarı-arkaya kalkıp motorun arkasındaki turboya iner.',
    'motorkapagi': 'Fotoğrafta da yok: bu araçta plastik motor üst kapağı takılı değil.',
    'amortisor': 'Fotoğrafta sağ amortisör kulesi genleşme kabının arkasında görülüyor; konum uyumlu.',
}
for p in P:
    if p['id'] in FOTO:
        p['arac'] = (p.get('arac', '') + ' ' if p.get('arac') and p['id'] != 'bsm' else '') + FOTO[p['id']]
        if p['guven'] == 'T' and p['id'] not in ('amortisor', 'motorkapagi'):
            p['guven'] = 'Y'

refs = sorted({p['ref'] for p in P if p['ref']})
diagrams = {}
for r in refs:
    d = DIAG[r]
    dst = f'{SITE}/img/{r}.jpg'
    local = glob.glob(f'{CAT}/*/{r}_*.jpg')
    if local:
        shutil.copy(local[0], dst)
    elif not os.path.exists(dst) and d.get('img'):   # çizim yoksa katalogdan indir
        subprocess.run(['curl', '-s', '--max-time', '30', '-o', dst, d['img'].replace('http://', 'https://', 1)])
    diagrams[r] = {'baslik': d['title'], 'uygulama': d['info'].get('Application', ''),
                   'tarih': d['info'].get('Date', ''), 'img': f'img/{r}.jpg',
                   'satirlar': [{k: x[k] for k in ('code', 'pn', 'qty', 'name', 'applicable')} for x in d['rows']]}

out = {
    'surum': f'v5.1 · ikinci gece: şanzıman içi ve vites geçişleri, Nasıl çalışır dersleri, devir ve motor eğrileri, adım adım işlem rehberleri ({len(P)} parça)',
    'motor': 'DW10BTED4 (RHR) · 2.0 HDi 136 · FAP · 4 ileri otomatik (BVA4)',
    'varsayim': 'Üretim tarihi (OPR) bilinmiyor. Katalogda 4 ileri otomatik (BVA4) en geç OPR 10555\'e kadar üretilmiş; motor beyni 13.10.2004 tarihli. Bu yüzden OPR 10311–10555 aralığı varsayıldı. Tarihe göre değişen parçalarda iki numara da listelenir.',
    'sistemler': SYSTEMS, 'parcalar': P, 'cizimler': diagrams,
    'video': 'Aracın motor bölmesi videosu (18.12.2026) ile karşılaştırıldı; doğrulanan ve düzeltilen parçalarda "Araçta" satırı var.',
    'guvenler': {'D': ['Doğrulanmış', 'Ölçü ya da numara katalog/dokümandan'],
                 'Y': ['Yaklaşık', 'Ölçü bilinen sabitlerden türetildi'],
                 'T': ['Temsili', 'Şekil çizimden yorumlandı, ölçü yok']},
}
# --- çizimde çağrı numarası konumları (gece D2-A: OCR → tools/cagrilar.json → cizimler[ref].cagrilar) ---
# tools/ocr_cagri.py çizimlerdeki rakamları tesseract ile okur; { ref: { "01": [x, y] } } (0..1, görsele göre, rakamın merkezi).
# "_elle" tablosu (gözle kontrol) OCR'nin üstüne yazılır. Yalnız çizimin kendi satırlarında geçen kodlar alınır. Dosya yoksa ya da çizim yoksa alan eklenmez (panel halkasız gösterir).
_cag_yol = f'{ROOT}/tools/cagrilar.json'
if os.path.exists(_cag_yol):
    _cag = json.load(open(_cag_yol, encoding='utf-8'))
    _elle = _cag.get('_elle', {})                     # gözle kontrolde düzeltilen konumlar OCR'nin üstüne yazılır (null = halka yok)
    for _ref, _d in out['cizimler'].items():
        _kodlar = {r['code'] for r in _d['satirlar']}
        _c = {**_cag.get(_ref, {}), **_elle.get(_ref, {})}
        _c = {k: v for k, v in sorted(_c.items()) if k in _kodlar and v}
        if _c:
            _d['cagrilar'] = _c
# --- /çağrı numaraları ---



# --- çeviri ve sistem anlatımları (gece D1-B: tools/ceviri.json → satırlara name_tr; sistemler[].anlatim) ---
# Faz 2.2: katalog adlarına Türkçe karşılık (name_tr) ve uygulama notuna Türkçe (applicable_tr).
# Faz 2.3: her sistemin "Bu ne işe yarar?" anlatımı (anlatim) ve turdaki parça sırası (tur).
import re
CEV = json.load(open(f'{ROOT}/tools/ceviri.json', encoding='utf-8'))
C_TAM, C_BAS, C_EKI, C_EK, C_UYG = CEV['tam'], CEV['bas'], CEV['ek_ifade'], CEV['ek'], CEV['uygulama']
C_KEL = {k: v for k, v in CEV['kelime'].items() if not k.startswith('_')}
C_KOD = {'RCN', 'HMI', 'HDI', 'OPR', 'PSA', 'EN', 'AH', 'RL', 'CH', 'CP', 'CD'}   # çevrilmeyen kısaltmalar
C_EKS = sorted(C_EKI, key=len, reverse=True)
C_MISS = {}


def tr_cap(s):                                     # Türkçe büyük harf: i → İ
    return s and ({'i': 'İ', 'ı': 'I'}.get(s[0]) or s[0].upper()) + s[1:]


def _son_soz(n):                                   # sayının okunuşundaki son sözcük (ek uyumu için)
    n = int(n)
    if n == 0: return 'sıfır'
    if n % 10: return ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'][n % 10]
    if n % 100: return ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'][n // 10 % 10]
    return 'yüz' if n % 1000 else ('bin' if n % 1000000 else 'milyon')


def _kalin(w): return [c for c in w if c in 'aeıioöuü'][-1] in 'aıou'
def tr_e(n): w = _son_soz(n); return f"{n}'{'y' if w[-1] in 'aeıioöuü' else ''}{'a' if _kalin(w) else 'e'}"      # 10534'e
def tr_den(n): w = _son_soz(n); return f"{n}'{'t' if w[-1] in 'çfhkpsşt' else 'd'}{'a' if _kalin(w) else 'e'}n"   # 10535'ten


def tr_bas(h):                                     # baş: önce sözlük, yoksa kelime kelime (son isim tamlama eki alır)
    if h in C_BAS: return C_BAS[h], True
    toks, out, ok, i = h.replace('+', ' + ').split(), [], True, 0
    while i < len(toks):
        for L in (4, 3, 2, 1):
            ph = ' '.join(toks[i:i + L])
            if i + L <= len(toks) and ph in C_KEL: out.append(C_KEL[ph]); i += L; break
        else:
            t = toks[i]; i += 1
            if '-' in t and all(x in C_KEL for x in t.split('-')): out += [C_KEL[x] for x in t.split('-')]
            elif re.search(r'\d', t) or t == '+' or t in C_KOD: out.append(t)
            else: out.append(t.lower()); ok = False; C_MISS[t] = C_MISS.get(t, 0) + 1
    nouns = [j for j, u in enumerate(out) if isinstance(u, list)]
    return ' '.join((u[1] if j == nouns[-1] and nouns[0] < j else u[0]) if isinstance(u, list) else u for j, u in enumerate(out)), ok


def tr_ek(q):                                      # virgülden sonraki ek: ölçü, taraf, sürüm, yenisi…
    q = q.strip()
    m = re.match(r'^Replaced by (.+)$', q)
    if m: return f'yenisi: {m.group(1)}', True
    m = re.match(r'^Position \(?([^)]*)\)?$', q)
    if m: return f'ref. {m.group(1)}', True
    if q in C_EKI: return C_EKI[q], True
    s = re.sub(r'UP TO O (\d+)', lambda m: f'OPR {tr_e(m.group(1))} kadar', q)
    s = re.sub(r'FROM O(\d+)', lambda m: f'OPR {tr_den(m.group(1))} itibaren', s)
    s = re.sub(r'\b(DIAM|DIA|EP|LG|LONG|LARG|HT)(?=\d)', r'\1 ', s)
    s = re.sub(r'(?<=\d)-(?=(LG|LONG|EP|LARG|HT)\b)', ' ', s)            # 5,97X30-LG 105 → 5,97X30 LG 105
    s = re.sub(r'\bAMP\b', 'A', s)
    s = re.sub(r'(\d)(DTS|DT|DENTS|AMP|BARS|BAR|OHMS|MM)\b', r'\1 \2', s)
    for k in C_EKS: s = re.sub(rf'(?<![A-Za-z]){re.escape(k)}(?![A-Za-z])', C_EKI[k], s)
    out, ok = [], True
    for t in re.split(r'(\s+|[(),=/+])', s):
        if not t or not re.search(r'[A-Za-z]', t) or re.search(r'\d', t) or re.search(r'[a-zçğıöşü]', t): out.append(t); continue
        sub = []
        for w in t.split('-'):
            if not w or w in C_KOD or len(w) <= 2 and w not in C_EK: sub.append(w)
            elif w in C_EK: sub.append(C_EK[w])
            else: sub.append(w); ok = False; C_MISS[w] = C_MISS.get(w, 0) + 1
        out.append(' '.join(x for x in sub if x) if len(sub) > 1 and all(x in C_EK for x in t.split('-') if x) else '-'.join(sub))
    return re.sub(r'Ø\s+', 'Ø', ''.join(out)).strip(), ok


def tr_ad(name):                                   # → (Türkçe ad, baş çevrildi mi, tamamı çevrildi mi)
    if name in C_TAM: return C_TAM[name], True, True
    parts = name.split(', ')
    h, okh = tr_bas(parts[0].strip())
    qs = [tr_ek(q) for q in parts[1:]]
    return tr_cap(', '.join([h] + [x for x, _ in qs])), okh, okh and all(o for _, o in qs)


def tr_uyg(a):                                     # uygulama notu (OPR aralığı, donanım) → Türkçe; çevrilemeyen parça olduğu gibi kalır
    out = []
    for c in (x.strip() for x in a.split(' And ')):
        if c in C_UYG: out.append(C_UYG[c]); continue
        m = re.fullmatch(r'Since OPR (\d+) Until OPR (\d+)', c)
        if m: out.append(f'OPR {m.group(1)}–{m.group(2)} arası'); continue
        m = re.fullmatch(r'(Until|Since) (OPR|MOTEUR|DATE) (\d+)', c)
        if m:
            what = {'OPR': 'OPR', 'MOTEUR': 'motor no', 'DATE': 'tarih'}[m.group(2)]
            out.append(f'{what} {tr_e(m.group(3))} kadar' if m.group(1) == 'Until' else f'{what} {tr_den(m.group(3))} itibaren'); continue
        m = re.fullmatch(r'Age >= (\d+)', c)
        if m: out.append(f'araç yaşı ≥ {m.group(1)}'); continue
        m = re.fullmatch(r'STARTER MOTOR CL(?:ASS)? (\S+)', c)
        if m: out.append(f'marş motoru sınıf {m.group(1)}'); continue
        m = re.fullmatch(r'ALTERNATOR (?:CLASS (\d+) )?(\d+) AMP', c)
        if m: out.append(f'alternatör{" sınıf " + m.group(1) + "," if m.group(1) else ""} {m.group(2)} A'); continue
        m = re.fullmatch(r'BATTERY (.+)', c)
        if m: out.append(f'akü {m.group(1)}'); continue
        m = re.fullmatch(r'FRONT ANTI ROLL BAR DIAM (\S+)', c)
        if m: out.append(f'ön viraj demiri Ø{m.group(1)}'); continue
        m = re.fullmatch(r'TRAVEL MECHANISM STEERING (\d+)', c)
        if m: out.append(f'kremayer stroku {m.group(1)}'); continue
        m = re.fullmatch(r'(\d+)X(\d+)X(\d+) (\w) TYRE', c)
        if m: out.append(f'{m.group(1)}/{m.group(2)} R{m.group(3)} {m.group(4)} lastik'); continue
        m = re.fullmatch(r'(Except )?(\d+) INCH TYRE FITMENT', c)
        if m: out.append(f'{m.group(2)} inç lastik' + (' hariç' if m.group(1) else '')); continue
        m = re.fullmatch(r'DIAMETER (\S+) THICKNESS (\S+)', c)
        if m: out.append(f'çap {m.group(1)} · kalınlık {m.group(2)}'); continue
        m = re.fullmatch(r'Auto gearbox (\S+)', c)
        if m: out.append(f'otomatik şanzıman {m.group(1)}'); continue
        m = re.fullmatch(r'Except (.+)', c)
        if m and m.group(1) in C_UYG: out.append(f'{C_UYG[m.group(1)]} hariç'); continue
        if c in C_UYG: out.append(C_UYG[c]); continue
        if re.fullmatch(r'[A-Z]*\d[A-Z0-9 ]{0,8}|BVA AM\d|AP\d+|ML\dC', c): out.append(c); continue   # kod (BVA4, BVM6, AP…)
        out.append(c)
    return ' · '.join(out)


def _ceviri_uygula(rows):
    n = full = head = 0
    for r in rows:
        r['name_tr'], okh, okf = tr_ad(r['name'])
        if r.get('applicable'): r['applicable_tr'] = tr_uyg(r['applicable'])
        n += 1; head += okh; full += okf
    return n, head, full


_own = _ceviri_uygula([r for p in out['parcalar'] for r in p['satirlar']])
_all = _ceviri_uygula([r for d in out['cizimler'].values() for r in d['satirlar']])
print(f'çeviri: parçaların kendi satırları {_own[1]}/{_own[0]} (%{100 * _own[1] / max(1, _own[0]):.1f}; ekleriyle tam %{100 * _own[2] / max(1, _own[0]):.1f})'
      f' · tüm çizim satırları {_all[1]}/{_all[0]} (%{100 * _all[1] / max(1, _all[0]):.1f}; tam %{100 * _all[2] / max(1, _all[0]):.1f})')
if C_MISS: print('  çevrilemeyen kelimeler:', ', '.join(f'{k}×{v}' for k, v in sorted(C_MISS.items(), key=lambda x: -x[1])[:20]))

# "Bu ne işe yarar?" — sade anlatım (3–4 cümle) ve turdaki parça sırası (listede olmayan parçalar sona eklenir)
ANLATIM = {
    'govde': ('Motorun iskeleti: silindir bloğu, silindir kapağı ve yağ karteri. Blok, pistonların gidip geldiği dört silindiri ve krank milini taşır; '
              'kapak ise supapları, enjektörleri ve eksantrik millerini. Aradaki conta yanma basıncını, suyu ve yağı birbirinden ayırır. '
              'Bu motorda emme odası üst kapağın içine yapılmıştır.'),
    'krank': ('Yakıt yanınca pistonları aşağı iter; biyeller bu ileri-geri hareketi krank milinde dönmeye çevirir. '
              'Dört silindir 1-3-4-2 sırasıyla ateşlenir, böylece motor dengeli döner. '
              'Krankın bir ucundaki kasnak kayışları, öbür ucundaki tahrik plakası otomatik şanzımanı çevirir. "Çalıştır" ile hareketi yavaşça izleyebilirsin.'),
    'supap': ('Supaplar silindirin kapılarıdır: emme supapları havayı içeri alır, egzoz supapları yanmış gazı dışarı bırakır. '
              'Eksantrik milindeki kamlar makaralı külbütörlere basıp supapları tam zamanında açar, yaylar geri kapatır. '
              'Hidrolik iticiler supap boşluğunu yağ basıncıyla kendiliğinden ayarlar. Her silindirde 4, toplam 16 supap var.'),
    'triger': ('Triger kayışı krank milini eksantrik miline bağlar; supaplar pistonlarla tam uyumlu açılır. '
               'Aynı kayış yüksek basınç yakıt pompasını ve su pompasını da çevirir. '
               'Kayış koparsa supaplar pistona çarpar ve motor ağır hasar görür. Bu yüzden belirli kilometrede gergi ve avara makaralarıyla birlikte değişir.'),
    'sogutma': ('Motorun fazla ısısını soğutma suyu (antifriz) taşır. Su pompası suyu bloğa ve silindir kapağına basar; ısınan su termostattan radyatöre gider, '
                'orada havayla soğuyup geri döner. Motor soğukken termostat kapalı kalır, motor çabuk ısınır. '
                'Fan araç dururken radyatöre hava çeker; genleşme kabı suyun ısınınca artan hacmini karşılar.'),
    'hava': ('Motor yakıtı yakabilmek için temiz ve bol hava ister. Hava filtreden geçer, debimetre miktarını ölçer, turbo sıkıştırır; '
             'sıkışınca ısınan hava intercooler\'da soğutulur. Hava kelebeğinden geçen hava emme odasıyla silindirlere dağılır. '
             'Turbo, egzoz gazının çevirdiği bir türbinle aynı mile bağlı bir kompresördür.'),
    'egzoz': ('Yanmış gaz egzoz manifoldunda toplanır ve turbonun türbinini çevirir. Sonra ön katalizör ve katalizör zararlı gazları temizler, '
              'partikül filtresi (FAP) isi tutar. FAP dolunca motor beyni onu yüksek sıcaklıkta yakarak temizler (rejenerasyon). '
              'Gaz en sonunda susturucudan sessizce dışarı çıkar.'),
    'egr': ('EGR, egzoz gazının bir kısmını yeniden emme tarafına gönderir. Bu gaz yanma sıcaklığını düşürür ve zararlı NOx gazını azaltır. '
            'Geri dönen gaz önce motor suyuyla soğutulur; miktarını vakumla çalışan EGR valfi ayarlar. '
            'EGR valfinin isle tıkanması dizellerde sık görülen bir arızadır.'),
    'yakit': ('Mazot depodan yakıt filtresine gelir; filtre kiri ve suyu ayırır. Triger kayışıyla dönen yüksek basınç pompası mazotu yaklaşık 1600 bara kadar '
              'sıkıştırıp rail\'e (yakıt rampası) basar. Motor beyni her enjektörü elektrikle tam zamanında açar, mazot silindire püskürür. '
              'Enjektörlerden artan yakıt dönüş hattıyla depoya geri gider.'),
    'yag': ('Yağ pompası karterdeki yağı süzgeçten emer, filtreden geçirip motorun kanallarına basar. '
            'Yağ krank yataklarını, eksantrik millerini ve turboyu yağlar ve soğutur; fıskiyeler pistonların altına yağ püskürtür. '
            'Sonra yağ kendi ağırlığıyla kartere geri akar. Seviyesini yağ çubuğundan kontrol edersin.'),
    'aksesuar': ('Krank kasnağından dönen V kayışı alternatörü ve klima kompresörünü çevirir. Alternatör aküyü şarj eder ve aracın elektriğini sağlar. '
                 'Otomatik gergi makarası kayışı hep doğru gerginlikte tutar. Bu araçta direksiyon pompası elektrikli olduğu için kayışta yer almaz.'),
    'elektrik': ('Akü, motoru çalıştırmak için gereken elektriği depolar. Marş motoru tahrik plakasının dişlisini çevirip motoru ilk kez döndürür. '
                 'Dizelde buji yoktur; soğukta kızdırma bujileri yanma odasını ısıtıp ilk çalışmayı kolaylaştırır. Motor çalışınca akü alternatörle yeniden dolar.'),
    'aktarma': ('Motorun gücü tork konvertörü üzerinden 4 ileri otomatik şanzımana (ZF 4HP20) geçer. Şanzıman beyni hıza ve gaz pedalına göre vitesleri kendisi değiştirir. '
                'Diferansiyel gücü iki aks miline böler, aks milleri ön tekerlekleri çevirir. Takozlar motoru ve şanzımanı gövdeye titreşimi azaltarak bağlar.'),
    'ontakim': ('Ön tekerlekler göbek ve rulmanla poryaya bağlıdır; salıncaklar ve rotiller poryayı gövdeye bağlar. '
                'Yay aracın ağırlığını taşır, amortisör yaylanmayı sönümler, viraj demiri virajda gövdenin yatmasını azaltır. '
                'Frene basınca kaliper balataları diske sıkıştırır ve teker yavaşlar.'),
    'direksiyon': ('Simidi çevirince ara mil direksiyon kutusundaki pinyonu döndürür, pinyon kremayeri sağa sola iter. '
                   'Kremayerin uçlarındaki rotlar tekerlekleri çevirir. Direksiyonu hafifleten hidrolik basıncı elektrikli bir pompa (GEP) üretir; '
                   'pompa araç hızına göre daha az ya da daha çok destek verir. "Direksiyon" kaydırıcısıyla deneyebilirsin.'),
    'fren': ('Fren pedalına basınca fren servosu ayak kuvvetini vakum yardımıyla büyütür. Ana merkez bu kuvveti hidroliğe basınç olarak verir; '
             'basınç borulardan dört tekerleğin kaliperine gider. ABS bloğu sert frende teker kilitlenecek olursa basıncı çok hızlı azaltıp artırır. '
             'Dizelde emme vakumu olmadığı için vakumu ayrı bir vakum pompası üretir.'),
    'arkatakim': ('Arka tekerlekler çok kollu bir süspansiyonla traversten gövdeye bağlıdır. Kollar tekerleği doğru açıda tutar; yay ve amortisör yolu sönümler. '
                  'Arka kaliperlerin içinde el freni mekanizması vardır, el freni kolu bunları tellerle çeker. Arka viraj demiri virajda yatmayı azaltır.'),
    'klima': ('Klima kompresörü soğutucu gazı sıkıştırır; ısınan gaz öndeki kondenserde soğuyup sıvılaşır. Sıvı genleşme valfinden geçince basıncı düşer '
              've kabindeki evaporatörde buharlaşırken havayı soğutur. Kalorifer ise motorun sıcak suyunu kalorifer peteğinden geçirip kabini ısıtır. '
              'Kabin fanı havayı polen filtresinden geçirip bu peteklere üfler.'),
    'kabin': ('Sürücünün araca komut verdiği mekanik parçalar: direksiyon simidi ve kolonu, fren ve gaz pedalları, vites kolu. '
              'Simit, kolon ve ara mil üzerinden direksiyon kutusunu çevirir; fren pedalı servoyu bir itme çubuğuyla iter. '
              'Vites kolu şanzımandaki seçici kolu bir kabloyla hareket ettirir. Gösterge paneli iskeleti bunları ve göstergeleri taşır.'),
    'kaporta': ('Kaporta aracın dış gövdesidir: kaput, çamurluklar, kapılar, tavan, bagaj ve tamponlar. Gövde iskeleti hepsini taşır ve kazada yolcuları korur. '
                'Burada varsayılan olarak gizlidir; üstteki "Kaporta" düğmesiyle açılır. Ölçüler gerçek, ara şekiller temsilidir.'),
    'civata': ('Motoru bir arada tutan önemli cıvatalar: silindir kapağı, ana yatak ve biyel cıvataları. Belirli bir torkla ve sırayla sıkılırlar. '
               'Bazıları sıkınca uzar ve tek kullanımlıktır; söküldüğünde yenisi takılır. Yanlış sıkılan kapak cıvatası conta yakabilir.'),
}
TUR = {
    'govde': ['blok', 'kepler', 'karter', 'conta', 'kafa', 'kamyatagi', 'kapak', 'motorkapagi'],
    'krank': ['pistonlar', 'segmanlar', 'biyeller', 'krank', 'flexplate', 'kasnak', 'krankdisli', 'hedef'],
    'supap': ['kamlar', 'kamzincir', 'kulbutor', 'itici', 'emmesupap', 'egzozsupap', 'yaylar'],
    'triger': ['kayis', 'kamdisli', 'pompadisli', 'gergi', 'avara', 'kapaklar'],
    'sogutma': ['supompasi', 'sucikis', 'hortumlar', 'radyator', 'fan', 'genlesme'],
    'hava': ['havagiris', 'havakutusu', 'debimetre', 'turbogiris', 'turbo', 'ichortum', 'intercooler', 'dozaj', 'turboyag'],
    'egzoz': ['egzozman', 'isikalkani', 'oncat', 'fap', 'fapsensor', 'arkaegzoz'],
    'egr': ['egrsogutucu', 'egrvalf', 'egrvakum'],
    'yakit': ['depo', 'yakithatti', 'yakitfiltre', 'ybpompa', 'ybborular', 'rail', 'enjektorler', 'donus', 'beyin', 'beyinkutusu'],
    'yag': ['yagpompasi', 'yagfiltresi', 'fiskiyeler', 'yagcubugu'],
    'aksesuar': ['akskayis', 'alternator', 'kompresor', 'akgergi'],
    'elektrik': ['aku', 'akukutusu', 'mars', 'kizdirma'],
    'aktarma': ['sanziman', 'konvertor', 'sanzimanpompasi', 'debriyajlar', 'planetsetleri', 'frenler', 'valfgovdesi', 'aradisli',
                'diferansiyel', 'sanzimanbeyni', 'sanzimansogutucu', 'akslar', 'takozsag', 'takozsol', 'torkkolu'],
    'ontakim': ['lastik', 'jant', 'gobek', 'frendiski', 'kaliper', 'porya', 'altsalincak', 'rotiller', 'yay', 'amortisor', 'virajdemiri'],
    'direksiyon': ['direksiyonmili', 'direksiyonkutusu', 'rotkollari', 'gep', 'direksiyonboru'],
    'fren': ['vakumpompasi', 'vakumhortumu', 'frenservosu', 'anamerkez', 'hidrolikdeposu', 'absblogu', 'frenborulari'],
    'klima': ['kondenser', 'klimaborulari', 'genlesmevalfi', 'isiticiunitesi', 'kaloriferpetegi', 'kaloriferhortumlari', 'kabinfani', 'polenfiltresi'],
}
for s in out['sistemler']:
    if s['id'] in ANLATIM: s['anlatim'] = ANLATIM[s['id']]
    ids = [p['id'] for p in out['parcalar'] if p['sistem'] == s['id']]
    s['tur'] = [i for i in TUR.get(s['id'], []) if i in ids] + [i for i in ids if i not in TUR.get(s['id'], [])]
_eks = [s['id'] for s in out['sistemler'] if not s.get('anlatim')]
print(f"anlatım: {len(out['sistemler']) - len(_eks)}/{len(out['sistemler'])} sistem" + (f" (eksik: {', '.join(_eks)})" if _eks else ''))
# --- /çeviri ---

json.dump(out, open(f'{SITE}/parts.json', 'w'), ensure_ascii=False, indent=1)
print(len(P), 'parça', len(refs), 'çizim', os.path.getsize(f'{SITE}/parts.json'), 'bayt')
