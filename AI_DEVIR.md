# AI'a devir talimatı — 407digitaltwin

> Yol haritası ve kullanıcının verdiği kararlar: [ROADMAP.md](ROADMAP.md)

Bu dosya, projeye sonradan katılan bir yapay zekâ (ya da geliştirici) içindir. Kodu değiştirmeden önce
bu dosyayı, `YAPILANLAR_VE_YAPILACAKLAR.md`, `README.md` ve `docs/yerlesim.md`'yi baştan sona oku.

---

## 1. Proje ve kullanıcı

**Amaç:** Kullanıcının kendi Peugeot 407'si için tarayıcıda çalışan 3D "dijital ikiz". İlk hedefleri:
kaputun önünde duruyormuş gibi başlayan kamera; odaklanılan parça opak, diğerleri saydam (X-ray);
parmakla 360° gezinme; parçaya dokununca bilgi; gerçek ölçek; motordan başlayıp araca yayılmak.

**Kullanıcı hakkında (çalışma şekli):**
- Türkçe konuşur; İngilizcesi zayıf. Arayüz metinleri ve açıklamalar **Türkçe** olmalı.
- Tabletten çalışır, masaüstü bilgisayara erişimi yok. Sonucu GitHub Pages'te tabletten görür.
- **Bir şey yapmadan önce** ne bulduğunu ve nasıl kullanmayı düşündüğünü kısaca anlatıp onay ister.
  "Ölçü tahmin edip kutu dizmek" yaklaşımını açıkça reddetti; gerçek veriye dayanan yaklaşımı ister.
- Ölçüm yapamaz; veri katalog, çizim, doküman ve kendi çektiği foto/videolardan gelir.
- Kişisel medya (araç videosu, ruhsat) repoya **asla** eklenmez; repo herkese açık.

## 2. Araç

| | |
|---|---|
| Model | Peugeot 407 sedan, 2005 model yılı, sol direksiyon |
| Motor | DW10BTED4, PSA kodu **RHR** (şase no'nun 6–8. haneleri doğruladı) · 1997 cm³ · 16V · common rail · VGT turbo · FAP · 136 hp (100 kW) @4000 · 320 Nm @2000 |
| Şanzıman | 4 ileri otomatik **ZF 4HP20** (katalogda "BVA4" / "HP20") |
| Enjeksiyon | Siemens (4 ileri otomatik varyantlarının numaraları Siemens sürümüyle aynı) |
| Üretim tarihi | OPR bilinmiyor. Motor beyni 13.10.2004, şanzıman beyni 27.07.2004 programlanmış; katalogda BVA4 en geç OPR 10555 → **OPR 10311–10555 varsayılıyor** |
| Ölçüler | 4676 × 1811 × ~1447 mm, aks mesafesi 2725 mm |

## 3. Mevcut durum

v4.1 · **135 parça · 21 sistem**, hepsi katalog çizimlerinden detaylandırıldı (gövde, krank, supap, triger, soğutma, hava/turbo, egzoz/FAP, EGR, yakıt,
yağlama, aksesuar kayışı, elektrik, şanzıman/aktarma, cıvatalar). Ayrıntı: `YAPILANLAR_VE_YAPILACAKLAR.md`.
Canlı: https://torzilla0.github.io/407digitaltwin/

## 4. Mimari

```
index.html        arayüz (Türkçe), importmap: three@0.170.0 jsDelivr'dan
app.js            sahne, seçim, X-ray, patlatma, çalıştırma, parça listesi, bilgi paneli
builders.js       dizin: builders/*.js'i yükler, BUILD, C, slider, steerInfo… dışa aktarır (app.js yalnız bunu içe aktarır)
builders/ortak.js ortak sabitler (C, PULLEYS, TB, AXLE, HUB, RAD…), yardımcılar (extX, latheY, tube, …) ve BUILD kaydı
builders/<sistem>.js  her sistemin parça şekilleri (govde, krank, supap, triger, sogutma, hava, egzoz, egr, yakit, yag,
                  aksesuar, elektrik, aktarma, ontakim, direksiyon, fren, arkatakim, klima, kaporta, civata)
parts.json        tools/make_parts.py çıktısı (elle düzenleme!)
img/<çizim>.jpg   bilgi panelinde gösterilen PSA çizimleri
data/catcar/      indirilmiş katalog: <grup>/<çizim>.json (çizim görselleri .gitignore'da)
docs/yerlesim.md  her parçanın sınır kutusu (çakışma kontrolü) — tools/layout.py üretir
docs/catcar_linkler/  katalogda gezinme linkleri (sedan, mech, elec, equip)
tools/            ccb.py, crawl.py (katalog), make_parts.py (veri), shoot2.py (ekran testi), layout.py
```

Derleme adımı yok; dosyalar düz ES modülü. Yayın: `main` dalına push → GitHub Pages (kök klasör).

### 4.1 Koordinatlar ve sabitler
- Birim **metre**. **Motor çerçevesi:** orijin krank ekseni ortası; **+X** krank boyunca şanzıman tarafı
  (1. silindir bu uçta, PSA numaralandırması); **+Y** yukarı; **+Z** aracın önü (emme önde, egzoz arkada).
- **Araç çerçevesi:** orijin zeminde ön aks ortası. Motor grubu araçta `(-0.08, 0.42, 0.16)` noktasında
  (krank zeminden 42 cm, aksın 16 cm önünde). Tekerlek izleri x ±0.78, z 0 ve −2.725.
- Ölçek sabitleri (`builders/ortak.js` içindeki `C`): çap 85, strok 88, silindir aralığı 93, biyel 145, kafa 134 mm,
  silindir x konumları `[0.1395, 0.0465, -0.0465, -0.1395]` (1→4), ateşleme 1-3-4-2, triger düzlemi x = −0.236,
  aksesuar kayışı düzlemi x = −0.282.
- Diğer yerleşim sabitleri: `PULLEYS` (triger makaraları), `TB` (turbo), `AB` (hava kutusu), `ICP` (intercooler),
  `RAD` (radyatör), `DIFF`, `AXLE`, `HUB` (aks), `FF` (yakıt filtresi), `TANK`, `FLOOR` (araç tabanı = −0.22), `ACC`.

### 4.2 `parts.json` şeması
```
{ surum, motor, varsayim, video,
  sistemler: [{ id, ad, renk }],
  parcalar: [{ id, ad, sistem, ref, cagri: ["01",...], satirlar: [{code, pn, qty, name, applicable, supplier}],
               olcu, guven: "D"|"Y"|"T", not, kaynak, patlat: [dx,dy,dz], adet, arac?, gizli? }],
  cizimler: { <ref>: { baslik, uygulama, tarih, img, satirlar: [...] } },
  guvenler: { D: [ad, açıklama], Y: [...], T: [...] } }
```
- **guven:** D = ölçü/numara katalog ya da dokümandan · Y = bilinen sabitlerden türetildi · T = şekil/konum yorum.
- **arac:** kullanıcının kendi videosundan/fotoğrafından doğrulanan not ("Araçta" satırı olarak görünür).
- **gizli:** araçta takılı olmayan parça; varsayılan gizli, listeden seçilince görünür.
- `patlat`: tam patlatmada parçanın kayma vektörü (metre).

### 4.3 Yeni parça ekleme (3 adım)
1. **Katalog:** gerekiyorsa grubu indir (bölüm 5.2), uygun varyant çizimini seç (bölüm 7).
2. **Veri:** `tools/make_parts.py` içinde `part(id, ad, sistem, ref, ['çağrı no'...], olcu, guven, not, kaynak, patlat, adet)`
   ekle; yeni sistemse `SYSTEMS`'e ekle. Sonra `python3 tools/make_parts.py` (parts.json + img/ üretir).
3. **Şekil:** parçanın sistem dosyasına (`builders/<sistem>.js`) `BUILD.<id> = ({ mat }) => { ... return Object3D; }` yaz.
   Yeni sistemse yeni dosya aç ve `builders.js`'e `import './builders/<sistem>.js';` satırı ekle. Gereken yardımcıları
   `./ortak.js`'ten içe aktar; birden çok sistemin kullandığı yeni yardımcıyı `ortak.js`'e koy.
   - **Her malzeme** `mat(renk, { roughness, metalness, kabuk })` ile alınmalı; yoksa X-ray çalışmaz.
     `kabuk` > 0 → varsayılan yarı saydam kabuk (ör. triger kapağı 0.22).
   - Hareketli parça: `g.userData.anim = th => { ... }` (th = krank açısı, radyan). Eksantrikler `th/2`,
     kayışla dönenler `th * (r_krank / r_makara)`.
   - Konumu geometriye ya da nesneye **dönüşten önce** ver; `app.js` nesnenin `position`'ını patlatma için
     her karede `taban + patlat × k` ile yeniden yazar.

### 4.4 `builders/ortak.js` yardımcıları
| Yardımcı | Ne yapar |
|---|---|
| `shapeZY(pts[[z,y]])` + `extX(shape, x0, derinlik, pah)` | YZ profilini +X boyunca uzatır (blok duvarları, kafa, krank kolları) |
| `shapeXZ(pts[[x,z]])` + `extY(shape, y0, derinlik, pah)` | Üstten görünüş profilini yukarı uzatır (tabla, conta) |
| `extZ(pts[[x,y]], z0, derinlik, pah)` | Yan profil, +Z boyunca (karter, FAP, depo) |
| `latheY(pts[[r,y]])`, `latheX(pts[[r,x]])` | Döndürme (piston, supap, kasnak) |
| `cylX`, `cylY`, `box`, `rbox`, `tube(noktalar, r)`, `canBetween(p0, p1, r, boyun, kaburga)` | Temel şekiller, boru güzergâhı, katalizör/soğutucu kabı |
| `gearX(diş, rKök, rUç, x0, genişlik, delikler, atla)`, `volute(...)` | Dişli/kasnak, turbo salyangozu |
| `beltPath(daireler, adım)` + `ribbon(yol, x0, genişlik, iç, dış)` | Kayış/zincir. Daireler **(z, y) düzleminde saat yönü tersine ve dışbükey** sırada olmalı |
| `hull`, `circlePts`, `boltGeo`, `mesh(geo, mat, ebeveyn)` | Yardımcılar |

Dikkat: `shapeZY` noktaları `(−z, y)`, `shapeXZ` noktaları `(x, −z)` olarak çevirir; yön hatası parçayı aynalar.

### 4.5 `app.js`
Durum `S = { sel, focus, xray, sysColor, exp, th, run }`. `applyLook()` saydamlık/renk, `pose()` animasyon+patlatma,
`pick()` dokunarak seçme (önce saydam olmayanlar), `flyTo()` odakla, `frame()` açık panel için görüntü kaydırma,
`claude.hot` ile yeniden yüklemede durum koruma. Hata ayıklama: `window.__atlas`.

## 5. Nasıl yapılır

### 5.1 Yerelde çalıştır ve test et
```bash
python3 -m http.server 8000                        # http://localhost:8000
npm install three@0.170.0                          # testler three'yi yerelden yükler
pip install playwright && playwright install chromium   # ya da CHROME=/yol/google-chrome
export THREE_DIR=node_modules/three
python3 tools/shoot2.py front krank piston explode portrait          # shots/ altına
python3 tools/shoot2.py "sys:<sistem>:<kam x,y,z>:<hedef x,y,z>:<ad>"  # tek sistem odaklı görünüm
python3 tools/layout.py                            # docs/yerlesim.md|json yeniden üret
```
Konsolda hata olmamalı; `portrait` (820×1180) görüntüsü tablet için kontrol edilmeli.

### 5.2 Katalogdan yeni grup indirme (catcar.info)
- Kaynak: catcar.info'daki PSA kataloğu, "407 · 4 DOOR SALOON · 2.0 HDi 138 particle emission filter"
  (gövde B0DA4, motor B0F9Q). Girişsiz. Derin sayfalar **gerçek tarayıcı** ister (curl boş yanıt alır);
  her sayfa arası ~1 sn bekle. Çizim görselleri `ci.catcar.info`'dan gelir.
- Gezinme linkleri `docs/catcar_linkler/*.links.json` içinde (indeks → kategori):
  - `mech`: 3–14 motor, 15 debriyaj, 16 şanzıman, 17 vites kumandası, 20 akslar, 21 jantlar, 22 lastikler,
    23 süspansiyon, 24 ön aks, 25 ön yaylar, 26 ön amortisörler, 27 ön viraj demiri, 28–30 arka aks/yay/amortisör,
    31–35 direksiyon (34 direksiyon kutusu, 35 hidrolik destek), 36 ön fren, 37 arka fren, 38 fren boruları,
    40 fren servosu, 41 ana merkez, 42 el freni, 44 ABS/ESP.
  - `elec`: 10 marş, 11 şarj, 12 ön ısıtma, 13 akü, 16–18 kablo demetleri, 65 ısıtma/klima.
  - `equip`: iç donanım. `sedan`: 2 mekanik, 3 kaporta, 4 donanım, 5 elektrik.
- Komut: `CHROME=... python3 tools/crawl.py 23 24 25 26 27 36` (mech) ya da `python3 tools/crawl.py @elec 16 17`.
  Çıktı `data/catcar/<grup>/<çizim>.json` + `.jpg`; `data/catcar/index.json` özet.
- Zaten indirilenler: motorun tüm grupları, şanzıman (66), akslar, direksiyon (31), elektrik (marş, şarj, ön ısıtma,
  akü), ısıtma/klima (17). Toplam 218 çizim.

## 6. Kurallar
1. **Parça numarası uydurma.** Numara yalnız katalog satırından gelir; `kaynak` alanına çizim no'yu yaz.
2. Emin olmadığın konum/şekil **T** etiketi alır; ölçü türetildiyse **Y**. Kullanıcı fotoğrafı/videosu ile
   doğrulanınca `arac` notu ekle.
3. Mevcut özellikleri bozma: X-ray, dokun-bilgi, patlatma, çalıştırma, parça listesi/arama, kaput önü kamerası.
4. Parça `id`'lerini değiştirme. three.js sürümü 0.170.0 kalsın; derleme/minify ekleme.
5. Yeni parçalar `docs/yerlesim.md`'deki kutularla **çakışmasın**; işin sonunda `tools/layout.py` çalıştır.
6. Tüm kullanıcıya dönük metin Türkçe; kısa, sade cümleler.
7. Her iş bitince `YAPILANLAR_VE_YAPILACAKLAR.md` güncellenir; commit mesajları Türkçe.
8. Çizimler PSA'ya ait; proje kişisel/eğitim amaçlı. Kullanıcının kişisel medyası repoya girmez.

## 7. Katalog varyant seçimi
- Şanzıman: "BVA4", "HP20", "HP AUTOMATIC GEARBOX" olanlar ✔ · "BVA AM6", "AM6", "BVM6" ✘
- Enjeksiyon: "Except MOUNTING DELPHI" ✔ · "MOUNTING DELPHI" ✘
- Direksiyon: "LEFT HAND DRIVE" ✔ · "RIGHT HAND DRIVE" ✘
- FAP: "WITH PARTICLE FILTER" ✔ · "WITHOUT PARTICLE FILTER" ✘
- OPR: aralığı 10311–10555 olan ya da bu aralığı kapsayan sürüm. Aralık bölünüyorsa iki numarayı da `satirlar`'da bırak,
  `not`'ta belirt. OPR'yi tarihe çevirme (dönem başlangıcı belirsiz).
- Donanım bilinmeyenler (fan 150/160 W, akü L1–L3, alternatör 150/180 A): en yaygın olanı seç, `not`'ta diğerini yaz.

## 8. Kalan işler

Kodlar kullanıcıyla konuşurken kullanılsın ("B2'yi yap" gibi). **Kullanıcı girdisi gerektirmeyenler:** B, C, F. **Bitenler:** B1, B2 (direksiyon + dönüş), B3/B4 (klima, kalorifer), B5 (fren hidroliği), arka takım, D1–D3 (kaporta, kaput açık, yarı saydam) (v4.1). Yardımcı önekleri: `s_` direksiyon dönüşü, `k_` klima, `g_` kaporta.

### A — Doğrulama (kullanıcı fotoğrafı gerekir)
- **Girdi:** gündüz fotoğrafları (motor üstten, sağdan, soldan, torpido tarafından), kapı direği/bagaj etiketi (OPR),
  şanzıman etiketi.
- **Yap:** motor beyni, turbo, EGR soğutucusu, genleşme kabı, triger kapağı, sağ takoz konumlarını düzelt;
  `arac` notlarını ekle, güveni yükselt. OPR öğrenilirse tarih bölünen parçalarda doğru numarayı seç.
- **Kabul:** fotoğrafla aynı açıdan ekran görüntüsü karşılaştırması; `docs/yerlesim.md` güncel.

### B — Dördüncü dalga parçalar
- ~~**B1 Ön takım ve frenler**~~ — **v3.2'de yapıldı** (sistem `ontakim`, 11 parça; dikme `SZ = AXLE.z − 0.05`). Kalan: ön fren numaraları ve aks şasisi (katalogda bu araç için boş), lastik ebadının fotoğrafla doğrulanması. Eski tanım: mech 23–27, 36, 21–22 indir. Salıncaklar, aks taşıyıcı (porya), amortisör+yay,
  viraj demiri, porya/rot başları, fren diski + kaliper, jant + lastik (215/55 R16 varsayımı; kullanıcıdan
  lastik yanağı fotoğrafı istenebilir). Göbekler: motor çerçevesinde x 0.86 / −0.70, y −0.099, z −0.16.
  Yeni sistem: "Ön takım ve fren". **Kabul:** aks milleri göbeklere oturur; tekerlek izleri lastikle örtüşür.
- **B2 Direksiyon** — mech 34–35 (35 indirildi). Direksiyon kutusu (motorun arkasında, alçakta), elektro-hidrolik
  pompa (GEP; kayışla değil, elektrikli), borular.
- **B3 Klima devresi** — elec 65 (indirildi): kondenser (radyatörün önünde), kurutucu, evaporatör (torpido
  arkasında), borular. Kompresör zaten var.
- **B4 Kalorifer** — ısıtıcı peteği + su çıkış gövdesinden torpidoya giden hortumlar (indirildi).
- **B5 Fren hidroliği** — mech 40–41, 44: servo, ana merkez, hidrolik deposu (videoda torpidoda, sol tarafta),
  ABS bloğu.
- **B6 Şanzıman içi** — HP20 çizimleri (indirildi): tork konvertörü, yağ pompası, valf gövdesi. Şanzıman gövdesi
  seçiliyken iç parçalar görünsün (gövdeye `kabuk` ya da kesit).

### G — Katalog çiziminden detaylandırma (2. yol)
Parçanın katalog çizimine bak, görünen ayrıntıları (salyangoz, kaburga, flanş, saplama, kulak, çıkıntı) mevcut ana ölçüleri ve
bağlantı noktalarını değiştirmeden ekle; `part:` adımıyla önce/sonra ekran görüntüsü al. Yardımcılar: `scrollGeo` (spiral salyangoz),
`earsX` (kulaklı flanş). **Bitenler:** turbo (v3.3), blok, silindir kapağı, şanzıman, jant (v3.4). Yeni yardımcılar: `blokDetay`, `detayKafa`, `bellFlangeGeo`, `rimProfile`, `spokeGeo`. **v3.5: tüm parçalar detaylandırıldı** (grup önekli yardımcılar: `a_*` motor içi, `b_*` akışkan sistemleri, `c_*` aktarma/şasi/elektrik). Model ≈1 milyon köşe, ≈1 870 mesh: sıradaki öncelik C4 performans.

### C — Görüntüleyici
- **C1 Türkçe katalog adları** — `tools/ceviri.json` (İngilizce terim → Türkçe) ve make_parts'ta `name_tr`.
  Panelde Türkçe ad + küçük harfle orijinal. **Kabul:** parçaların kendi satırlarının hepsi Türkçe.
- **C2 Çizimde çağrı numarasını işaretleme** — katalogda görsel koordinatı yok. Çizimdeki sayıları OCR ile
  (ör. tesseract, yalnız rakam) bul, `cizimler[ref].cagrilar = {"01": [x, y], ...}` olarak kaydet; panelde
  görselin üstüne daire çiz. **Kabul:** ilk dalga parçalarının %80'inde doğru yer.
- **C3 Akış yolları** — emme havası (kutu→debimetre→turbo→intercooler→kelebek→emme odası→silindir),
  egzoz (manifold→turbo→ön katalizör→FAP→susturucu), yakıt (depo→filtre→pompa→rail→enjektör→dönüş),
  soğutma suyu, yağ. Yerleşim sabitlerinden geçen kesikli, akan çizgiler; çip ile aç/kapa; "Çalıştır"da hızlanır.
- **C4 Performans** — aynı malzemeli statik geometrileri birleştir; `renderer.info.render.calls` önce/sonra raporla;
  orta seviye tablette 60 fps hedefi.
- **C5 Ölçüm aracı** — iki noktaya dokun, mm cinsinden mesafe.
- **C6 Odakla + otomatik dönüş** seçeneği.

### D — Araç gövdesi
- **D1** Lisansı uygun model yoksa basit gövde kabuğunu kodla üret (ölçüler bölüm 2; oyun modellerinden alınmış
  407 modelleri lisans nedeniyle **kullanılmaz**).
- **D2** Kaput açık "kaput önü" görünümü; motor bölmesi gövdenin içinde.
- **D3** Gövde X-ray: motor sistemine odaklanınca gövde saydamlaşır.

### E — OBD bağlantısı (kullanıcının OBDKayit uygulaması)
- **Girdi:** OBDKayit'ten bir kayıt dosyası (CSV) örneği; uygulamanın kodu: github.com/torzilla0/407canim (erişim kullanıcıdan istenir).
- **Yap:** atlasa dosya yükleme + zaman kaydırıcısı. Devir → çalıştırma hızı; su sıcaklığı → radyatör/hortum rengi;
  MAF → debimetre; emme basıncı → turbo/intercooler; mümkünse rail ve FAP basıncı.
  Arıza kodu → parça eşlemesi (`tools/dtc.json`), ör. P0400 → `egrvalf`, P0299 → `turbo`, P2002 → `fap`,
  P0087 → `rail`/`ybpompa`, P0380 → `kizdirma`, P0100–P0104 → `debimetre`, P0115–P0119 → `sucikis`,
  P0335 → `hedef`, P0340 → `kamlar`. Kodlu parça kırmızı yanar, panelde açıklama.
- **Kabul:** örnek CSV yüklenince değerler parçaların üstünde görünür; dosya cihazdan çıkmaz.

### F — Teknik borç
- ~~**F1** `builders.js`'i sistem dosyalarına böl~~ — gece D0'da yapıldı (`builders/`, görüntüler birebir aynı).
- **F2** Temsili konumları tek dosyada topla (`yerlesim.json`), fotoğraf düzeltmeleri oradan yapılsın.
- **F3** `tools/check.py`: tüm parçalar oluşuyor mu, konsol hatası var mı, beklenmeyen kutu çakışmaları
  (ebeveyn-çocuk ilişkili olanlar hariç) — rapor üretir.

## 8b. Paralel çalışma düzeni
Büyük işler 3 kopyada (`wt_A/B/C`) paralel yapılıp `diff -u taban yeni | patch` ile birleştirildi. Her grubun yardımcıları
önekli (`a_ b_ c_ d_ f_ r_`); yeni sistemler builders.js ve make_parts.py'de işaretli bölümlere yazılır. Görüntü aracı
paralel çalışsın diye `PORT` ortam değişkenini okur. Yüklemede `birlestir.js` (gece D2, eski `mergeStatic`'in yerine)
her parçanın hareketsiz meshlerini köşe renkli birkaç mesh'e indirir (kaput önü ≈ 270 çizim çağrısı). Sözleşme:
`userData.anim` taşıyan alt nesneler ve userData'ları (ör. `userData.kapi`) korunur — hareketli bir parça eklerken anim'i
`userData`'ya koymayı unutma. anim saf olmalı (aynı `(th, S)` → aynı poz); iç durum tutan anim'e `userData.denemeYok = true`,
tek başına vurgulanacak bir alt mesh'e `userData.keep = true` konur. Birleşik malzemede `userData.uVC` (köşe rengi aç/kapa) var;
parça renklerini doğrudan değiştirmek yerine `api.hooks.look` ya da ayrı kaplama nesnesi kullan.

**Eklenti kancaları (gece D2+):** yeni özellikler ayrı modüldür (`kapilar.js`, `cagri.js`, `elektrik.js`, `olcum.js`, …), `init(api)`
dışa aktarır ve app.js'in sonundaki işaretli bloklardan (`// ==== [D2-A] ====` …) çağrılır. `api.hooks` = `info`, `pick`, `tick`,
`pose`, `look` (app.js'teki açıklamaya bak). Modül kendi DOM ve CSS'ini ekler; index.html'e dokunmak gerekmez.

**Kontrol kapısı:** `python3 tools/check.py` (parça oluşturma/NaN/anim, sayfa ve 15 etkileşim, 8 mm voksel çakışma — beyaz liste
`tools/check_beyaz.json`, sayılar; kaput önü > 400 çizim çağrısı hata). Yeni parça eklenip çakışmalar incelendikten sonra
`python3 tools/check.py --guncelle` ile beyaz liste yenilenir.

## 9. Bilinen tuzaklar
- catcar.info derin sayfaları curl ile boş döner; tarayıcı (Playwright) şart. Nazik ol (bekleme).
- Bazı ortamların ağ izin listesi catcar.info, ci.catcar.info ve cdn.jsdelivr.net'i engelleyebilir.
- Kayış yolu (`beltPath`) için daire sırası yanlışsa kayış kendini keser.
- `mat()` dışında oluşturulan malzeme X-ray'de saydamlaşmaz.
- `gizli` parçalar seçilmeden dokunmayla seçilemez (bilerek).
- Üretim tarihi aralığı bir varsayım; kesinleşene kadar tarih bölünen parçalarda iki numara görünür.

---

## Başlangıç promptu (kullanıcının yapıştıracağı metin)

```
Sen benim Peugeot 407 2.0 HDi için yaptığım tarayıcı tabanlı 3D motor atlası projemin (407digitaltwin) geliştiricisisin.
Repo: https://github.com/torzilla0/407digitaltwin  ·  Canlı: https://torzilla0.github.io/407digitaltwin/

1) Önce şu dosyaları baştan sona oku: AI_DEVIR.md (asıl talimat), YAPILANLAR_VE_YAPILACAKLAR.md, README.md, docs/yerlesim.md.
   Sonra builders.js, app.js ve tools/make_parts.py'ye bak.
2) Görev: AI_DEVIR.md'deki "Kalan işler" bölümünden [GÖREV KODU] işini yap.
3) Kod yazmadan önce bana ne bulduğunu ve nasıl yapacağını 5–10 maddede anlat, onayımı bekle.

Kurallar:
- Benimle Türkçe ve kısa konuş; İngilizcem zayıf.
- Parça numarası uydurma; numaralar catcar.info'daki PSA kataloğundan gelsin. Emin olmadığın konumu "Temsili" etiketle.
- Mevcut özellikleri bozma (X-ray, dokun-bilgi, patlatma, çalıştırma, parça listesi). Derleme adımı ekleme, three.js 0.170.0 kalsın.
- Yeni parçalar mevcutlarla çakışmasın; bitince tools/layout.py ile docs/yerlesim.md'yi yenile.
- Tablette dikey (820×1180) ve yatay test et, ekran görüntülerini göster.
- Bitince YAPILANLAR_VE_YAPILACAKLAR.md'yi güncelle, Türkçe commit mesajıyla gönder, 3–4 cümlelik özet ver.
```
