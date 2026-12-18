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
    return [r for r in DIAG[ref]['rows'] if r['code'] in codes]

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
     'Y', 'Dökme demir. Pistonlarla birlikte yenisi gelir. Dış hatlar çizimden, yükseklik biyel boyu + strok + piston yüksekliğinden türetildi.',
     f'{EPC}, çizim D2F001C73A; çap/strok: mymotorlist.com; aralık: PSA DW10 eğitim dokümanı', (0, 0, 0))
part('kepler', 'Ana yatak kepleri (5)', 'govde', 'D2F001C73A', [],
     'Krank ana muylusunu alttan saran 5 kep', 'T',
     'Çizimde "C" harfiyle gösteriliyor; bloktan ayrı satılmıyor (A + B + C = 01).', '', (0, -0.09, 0), '5')
part('karter', 'Yağ karteri', 'govde', 'D2F111A32A', ['01', '02'],
     'Yağ kapasitesi 5,25 L (filtre dahil)', 'T',
     'Derin haznesi şanzıman tarafına yakın. Boşaltma tapası M14×1,25.', '', (0, -0.30, 0))
part('kafa', 'Silindir kapağı', 'govde', 'D2F002A72A', ['01'],
     'Yükseklik 134 mm (blok yüzeyinden eksantrik yatak gövdesine)', 'D',
     'Alüminyum, 16 supaplı. Supaplarla birlikte gelir. Egzoz kanalları arkada (torpido tarafı).',
     f'{EPC}, çizim D2F002A72A; yükseklik: Revue Technique DW10BTED4', (0, 0.10, 0))
part('conta', 'Silindir kapağı contası', 'govde', 'D2F002A72A', ['03'],
     'Kalınlık 1,25 / 1,30 / 1,35 / 1,40 mm', 'D',
     'Kalınlık, pistonların bloktan ne kadar taştığına göre seçilir (contadaki çentik sayısı).', '', (0, 0.05, 0))
part('kamyatagi', 'Eksantrik yatak gövdesi', 'govde', 'D2F002A72A', [],
     'Eksantrik millerini üstten tutan gövde', 'T',
     'Çizimde "B". Silindir kapağıyla birlikte gelir (A + B = 01).', '', (0, 0.26, 0))
part('kapak', 'Üst kapak (emme odası dahil)', 'govde', 'D2F002A72A', ['02'],
     '—', 'T', 'Bu motorda emme manifoldu üst kapağın içine entegre.', '', (0, 0.33, 0))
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
     'Değişken kanatçıklarını vakum kapsülü (08) ayarlar. Garrett no 756047 / 753556. Şaft krank miliyle paralel varsayıldı.',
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

# --- cıvatalar ---
part('kafacivata', 'Silindir kapağı cıvataları (10)', 'civata', 'D2F002A72A', ['10'],
     'M12×1,5 · boy 126 mm', 'D', 'Tek kullanımlık; sökülünce yenisi takılır.', '', (0, 0.46, 0), '10')
part('kepcivata', 'Ana yatak cıvataları (10)', 'civata', 'D2F001C73A', ['08'],
     'M12×1,5 · boy 81 mm', 'D', '', '', (0, -0.22, 0), '10')
part('biyelcivata', 'Biyel cıvataları (8)', 'civata', 'D2F006A72A', ['05'],
     'M9×1,0', 'D', '', '', (0, 0.06, 0), '8')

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
    'surum': 'v2 · ikinci dalga (turbo, egzoz, EGR, yakıt)',
    'motor': 'DW10BTED4 (RHR) · 2.0 HDi 136 · FAP · 4 ileri otomatik (BVA4)',
    'varsayim': 'Üretim tarihi (OPR) bilinmiyor; 2004 sonu varsayıldı. Tarihe göre değişen parçalarda iki numara da listelenir.',
    'sistemler': SYSTEMS, 'parcalar': P, 'cizimler': diagrams,
    'guvenler': {'D': ['Doğrulanmış', 'Ölçü ya da numara katalog/dokümandan'],
                 'Y': ['Yaklaşık', 'Ölçü bilinen sabitlerden türetildi'],
                 'T': ['Temsili', 'Şekil çizimden yorumlandı, ölçü yok']},
}
json.dump(out, open(f'{SITE}/parts.json', 'w'), ensure_ascii=False, indent=1)
print(len(P), 'parça', len(refs), 'çizim', os.path.getsize(f'{SITE}/parts.json'), 'bayt')
