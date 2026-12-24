# İkinci gece çalışması: öğrenme özellikleri (25 Ara 2026, 04:00)

Kullanıcı isteği (25 Ara 2026, 00:25):
- Önerilen listeden **1, 2, 3 ve 4** yapılacak.
- Saat 04:00'te, **üç ajanla, sıra sıra**.
- Kullanıcı uyuyor. Her şeye kendin onay ver, soru sorma.
- Sonuçlar doğrudan main'e. Bildirim yok.

Genel kurallar, kontrol kapısı ve paralel çalışma düzeni ilk gecenin planındakiyle aynı
([GECE_CALISMASI.md](GECE_CALISMASI.md): "Temel kurallar", "Kurulum", "Kontrol kapısı", "Paralel çalışma düzeni").
Kontrol kapısı artık `python3 tools/check.py`'yi de içerir. Durum `docs/gece_durum.md`'nin altındaki
"İkinci gece" tablosunda tutulur. Rapor `docs/gece_raporu_2.md`'ye yazılır.

## Ortak arayüz kuralları (çakışmayı önlemek için)
- **Üst çubuğa yeni düğme eklenmez** (820 px dikeyde dolu). "Dersler" ve "İşlemler", mevcut **Rehber** paneline yeni
  sekme olarak eklenir (Belirtiler / Bakım / Dersler / İşlemler). Devir kaydırıcısı alt çubuğa, Patlat ve Direksiyon'un yanına
  konur. Gerekirse dikey ekranda alt çubuk iki satır olur.
- **Paylaşılan durum alanları:**
  - `S.rpm`: motor devri, dev/dk. Sahibi C (Dalga 1). Varsayılan 800 (rölanti).
  - `S.vgt`: turbo kanat açıklığı, 0 = kapalı, 1 = açık. Animasyon B'de, `S.rpm`'den hesaplanması C'de.
    Ders oynarken ders değeri önceliklidir: `S.ders` doluysa C dokunmaz.
  - `S.vites`: 'P' | 'R' | 'N' | 'D' | '1'..'4'. Sahibi A (Dalga 1). Kabindeki vites kolu ve şanzıman seçici kolu
    buna göre döner.
  - Hareketli parçalar `anim(th, S)` alır (mevcut imza). Yeni animasyon `userData.anim` üzerinden yapılır,
    böylece `birlestir.js`/`mergeStatic` birleştirmez.
- `app.js` ve `index.html` değişiklikleri her ajanda **ayrı, işaretli bir blokta** yapılır
  (`// ---- [A] vites ----` gibi). Ana ajan blokları elle birleştirir.
- Bütün metinler Türkçe ve sade. Teknik terimin ilk geçtiği yerde kısa açıklama verilir.
- Sayısal değerler (oranlar, torklar, aralıklar, eğri noktaları) kaynaktan gelir. Kaynak verilmeyen değer "yaklaşık"
  diye işaretlenir. Kaynaklar ilgili JSON'da `kaynaklar` alanında tutulur. Uydurma parça numarası yok.

## Dalga 1 · 3 ajan paralel

### A · Şanzıman içi ve vites geçişleri (madde 1)
- **Araştır:**
  - ZF 4HP20'nin iç yapısı ve her vitesin oranı (yaklaşık 1. 2,72 · 2. 1,50 · 3. 1,00 · 4. 0,71 · R 2,43; doğrula).
  - Hangi viteste hangi debriyaj ve frenin kapalı olduğu (vites tablosu).
  - Katalog çizimleri: `data/catcar/gearbox`, HP20 satırları.
- **Model** (`builders/aktarma.js` içinde ayrı `sanzimanici` parçası ya da parçaları; gövde kabuğu korunur):
  - Tork konvertörü: pompa çarkı, türbin, stator, kilitleme debriyajı.
  - Yağ pompası.
  - Planet dişli setleri: güneş, planet, taşıyıcı, çember.
  - Çok diskli debriyaj ve fren paketleri.
  - Valf gövdesi.
  - Çıkış dişlisi ve diferansiyel dişlileri.
- **Animasyon:** `S.vites` ve motor dönüşüne göre her elemanın doğru oranla dönmesi.
  - Kapalı debriyaj ve frenler yanar.
  - Kilitleme debriyajı yüksek viteste ve devirde kapanır.
  - "D"de otomatik geçiş gösterimi: 1 → 2 → 3 → 4, her geçişte kısa açıklama.
- **Arayüz:**
  - Şanzıman parçası seçiliyken bilgi panelinde "İçini göster" ve vites düğmeleri (P R N D 1 2 3 4).
  - Seçilen vitesin oranı ve kapalı elemanlar panelde görünür.
  - Kabindeki vites kolu birlikte döner.
- **Dosyalar:**
  - `builders/aktarma.js` (yalnız yeni iç parçalar ve `sanziman` gövdesinin kabuk ayarı)
  - `tools/make_parts.py` (aktarma bölümü)
  - yeni `vites.js` + `vites.json` (vites tablosu ve kaynaklar)
  - `app.js`/`index.html`'de işaretli blok
- **Kabul:**
  - Her viteste toplam oran tabloyla aynı (sayısal test).
  - P, R, N, D, 1–4 görüntüleri.
  - Kabuk yarı saydamken iç parçalar seçilebiliyor.

### B · "Nasıl çalışır" mini dersleri (madde 2)
- **Altyapı:** `dersler.js` + `dersler.json`.
  - Her ders 6–10 adım. Her adımda: başlık, 2–4 cümle metin, kamera, vurgulanan ve gizlenen parçalar,
    animasyon durumu (`S.ders`).
  - İleri/geri, otomatik oynat.
  - Rehber panelinde **Dersler** sekmesi.
- **Dersler:**
  1. **4 zamanlı çevrim (dizel):**
     - 1. silindir kesitte gösterilir (kesme düzlemi; diğer parçalar soluk).
     - Emme, sıkıştırma, yanma ve egzoz zamanları sırayla.
     - Supap açıklıkları krank açısıyla eşzamanlı.
     - Yanında basınç–hacim (p-V) diyagramı (SVG); nokta krank açısıyla ilerler.
     - Dizelde buji olmadığı, sıkıştırmayla tutuşma olduğu ve kızdırma bujisinin rolü anlatılır.
  2. **Common rail enjeksiyon:**
     - Yakıtın yolu: depo → besleme → YB pompası → rail → enjektör.
     - Rail basıncı (yaklaşık aralık, kaynaklı).
     - Pilot, ana ve son enjeksiyon: krank açısına göre zaman çizelgesi.
     - Enjektör iğnesi animasyonu.
     - Motor beyninin rolü.
  3. **Değişken kanatlı turbo (VGT):**
     - Turbonun içindeki kanat halkası modellenir ve `S.vgt`'ye göre açılıp kapanır (`builders/hava.js`, yalnız turbo).
     - Vakum kapsülü çubuğu birlikte hareket eder.
     - Düşük devirde kanatlar kapalıdır: egzoz hızlanır, turbo erken basar. Yüksek devirde açıktır.
     - "Turbo basmıyor" belirtisine bağlantı: vakum, aktüatör, kanatların kurumla sıkışması, EGR.
  4. **FAP rejenerasyonu:**
     - FAP kesitinde kurumun birikmesi (renk yoğunluğu).
     - Fark basınç sensörünün kurumu algılaması.
     - Son enjeksiyonla sıcaklığın yükselmesi.
     - Katkı deposunun (Eolys) rolü.
     - Kurumun yanması.
- **Dosyalar:**
  - `dersler.js`, `dersler.json`
  - `builders/hava.js` (turbo VGT animasyonu)
  - `builders/egzoz.js` (FAP kesit/kurum görünümü, gerekirse)
  - `rehber.js` (yalnız sekme eklemek için küçük kanca)
  - `app.js`/`index.html`'de işaretli blok
- **Kabul:**
  - 4 ders uçtan uca oynuyor.
  - Her adımın görüntüsü alınmış (`docs/medya/ders_*.jpg`).
  - Kesit düzlemi bittiğinde kapanıyor.

### C · Devir kaydırıcısı ve motor eğrileri (madde 3)
- **Devir kaydırıcısı:**
  - Alt çubukta, 800–4500 dev/dk (`S.rpm`).
  - Çalıştır animasyonunun hızı devirle orantılı. Gerçek hız göz için çok hızlı olduğundan gösterim yavaşlatılır;
    durum satırında "gösterim 1/N hız" yazar.
  - Akış animasyonlarının (`akis.js`) hızı devirle değişir.
  - `S.vgt` = f(rpm) yazılır. B'nin dersi oynarken (`S.ders` doluyken) yazılmaz.
- **Motor eğrileri paneli** (`devir.js`, alt çubuktaki küçük "Eğriler" düğmesiyle açılan kart):
  - Tork ve güç eğrisi (136 hp @ 4000, 320 Nm @ 2000; eğri noktaları yayımlanmış verilerden, kaynaklı;
    bulunamazsa "yaklaşık").
  - Yaklaşık turbo basıncı ve yakıt miktarı eğrileri, "yaklaşık" etiketli.
  - O anki devirde dikey işaret; değerler okunur.
  - Bir noktaya dokununca devir oraya gelir.
- **Dosyalar:**
  - yeni `devir.js` + `devir.json` (eğri noktaları ve kaynaklar)
  - `akis.js` (yalnız hız çarpanı kancası)
  - `app.js`'te Çalıştır döngüsünün hız satırı ve işaretli blok
  - `index.html`
- **Kabul:**
  - 800, 2000 ve 4000 dev/dk görüntüleri.
  - Eğriler doğru ölçekli.
  - Dikey ekranda alt çubuk taşmıyor.

**Dalga 1 sonu:** Ana ajan birleştirir: `app.js`/`index.html` blokları elle, paylaşılan alanlar kontrol edilir.
Ardından kapı, commit "Gece2 D1" ve push.

## Dalga 2a · Ana ajan tek başına: işlem rehberi altyapısı
- `islemler.js` + `islemler.json` şeması:

  ```
  { id, ad, sure, zorluk, aletler[], uyarilar[], kaynaklar[],
    adimlar: [{ baslik, metin, kamera, goster[], gizle[], hareket: [{ parca, vektor | aci, sure }], vurgula[],
                tork?: { deger, birim, kaynak } }] }
  ```

- Rehber panelinde **İşlemler** sekmesi. Adımlar ileri/geri ve otomatik oynar. Sökülen parçalar yumuşak hareketle
  kalkar, geri adımda yerine döner.
- Her işlemin başında sabit uyarı: "Bilgi amaçlıdır; işlem öncesi servis kılavuzuna bakın, emin değilseniz
  ustaya yaptırın."
- Kapı → commit "Gece2 D2a" → push.

## Dalga 2b · 3 ajan paralel: adım adım işlem rehberleri (madde 4)
Her ajan yalnız `islemler.json` içindeki kendi işlem kaydını yazar. Ana ajan JSON'u birleştirir.
Gerekirse kendi `builders/*.js` dosyasına küçük `anim`/hareket kancaları ekler. Tork ve aralıklar kaynaklı,
yoksa "kaynak bulunamadı" yazılır.

- **A · Triger seti ve su pompası değişimi:**
  - Hazırlık: akü eksi kutbu, motor üst örtüsü, sağ ön tekerlek ve davlumbaz, motor alttan desteklenir,
    sağ takoz ve braketi.
  - Sökme: aksesuar kayışı ve gergisi, krank kasnağı, triger kapakları, krank ve eksantrik ayar pimlerinin yerleri
    (gösterilir), gergi gevşetilir, kayış ve avara çıkar, su pompası.
  - Takma: ters sırayla. Gergi ayarı işaretleri, krank iki tur çevrilip pimlerle kontrol edilir.
  - Büyük uyarı: yanlış ayar motor hasarına yol açar.
  - Değişim seti numaraları `parts.json`'dan okunur.
- **B · Motor yağı ve yağ filtresi değişimi** (+ hava filtresi):
  - Yağ cinsi ve miktarı (kaynaklı).
  - Karter tapası ve contası, filtre kartuşu kapağı ve contası.
  - Yağ çubuğuyla seviye kontrolü.
  - Hava filtresi kapağı klipsleri ve elemanı.
- **C · Yakıt filtresi değişimi ve elcikle hava basma:**
  - Filtre kapağı ve elemanı, su boşaltma.
  - Elcikle (el pompası) hava basma: kaç kez basılacağı, sertleşince durulacağı, marşa kısa basma.
  - Enjektör hatlarında hava belirtileri.
  - Akış animasyonunun yakıt hattını vurgulaması.
  - Uyarı: dizel yakıtın yüksek basıncı; motor çalışırken YB hattı açılmaz.

**Dalga 2b sonu:** Birleştir, kapı, commit "Gece2 D2b" ve push.

## Dalga 3 · Ana ajan: bitiş
- `tools/check.py` temiz. Konsol hatası yok. Dikey ve yatay görüntüler alınır. Performans ölçülür
  (çizim çağrısı < 400).
- README özellik listesi, YAPILANLAR, AI_DEVIR ve ROADMAP (Faz 7 ✔/◐) güncellenir. Sürüm **v5.1**.
- `docs/gece_raporu_2.md`: ne yapıldı, ne yarım kaldı ve neden, alınan kararlar, kaynak listesi özeti,
  görsellerin yerleri, kullanıcının bakması gerekenler.
- Commit "Gece2 bitiş" → push. Bildirim yok.
