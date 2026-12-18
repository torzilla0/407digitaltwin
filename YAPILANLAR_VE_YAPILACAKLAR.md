# Yapılanlar ve yapılacaklar

Son güncelleme: 18 Aralık 2026 · Sürüm: **v2** (59 parça)
Canlı sayfa: https://torzilla0.github.io/407digitaltwin/

Araç: Peugeot 407 sedan · 2.0 HDi 136 · DW10BTED4 (RHR) · FAP · 4 ileri otomatik (ZF 4HP20, katalogda "BVA4")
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
- [x] 407 · 4 kapı sedan · 2.0 HDi 138 FAP için motorla ilgili 11 grup indirildi: **89 çizim, 1.658 parça satırı** (`data/catcar/`).
- [x] Varyant seçimi:
  - Şanzımana göre: 4 ileri otomatik (BVA4) sürümleri seçildi, 6 ileri (AM6) sürümleri elendi.
  - Enjeksiyon: 4 ileri otomatik araçların enjektör ve rail numaraları Siemens sürümüyle birebir aynı → Siemens sürümleri seçildi.
  - Üretim tarihine (OPR) göre değişen parçalar: 2004 sonu varsayıldı, iki numara da listeleniyor.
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

### 5. Yayın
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

### Öncelik 2 — Üçüncü dalga parçalar
Çizimlerin çoğu zaten indirildi (`data/catcar/`).

- [ ] **Soğutma:** radyatör (1330 J8), termostat/su çıkış gövdesi, hortumlar (4 ileri otomatik sürümü), elektrikli fan, genleşme kabı, kalorifer ısıtıcısı.
- [ ] **Yağlama:** yağ pompası ve zinciri, yağ filtresi gövdesi + kartuş, yağ çubuğu, piston yağ püskürtücüleri, yağ basınç müşürü.
- [ ] **Motor takozları:** 4 ileri otomatik sürüm çizimi (D2F118A66L) indirildi.
- [ ] **Aksesuar kayışı:** alternatör, klima kompresörü, direksiyon pompası, gergi. Elektrik ve klima gruplarının ayrıca indirilmesi gerekiyor.
- [ ] **Şanzıman:** ZF 4HP20 gövdesi, tork konvertörü, şanzıman beyni, yağ soğutucusu. Şanzıman grubunun indirilmesi gerekiyor.
- [ ] **Akslar:** sağ ve sol aks mili.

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
