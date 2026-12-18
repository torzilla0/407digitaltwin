# Yapılanlar ve yapılacaklar

Son güncelleme: 18 Aralık 2026 · Sürüm: **v3** (82 parça)
Canlı sayfa: https://torzilla0.github.io/407digitaltwin/

Araç: Peugeot 407 sedan · 2.0 HDi 136 · DW10BTED4 (RHR) · FAP · 4 ileri otomatik (ZF 4HP20, katalogda "BVA4" / "HP20")
Şase no'nun 6–8. haneleri motor kodunu **RHR** olarak doğruladı.

---

## Yapılanlar

### 1. Araştırma ve yöntem seçimi
- [x] Benzer projeler incelendi (Roadster Atlas, CrankLab vb.).
- [x] Hazır DW10 3D modeli arandı: yok. Benzer motor modelleri (Fab, GrabCAD) lisans ve uyum nedeniyle elendi.
- [x] Roadster Atlas'ın yapısı çözüldü: tek gövde GLB + mekanik parçaların tamamı kodla üretiliyor, parça ağacında güven seviyesi, patlatma yönü ve cıvatalar var. Bu projede aynı yöntem seçildi.
- [x] v0 (kutularla deneme) yapıldı, "verimsiz" bulundu ve bırakıldı. Görüntüleyici kodu (X-ray, dokun-bilgi, kamera) yeni sürüme taşındı.

### 2. Veri kaynağı
- [x] 7zap denendi: çizimler ve VIN araması giriş istiyor.
- [x] catcar.info bulundu: aynı PSA kataloğu, girişsiz. Ortamın ağ izni açıldı.
- [x] 407 · 4 kapı sedan · 2.0 HDi 138 FAP için motor, şanzıman, aks, direksiyon, elektrik ve klima grupları indirildi: **218 çizim, 3.107 parça satırı** (`data/catcar/`).
- [x] Varyant seçimi:
  - Şanzımana göre: 4 ileri otomatik (BVA4) sürümleri seçildi, 6 ileri (AM6) sürümleri elendi.
  - Enjeksiyon: 4 ileri otomatik araçların enjektör ve rail numaraları Siemens sürümüyle birebir aynı → Siemens sürümleri seçildi.
  - Üretim tarihine (OPR) göre değişen parçalar: katalogda 4 ileri otomatik en geç OPR 10555'e kadar listeli, motor beyni 13.10.2004 tarihli → OPR 10311–10555 varsayıldı. İki numara da listeleniyor.
- [x] Ölçek sabitleri: çap 85, strok 88, silindir aralığı 93, biyel 145, silindir kapağı yüksekliği 134 mm.

### 3. Atlas v1 — motorun kendisi (33 parça)
- [x] Gövde: blok (içi görünür gömleklerle), ana yatak kepleri, karter, silindir kapağı, conta, eksantrik yatağı, emme odalı üst kapak, HDi plastik kapak.
- [x] Krank mekanizması: krank mili (karşı ağırlıklı), pistonlar (yanma çanaklı), segmanlar, biyeller, krank triger dişlisi (21 diş), sensör hedefi, kasnak, tahrik plakası.
- [x] Supap mekanizması: 2 eksantrik mili (gerçek kam profili ve ateşleme sırası 1-3-4-2), 16 supap, yaylar, makaralı parmak külbütörler, hidrolik iticiler, eksantrikler arası zincir.
- [x] Triger: kayış (116 diş), eksantrik dişlisi (42 diş), gergi, avara, yakıt pompası dişlisi, triger kapakları.
- [x] Su pompası ve cıvatalar (silindir kapağı, ana yatak, biyel).
- [x] Görüntüleyici:
  - Dokununca X-ray: seçilen parça öne çıkar, diğerleri saydamlaşır.
  - Sistem düğmeleri ve patlatma kaydırıcısı.
  - Çalıştırma: piston, biyel, supap ve kam hareketi gerçek kinematikle hesaplanıyor.
  - Parça listesi ve arama.
  - Bilgi panelinde PSA numarası, ölçü, güven etiketi ve PSA çizimi.

### 4. Atlas v2 — çevre sistemleri (+26 parça)
- [x] Hava ve turbo: GT1749V turbo (salyangoz gövdeler, VGT kapsülü), yağ boruları, hava filtresi kutusu, debimetre, intercooler, basınç hortumları, hava kelebeği.
- [x] Egzoz ve FAP: manifold, ısı kalkanı, ön katalizör, katalizör + FAP, fark basınç sensörü, arka susturucuya kadar egzoz hattı.
- [x] EGR: valf, soğutucu ve borular, vakum elektrovalfleri ve deposu.
- [x] Yakıt: yüksek basınç pompası, common rail, enjektörler, yüksek basınç boruları, dönüş hattı, filtre, depo + Eolys katkı deposu, motor beyni.
- [x] Araç ölçeği: ön ve arka tekerlek izleri (aks mesafesi 2,725 m).

### 5. Atlas v3 — soğutma, yağlama, aksesuar, elektrik, şanzıman (+23 parça)
- [x] Soğutma: radyatör, elektrikli fan (çalışınca döner), genleşme kabı, su çıkış gövdesi + termostat, radyatör hortumları.
- [x] Yağlama: zincirle dönen yağ pompası ve süzgeci, filtre gövdesi + kartuş, yağ çubuğu, piston yağ fıskiyeleri.
- [x] Aksesuar kayışı: alternatör, klima kompresörü, 6PK 1217 kayış, gergi (hepsi çalışınca döner).
- [x] Elektrik: marş motoru, akü, kızdırma bujileri ve kontrol kutusu.
- [x] Şanzıman ve aktarma: ZF 4HP20 gövdesi, şanzıman beyni, yağ soğutucusu, sol/sağ aks milleri (ara yataklı), sağ/sol takoz, tork kolu.
- [x] Katalogdan öğrenilenler:
  - Şanzıman: katalogda "HP20" → ZF 4HP20 doğrulandı.
  - Direksiyon pompası elektro-hidrolik; aksesuar kayışında değil.
  - 4 ileri otomatik en geç OPR 10555'e kadar üretilmiş; bu, aracın üretim tarihini daralttı.
- [x] Motorun araçtaki yeri: krank ekseni ön aksın ~16 cm önüne alındı (sağ aks mili karterin arkasından geçebilsin diye).

### 6. Yayın
- [x] Claude'da paylaşılabilir sayfa (artifact) olarak güncel.
- [x] GitHub reposu: kod, veri, araçlar, README.
- [x] GitHub Pages açıldı.

---

## Yapılacaklar

### Öncelik 1 — Doğrulama (senin arabanla)
Bu adımlar "Temsili" etiketlerini "Doğrulanmış"a çevirir. Gereken tek şey kaput açıkken tabletle fotoğraf.

- [ ] **Motor bölmesi fotoğrafları:** önden, üstten, sağdan (triger tarafı), soldan (şanzıman tarafı); mümkünse arkadan turbo tarafı. Bunlarla şunlar düzeltilecek:
  - [ ] Hava filtresi kutusunun, motor beyninin ve yakıt filtresinin yeri
  - [ ] Turbonun yeri ve yönü, intercooler'ın hangi tarafta olduğu
  - [ ] EGR valfi ve soğutucusunun yeri
  - [ ] Triger kapağının şekli
- [ ] **Üretim tarihi (OPR):** motor beyni 13.10.2004, şanzıman beyni 27.07.2004 tarihli. Bagajdaki ya da kapı direğindeki etiketten ya da servisten OPR öğrenilirse tarihe göre değişen parçalar kesinleşir.
- [ ] **Şanzıman:** ZF 4HP20 olduğunu etiketten doğrula.
- [ ] **Triger:** kayış güzergâhını ve hangi eksantrikin kayışla döndüğünü doğrula (servis kılavuzu ya da fotoğraf).

### Öncelik 2 — Dördüncü dalga parçalar
Çizimlerin bir kısmı indirildi (`data/catcar/`).

- [x] ~~Soğutma, yağlama, takozlar, aksesuar kayışı, şanzıman, akslar~~ (v3'te yapıldı)
- [ ] **Klima devresi:** kondenser, kurutucu, evaporatör, borular (çizimler indirildi).
- [ ] **Kalorifer:** ısıtıcı peteği ve su hortumları (çizimler indirildi).
- [ ] **Şanzımanın içi:** tork konvertörü, planet dişli takımı, valf gövdesi (HP20 çizimleri indirildi).
- [ ] **Ön takım:** salıncaklar, amortisör/yay, fren diskleri ve kaliperler, direksiyon kutusu, elektro-hidrolik direksiyon pompası.
- [ ] **Kablo demetleri ve sigorta kutusu** (elektrik grupları listelendi, indirilmedi).

### Öncelik 3 — Görüntüleyici
- [ ] Katalogdaki İngilizce parça adlarını Türkçeye çevir (en azından parçaların kendi satırları).
- [ ] Bilgi panelindeki PSA çiziminde parçanın çağrı numarasını işaretle (görsel üstünde daire).
- [ ] "Odakla" sonrası kamerayı parçanın etrafında otomatik döndürme seçeneği.
- [ ] Akış yolları (Roadster gibi): emme havası, egzoz gazı, yakıt, soğutma suyu, yağ.
- [ ] Tablet performansı: aynı malzemeli parçaları birleştir, gölge ve ışık ayarı.
- [ ] Ölçüm aracı: iki noktaya dokunup mesafeyi gösterme.
- [ ] Gece/gündüz görünümü.

### Öncelik 4 — Araç gövdesi
- [ ] 407 gövdesi için lisansı uygun bir model bul; yoksa basit gövde kabuğunu kodla üret (4676 × 1811 × 1447 mm, aks 2725).
- [ ] Gerçek "kaput önü" görünümü: kaput açık, motor bölmesi gövdenin içinde.
- [ ] Gövde X-ray'i: motora odaklanınca gövde saydamlaşsın (ilk hedefteki gibi).

### Öncelik 5 — OBD bağlantısı (OBDKayit ile)
- [ ] OBDKayit kayıt dosyasını (CSV) atlasa yükle: devir → çalıştırma hızı, sensör değerleri ilgili parçanın üstünde (debimetre, turbo basıncı, rail basıncı, su sıcaklığı, FAP fark basıncı).
- [ ] Arıza kodu (DTC) gelince ilgili parçayı kırmızı vurgula ve bilgi panelinde açıkla.

### Teknik borç
- [ ] `builders.js` büyüdü (~900 satır): sistemlere göre dosyalara böl (`builders/govde.js`, `builders/turbo.js` …).
- [ ] Turbo, EGR, yakıt borularındaki güzergâh noktaları sabit kodlu; fotoğraflardan sonra tek yerde (`yerlesim.json`) topla.
- [ ] Otomatik test: her parçanın oluştuğunu ve sahnede çakışma olmadığını kontrol eden betik.
- [ ] Çizimler PSA'ya ait; repo herkese açık. Gerekirse `img/` çizimlerini kaldırıp yalnız parça numaralarını bırak.

---

## Bilinen sorunlar
- Triger kayışının güzergâhı ve yakıt pompası dişlisinin diş sayısı temsili.
- Turbo şaftının krank miliyle paralel olduğu varsayıldı.
- Kam lobları gerçek profil değil; kam kalkışı (4,5 mm) ve külbütör oranı (2:1) yaklaşık.
- Arka egzoz için katalogda yalnız erken üretim sürümü listeli.
- Yakıt deposu hacmi (≈66 L) katalogdan değil, genel bilgiden.
- Fan için katalogda 150 W ve 160 W iki sürüm var; hangisi olduğu donanıma bağlı.
- Akü sürümü (L1–L3) donanıma bağlı; L3 boyutu gösteriliyor.
- Şanzıman gövdesi, marş motoru, alternatör ve kompresörün şekilleri ve yerleri temsili.
