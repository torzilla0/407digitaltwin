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
part('karter', 'Yağ karteri', 'govde', 'D2F111A32A', ['01', '02'],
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
part('kapak', 'Üst kapak (emme odası dahil)', 'govde', 'D2F002A72A', ['02'],
     '—', 'T', 'Bu motorda emme manifoldu üst kapağın içine entegre. Yağ doldurma kapağı bunun üstünde.', '', (0, 0.33, 0))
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
     'Değişken kanatçıklarını vakum kapsülü (08) ve ayar çubuğu ayarlar. Şekil katalog çiziminden detaylandırıldı (v3.3): kompresör ve türbin salyangozları, 4 saplamalı giriş, 3 kulaklı çıkış flanşı, üstte yağ girişi, altta 2 cıvatalı dönüş flanşı. Garrett no 756047 / 753556. Şaft krank miliyle paralel varsayıldı.',
     f'{EPC}, çizim D2F003L16A; Garrett numarası: winparts.co.uk, opisto.fr', (0, -0.05, -0.30))
part('turboyag', 'Turbo yağ besleme ve dönüş boruları', 'hava', 'D2F003L16A', ['03', '04', '05'],
     '—', 'T', 'Turbo milini bloktan gelen motor yağı yağlar ve soğutur; yağ karterine geri döner.', '', (0, -0.05, -0.30))
part('havakutusu', 'Hava filtresi kutusu', 'hava', 'D2F114G75A', ['01', '02', '03', '04'],
     'Filtre elemanı 325 × 153 × 74 mm', 'Y',
     'Eleman ölçüsü doğrulanmış (Blue Print ADP152221); kutunun yeri şanzıman üstü varsayıldı.',
     f'{EPC}, çizim D2F114G75A; eleman ölçüsü: winparts.co.uk', (0.10, 0.25, 0))
part('debimetre', 'Hava debimetresi (MAF)', 'hava', 'D2F119G73A', ['11', '19'],
     'Ø72,7 × 80 – 96 mm', 'D', 'Motora giren hava miktarını ölçer; beyin yakıtı buna göre ayarlar.', '', (0.10, 0.30, 0))
part('turbogiris', 'Turbo emiş hortumu', 'hava', 'D2F114G75A', ['06', '07', '70', '71'],
     '—', 'T', 'Debimetreden turbo kompresör girişine.', '', (0.06, 0.15, -0.15))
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
     '—', 'T', 'Basınçlı yakıtı 4 enjektöre dağıtan boru; ucunda basınç sensörü var.', '', (0, 0.08, 0.12))
part('enjektorler', 'Enjektörler (4)', 'yakit', 'D2F114N87K', ['05', '09', '10'],
     'Sınıf 4 / 5 / 6', 'T', 'Her silindirin tam ortasında dik durur. Sınıf numarası enjektörün akış sınıfıdır, değişimde aynısı takılır.', '', (0, 0.28, 0), '4')
part('ybborular', 'Yüksek basınç boruları', 'yakit', 'D2F114N87K', ['01', '03', '04'],
     '—', 'T', 'Pompa → rail → enjektörler. Söküldüğünde yenisi takılması önerilir.', '', (0, 0.20, 0.10))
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
part('beyin', 'Motor beyni (enjeksiyon kontrol ünitesi)', 'yakit', 'D2F119G73A', ['01', '22', '23'],
     '—', 'T', 'Sensörleri okuyup enjeksiyonu, turboyu, EGR\'yi yönetir. OBD cihazının konuştuğu ünite. Yeri temsili.', '', (0.10, 0.15, 0.10))

# --- soğutma (3. dalga) ---
part('radyator', 'Radyatör', 'sogutma', 'D2F113A73A', ['01', '02', '03'],
     'Petek ≈ 557 × 380 × 27 mm', 'Y',
     'Motor suyunu soğutur. OPR 11238 öncesi 1330 J8. Önde, intercooler\'ın yanında.',
     f'{EPC}, çizim D2F113A73A; petek ölçüsü: spareto.co.uk (NRF 50438)', (0, 0, 0.25))
part('fan', 'Elektrikli soğutma fanı', 'sogutma', 'D2F112C75A', ['01', '04'],
     'Ø ≈ 380 mm (temsili) · 150 W', 'T',
     'Radyatörün arkasında. Katalogda 150 W ve 160 W iki sürüm var; hangisi olduğu donanıma bağlı (160 W: D2F112C76A, 1253 N8).', '', (0, 0, 0.15))
part('genlesme', 'Genleşme (su) kabı', 'sogutma', 'D2F113G72A', ['01', '02', '03'],
     'Kapak 1,4 bar', 'T', 'Soğutma suyu buradan eklenir; seviye sensörü var. Yeri temsili.', '', (-0.08, 0.10, 0.05))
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
     'L3 ≈ 278 × 175 × 190 mm (temsili)', 'T', 'Donanıma göre L1–L3 sürümleri var. Sol önde, hava filtresinin önünde varsayıldı.', '', (0.10, 0.10, 0.08))
part('kizdirma', 'Kızdırma bujileri (4) ve kontrol kutusu', 'elektrik', 'D2F559K70A', ['01', '03'],
     'Buji M10 × 1,0 · boy 116,4 mm', 'D', 'Soğuk çalıştırmada yanma odasını ısıtır (gösterge panelindeki "helezon" lambası).', '', (0, 0.22, 0.04))

# --- şanzıman ve aktarma ---
part('sanziman', 'Otomatik şanzıman (ZF 4HP20)', 'aktarma', 'D2F222B05A', ['01'],
     '4 ileri · tork konvertörlü', 'T',
     'Katalogda "HP20": 4 ileri otomatik, yani ZF 4HP20 doğrulandı. Gövde şekli temsili; içinde tork konvertörü görünür. Şekil katalog çiziminden detaylandırıldı (v3.4): çan flanşı ve cıvata kulakları, hidrolik blok kapağı (yüzü temsili), filtre karteri, tapalar, diferansiyel şişkinliği, vites seçici kolu, sensörler.',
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
     'Bu motor-gövde için katalogda ön fren sayfası boş ("not found"); numara verilmedi, ölçü temsili.', 'Katalogda sayfa yok', (0, 0, 0), '2')
part('kaliper', 'Ön fren kaliperleri ve balatalar', 'ontakim', '', [],
     'Tek pistonlu kayar kaliper (temsili)', 'T',
     'Disk gibi katalogda sayfası yok. Aksın arkasında, üstte varsayıldı.', 'Katalogda sayfa yok', (0, 0.06, -0.06), '2')
part('gobek', 'Ön göbekler ve rulmanlar', 'ontakim', 'D2F550B03A', ['03', '04', '05', '29', '30'],
     'Göbek Ø83 · segman 85,4 × 77,2 × 2,5', 'Y', ONT, '', (0, 0, 0), '2')
part('porya', 'Porya (aks taşıyıcı) ve salıncak pimi', 'ontakim', 'D2F550B03A', ['01', '02', '27'],
     '—', 'T',
     '407 önde "salıncak pimi" kullanır: amortisör pime sabit, tekerlek taşıyıcı pimin etrafında döner. Şekil temsili. ' + ONT,
     '', (0, 0, 0), '2')
part('altsalincak', 'Alt salıncaklar ve burçlar', 'ontakim', 'D2F550B03A', ['06', '08', '10', '11', '13'],
     'Cıvatalar 14×1,5 ve 12×1,25', 'T',
     'Alt salıncak (06) preslenmiş sac üçgen; iç uçları aks şasisine burçlarla bağlanır. Katalogdaki 07 alt değil, salıncak pimi tepesindeki üst salıncaktır; hava kutusu ve takozla yer çakıştığı için henüz çizilmedi. Aks şasisinin katalog sayfası bu araç için yok.',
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
     'Yeri temsili: sol önde, akünün altında, tampon arkasında varsayıldı. Depo kapağı (02) seviye çubukludur.', '', (0.10, -0.04, 0.10))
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
KAP = 'Gövde kesitleri 407 sedanın genel çizgilerinden (uzun ön çıkıntı, eğik ön cam, kuyruğa inen tavan) yorumlandı; ölçüler gerçek, ara şekil temsili. Varsayılan olarak yarı saydam: seçilince opak olur.'
KSRC = 'Ölçüler: cararac.com (Peugeot 407 2004–2008 sedan teknik verileri: 4676 × 1811 × 1447, aks 2725, ön çıkıntı 1029, arka çıkıntı 922 mm); kesit şekli genel görünüşten yorum'
part('kaput', 'Kaput (açık)', 'kaporta', '', [], 'Menteşe torpido tarafında, ~48° açık', 'T',
     'Kaput önü görünümünde motoru görmek için açık çizildi; iç takviye çerçevesi ve sol öndeki kaput çubuğu var. ' + KAP, KSRC, (0, 0.35, 0))
part('onpanel', 'Ön tampon ve ızgara', 'kaporta', '', [], 'Ön çıkıntı 1029 mm', 'T',
     'Büyük ağızlı ön ızgara ve alt spoiler. Amblem çizilmedi. ' + KAP, KSRC, (0, 0, 0.4))
part('camurluklar', 'Çamurluklar, marşpiyeller ve davlumbazlar', 'kaporta', '', [], 'Kemer yarıçapı ≈ 375 mm', 'T',
     'Ön ve arka çamurluklar, kapı altı marşpiyeller, tekerlek kemeri dudakları ve plastik iç davlumbazlar. ' + KAP, KSRC, (0, 0.05, 0))
part('solkapilar', 'Sol kapılar (ön ve arka)', 'kaporta', '', [], 'Kapı aralıkları z −0,50 / −1,27 / −2,20 m (temsili)', 'T',
     'Sürücü tarafı. Kapı kolları ve dikiz aynası dahil; cam ve çerçeveler "Camlar" ve "Tavan" parçalarında. ' + KAP, KSRC, (0.35, 0, 0), '2')
part('sagkapilar', 'Sağ kapılar (ön ve arka)', 'kaporta', '', [], 'Kapı aralıkları z −0,50 / −1,27 / −2,20 m (temsili)', 'T',
     'Yolcu tarafı. Kapı kolları ve dikiz aynası dahil. ' + KAP, KSRC, (-0.35, 0, 0), '2')
part('tavan', 'Tavan ve direkler', 'kaporta', '', [], 'Tavan yüksekliği 1447 mm', 'T',
     'Tavan, A–B–C direkleri, cam çerçeveleri ve ön cam altındaki ızgara. ' + KAP, KSRC, (0, 0.4, 0))
part('camlar', 'Camlar', 'kaporta', '', [], 'Ön cam yaklaşık 60° eğik (temsili)', 'T',
     'Ön cam, yan camlar ve arka cam; çok saydam çizildi. ' + KAP, KSRC, (0, 0.25, 0))
part('bagaj', 'Bagaj kapağı ve arka tampon', 'kaporta', '', [], 'Arka çıkıntı 922 mm', 'T',
     'Bagaj kapağı, arka tampon, difüzör ve plaka yeri. ' + KAP, KSRC, (0, 0.1, -0.4))
part('farlar', 'Farlar ve stop lambaları', 'kaporta', '', [], '—', 'T',
     '407\'ye özgü uzun, geriye kaçan ön farlar; sinyaller ve stoplar. Şekil temsili. ' + KAP, KSRC, (0, 0.05, 0.15))
part('govdeiskeleti', 'Gövde iskeleti', 'kaporta', '', [], 'Torpido duvarı z ≈ −0,41 m (araç çerçevesi)', 'T',
     'Torpido duvarı, cam altı sacı, amortisör kule tablaları (ön amortisör üst noktasında), egzoz tünelli kabin tabanı, ön ve arka tampon kirişleri. ' + KAP, KSRC, (0, -0.1, 0))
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
    'surum': 'v4.1 · direksiyon dönüşü, klima ve kalorifer, kaporta (135 parça)',
    'motor': 'DW10BTED4 (RHR) · 2.0 HDi 136 · FAP · 4 ileri otomatik (BVA4)',
    'varsayim': 'Üretim tarihi (OPR) bilinmiyor. Katalogda 4 ileri otomatik (BVA4) en geç OPR 10555\'e kadar üretilmiş; motor beyni 13.10.2004 tarihli. Bu yüzden OPR 10311–10555 aralığı varsayıldı. Tarihe göre değişen parçalarda iki numara da listelenir.',
    'sistemler': SYSTEMS, 'parcalar': P, 'cizimler': diagrams,
    'video': 'Aracın motor bölmesi videosu (18.12.2026) ile karşılaştırıldı; doğrulanan ve düzeltilen parçalarda "Araçta" satırı var.',
    'guvenler': {'D': ['Doğrulanmış', 'Ölçü ya da numara katalog/dokümandan'],
                 'Y': ['Yaklaşık', 'Ölçü bilinen sabitlerden türetildi'],
                 'T': ['Temsili', 'Şekil çizimden yorumlandı, ölçü yok']},
}
json.dump(out, open(f'{SITE}/parts.json', 'w'), ensure_ascii=False, indent=1)
print(len(P), 'parça', len(refs), 'çizim', os.path.getsize(f'{SITE}/parts.json'), 'bayt')
