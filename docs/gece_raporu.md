# Gece çalışması raporu

Plan: [GECE_CALISMASI.md](GECE_CALISMASI.md) · anlık durum: [gece_durum.md](gece_durum.md).
Başlangıç 23 Ara 2026 04:05. İlk oturum D2'nin ortasında (≈05:50) kesildi; görev 10:11'de yeniden başladı, D2 kopyaları
(wt_A/B/C) yerinde duruyordu, ajanlar kaldıkları yerden bitirdi.

## Dalga 0 · bitti
- `builders.js` → `builders/` altında 20+ sistem dosyası (`ortak.js` ortak yardımcılar). Bölmeden önce/sonra tüm parçaların
  sınır kutuları ve imzaları birebir aynı.
- Kaporta varsayılan gizli (üstteki **Kaporta** düğmesiyle gelir, durum hatırlanır).

## Dalga 1 · bitti (149 parça)
- **Kaporta (Faz 1.0–1.4):** 30 istasyonlu ölçü tablosu (`docs/kaporta_olculer.md`), ~270 kesitli yeni gövde, gerçek kemer
  kesimi, panel boşlukları, karakter çizgileri, ayna/kol/silecek/sis farı; gümüş metalik, amblem yok.
- **Öğrenme (Faz 2.1–2.3):** 7 akış animasyonu (Akışlar), katalog adlarının Türkçesi (`tools/ceviri.json`), sistem kartları ve tur.
- **Kabin (Faz 3):** kolon ve simit (sabit), pedallar, vites konsolu ve kolu (şanzımandaki seçici kol birlikte döner), travers,
  gösterge kümesi, orta konsol.
- **Şasi (Faz 5):** üst salıncak, ön aks şasisi (D2F335A21A), ön fren ve belirsiz numaralar (`docs/sasi_numaralar.md`).

## Dalga 2 · bitti (157 parça)
- **A · Kaporta açma (Faz 1.5–1.6) + çağrı numaraları (Faz 2.4):**
  - Kapılar, bagaj ve kaput: ilk dokunuş bilgi panelini açar, ikinci dokunuş açar/kapatır; panelde "Kapıyı aç / Kaputu kapat"
    düğmeleri, altta "Kapıları aç". Kaput varsayılan açık.
  - Kesit kontrolü: 30/30 istasyon, 97/97 ölçü ±2 cm içinde (en büyük fark 1,4 cm). Açık kapılar/bagaj kabin ve şasi
    parçalarına girmiyor. Görüntüler `docs/medya/kaporta_{yan,on,arka,34,acik}.jpg`.
  - Çağrı numaraları: OCR (`tools/ocr_cagri.py`) motor parçalarında kod bazında %87 doğru; elle düzeltme tablosuyla
    (`tools/cagrilar.json` → `_elle`) motor sistemlerinde 191/191. 9 kod bulunamadı (panelde "bulunamadı" yazar).
- **B · Elektrik (Faz 4):** yeni sistem **Elektrik tesisatı** (`tesisat`, 8 parça): akü kabloları, BSM, motor/ön/kabin/arka
  demetleri, BSI, bagaj sigorta kutusu. Sigorta kutularına dokununca sigorta haritası (`sigortalar.json`, üç bağımsız kaynak +
  katalog); motor beyni, fan, GEP, akü, marş, alternatör, şanzıman beyni, ABS, enjektörlerde sigorta/röle/beyin bilgisi ve
  demet vurgusu. Kaynak değerlendirmesi `docs/elektrik_kaynaklar.md`.
  - **Karar:** 4.2a (tam devre şeması) yapılamadı — PSA devre şemaları açık değil. 4.2b temsili demet + verinin izin verdiği
    kadar 4.2a (sigorta haritası, parça → sigorta/beyin). Güzergâhlar Temsili.
  - Katalog satırıyla uyuşmayan iki "yenisi" notu (AM6 şanzımanlı araçların satırı) silindi.
- **C · Kontrol, performans, ölçüm (Faz 0.2, 0.4, 2.5):**
  - `tools/check.py`: parça/NaN/anim, sayfa + 15 etkileşim, voksel çakışma (beyaz liste), sayılar; ≈ 90 sn. Bilerek bozulan
    parçayı yakaladı.
  - `birlestir.js`: kaput önü çizim çağrısı **953 → 270** (kaportalı 985 → 293), kare süresi yazılım GPU'sunda ≈ 4 → 1,3 ms.
    Görsel eşdeğerlik 22 durumda piksel karşılaştırmasıyla kontrol edildi. InstancedMesh/LOD gerekmedi (bütçe < 400).
  - **Ölç** düğmesi: iki dokunuş → mm; noktalar parçaya bağlı (patlatmada güncellenir).
- **Kapı:** make_parts, 157 parça hatasız, check.py TEMİZ, shoot2 konsol hatası yok, layout güncel.
- **Bilinen:** kaput kapatılınca 10 parça kaput sacından taşıyor (motor beyni +9,7 cm, sağ takoz +6,8 cm …) → D3-A'ya verildi.
  Bazı elektrik terimleri (`WIRING.HARNESS`, `FUSE` …) `tools/ceviri.json`'da yok.

## Dalga 3 · bitti (159 parça)
- **A · Fotoğrafla doğrulama (Faz F):**
  - Kamera eşleştirme: 7 yer işaretine en küçük kareler uydurması; kamera (0,189; 1,639; 1,026), hedef (−0,025; 0,747; 0,251),
    dikey fov 55,2° (araç çerçevesi). Sapma: enjektör sırası ve akü ±15 px, fren deposu 25 px, yakıt filtresi 55 px.
  - Görseller: `docs/arac_foto/karsilastirma_once.jpg`, `karsilastirma_sonra.jpg`, `karsilastirma_yanyana.jpg`.
  - Düzeltmeler: genleşme kabı 6 cm sağa (araç), daha geniş ve sarımsı; fren hidroliği deposu ve yağ çubuğu alçaltıldı;
    BSM kapağı kapatıldı. Güven T → Y: genleşme kabı, BSM, emme odası kapağı, enjektörler. Fotoğrafla örtüşen 10 parçaya "Araçta" notu.
  - Yeni parçalar (satırsız, Temsili): **cam suyu deposu** (`camsuyu`, sarı kapak, sağ ön köşe) ve **radyatör üst örtüsü**
    (`radyatorortu`). Katalogda bu araç için satır bulunamadı.
  - Uygulamada **📷 Fotoğraf** düğmesi (alt satır): kamera fotoğrafın bakışına uçar, kaporta/kaput açılır, fotoğraf saydamlık
    kaydırıcısıyla üste biner (dikey ekranda fov ayarlanır, örtüşme korunur).
  - **Yarım:** kaput kapatılınca hâlâ 8 parça > 1 cm taşıyor (motor beyni +9,7 cm, motor demeti +7,1, sağ takoz +6,8, intercooler
    hortumu +5,6, hava kelebeği +5,5, emme odası kapağı +3,7, ön demet +2,6, EGR valfi +1,1). Bunlar motorun üstüne bağlı;
    tek tek alçaltmak bağlantıları koparır. Öneri: motor grubunu ~4–5 cm alçaltmak (`motor.position.y` 0,42 → ~0,375) ya da
    motor beynini fotoğraftaki gibi hava kutusunun altına/akü yanına taşımak. Bu gece yapılmadı (bütün şasi bağlantılarını
    etkiler; ikinci açıdan fotoğrafla karar verilmeli). Intercooler hortumu güzergâhı ve motor beyninin yeri de fotoğrafla
    değiştirilmedi.
- **B · Sistem akış haritası (Faz 2.6):** üst çubukta **Harita**. 88 kutu, 110 ok, 10 akış türü (yakıt, hava, egzoz, güç,
  yağ, soğutma suyu, elektrik sinyali, vakum, elektrik gücü, fren hidroliği); her kutu gerçek parçalara bağlı. Sürükle,
  iki parmakla yakınlaştır, Sığdır; kutuya dokununca açıklama kartı + "3D'de göster"; bilgi panelinde "Haritada göster";
  Çalıştır'da oklar akar; lejanttan tür aç/kapa. Görseller `docs/medya/harita_{yatay,dikey}.jpg`.
- **C · Belirti rehberi + bakım modu (Faz 2.7–2.8):** üst çubukta **Rehber** (Belirtiler / Bakım). 14 belirti (her biri 3–6
  parça, nedeni, basitten zora kontrol sırası), 12 bakım kalemi (aralık + kaynak + "bakım kitapçığına bakın"), 33 kaynak
  (hepsi açılıp okundu: Haynes 407 bakım planı, Delphi, Hella, gearboxlist 4HP20, Autodoc, forumlar). Parça numaraları
  elle yazılmadı, parts.json satırlarından okunur. Belirti seçilince parçalar 3D'de sırayla parlar; bakım modu tüm bakım
  parçalarını yeşil gösterir; bilgi panelinde "İlgili belirtiler" ve "Bakım" satırı. Görseller `docs/medya/rehber_*.jpg`.
  - Not: bazı kaynaklar başka PSA araçlarına ait (C5, 406, 308 …), kaynak adında yazıyor; ön fren balata/disk numarası
    katalogda yok.
- Ana ajan: akış çizgilerinin referans kutuları (genleşme kabı, fren deposu) yeni konumlara göre güncellendi; Harita/Rehber
  düğme sırası sabitlendi; `__atlas.foto.ac()` 0–1 kesri de kabul ediyor.
- **Kapı:** 159 parça hatasız, check.py TEMİZ (yeni çakışma 0), konsol hatası yok; üst çubuk 1280 px ve 820 px'te tek satır.
- **Not (test ortamı):** yazılım GPU'sunda Playwright'ın gerçek `click()` beklemesi zaman aşımına uğruyor (D2 tabanında da
  aynı); testler JS tıklamasıyla yapıldı. Gerçek tarayıcıda sorun beklenmiyor.

## Dalga 4 · bitti (portfolyo)
- **A · Demo videosu (Faz 6.1):** `docs/medya/demo.mp4` (36 sn, 1280×720, **30 fps**, sessiz, H.264, 6 MB) ve
  `docs/medya/demo.gif` (8,6 sn: X-ray + patlatma + Çalıştır, 640 px, 12 fps, 6,6 MB). Sahneler: fotoğraftan 3D'ye geçiş →
  X-ray turbo → patlatma → Çalıştır (krank, supaplar) → hava akışı → Harita → Rehber "Turbo basmıyor" → kaporta, kapılar ve
  bagaj açılıp kapanır → kapanış başlığı. Seslendirme metni ve zaman kodları `docs/video_senaryo.md` (76 kelime, her sahne
  ≤ süre × 2,5 kelime). Üretim betiği `tools/video.py` (sayfanın kare döngüsü durdurulup betikten sabit adımla sürülür;
  `page.clock` ile sanal saat).
  - **Yarım:** 60 fps yerine 30 fps çekildi (yazılım GPU'sunda kare başı ~0,9 sn; 60 fps ≈ 35 dk daha). Yeniden çekmek için:
    `FPS=60 python3 tools/video.py`. Kenar yumuşatma hız için kapalı (hafif tırtık). Direksiyon ayrı sahne olmadı, kaporta
    sahnesinde tekerlekler dönerken görünüyor. Kaput hep açık (kapalı kaput taşması yüzünden). Videodaki alt başlık "v4.2"
    yazıyor (sürüm yazısı video çekildikten sonra v5.0 yapıldı).
- **B · Teknik yazı (Faz 6.3):** `docs/yazi_medium.md` (Türkçe, ~2.900 kelime, 8 bölüm, 7 kısa kod parçası, 10 görsel; yeni
  görseller `docs/medya/yazi_*.jpg`) ve `docs/linkedin.md` (6 satır + `[Medium linki]` yer tutucusu + etiketler + alternatif açılış).
  Birinci tekil kişiyle, senin ağzından yazıldı; yapay zekâyla yapıldığı açıkça söyleniyor; sınırlar (temsili kam profili,
  kaput taşması, ölçümlerin yazılım GPU'sunda alınması) dürüstçe yazıldı.
- **C · README vitrini + belgeler (Faz 6.2):** README baştan yazıldı (en üstte GIF, büyük canlı link, 6 ekran görüntüsü,
  15 maddelik özellik listesi, 22 sistemlik tablo, "Nasıl yapıldı"); yeni görseller `docs/medya/ekran_*.jpg`.
  YAPILANLAR (v5.0, bölüm 14–18), AI_DEVIR (durum, mimari ağaç, `__atlas` API'si, test komutları, kalan işler) ve ROADMAP
  (her fazda ✔/◐/☐, kalan işler tablosu) güncellendi.
- Ana ajan: sürüm yazısı v5.0 (index.html alt başlığı ve parts.json `surum`); tüm belge bağlantıları kontrol edildi (kırık yok).

## Performans

| Ölçüm (yazılım GPU'su, kaput önü) | Gece başı (v4.1) | D1 sonu | D2 sonu | D3–D4 sonu |
|---|---|---|---|---|
| Çizim çağrısı, kaportasız | ≈ 960 | 953 | 270 | 274 |
| Çizim çağrısı, kaportalı | — | 985 | 293 | 297 |
| Kare süresi | — | ≈ 4 ms | ≈ 1,3 ms | ≈ 1,2–2,3 ms |
| Yükleme | — | ≈ 7 sn | ≈ 7,5 sn | ≈ 9–12 sn |

Ölçümler bulut makinesinde yazılım GPU'suyla (swiftshader, 2 çekirdek) alındı; kare süresi ve yükleme süresi gürültülü.
Yükleme süresi D3'te ~%20 arttı (Harita, Rehber, Fotoğraf modülleri ve 2 parça); çizim çağrısı bütçesi (< 400) rahat.
Gerçek tablette ölçüm yapılmadı.

## Alınan kararlar (soru sorulmadan)
- İlk oturum D2 ortasında kesildi; kopyalardaki yarım işler atılmadı, ajanlar kaldığı yerden bitirdi.
- Elektrik: tam devre şeması (4.2a) yerine **temsili demet + sigorta haritası** (PSA devre şemaları açık değil). Sistem id'si
  `tesisat` (`elektrik` id'si zaten vardı).
- Performans: InstancedMesh/LOD eklenmedi; `birlestir.js` tek başına bütçenin çok altına indirdi (270 < 400).
- Kapı/bagaj: ilk dokunuş bilgi panelini açar, ikinci dokunuş açar/kapatır (yanlışlıkla açılmasın diye).
- Çağrı numaraları: OCR'nin bulamadığı/yanlış bulduğu 30 konum elle düzeltildi (`tools/cagrilar.json` → `_elle`).
- Yeni parçalar `camsuyu` → Elektrik, `radyatorortu` → Soğutma sistemine kondu (kaporta sistemi kaporta kapalıyken gizlendiği için).
- Kapalı kaput taşmaları için motor grubu alçaltılmadı (tüm şasi bağlantılarını etkiler); öneri olarak bırakıldı.
- Ölç ve Fotoğraf düğmeleri alt satırda, Harita ve Rehber üst çubukta (820 px dikeyde üst çubuk tek satır).
- Video 30 fps çekildi (60 fps süresi yetmedi); GIF 6,6 MB'a küçültüldü.
- Sürüm **v5.0** (159 parça, 22 sistem).

## Görsellerin yerleri
- `docs/medya/demo.mp4`, `docs/medya/demo.gif` — demo videosu ve GIF.
- `docs/medya/kaporta_{yan,on,arka,34,acik}.jpg` — kaporta 4 açı + açık hâl.
- `docs/medya/harita_{yatay,dikey}.jpg`, `docs/medya/rehber_{belirti,bakim}.jpg` — Harita ve Rehber.
- `docs/medya/ekran_{xray,patlatma,akis}.jpg` — README görüntüleri; `docs/medya/yazi_*.jpg` — teknik yazı görselleri.
- `docs/arac_foto/karsilastirma_{once,sonra,yanyana}.jpg` — senin fotoğrafınla model karşılaştırması.

## Senin bakman gerekenler
1. **Canlı sayfa:** https://torzilla0.github.io/407digitaltwin/ — tablette açıp dene: Kaporta → kapıya iki kez dokun; Harita;
   Rehber → "Turbo basmıyor"; 📷 Fotoğraf; Ölç. Tablette akıcılık ve yükleme süresi (burada yalnız yazılım GPU'su ile ölçüldü).
2. **Kaput kapalıyken** motor beyni, sağ takoz, intercooler hortumu vb. kaputtan taşıyor. Karar senin: motoru ~4–5 cm
   alçaltmak mı, motor beynini fotoğraftaki gibi hava kutusunun altına taşımak mı? İkinci açıdan (yandan) fotoğraf çok yardımcı olur.
3. **Teknik yazı ve LinkedIn** (`docs/yazi_medium.md`, `docs/linkedin.md`) senin ağzından yazıldı: iddiaları kontrol et
   ("kodun tamamına yakını yapay zekâ ajanları", "tablette ölçüm yapmadım" vb.). **Motor bölmesi fotoğrafının Medium'da da
   yayımlanmasına** izin veriyor musun? (Repo için izin vermiştin.) Medium göreli görsel yollarını göstermez; görselleri
   elle yüklemen gerekecek.
4. **Video:** `docs/video_senaryo.md`'deki seslendirme metni; istersen 60 fps sürüm (`FPS=60 python3 tools/video.py`, ~1 saat).
5. **Rehber** bilgi amaçlıdır; bazı kaynaklar başka PSA araçlarına ait (kaynak adında yazıyor). Bakım aralıklarını kendi
   bakım kitapçığınla karşılaştır.
6. Fotoğraflar (ROADMAP Faz F listesi): yandan ve torpido tarafından motor bölmesi, OPR etiketi, şanzıman etiketi, lastik yanağı.
