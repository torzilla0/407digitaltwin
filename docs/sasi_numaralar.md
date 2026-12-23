# Şasi: belirsiz parça numaraları ve nasıl doğrulanır

Hazırlanma: 23 Aralık 2026 (gece D1-C, Faz 5.4). Kaynak: catcar.info PSA kataloğu, "407 · 4 kapı sedan · 2.0 HDi 138 FAP" (gövde B0DA4, motor B0F9Q).
Aracın üretim numarası (OPR) bilinmiyor; şu an **OPR 10311–10555** varsayılıyor (bkz. AI_DEVIR.md §2).

## OPR numarası nedir, nerede bulunur?

- OPR, PSA'nın üretim sıra numarasıdır (5 hane, ör. 10450). Katalogdaki "Until OPR …" / "Since OPR …" koşulları buna göre.
- Genellikle aracın üzerindeki üretim etiketinde "OPR" ya da "RPO" yazısının yanında durur. Bakılacak yerler: sürücü kapısı direği, bagaj içi (stepne yuvası çevresi).
- Etiketin fotoğrafında yalnız OPR satırı yeterli. **Şase numarası (VIN) ve ruhsat paylaşılmasın.**
- OPR öğrenilince aşağıdaki tabloda "OPR'ye bağlı" satırların çoğu tek numaraya iner.

## Tablo

| Parça | Adaylar (katalog satırı) | Neye bağlı | Nasıl doğrulanır |
|---|---|---|---|
| Direksiyon kutusu (kremayer) — D2F440A65A, 01 | 4000 LL (strok 174 mm) · 4000 LJ (strok 184 mm) | Donanım; katalog koşulu yalnız "TRAVEL MECHANISM STEERING 174/184". OPR'ye bağlı değil. | Kutunun gövdesindeki etiket (alttan, motorun arkasında): PSA numarası 4000 LL / LJ ya da üretici numarası. Etiketin fotoğrafı yeterli. |
| Fren ana merkezi — D2F446A01A, 01 | Bu araç dönemi için satır yok. Listede yalnız 4601 P6 (Ø22,2), koşulu "disk 283×26 ve OPR 11683 sonrası". | Disk çapı ve OPR | Ana merkez gövdesindeki döküm/damga yazısı (çap, ör. "22,2") ve varsa etiket. Fren hidroliği deposunun altında, sürücü tarafında. |
| ABS hidrolik bloğu ve beyni — D2F445J30A | Bu araç dönemi için sayfa yok. Katalogdaki bloklar (4541 FA, HE, …) yalnız Bosch 8.1 ESP ve OPR 11074 sonrası. | OPR ve ESP var/yok | Bloğun üstündeki etiket: Bosch numarası (0 265 …) ve PSA numarası (96… 80). Etiket fotoğrafı. Gösterge panelinde ESP düğmesi/lambası olup olmadığı da ipucu. |
| Ön viraj demiri — D2F550C01A, 01 | Ø23,5 (5081 J2) · Ø24 (5081 J3, OPR 11255 öncesi) · Ø24,5 (5081 J4) · Ø25 (5081 J5) | Donanım (katalog koşulu yalnız çap) | Çubuğun çapı kumpasla, kauçuk yatağın yanından ölçülür. Yatak (02) numarası da çapa göre değişir (5094 98 / 99 / A0 / A1). |
| Ön fren diski | Bu motor-gövde için ön fren sayfası boş ("not found"). Diğer 407 motorlarında: **Ø283 × 26 havalandırmalı, 4246 P7** (1.6 HDi FAP, 1.8 16V, 2.0 16V 138/143 sayfaları D2F442A25A, A01A, A05A, A04A) · **Ø330 × 30, 4249 43** (2.2 HDi FAP, D2F442A34H). | Motor ve OPR | Diskin dış çapı (jant kollarının arasından ya da teker sökülünce şeritmetreyle) ve kalınlığı (kumpasla). Diskin şapkasında "MIN TH …" damgası kalınlık sınıfını verir. |
| Ön fren kaliperi ve balataları | Ø283 diskli sayfalarda kaliper 4401 H2 / H3, taşıyıcı 4404 86, balata 4253 47 · Ø330 diskli sayfada 4401 H4 / H5, 4404 87, balata 4253 48. 2.0 HDi 163 sayfasında (D2F442A33H) farklı kaliper 4400 V3 / V4. | Disk çapı | Kaliper gövdesindeki döküm yazısı (piston çapı ve marka); disk çapı ölçülünce eşleşen satır seçilir. |
| Ön aks: alt rotil ve göbek somunu — D2F550B02A / B03A | Çizim OPR 10373 / 10374 arasında ikiye bölünüyor. Ana parçalar aynı, alt rotil (14) ve göbek somunu (30) kodları farklı. | OPR | OPR öğrenilince doğru çizim seçilir. |
| Ön aks şasisi (beşik) — D2F335A21A, 01 / 02 | Arka travers 3502 AK (OPR 10180 öncesi) · **3502 CQ (OPR 10181–11346)** · ön çerçeve 3502 AG (OPR 11318 öncesi) | OPR | Varsayılan aralıkta 3502 CQ ve 3502 AG. OPR ile kesinleşir. |
| Fren servosu — D2F445C25H, 01 | 4535 V7 (OPR 11192 öncesi) · 4535 Z5 (OPR 11193–12046) | OPR | Varsayılan aralıkta 4535 V7. Servo gövdesindeki etiket fotoğrafı. |
| Pedal braketi — D2F445A10A / A10B | 4500 37 + fren pedalı 4501 S8 (OPR 10577 öncesi) · 4500 H6 + 4501 X0 (OPR 10578 sonrası) | OPR | Varsayılan aralıkta A10A. |
| Direksiyon kolonu taşıyıcısı — D2F441C01A / C01B | Çizim OPR 10555'te bölünüyor; kolonun kendisi (4123 ES, otomatik) iki sürümde aynı. | OPR | OPR ile kesinleşir. |
| Gaz pedalı — D2F116A01A, 01 | 1601 N5 (hız sabitleyici/sınırlayıcı yok) · 1601 Q4 (var) | Donanım | Direksiyonun solunda, simidin altında hız sabitleyici kolu var mı? Varsa 1601 Q4. |
| Direksiyon simidi — D2F441A01A, 01 | 4109 HS (kauçuk, 4 kollu) · 4109 HT (deri, 4 kollu) | Donanım | Simidin fotoğrafı (kaplama kauçuk mu deri mi). 3 kollu simit bu dönemde yok. |
| Vites ızgarası — D2F224D55A, 03 | 2461 E3 (OPR 10615 öncesi) · 2456 F4 (sonrası) | OPR | Varsayılan aralıkta 2461 E3. |
| Arka amortisör — D2F552C01A | 5206 AY (OPR 10339 öncesi) · 5206 FG (sonrası) | OPR | Varsayılan aralığın başı sınıra çok yakın; OPR şart. |
| Arka helezon yay — D2F551A26A, 12 | 5102 K7 · 5102 K6 | Donanım (CD değiştirici / açılır tavan) | Açılır tavan var mı? Bagajda CD değiştirici var mı? |

## Bu gece kataloğa eklenenler

- `data/catcar/subframe/` — kaporta grubundaki "subframe" sayfası (D2F335A21A …). Daha önce "katalogda ön aks şasisi yok" deniyordu; sayfa mekanik değil **kaporta** (bodywork) grubundaymış.
- `data/catcar/crossmember/` — torpido (bölme) sacları; gösterge paneli kirişi değil.
- `data/catcar/front_brakes_other_variants/` — diğer 407 motorlarının ön fren sayfaları (yalnız karşılaştırma için; bu aracın parçalarında kullanılmadı).
- `data/catcar/steering_wheel_and_steering_wheel_controls/`, `pedal_bracket/`, `gearbox_controls/`, `dashboard/`, `instrument_panel/` — kabin mekaniği için.

## Başka varyantın sayfasına nasıl bakılır?

catcar.info linkindeki `l=` parametresi base64 kodlu bir metindir. İçindeki `engine==B0F9Q` kısmı başka bir motor koduyla
(ör. 2.0 16V 138 için `B0F6V`, 2.2 HDi için `B0FJ0`, 1.6 HDi FAP için `B0F9W`) değiştirilip yeniden kodlanınca aynı alt grubun
o motordaki sayfası açılır. Motor kodları "407" model sayfasındaki gövde/motor linklerinden okunur. Sayfalar arasında 1–2 sn beklenmeli.
