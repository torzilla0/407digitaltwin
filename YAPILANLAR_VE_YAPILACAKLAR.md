# Yapılanlar ve yapılacaklar

> Yol haritası ve kullanıcının verdiği kararlar: [ROADMAP.md](ROADMAP.md)

> Başka bir yapay zekâya/geliştiriciye devretmek için: [AI_DEVIR.md](AI_DEVIR.md) (mimari, kurallar, kalan işler, hazır prompt).

Son güncelleme: 22 Aralık 2026 · Sürüm: **v4.1** (135 parça, 21 sistem)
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

### 6. Araç videosuyla karşılaştırma (v3.1)
Kaput açıkken önden çekilen 18 saniyelik video (gece, el feneriyle) karelere bölünüp modelle karşılaştırıldı.
- [x] **Doğrulanan:** triger sağda / şanzıman solda; büyük hava kutusu şanzıman tarafında üstte; debimetre kutunun çıkışında; körüklü hortum arkadaki turboya gidiyor; akü sol önde; triger tarafında üstte siyah plastik kapak; enjektörler ve dönüş hattı torpido tarafına yakın; EGR borusu motorun üstünden arkadan öne geçiyor; intercooler hortumu sol öne gidiyor.
- [x] **Düzeltilen:** yağ doldurma kapağı ve sarı saplı yağ çubuğu önde, şanzıman tarafına alındı; yakıt filtresi (siyah el pompası ve bej hızlı bağlantıyla) önde, triger tarafına alındı; üst kapak rengi siyah plastik yapıldı; kaput önü kamerası videodaki bakış açısına yaklaştırıldı.
- [x] **Senin araca özel:** plastik motor üst kapağı videoda takılı değil → varsayılan olarak gizli, listeden seçilince görünüyor.
- [x] Doğrulanan parçaların bilgi panelinde "Araçta" satırı var.
- Video kişisel olduğu için repoya eklenmedi.

### 7. Ön takım, tekerlek ve fren (v3.2, +11 parça)
- [x] Katalogdan indirildi: ön aks (porya, göbek, salıncaklar, rotiller), ön yay, amortisör, viraj demiri, jantlar, lastikler.
- [x] Yeni sistem **"Ön takım ve fren"**: lastik (205/60 R16 varsayımı), jant (6,5J16 ET44), göbek ve rulman (Ø83), porya ve salıncak pimi, alt salıncaklar ve burçlar, rotiller, amortisör, helezon yay, viraj demiri, fren diski, kaliper.
- [x] Yay katalogda otomatik şanzımana özel ("HP AUTOMATIC GEARBOX", 1 kırmızı + 2 yeşil işaret) çıktı; şanzıman bilgisini de doğruluyor.
- [x] Ön tekerlek yarıçapı 326 mm'ye göre aks yüksekliği düzeltildi; ön tekerlek halkaları kaldırıldı (artık gerçek parça), arka halkalar duruyor.
- [x] Amortisör kulesi hava kutusuna çarpmasın diye dikme aksın 5 cm arkasına, hava kutusu 2 cm öne alındı; viraj demiri egzoz iniş borusunun üstünden geçecek şekilde konumlandı.
- Ön aks çizimi OPR 10373/10374'te ikiye bölünüyor; araç bu aralıkta olabilir (ana numaralar aynı, alt rotil farklı).
- Bu motor-gövde için katalogda **ön fren** ve **aks şasisi** sayfaları boş: disk ve kaliper numarasız, temsili. Aks şasisi çizilmedi.

### 8. Katalog çiziminden detaylandırma (v3.3, deneme: turbo)
- [x] Turbo, katalog çizimi D2F003L16A'ya bakılarak yeniden modellendi: gerçek spiral salyangozlar (kompresör + türbin), teğet kompresör çıkışı, 4 saplamalı türbin giriş flanşı, 3 kulaklı çıkış flanşı, yatak gövdesinde yağ giriş/dönüş bağlantıları, ısı kalkanı, değişken kanat vakum kapsülü + çubuk + kol. Bağlantı noktaları (hortumlar, manifold) değişmedi.
- [x] `tools/shoot2.py` yeni adım: `part:<id>:<kamera>:<hedef>:<ad>` (tek parçayı yalnız gösterir).
- [x] v3.4: **blok** (silindir şişkinlikleri, kaburgalar, göbek tapaları, yağ filtresi ve su pompası yüzeyleri, kulaklar), **silindir kapağı** (emme çıkıntıları, manifold saplamaları, cıvata kuyuları, tapalar, kaldırma kulağı), **şanzıman** (çan flanşı + 9 kulak, içte tork konvertörü, hidrolik blok kapağı, filtre karteri, tapalar, diferansiyel, vites seçici kolu, sensörler), **jant** ("Univers" deseni, gerçek jant profili, supap). Üç paralel kopyada yapılıp birleştirildi; tüm parçalar hatasız oluşuyor.
- Kalan: delikler gerçek oyuk değil; şanzımanın hidrolik kapağının hangi yüzde olduğu belirsiz; kızdırma bujisi kuyuları dış yüzde yok.

### 9. Tüm parçaların detaylandırılması (v3.5)
- [x] Kalan 88 parça üç grupta paralel detaylandırıldı ve birleştirildi: **A** motor içi (krank, pistonlar, segmanlar, biyeller, kasnak, tahrik plakası, eksantrikler, yaylar, zincir, triger kayışı ve kasnakları, karter, conta, kafa kapağı, cıvatalar), **B** soğutma, hava, egzoz, EGR, yakıt, motor beyni, **C** yağlama, aksesuar, elektrik, aktarma, ön takım ve fren.
- [x] Kinematik (Çalıştır, patlatma) korundu; 93 parçanın hepsi hatasız oluşuyor (≈1 milyon köşe, ≈1 870 mesh).
- [x] Katalog düzeltmesi: ön aks çizimindeki 07 alt değil **üst salıncak**; notu düzeltildi, parça henüz çizilmedi.
- Bilinen: delikler gerçek oyuk değil; alternatör triger kapağına ~1 cm yakın; tek başına gösterilen karterde cıvata gövdeleri flanşın üstünde görünüyor.
- [ ] **Performans (C4) artık önemli:** aynı malzemeli küçük parçalar birleştirilmeli; tablette akıcılık kontrol edilmeli.
- [ ] Üst salıncak (07) çizilecek.

### 10. Performans
- [x] Hareketsiz parçalarda aynı görünümlü meshler yüklemede birleştiriliyor (`mergeStatic`, app.js): çizim çağrısı 1858 → 707 (v4.0'da 117 parçayla 792), yazılım GPU'sunda kare süresi 26 → 7 ms.

### 11. Beşinci dalga: direksiyon, fren hidroliği, arka takım (v4.0, +24 parça)
- [x] **Direksiyon** (5): elektro-hidrolik direksiyon kutusu (D2F440A65A, sol direksiyon, OPR 10597 öncesi), rot kolları ve rot başları (poryaya bağlı), elektro-hidrolik pompa (GEP), basınç boruları ve soğutucu, direksiyon ara mili ve kardanlar.
- [x] **Fren hidroliği** (7): servo Ø250, ana merkez, hidrolik deposu, vakum pompası (silindir kapağının ucunda, eksantrikten), vakum hortumu, ABS bloğu (katalogda eski sürüm yok → numarasız), fren boruları (ön kaliperlere bağlı, arkaya tabandan).
- [x] **Arka takım** (12): arka jant ve lastikler, göbek rulmanı ve ABS çarkı, porya, fren diski ve el frenli kaliper, çok kollu süspansiyon kolları, travers, viraj demiri, yay, amortisör, el freni kolu ve telleri.
- [x] Arka tekerlek çizgi halkaları kaldırıldı; yakıt dolum borusu arka sağ lastikten kaçacak şekilde çamurluğun üstünden geçirildi.
- Bilinen: kremayer stroku 174/184 belirsiz; direksiyon dönüşü canlandırılmadı; ana merkez numarası ve ABS'nin yeri doğrulanmadı; arka fren boruları arka kaliperlere henüz bağlanmadı; aks şasisi çizilmedi.

### 12. Altıncı dalga (v4.1, +18 parça)
- [x] **Direksiyon dönüşü:** alt çubukta "Direksiyon" kaydırıcısı (çift dokunuş: düz). Kremayer, rotlar, porya, göbek, disk, kaliper, jant ve lastik pim ekseni etrafında döner; sol/sağ farklı açı (Ackermann'a yakın); durum satırında teker açısı. Ön fren hortumları dönüşe uyar. Hareketli parçalar `anim(th, S)` alır.
- [x] **Arka fren boruları** arka kaliperlere esnek hortumla bağlandı.
- [x] **Klima ve kalorifer** (8): kondenser + kurutucu, klima boruları ve servis ventilleri, genleşme valfi, ısıtıcı/klima ünitesi, kabin fanı (Çalıştır'da döner), polen filtresi, kalorifer peteği, kalorifer hortumları.
- [x] **Kaporta** (10): açık kaput, ön tampon ve ızgara, çamurluklar, sol/sağ kapılar, tavan ve direkler, camlar, bagaj ve arka tampon, farlar ve stoplar, gövde iskeleti (torpido duvarı, kuleler, taban). Ölçüler: boy 4676, en 1811, yükseklik 1447, aks 2725, ön çıkıntı 1029, arka 922 mm (cararac.com). Yarı saydam; üstte **Kaporta** düğmesiyle gizlenebilir.
- [x] Dokunarak seçmede yarı saydam kabuklar içteki parçaların önüne geçmiyor. Tablette üst düğmeler tek satır.
- Bilinen: kaporta şekli temsili, kapılar açılmıyor, katalog numarası yok; klima boru güzergâhları doğrulanmadı.

### 13. Yayın
- [x] Claude'da paylaşılabilir sayfa (artifact) olarak güncel.
- [x] GitHub reposu: kod, veri, araçlar, README.
- [x] GitHub Pages açıldı.

---

## Yapılacaklar

### Öncelik 1 — Doğrulama (senin arabanla)
Bu adımlar "Temsili" etiketlerini "Doğrulanmış"a çevirir. Gereken tek şey kaput açıkken tabletle fotoğraf.

- [x] **Önden video** (v3.1): hava kutusu, debimetre, akü, yakıt filtresi, yağ çubuğu ve doldurma kapağı doğrulandı/düzeltildi.
- [ ] **Gündüz fotoğrafları:** üstten, sağdan (triger tarafı), soldan (şanzıman tarafı) ve torpido tarafından. Bunlarla şunlar düzeltilecek:
  - [ ] Motor beyninin yeri (videoda seçilemedi)
  - [ ] Turbonun tam yeri ve yönü, EGR soğutucusunun yeri
  - [ ] Sağ öndeki silindirik kabın genleşme kabı mı, başka bir şey mi olduğu
  - [ ] Triger kapağının şekli, sağ motor takozunun yeri
- [ ] **Üretim tarihi (OPR):** motor beyni 13.10.2004, şanzıman beyni 27.07.2004 tarihli. Bagajdaki ya da kapı direğindeki etiketten ya da servisten OPR öğrenilirse tarihe göre değişen parçalar kesinleşir.
- [ ] **Şanzıman:** ZF 4HP20 olduğunu etiketten doğrula.
- [ ] **Triger:** kayış güzergâhını ve hangi eksantrikin kayışla döndüğünü doğrula (servis kılavuzu ya da fotoğraf).

### Öncelik 2 — Dördüncü dalga parçalar
Çizimlerin bir kısmı indirildi (`data/catcar/`).

- [x] ~~Soğutma, yağlama, takozlar, aksesuar kayışı, şanzıman, akslar~~ (v3'te yapıldı)
- [ ] **Klima devresi:** kondenser, kurutucu, evaporatör, borular (çizimler indirildi).
- [ ] **Kalorifer:** ısıtıcı peteği ve su hortumları (çizimler indirildi).
- [ ] **Şanzımanın içi:** tork konvertörü, planet dişli takımı, valf gövdesi (HP20 çizimleri indirildi).
- [x] ~~**Ön takım:** salıncaklar, amortisör/yay, fren diskleri ve kaliperler~~ (v3.2)
- [ ] **Lastik ebadı:** lastik yanağı fotoğrafıyla doğrula (şu an 205/60 R16).
- [ ] **Ön fren numaraları ve aks şasisi:** katalogda bu araç için boş; başka bir 407 varyantının sayfasından ya da diskin üstündeki yazıdan bulunacak.
- [x] ~~**Direksiyon**~~ (v4.0)
- [ ] **Arka fren borularını** arka kaliperlere bağla; **direksiyon dönüşünü** canlandır (kremayer + rotlar + porya).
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
