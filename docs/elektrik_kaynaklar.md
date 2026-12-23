# Elektrik tesisatı — kaynaklar ve güvenilirlik (Faz 4.1)

Gece D2-B. Bu dosya `sigortalar.json`, `elektrik.js`, `builders/tesisat.js` ve `tools/make_parts.py` içindeki
elektrik tesisatı bloğunun dayanağıdır. Araç: 407 sedan 2.0 HDi 138 FAP (DW10BTED4), BVA4 (4HP20) otomatik şanzıman,
sol direksiyon, OPR varsayımı 10311–10555 (bkz. AI_DEVIR.md bölüm 7).

## Kısa sonuç

| Bilgi | Var mı? | Kaynak | Güven |
|---|---|---|---|
| Demetlerin, kutuların, rölelerin parça numaraları ve çizimleri | Var | PSA kataloğu (catcar.info) | Yüksek (numara D; şekil ve konum T) |
| Sigorta no → amper → görev (BSM, kabin, bagaj) | Var | El kitabı tablolarını aktaran 3 site | Orta: 3 kaynak çoğunlukla aynı, birkaç satırda fark var |
| Röle → görev eşlemesi | Kısmen | Katalog (fan rölesi fanla birlikte geliyor); BSM rölelerinin görevi yok | Düşük |
| Konnektör pin listesi, tel renkleri, devre şeması | Yok | PSA devre şemaları ücretli servis portalında; açık kaynakta yok | — |
| Demet güzergâhı (hangi yoldan geçtiği) | Yok | Yalnız katalog çizimi (perspektif, ölçüsüz) + 1 araç fotoğrafı | Temsili (T) |

Bu yüzden ROADMAP 4.2a (tam devre görünümü) yapılamadı. Yapılan: **temsili demet (4.2b) + 4.2a'nın veriyle yapılabilen
kısmı**: sigorta haritası panelde, bir parçaya dokununca sigortası / rölesi / beyni / konnektör tarifi ve sigorta
kutusundan parçaya giden kablo dalının sarı vurgusu. Vurgu kaynaklı bilgiyi değil temsili güzergâhı gösterir.

## 1. İndirilen katalog grupları (catcar.info, `tools/crawl.py @elec …`)

`docs/catcar_linkler/elec.links.json` indeksleri. Çıktı `data/catcar/<grup>/<çizim>.json` (+ `.jpg`), özet
`data/catcar/index.json`. Panelde kullanılan çizimler `img/` altına `make_parts.py` ile kopyalanır.

| elec | Grup (klasör) | Çizimler | Seçim |
|---|---|---|---|
| 3 | matching of fuses (`matching_of_fuses/`) | **Boş**: bu araç için çizim listelenmedi | — |
| 8 | units / connector boards / kits (`units_connector_boards_kits/`) | D2F665H01A motor sigorta kutusu (BSM, "checking stand and fuse box") · D2F665G01A BSI ("electronic box MUX", BSI EVOLUTION hariç) · D2F665G02A (BSI EVOLUTION) · D2F665H70A röleler, ikaz, flaşör · D2F886A80A bagaj sigorta kutusu | ✔ H01A, G01A, H70A, A80A · ✘ G02A (2007 sonrası BSI EVOLUTION) |
| 13 | battery (`battery/`, daha önce indirilmişti) | D2F556A01A akü ve kabloları | ✔ (02 eksi: 5638 K5 BVA4; 03 artı: 5642 HF BVA4, OPR 10311 sonrası, Bosch ESP 8.1 hariç) |
| 16 | front harnesses (`front_harnesses/`) | D2F660D55A motor demeti · D2F660C10A, C11A, C12A, C01A, C02A, C03A motor bölmesi ana demeti · D2F660B01A ek ön demetler | ✔ D55A (6569 85: BVA4, OPR 10311 sonrası) · ✔ C10A (halojen, OPR 10919'a kadar, BVA4 satırları var: 6568 EY lastik basınç uyarılı / 6568 EZ uyarısız) · ✘ C11A/C12A/C02A/C03A (OPR 10920 sonrası) · ✘ C01A (aynı dönem, ama BVA4 satırı yok; büyük olasılıkla başka motor/şanzıman) |
| 17 | central harnesses (`central_harnesses/`) | D2F660T50A gösterge paneli ara demeti (sol direksiyon) · T55A (sağ direksiyon) · T68A · P01A tavan · M01A/M05A kalorifer-klima · R30A arka kapılar | ✔ T50A (numara hava yastığı tipi, ses amfisi, hafızalı koltuk, açılır tavana göre değişir: OPR 10283–10555 için 6513 XN, XP, XQ, XR, YH–YL) · ✘ T55A |
| 18 | rear harnesses (`rear_harnesses/`) | D2F660V05A arka demet · V40A, V32A bagaj kapağı demeti · A61A onarım takımı | ✔ V05A (6534 PQ, OPR 10283 sonrası) |
| 19 | 12V / high voltage cable (`12v_high_voltage_cable/`) | **Boş** (hibrit/elektrikli araçlar içindir) | — |

Daha önce indirilmiş elektrik grupları: elec 10 marş, 11 şarj, 12 ön ısıtma, 13 akü (AI_DEVIR 5.2).

Katalogdan alınan, panelde görünen ek bilgiler (hepsi katalog satırı, numara uydurulmadı):
- BSM kutusu (01): OPR 10067'ye kadar ve 10801–11192 arası 6500 CG; 10670–10800 arası 6500 AY ("yenisi 6500 CG").
  **Bu aracın aralığı (10311–10555) için satır yok** → büyük olasılıkla 6500 CG (yorum). Röle kutusu 6547 SB, maxi sigorta
  bloğu 6500 Z1, dizel anahtarlama-koruma ünitesi 6500 EJ, havalandırma borusu 1922 P6.
- BSI (01): OPR 10233'e kadar Siemens 6580 FW; 10738–10919 arası JCAE 6580 EA / FV (araca göre yapılandırılır, VIN ile
  sipariş). **10311–10555 için satır yok.** Sigorta takımı: 10 A × 3, 15 A × 6, 20 A × 1, 30 A × 4, 40 A × 1, yeşil şönt 6504 81.
  5 A sigortanın olmaması, 2007 sonrası "BSI EVOLUTION" tablosundaki 5 A'lı düzenin bu araçta olmadığını destekler.
- Bagaj kutusu: 6580 S9; kutuyla 15 A × 3 ve 40 A × 1 geliyor (sedanda arka silecek sigortası olmamasıyla uyumlu).
- Röleler (D2F665H70A): 25 A siyah 6555 HJ, 35 A yeşil × 3 6547 TX (yalnız dizel). **Hangi devreye ait oldukları yazmıyor.**
- Fan rölesi: fan çiziminde (D2F112C75A) fanla birlikte 45 A gri röle 6555 VL.

## 2. Sigorta tablosu kaynakları (`sigortalar.json` → `kaynaklar`)

| Kod | Kaynak | Ne veriyor | Değerlendirme |
|---|---|---|---|
| `fb` | fuse-box.info — https://fuse-box.info/?p=8029 | 2004, 2005, 2007–2008, 2009–2010 için ayrı tablolar (motor, kabin, bagaj) | Üçüncü taraf; el kitabı tablolarının birebir aktarımı gibi. Yıllara ayırdığı için en yararlısı. 23 Ara 2026'da yeniden okundu. |
| `fr` | fuseandrelay.com — https://fuseandrelay.com/peugeot/407.html | "Type 1, 2007 öncesi" tablosu + kutu yerleri (motor: akünün yanında; kabin: sürücü tarafında alt panelde, kapak açılıp kutu aşağı çekilir) | Üçüncü taraf; 23 Ara 2026'da yeniden okundu. |
| `ag` | autogenius.info — https://www.autogenius.info/peugeot-407-2005-fuse-box-diagram/ | 2005 tablosu | Üçüncü taraf, kaynak belirtmiyor, "donanıma göre değişir" uyarısı var. 23 Ara 2026'da yeniden okundu. |
| `kat` | PSA kataloğu — catcar.info | Kutuların, sigorta takımlarının, rölelerin numaraları | Numara için güvenilir; görev bilgisi vermiyor. |

Asıl kaynak Peugeot kullanım kılavuzu (sigorta bölümü); üç site onu aktarıyor. Kılavuzun kendisi bu oturumda
açılmadı. **Güven etiketleri** (`guven`): `y` = kaynaklar uyumlu, `o` = kaynaklar arasında fark var (satırda not
var), `d` = tek kaynak ya da yorum. Panelde yalnız `o`/`d` satırlarında kaynak ve not turuncu gösterilir.

Bulunan farklar:
- BSM 2 (korna): fb ve fr 15 A, ag 10 A → `o`.
- BSM 8 (marş bobini): 2004 tablosu ve ag 15 A, 2005 tablosu ve fr 20 A → `o` (20 A yazıldı).
- BSM 9: "stop müşürü" 2005 tablosunda ve fr'de var, 2004 tablosunda ve ag'de yok → `o`. Bu araçta halojen far var (katalogda HALOGEN BULB demeti), xenon kısmı boşta.
- BSM 10: kaynaklar benzinli motor terimleri kullanıyor (ateşleme bobini, oksijen sensörü); dizelde elektrovalfler ve sensörler. Görev metni buna göre sadeleştirildi.
- BSM 14: fb ve ag "hava pompası" (benzinli), fr "aşırı doldurma basıncı elektrovalfi" → `o`; dizelde hangisi olduğu doğrulanmadı.
- Kabin F6: "fren lambası müşürü" yalnız ag'de; diğerleri "debriyaj müşürü" (otomatikte yok) → `o`.
- Kabin G37 (15 A şanzıman beslemesi): fr ve ag "6 ileri otomatik (AM6) için" diyor; 4HP20'de kullanılıp kullanılmadığı belirsiz → `d`.
- Bagaj F1: 2004 tablosunda "kullanılmıyor", 2005'te "arka silecek" (sedanda yok) → `o`.

Kapsam dışı bırakılanlar: 2007 sonrası (BSI EVOLUTION) tabloları; "MF" maxi sigortaları (akü üstü), çünkü bu araç için
kaynaklarda tablo yok. GEP'in güç beslemesi, ABS beyni ve fanın güç hattı bu yüzden "el kitabı listesinde yok" diye yazıldı.

## 3. PSA devre şemaları (servis dokümantasyonu)

- PSA'nın (bugün Stellantis) servis bilgisi — devre şemaları, konnektör pin listeleri, bileşen yerleri — yetkili servis
  portalında ("Service Box") bulunur; bağımsız servislere ücretli erişimle açılır. Açık ve ücretsiz bir kopyası yok;
  forumlarda dolaşan taramalar telif nedeniyle kullanılmadı.
- Ticari onarım veritabanları (Autodata, Haynes vb.) da ücretli ve lisanslı; kullanılmadı.
- Sonuç: tel renkleri, pin numaraları, konnektör kodları, hangi rölenin hangi devreye ait olduğu ve demet güzergâhları
  **bilinmiyor**. Modelde bunların hepsi temsili (T). Bu bölüm bu oturumda web'de ayrıca doğrulanmadı (genel bilgi).

## 4. Modelde ne nereden geliyor

| Parça (id) | Numara | Konum / şekil | Not |
|---|---|---|---|
| `bsm` | Katalog (D2F665H01A) | T — araç fotoğrafında akünün yanında siyah kutu (`arac` notu), tam yer ve biçim yorum | Sigorta yerleşimi (3 × 3 mini + 5 maxi) temsili |
| `bsi` | Katalog (D2F665G01A) | T — kaynaklar "sürücü tarafı, gösterge paneli altı" diyor | Sigorta düzeni temsili |
| `bagajsigorta` | Katalog (D2F886A80A) | T — kaynaklar "bagajın sağ yan paneli" diyor | |
| `akukablolari` | Katalog (D2F556A01A 02, 03) | T | Artı: akü → BSM → marş; eksi: şanzıman + gövde |
| `motordemeti` | Katalog (D2F660D55A) | T — enjektör sırası boyunca torpido tarafında (fotoğrafla uyumlu), BSM ↔ motor beyni | |
| `ondemet` | Katalog (D2F660C10A) | T — BSM → GEP, far, korna, fan, genleşme kabı, şanzıman beyni; torpido geçişi → BSI; ABS dalı | Korna diski temsili olarak bu parçada |
| `kabindemeti` | Katalog (D2F660T50A) | T — BSI → gösterge kümesi, direksiyon kolonu, stop müşürü, vites konsolu | Yolcu tarafı dalları çizilmedi |
| `arkademet` | Katalog (D2F660V05A) | T — sol marşpiyel boyunca → depo, bagaj kutusu, stoplar | |

Parça → sigorta / beyin / konnektör eşlemesi `sigortalar.json → parcalar` içinde; vurgulanan dallar
`builders/tesisat.js → YOL` adlarıdır. Bağlanan mevcut parçalar: motor beyni (`beyin`), akü (`aku`), marş (`mars`),
alternatör (`alternator`), şanzıman beyni (`sanzimanbeyni`), ABS (`absblogu`), GEP (`gep`), fan, debimetre,
kızdırma, enjektörler, genleşme kabı, farlar, depo, gösterge kümesi, direksiyon kolonu, pedal braketi, vites konsolu.

## 5. Faz F'de fotoğrafla doğrulanacaklar

1. **BSM**: yeri (akünün arkası mı, yanı mı), boyutu, kapak menteşesinin yönü; kapağın içindeki etiketten sigorta
   numaraları ve amperler (özellikle 2, 8, 9, 14). Etiket fotoğrafı `guven` değerlerini `y`'ye çekebilir.
2. **BSI**: sürücü tarafı alt panel kapağının arkası; sigorta düzeni ve şönt yeri. Kutunun üstündeki etiket numarası
   (6580 …) OPR boşluğunu kapatır.
3. **Bagaj sigorta kutusu**: sağ yan panelde mi; kaç sigorta takılı (F1 boş mu).
4. **Motor demeti**: enjektör sırası boyunca güzergâh, motor beyninin yeri ve konnektör renkleri; triger tarafındaki
   demetler (foto_gozlemleri.md'nin son satırı).
5. **Akü kabloları**: artı kablonun BSM'ye giriş yeri, eksi kablonun şanzıman/gövde bağlantısı.
6. **Etiketler**: kapı direği/bagaj OPR etiketi → BSM (6500 CG/AY) ve demet numaralarının kesinleşmesi; lastik basınç
   uyarısı var mı → ön demet 6568 EY mi EZ mi.

## 6. `tools/ceviri.json` için öneri (bu işte dokunulmadı)

`make_parts.py` çıktısında çevrilemeyen elektrik terimleri: INTERIOR WIRING.HARNESS, MAIN HARNESS, FUSE, MINI FUSE,
MAXI FUSES BOX, LOOM, WIRING LOOM DUCT, PASS COMP, ANC CONTROL BOX, SWITCHING AND PROTECTION UNIT, ALIM PRESSOSTAT,
SEE A / SEE B. Önerilen karşılıklar: "iç kablo demeti", "ana demet", "sigorta", "mini sigorta", "maxi sigorta kutusu",
"demet", "demet kanalı", "yolcu bölmesi", "BSI kontrol kutusu", "anahtarlama ve koruma ünitesi", "basınç müşürü beslemesi",
"bkz. A / bkz. B".
