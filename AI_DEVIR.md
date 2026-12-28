# AI'a devir talimatı — 407digitaltwin

> Yol haritası ve kullanıcının verdiği kararlar: [ROADMAP.md](ROADMAP.md)

Bu dosya, projeye sonradan katılan bir yapay zekâ (ya da geliştirici) içindir. Kodu değiştirmeden önce
bu dosyayı, `YAPILANLAR_VE_YAPILACAKLAR.md`, `README.md`, `docs/gece_raporu.md`, `docs/gece_raporu_2.md` ve `docs/yerlesim.md`'yi baştan sona oku.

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

**v5.1 · 167 parça · 22 sistem** (25 Ara 2026, ikinci gece sonu). Sistemler: motor gövdesi, krank, supap, triger, soğutma,
hava/turbo, egzoz/FAP, EGR, yakıt, yağlama, aksesuar kayışı, elektrik, şanzıman/aktarma, ön takım ve fren, direksiyon,
fren hidroliği, arka takım, klima ve kalorifer, **elektrik tesisatı** (`tesisat`, 8), **kabin mekaniği** (`kabin`, 11),
kaporta, cıvatalar. Güven: 24 D · 37 Y · 106 T; 17 parçada `arac` notu.

Gece çalışması (D0–D4) ile ROADMAP'in fotoğraf istemeyen bütün fazları yapıldı: kod bölme, gerçekçi ve açılan kaporta,
7 akış, Türkçe katalog adları, sistem kartları + tur, kabin, şasi eksikleri, elektrik tesisatı + sigorta haritası, çağrı
numarası halkaları, Ölç, check.py, birlestir.js (953 → 270 çizim çağrısı), ilk fotoğrafla doğrulama (📷 Fotoğraf), Harita,
Rehber + bakım modu, demo videosu/GIF, README vitrini, teknik yazı. Ayrıntı: `YAPILANLAR_VE_YAPILACAKLAR.md`,
`docs/gece_raporu.md`. Kalanlar bölüm 8'de.

İkinci gece (25 Ara, Faz 7, v5.1; rapor `docs/gece_raporu_2.md`): şanzımanın içi (ZF 4HP20, 8 parça) ve vites geçişleri
(`vites.js`), Rehber → **Dersler** (4 ders, `dersler.js`), alt çubukta **Devir** + **Eğriler** (`devir.js`), Rehber → **İşlemler**
(3 adım adım işlem rehberi, `islemler.js`). Paylaşılan durum alanları ve sözleşmeler bölüm 4.5 ve 8b'de.
Canlı: https://torzilla0.github.io/407digitaltwin/

## 4. Mimari

```
index.html        arayüz (Türkçe), importmap: three@0.170.0 jsDelivr'dan
app.js            sahne, seçim, X-ray, patlatma, çalıştırma, direksiyon/vites, parça listesi, bilgi paneli, sistem kartı + tur,
                  akış çipleri; window.__atlas ve sonunda eklenti blokları (// ==== [D2-A] ==== … [G2-D2])
akis.js           7 akış animasyonu (Faz 2.1): AKISLAR tanımları + Akis sınıfı (her akış tek mesh, shader'da akan kesikli tüp)
birlestir.js      yüklemede her parçanın hareketsiz meshlerini köşe renkli birkaç mesh'e indirir (Faz 0.4; sözleşme 8b'de)
kapilar.js        kapılar, bagaj, kaput açılır (Faz 1.5): S.kapi, "Kapıları aç" düğmesi, panelde aç/kapat
cagri.js          bilgi panelindeki PSA çiziminde çağrı numarası halkaları (Faz 2.4; konumlar parts.json cizimler[ref].cagrilar)
elektrik.js       sigorta haritası + parça → sigorta/röle/beyin + demet vurgusu (Faz 4)
sigortalar.json   BSM / BSI / bagaj sigorta tabloları, parça eşlemeleri; her satırda kaynak ve güven
olcum.js          📏 Ölç: iki dokunuş → mm, noktalar parçaya bağlı (Faz 2.5)
foto.js           📷 Fotoğraf: kamera fotoğrafın bakışına uçar, fotoğraf saydamlık kaydırıcısıyla üste biner (Faz F)
harita.js         Harita: büyük SVG akış haritası, 3D ile iki yönlü bağlantı (Faz 2.6)
harita.json       haritanın kutuları (88, parts.json id'lerine bağlı) ve okları (110, 10 tür)
rehber.js         Rehber: Belirtiler / Bakım sekmeleri, parlatma ve bakım modu (Faz 2.7–2.8); sekmeEkle() ile ek sekmeler
rehber.json       14 belirti, 12 bakım kalemi, 33 kaynak (parça numarası yazılmaz; parts.json'dan okunur)
vites.js          şanzıman içi (7.1): "İçini göster", P R N D 1–4, oran + kapalı elemanlar, otomatik geçiş, kilitleme debriyajı
vites.json        4HP20 oranları, diş sayıları, iç bağlantı, vites tablosu (kapalı elemanlar), geçiş metinleri, kaynaklar
dersler.js        Rehber → Dersler (7.2): adım oynatıcı, kesit düzlemi, p-V / enjeksiyon / VGT / FAP şemaları (SVG)
dersler.json      4 ders (30 adım), kaynaklar
devir.js          alt çubukta Devir (S.rpm, S.vgt) + "Eğriler" kartı (7.3); GOSTERIM_N (Çalıştır hızı, app.js döngüsü)
devir.json        tork/güç/basınç/yakıt/vgt eğri noktaları (kaynaklı noktalar ayrıca işaretli), kaynaklar
islemler.js       Rehber → İşlemler (7.4): adım oynatıcı, birikimli parça hareketi, işaretler, tork kutusu (şema dosyanın başında)
islemler.json     3 işlem (triger, yag, yakitfiltre; 44 adım), 37 kaynak (önekler tr_, yg_, yk_)
builders.js       dizin: builders/*.js'i yükler, BUILD, C, slider, steerInfo… dışa aktarır (app.js yalnız bunu içe aktarır)
builders/ortak.js ortak sabitler (C, PULLEYS, TB, AXLE, HUB, RAD…), yardımcılar (extX, latheY, tube, …) ve BUILD kaydı
builders/<sistem>.js  her sistemin parça şekilleri (govde, krank, supap, triger, sogutma, hava, egzoz, egr, yakit, yag,
                  aksesuar, elektrik, aktarma, ontakim, direksiyon, fren, arkatakim, klima, tesisat, kabin, kaporta, civata)
parts.json        tools/make_parts.py çıktısı (elle düzenleme!)
img/<çizim>.jpg   bilgi panelinde gösterilen PSA çizimleri
data/catcar/      indirilmiş katalog: <grup>/<çizim>.json (çizim görselleri .gitignore'da)
docs/yerlesim.md  her parçanın sınır kutusu (çakışma kontrolü) — tools/layout.py üretir
docs/catcar_linkler/  katalogda gezinme linkleri (sedan, mech, elec, equip)
docs/medya/       README ve yazı görselleri, demo videosu/GIF · docs/arac_foto/ aracın fotoğrafı + karşılaştırmalar
docs/gece_raporu.md  gece çalışmasının raporu (ne yapıldı, kararlar, performans) · docs/gece_raporu_2.md ikinci gece (Faz 7, v5.1)
tools/            ccb.py, crawl.py (katalog), make_parts.py (veri), shoot2.py (ekran testi), layout.py,
                  ceviri.json (İngilizce katalog terimi → Türkçe)
tools/check.py    kontrol kapısı (parça/NaN/anim, sayfa + 21 etkileşim, voksel çakışma, sayılar); check_build.mjs (Node
                  bölümü), check_beyaz.json (kabul edilmiş çakışmalar)
tools/ocr_cagri.py   çizimlerde çağrı numarası OCR'ı → tools/cagrilar.json (+ "_elle" düzeltme tablosu; make_parts uygular)
tools/kaporta_kontrol.mjs  kaporta kesitlerini docs/kaporta_olculer.md'deki 30 istasyonla, kapalı kaputu ve açık kapıları ölçer
tools/video.py    demo videosu: sayfa saatini adım adım ilerletip kare kare çekim (gece D4)
tools/vites_test.mjs  şanzıman oranlarının sayısal testi (anim'den ölçülen oran ↔ vites.json ↔ Willis); node tools/vites_test.mjs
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
Durum `S = { sel, focus, xray, sysColor, exp, th, run, steer, body, vites, rpm, vgt, ders }`; modüller ekler: `S.kapi` (kapilar.js:
`{'on-sol', 'arka-sol', 'on-sag', 'arka-sag', bagaj, kaput}` 0…1). `steer` −1…1 (direksiyon kaydırıcısı), `body` kaporta
görünür mü (LS'de hatırlanır).
İkinci gece alanları: `vites` = `'P' | 'R' | 'N' | 'D' | '1'…'4'` (sahibi vites.js; kabin kolu ve seçici kol yalnız kol konumunu
okur: `builders/ortak.js` `kolKonumu(S)` 0 P … 4 M; eski sayısal değer de okunur) · `rpm` dev/dk, varsayılan 800 (sahibi
devir.js) · `vgt` turbo kanat açıklığı 0 kapalı … 1 açık (devir.js `rpm`'den yazar, `ders` doluyken yazmaz; turbo anim'i okur)
· `ders` oynayan ders ya da null (dersler.js) · `islem` = `{ id, adim, alt }` ya da null (islemler.js; `alt` builder kancaları
için sayı kanalları, ör. `S.islem.alt['karter.tapa']`) · vites.js'in iç alanları `vitesD, vitesIc, vitesDevir, vitesFaz, vitesNot`. `applyLook()` saydamlık/renk, `pose()` animasyon+patlatma,
`pick()` dokunarak seçme (önce saydam olmayanlar), `flyTo()` odakla, `frame()` açık panel için görüntü kaydırma,
`claude.hot` ile yeniden yüklemede durum koruma. Kancalar: `hooks = { info, pick, tick, pose, look }` (8b).

**`window.__atlas`** (test, video ve modüller için): `DATA, S, entries, byId, camera, controls, scene, renderer, THREE, C, slider,
pick, showInfo(p, fly), applyLook, pose, flyNow()` (uçuşu hemen bitir) · akış: `akis` (`akis.show('hava')`, `akis.defs`),
`akisAc(true)`, `renderAkis` · `kart: { goster, turBaslat, turGit, turDur, tur }` · eklenti api'si (`hooks, LS, save, frame,
closeInfo, flyTo, startFly, esc, $, SYS, motor, canvas, pickables`) · modüllerin eklediği: `kapi` (`ac(id, v)`, `hepsi(acik, aninda)`,
`durum()`, `anlik()`), `elektrik` (`showHl, clearHl, hl`), `olcum` (`ac, acik, noktalar, mm`), `foto` (`ac(saydamlık 0–100 ya da
0–1), kapat, poz, acik`), `harita` (`ac, kapat, odak(id), sigdir, kutu, kutularOf, acik`), `rehber` (`ac, belirti, kapat,
bakimModu, durdur, geriAc, durum, sekmeEkle, ciz, kucult`) · ikinci gece: `vitesSec(v)`, `renderVites()`, `vites` (`ic(on), sec(v),
otomatik(on), durum, kin()`), `dersler` (`ac(id), git(n), oynat(on), kapat(), ilerle(dt), zaman(t), D, KESIT, durum`), `devir`
(`ayarla(rpm), egriler(on), deger(rpm) → {tork, guc, basinc, yakit, vgt}, durum, D, N`), `islemler` (`ac(id), git(n), oynat(on),
kapat(), ilerle(dt), bitirGecis(), yukle(veri), D, durum`). · v6.0 (arayüz yenilemesi): `nav` (sol menü: `ac, kapat, sistem(id), parca(id), gizle(id), goster(id),
izole(id), tumu(), gizliler(), acik, dar, durum, KAT`; önekler `sistem:`, `parca:`, `kat:`), `api.odakla(sid)` (eski çip
davranışı), `S.gizlenen` (Set) ve `S.izole`, `giris` (`ac, kapat, sec, acik, hazir`; adres `?giris=0` atlar), `alt`
(`katla, ac, katli`), `arayuz` (`guncelle, gorunum, durum`), `akis.carpan` (varsayılan 0,4). Fotoğraf ve Ölç yalnız
`?foto=1` / `?olc=1` ile yüklenir; Kaput önü ve Direksiyon kaydırıcısı kaldırıldı (`S.steer` 0).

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
python3 tools/check.py                             # kontrol kapısı (≈ 3–4 dk, 21 etkileşim): TEMİZ olmalı, çıkış kodu 0
node tools/vites_test.mjs                          # şanzıman oranları (her vites ±%1, Willis)
python3 tools/check.py --hizli                     # yalnız Node bölümü (tarayıcısız, ≈ 15 sn)
python3 tools/check.py --guncelle                  # çakışmaları inceledikten sonra beyaz listeyi yenile (yalnız ana ajan)
node tools/kaporta_kontrol.mjs                     # kaporta kesitleri ±2 cm, kapalı kaput / açık kapı çakışmaları
```
Konsolda hata olmamalı; `portrait` (820×1180) görüntüsü tablet için kontrol edilmeli. `PORT` ortam değişkeni sunucu
portunu seçer (paralel çalışmada her kopya ayrı port). Yazılım GPU'sunda (swiftshader) Playwright'ın gerçek `click()`
beklemesi zaman aşımına uğrayabilir: testlerde `page.evaluate("...click()")` ya da `__atlas` API'si kullanılır.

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
  akü), ısıtma/klima (17) — v4.1'de 218 çizim. Gece D1–D2'de eklenenler: kaporta grubundaki `subframe` (ön aks şasisi),
  `crossmember`, kabin (`steering_wheel_…`, `pedal_bracket`, `gearbox_controls`, `dashboard`, `instrument_panel`),
  elektrik (`units_connector_boards_kits` = elec 8, `front/central/rear_harnesses` = elec 16–18) ve yalnız karşılaştırma için
  `front_brakes_other_variants`. Şu an `data/catcar/` altında 49 grup, ≈ 379 çizim JSON'u.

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

Kodlar kullanıcıyla konuşurken kullanılsın ("B6'yı yap" gibi). ✔ = bitti, ◐ = kısmen, ☐ = kalan.
**Bitenler:** B1–B5, arka takım, D1–D3 (v4.1); gece çalışmasında (D0–D4) C1–C5, F1, F3, kabin (Faz 3), şasi (Faz 5),
elektrik (Faz 4), Harita / Rehber / bakım modu (Faz 2.6–2.8), ilk fotoğrafla doğrulama (A'nın bir kısmı), portfolyo (Faz 6);
ikinci gecede B6 şanzıman içi ve Faz 7 (dersler, devir/eğriler, işlem rehberleri).
**Kalanlar, öncelik sırasıyla:**
1. ☐ **Kapalı kaput taşmaları / motor yüksekliği** — kaput kapatılınca 8 parça kaput sacından > 1 cm taşıyor (motor beyni +9,7 cm,
   motor demeti +7,1, sağ takoz +6,8, intercooler hortumu +5,6, hava kelebeği +5,5, emme odası kapağı +3,7, ön demet +2,6, EGR
   valfi +1,1; ölçüm: `node tools/kaporta_kontrol.mjs`). Öneri: motor grubunu ~4–5 cm alçalt (`motor.position.y` 0,42 → ~0,375;
   bütün şasi bağlantıları, akışlar ve harita bağları etkilenir) ya da motor beynini fotoğraftaki gibi hava kutusunun altına /
   akü yanına taşı. İkinci açıdan fotoğrafla karar verilmeli.
2. ☐ **Intercooler hortumu güzergâhı ve motor beyninin yeri** (A) — ilk fotoğrafta görülüyor, model değiştirilmedi.
3. ☐ **İkinci açıdan fotoğraflar, OPR, şanzıman etiketi, lastik yanağı** (A) — kullanıcıdan.
4. ☐ **Gerçek tablette ölçüm** (C4) — performans yalnız yazılım GPU'sunda ölçüldü.
5. ☐ **Eksik Türkçe terimler** (C1) — bazı elektrik terimleri (`WIRING.HARNESS`, `FUSE` …) `tools/ceviri.json`'da yok.
6. ☐ **Tam devre şeması (Faz 4.2a)** — PSA devre şemaları açık değil; demet güzergâhları Temsili. Veri bulunursa.
7. ☐ C6 odakla + otomatik dönüş, F2 `yerlesim.json`, shoot2 adımlarının bağımsızlığı (Faz 0.5), gece/gündüz görünümü.
8. ☐ **Triger kayışı yolu / YB pompası** — işlem rehberinin kaynakları (replace-timing-belt, Planète Citroën, katalog D2F008A72A)
   DW10BTED4'te kayışın YB pompasını çevirmediğini söylüyor; modelde `pompadisli` kayış yolunda, makara sırası da farklı.
   Doğrulanınca `PULLEYS`/`BELT_ORDER` (builders/triger.js, ortak.js) ve ybpompa notu düzeltilmeli.
9. ☐ **Kaynaksız sayılar** — su pompası/avara/eksantrik dişlisi/yakıt filtresi kapağı torkları, elcik basma sayısı, marş süresi;
   4HP20 iç bağlantısı türetildi (vites.json `baglanti`). Servis belgesi bulunursa güncelle.
Yardımcı önekleri: `s_` direksiyon dönüşü, `k_` klima, `g_` kaporta, `a_ b_ c_ d_ f_ r_` gece grupları.

### A — Doğrulama (kullanıcı fotoğrafı gerekir) · ◐
- ✔ **İlk fotoğraf (gece D3):** motor bölmesi önden-üstten (`docs/arac_foto/motor_bolmesi_on_ust.jpg`, gözlemler
  `docs/foto_gozlemleri.md`). Kamera eşleştirme (7 yer işareti; kamera (0,189; 1,639; 1,026), hedef (−0,025; 0,747; 0,251), fov 55,2°,
  `foto.js` `POZ`), karşılaştırma görselleri `docs/arac_foto/karsilastirma_*.jpg`, genleşme kabı / fren deposu / yağ çubuğu / BSM
  düzeltmeleri, 4 parçada T → Y, 10 parçaya `arac` notu, yeni parçalar `camsuyu`, `radyatorortu`.
- ☐ **Girdi:** diğer gündüz fotoğrafları (motor tam üstten, sağdan, soldan, torpido tarafından), kapı direği/bagaj etiketi (OPR),
  şanzıman etiketi, lastik yanağı.
- ☐ **Yap:** motor beyni, intercooler hortumu, turbo, EGR soğutucusu, triger kapağı, sağ takoz konumlarını düzelt;
  `arac` notlarını ekle, güveni yükselt. OPR öğrenilirse tarih bölünen parçalarda doğru numarayı seç (`docs/sasi_numaralar.md`).
- **Kabul:** fotoğrafla aynı açıdan ekran görüntüsü karşılaştırması; `docs/yerlesim.md` güncel; check.py TEMİZ.

### B — Dördüncü dalga parçalar
- ✔ ~~**B1 Ön takım ve frenler**~~ — v3.2 (sistem `ontakim`; dikme `SZ = AXLE.z − 0.05`). Gece D1: üst salıncaklar
  (`ustsalincak`) ve ön aks şasisi (`onakssasisi`, D2F335A21A — kaporta grubundaki "subframe" sayfası). ◐ Ön fren numarası:
  bu araç için sayfa boş; diğer 407 varyantlarının adayları `docs/sasi_numaralar.md`'de. Lastik ebadı fotoğrafla doğrulanmadı.
- ✔ ~~**B2 Direksiyon**~~ — v4.0, dönüş v4.1.
- ✔ ~~**B3 Klima devresi**~~, ✔ ~~**B4 Kalorifer**~~ — v4.1.
- ✔ ~~**B5 Fren hidroliği**~~ — v4.0.
- ✔ ~~**Kabin (Faz 3)**~~ — gece D1, sistem `kabin` (11 parça); vites kolu ↔ şanzıman seçici kolu (`S.vites`).
- ✔ ~~**Elektrik tesisatı (Faz 4)**~~ — gece D2, sistem `tesisat` (8 parça) + `elektrik.js` + `sigortalar.json`.
- ✔ ~~**B6 Şanzıman içi**~~ — ikinci gece D1-A: 8 iç parça (`konvertor, sanzimanpompasi, planetsetleri, debriyajlar, frenler,
  valfgovdesi, aradisli, diferansiyel`), `vites.js`. İç parçalar (konvertör hariç) "İçini göster" açıkken ya da biri seçiliyken
  görünür; gövde yarı saydam olur (opaklık 0,2, `vites.js` `KABUK`) ve iç parçalar dokunarak seçilir (`hooks.pick`). Dönüşler `açı = katsayı × th + S.vitesFaz`
  (vites değişince faz kaydırılır, dişliler zıplamaz, anim saf kalır); planet dişlileri InstancedMesh.

### G — Katalog çiziminden detaylandırma (2. yol) · ✔
Parçanın katalog çizimine bak, görünen ayrıntıları (salyangoz, kaburga, flanş, saplama, kulak, çıkıntı) mevcut ana ölçüleri ve
bağlantı noktalarını değiştirmeden ekle; `part:` adımıyla önce/sonra ekran görüntüsü al. Yardımcılar: `scrollGeo` (spiral salyangoz),
`earsX` (kulaklı flanş). **Bitenler:** turbo (v3.3), blok, silindir kapağı, şanzıman, jant (v3.4). Yeni yardımcılar: `blokDetay`, `detayKafa`, `bellFlangeGeo`, `rimProfile`, `spokeGeo`. **v3.5: tüm parçalar detaylandırıldı** (grup önekli yardımcılar: `a_*` motor içi, `b_*` akışkan sistemleri, `c_*` aktarma/şasi/elektrik). Yeni parça eklerken aynı yol izlenir.

### C — Görüntüleyici
- ✔ ~~**C1 Türkçe katalog adları**~~ — gece D1: `tools/ceviri.json` + make_parts'ta `name_tr`; panelde Türkçe ad + küçük harfle
  orijinal. ☐ Elektrik grubunun bazı terimleri eksik (`WIRING.HARNESS`, `FUSE` …).
- ✔ ~~**C2 Çizimde çağrı numarası**~~ — gece D2: `tools/ocr_cagri.py` (OCR, motor parçalarında %87) + `tools/cagrilar.json` `_elle`
  tablosu (motor sistemlerinde 191/191) → `cizimler[ref].cagrilar`; halkalar `cagri.js`. 9 kod çizimde yok.
- ✔ ~~**C3 Akış yolları**~~ — gece D1: 7 akış (`akis.js`): hava, egzoz, yakıt, soğutma suyu, yağ, fren hidroliği, klima gazı.
- ✔ ~~**C4 Performans**~~ — gece D2: `birlestir.js`, kaput önü 953 → 270 çizim çağrısı (D3 sonu 274; kaportalı 297; v5.1'de 295 / 318), kare ≈ 1,3–2,3 ms
  (yazılım GPU'su). ☐ Orta seviye gerçek tablette 60 fps ölçümü.
- ✔ ~~**C5 Ölçüm aracı**~~ — gece D2: `olcum.js`.
- ✔ ~~**Sistem kartları + tur (Faz 2.3)**~~, ~~**Harita (2.6)**~~, ~~**Rehber + bakım modu (2.7–2.8)**~~ — gece D1 / D3.
- ☐ **C6 Odakla + otomatik dönüş** seçeneği.
- ☐ Gece/gündüz görünümü.

### D — Araç gövdesi · ✔
- ✔ ~~**D1** gövde kabuğu~~ (v4.1) → gece D1: gerçekçi 407 kaportası (30 istasyon, `docs/kaporta_olculer.md`; oyun modellerinden
  alınmış 407 modelleri lisans nedeniyle **kullanılmaz**). Gece D2: kapılar, bagaj, kaput açılır (`kapilar.js`), kesit kontrolü
  ±2 cm içinde (`tools/kaporta_kontrol.mjs`).
- ✔ ~~**D2** kaput önü görünümü~~, ✔ ~~**D3** gövde X-ray~~ (v4.1). Kaporta varsayılan gizli (gece D0).
- ☐ Kaportayı aracın kendi dış fotoğraflarına oturtma (fotoğraflar gelince).

### E — OBD bağlantısı (kullanıcının OBDKayit uygulaması) · rafta (karar: şimdilik yok)
- **Girdi:** OBDKayit'ten bir kayıt dosyası (CSV) örneği; uygulamanın kodu: github.com/torzilla0/407canim (erişim kullanıcıdan istenir).
- **Yap:** atlasa dosya yükleme + zaman kaydırıcısı. Devir → çalıştırma hızı; su sıcaklığı → radyatör/hortum rengi;
  MAF → debimetre; emme basıncı → turbo/intercooler; mümkünse rail ve FAP basıncı.
  Arıza kodu → parça eşlemesi (`tools/dtc.json`), ör. P0400 → `egrvalf`, P0299 → `turbo`, P2002 → `fap`,
  P0087 → `rail`/`ybpompa`, P0380 → `kizdirma`, P0100–P0104 → `debimetre`, P0115–P0119 → `sucikis`,
  P0335 → `hedef`, P0340 → `kamlar`. Kodlu parça kırmızı yanar, panelde açıklama.
  (Rehber'deki belirtiler bu eşlemenin başlangıcı olarak kullanılabilir.)
- **Kabul:** örnek CSV yüklenince değerler parçaların üstünde görünür; dosya cihazdan çıkmaz.

### F — Teknik borç
- ✔ ~~**F1** `builders.js`'i sistem dosyalarına böl~~ — gece D0'da yapıldı (`builders/`, görüntüler birebir aynı).
- ☐ **F2** Temsili konumları tek dosyada topla (`yerlesim.json`), fotoğraf düzeltmeleri oradan yapılsın.
- ✔ ~~**F3** `tools/check.py`~~ — gece D2 (bölüm 5.1 ve 8b).
- ☐ **F4** `tools/shoot2.py` adımları birbirini etkilemesin (her adım temiz durumdan; Faz 0.5). Video karesi altyapısı gece D4'te
  `tools/video.py` ile geldi.

## 8b. Paralel çalışma düzeni
Büyük işler 3 kopyada (`wt_A/B/C`) paralel yapılıp `diff -u taban yeni | patch` ile birleştirildi. Her grubun yardımcıları
önekli (`a_ b_ c_ d_ f_ r_`); yeni sistemler builders.js ve make_parts.py'de işaretli bölümlere yazılır. Görüntü aracı
paralel çalışsın diye `PORT` ortam değişkenini okur. Yüklemede `birlestir.js` (gece D2, eski `mergeStatic`'in yerine)
her parçanın hareketsiz meshlerini köşe renkli birkaç mesh'e indirir (kaput önü ≈ 270, v5.1'de 295 çizim çağrısı). Sözleşme:
`userData.anim` taşıyan alt nesneler ve userData'ları (ör. `userData.kapi`) korunur — hareketli bir parça eklerken anim'i
`userData`'ya koymayı unutma. anim saf olmalı (aynı `(th, S)` → aynı poz); iç durum tutan anim'e `userData.denemeYok = true`,
tek başına vurgulanacak bir alt mesh'e `userData.keep = true` konur. Birleşik malzemede `userData.uVC` (köşe rengi aç/kapa) var;
parça renklerini doğrudan değiştirmek yerine `api.hooks.look` ya da ayrı kaplama nesnesi kullan.

**Eklenti kancaları (gece D2+):** yeni özellikler ayrı modüldür (`kapilar.js`, `cagri.js`, `elektrik.js`, `olcum.js`, …), `init(api)`
dışa aktarır ve app.js'in sonundaki işaretli bloklardan (`// ==== [D2-A] ====` …) çağrılır. `api.hooks` = `info`, `pick`, `tick`,
`pose`, `look` (app.js'teki açıklamaya bak). Modül kendi DOM ve CSS'ini ekler; index.html'e dokunmak gerekmez.

**İkinci gece sözleşmeleri:**
- **Rehber sekmeleri:** yeni sekme `import { sekmeEkle, rehberCiz, rehberAc } from './rehber.js'` ile eklenir:
  `sekmeEkle({ id, ad, sira?, ciz(body) → html, tikla?(ev, düğme) → true, birak?(), pill?() })`. Sıra sabittir (`sira` ya da rehber.js
  `SIRA`: ders 10, islem 20) — modüllerin JSON'ları farklı sürede yüklenir, kayıt sırasına güvenilmez. `birak` sekmeden çıkınca
  ya da panel kapanınca çağrılır: oynayan ders/işlem her şeyi eski hâline getirmeli.
- **İşlem kancaları:** builder'daki alt parça `userData.anim = (th, S) => { const v = S?.islem?.alt?.['<parça>.<alt>'] ?? 0; … }`
  ile hareket eder (saf, işlem yokken bugünkü poz). islemler.json adımındaki `alt: { '<parça>.<alt>': sayı }` değerleri adım adım
  birikir, `altSure` sn'de geçer. Kök düzeyi hareketler (`hareket: vektor/aci`) hooks.pose'ta pose()'un yazdığı konumun üstüne
  eklenir; kök dönüşü birikmesin diye önceki çağrının dönüşü geri alınır. Kullanılan kanallar: `gergi.ibre`, `kapaklar.ust`,
  `karter.tapa`, `yagfiltresi.kapak/kartus`, `havakutusu.kapak/eleman`, `yakitfiltre.hat/kapak/eleman/elcik`.
- **Devir:** Çalıştır hızı `S.rpm / 60 / GOSTERIM_N` dev/sn (devir.js, N = 25); akis.js hızı √(rpm/800) ile ölçekler (üst sınırlı).
- **Ders kesiti:** dersler.js kesit için malzemelere `clippingPlanes` koyar ve `renderer.localClippingEnabled`'ı açar; ders bitince
  hepsi temizlenir (check.py "dersler" adımı denetler).

**Kontrol kapısı:** `python3 tools/check.py` (parça oluşturma/NaN/anim, sayfa ve 21 etkileşim, 8 mm voksel çakışma — beyaz liste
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

1) Önce şu dosyaları baştan sona oku: AI_DEVIR.md (asıl talimat), YAPILANLAR_VE_YAPILACAKLAR.md, README.md, docs/gece_raporu.md,
   docs/gece_raporu_2.md, docs/yerlesim.md. Sonra builders/ (ilgili sistem dosyası), app.js, ilgili eklenti modülü ve tools/make_parts.py'ye bak.
2) Görev: AI_DEVIR.md'deki "Kalan işler" bölümünden [GÖREV KODU] işini yap.
3) Kod yazmadan önce bana ne bulduğunu ve nasıl yapacağını 5–10 maddede anlat, onayımı bekle.

Kurallar:
- Benimle Türkçe ve kısa konuş; İngilizcem zayıf.
- Parça numarası uydurma; numaralar catcar.info'daki PSA kataloğundan gelsin. Emin olmadığın konumu "Temsili" etiketle.
- Mevcut özellikleri bozma (X-ray, dokun-bilgi, patlatma, çalıştırma, parça listesi). Derleme adımı ekleme, three.js 0.170.0 kalsın.
- Yeni parçalar mevcutlarla çakışmasın; bitince tools/layout.py ile docs/yerlesim.md'yi yenile ve python3 tools/check.py TEMİZ olsun.
- Tablette dikey (820×1180) ve yatay test et, ekran görüntülerini göster.
- Bitince YAPILANLAR_VE_YAPILACAKLAR.md'yi güncelle, Türkçe commit mesajıyla gönder, 3–4 cümlelik özet ver.
```
