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

## Performans

| Ölçüm (yazılım GPU'su, kaput önü) | D1 sonu | D2 sonu | D3 sonu |
|---|---|---|---|
| Çizim çağrısı, kaportasız | 953 | 270 | 274 |
| Çizim çağrısı, kaportalı | 985 | 293 | 297 |
| Kare süresi | ≈ 4 ms | ≈ 1,3 ms | ≈ 1,3–2,3 ms |
| Yükleme | ≈ 7 sn | ≈ 7,5 sn | ≈ 9,4 sn |
