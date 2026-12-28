# Yapılanlar ve yapılacaklar

> Yol haritası ve kullanıcının verdiği kararlar: [ROADMAP.md](ROADMAP.md)

> Başka bir yapay zekâya/geliştiriciye devretmek için: [AI_DEVIR.md](AI_DEVIR.md) (mimari, kurallar, kalan işler, hazır prompt).

Son güncelleme: 25 Aralık 2026 (ikinci gece sonu) · Sürüm: **v5.1** (167 parça, 22 sistem)
Canlı sayfa: https://torzilla0.github.io/407digitaltwin/ · Gece raporları: [docs/gece_raporu.md](docs/gece_raporu.md) ·
[docs/gece_raporu_2.md](docs/gece_raporu_2.md)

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
- [x] ~~**Performans (C4) artık önemli:** aynı malzemeli küçük parçalar birleştirilmeli~~ — v4.0'da `mergeStatic`, gece D2'de `birlestir.js` (bölüm 16). Gerçek tablette ölçüm hâlâ yapılmadı.
- [x] ~~Üst salıncak (07) çizilecek.~~ — gece D1 (bölüm 15).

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
  (Kaporta şekli ve açılan kapılar gece D1–D2'de yapıldı; bölüm 15–16.)

### 13. Yayın
- [x] Claude'da paylaşılabilir sayfa (artifact) olarak güncel.
- [x] GitHub reposu: kod, veri, araçlar, README.
- [x] GitHub Pages açıldı.

### 14. Gece çalışması D0 — bakım (Faz 0.1 + 0.3)
23 Aralık 2026 gecesi bütün yol haritası paralel ajanlarla yapıldı. Plan: [docs/GECE_CALISMASI.md](docs/GECE_CALISMASI.md) ·
rapor: [docs/gece_raporu.md](docs/gece_raporu.md).
- [x] `builders.js` → `builders/` altında 20+ sistem dosyası, ortak yardımcılar `builders/ortak.js`. Bölmeden önce/sonra bütün
  parçaların sınır kutuları ve görüntüleri birebir aynı.
- [x] Kaporta varsayılan gizli; üstteki **Kaporta** düğmesiyle gelir, durum hatırlanır.

### 15. Gece D1 — kaporta, öğrenme, kabin, şasi (149 parça)
- [x] **Kaporta (Faz 1.0–1.4):** 30 istasyonlu ölçü tablosu (`docs/kaporta_olculer.md`), ~270 kesitli yeni gövde, gerçek kemer
  kesimi, panel boşlukları, karakter çizgileri, ayna/kol/silecek/sis farı; gümüş metalik, amblem yok.
- [x] **Akışlar (Faz 2.1):** 7 akış animasyonu (hava, egzoz, yakıt, soğutma suyu, yağ, fren hidroliği, klima gazı), **Akışlar**
  düğmesi ve çipler; Çalıştır'da hızlanır (`akis.js`).
- [x] **Türkçe katalog adları (Faz 2.2):** `tools/ceviri.json`; panelde Türkçe ad, altında katalogdaki özgün ad.
- [x] **Sistem kartları ve Tur (Faz 2.3):** her sistem için "Bu ne işe yarar?" anlatımı; Tur parçaları sırayla gösterir.
- [x] **Kabin mekaniği (Faz 3, yeni sistem, 11 parça):** direksiyon kolonu ve simidi (sabit), pedal braketi, fren ve gaz pedalı,
  vites konsolu, kolu ve kablosu (şanzımandaki seçici kol birlikte döner; **Vites** düğmesi P-R-N-D-M), kabin traversi,
  gösterge kümesi, orta konsol.
- [x] **Şasi (Faz 5):** üst salıncaklar, ön aks şasisi (beşik, D2F335A21A — kaporta grubunda bulundu), ön fren için diğer 407
  varyantlarının numaraları ve belirsiz numaralar listesi (`docs/sasi_numaralar.md`).

### 16. Gece D2 — kaporta açma, çağrı numaraları, elektrik, kontrol, performans (157 parça)
- [x] **Kapılar, bagaj ve kaput açılır (Faz 1.5):** ilk dokunuş bilgi panelini açar, ikinci dokunuş açar/kapatır; panelde
  "Kapıyı aç / Kaputu kapat", altta "Kapıları aç". Kaput varsayılan açık (`kapilar.js`).
- [x] **Kaporta kontrolü (Faz 1.6):** 30/30 istasyon, 97/97 ölçü ±2 cm içinde (en büyük fark 1,4 cm); açık kapılar kabin ve
  şasiye girmiyor (`tools/kaporta_kontrol.mjs`). Görseller `docs/medya/kaporta_{yan,on,arka,34,acik}.jpg`.
- [x] **Çizimde çağrı numarası halkası (Faz 2.4):** OCR (`tools/ocr_cagri.py`) motor parçalarında %87 doğru; elle düzeltme
  tablosuyla (`tools/cagrilar.json` → `_elle`) motor sistemlerinde 191/191. 9 kod çizimde yok (panelde "bulunamadı").
- [x] **Elektrik tesisatı (Faz 4, yeni sistem, 8 parça):** akü kabloları, BSM, motor/ön/kabin/arka demetleri, BSI, bagaj sigorta
  kutusu. Sigorta kutusuna dokununca sigorta haritası (`sigortalar.json`: üç bağımsız kaynak + katalog); motor beyni, fan,
  GEP, akü, marş, alternatör, şanzıman beyni, ABS ve enjektörlerde sigorta/röle/beyin bilgisi ve demet vurgusu (`elektrik.js`).
  Kaynak değerlendirmesi `docs/elektrik_kaynaklar.md`.
  - Karar: tam devre şeması (4.2a) yapılamadı — PSA devre şemaları açık değil. Temsili demet (4.2b) + verinin izin verdiği
    kadar 4.2a (sigorta haritası, parça → sigorta/beyin).
- [x] **Otomatik kontrol (Faz 0.2):** `tools/check.py` — parça oluşturma/NaN/anim, sayfa + 15 etkileşim, 8 mm voksel çakışma
  (beyaz liste `tools/check_beyaz.json`), sayılar; ≈ 90 sn. Bilerek bozulan parçayı yakaladı.
- [x] **Performans (Faz 0.4):** `birlestir.js` — kaput önü çizim çağrısı **953 → 270** (kaportalı 985 → 293), kare süresi
  yazılım GPU'sunda ≈ 4 → 1,3 ms. 22 durumda piksel karşılaştırmasıyla görsel eşdeğerlik. InstancedMesh/LOD gerekmedi.
- [x] **Ölç (Faz 2.5):** iki dokunuş → mm; noktalar parçaya bağlı, patlatmada güncellenir (`olcum.js`).

### 17. Gece D3 — fotoğrafla doğrulama, Harita, Rehber (159 parça)
- [x] **Fotoğrafla doğrulama (Faz F, ilk fotoğraf):** motor bölmesinin önden-üstten fotoğrafıyla kamera eşleştirme (7 yer işareti,
  en küçük kareler; sapma enjektörlerde ve aküde ±15 px). Görseller `docs/arac_foto/karsilastirma_{once,sonra,yanyana}.jpg`.
  - Düzeltmeler: genleşme kabı 6 cm sağa, daha geniş ve sarımsı; fren hidroliği deposu ve yağ çubuğu alçaldı; BSM kapağı kapandı.
  - Güven T → Y: genleşme kabı, BSM, emme odası kapağı, enjektörler. Fotoğrafla örtüşen 10 parçaya "Araçta" notu.
  - Yeni parçalar (katalog satırı yok, Temsili): **cam suyu deposu** ve **radyatör üst örtüsü**.
  - **📷 Fotoğraf** düğmesi: kamera fotoğrafın bakışına uçar, fotoğraf saydamlık kaydırıcısıyla üste biner (`foto.js`).
- [x] **Sistem akış haritası (Faz 2.6):** **Harita** düğmesi; 88 kutu, 110 ok, 10 akış türü; her kutu gerçek parçalara bağlı,
  "3D'de göster" / "Haritada göster", Çalıştır'da oklar akar (`harita.js`, `harita.json`). Görseller `docs/medya/harita_*.jpg`.
- [x] **Belirti rehberi + bakım modu (Faz 2.7–2.8):** **Rehber** düğmesi; 14 belirti (her biri 3–6 parça, neden, kontrol sırası),
  12 bakım kalemi (aralık + kaynak), 33 kaynak; parça numaraları parts.json'dan okunur (`rehber.js`, `rehber.json`).
  Görseller `docs/medya/rehber_*.jpg`.
- Yarım: kaput kapatılınca 8 parça kaput sacından > 1 cm taşıyor (bkz. Yapılacaklar · Öncelik 1).

### 18. Gece D4 — portfolyo (Faz 6)
- [x] Demo videosu, GIF ve seslendirme senaryosu ✔ (gece D4) — `docs/medya/demo.*` (seslendirme senaryosu repoda tutulmuyor).
- [x] README vitrini: GIF, canlı link, 6 ekran görüntüsü (`docs/medya/ekran_*.jpg` yeni), özellik listesi, "nasıl yapıldı".
- [x] Teknik yazı ve LinkedIn gönderisi ✔ (gece D4) — taslaklar repoda tutulmuyor (kullanıcıya ayrıca verildi).
- [x] YAPILANLAR, AI_DEVIR ve ROADMAP güncellendi (biten fazlar ✔).

### 19. İkinci gece — derinlemesine öğrenme (Faz 7, v5.1, 167 parça)
Plan: [docs/GECE_CALISMASI_2.md](docs/GECE_CALISMASI_2.md) · rapor: [docs/gece_raporu_2.md](docs/gece_raporu_2.md).
- [x] **Hazırlık:** `S.vites` artık `'P' | 'R' | 'N' | 'D' | '1'…'4'` (kol konumu `builders/ortak.js` `kolKonumu`), yeni paylaşılan alanlar
  `S.rpm`, `S.vgt`, `S.ders`, `S.islem`; Rehber'e sekme ekleme API'si (`rehber.js` `sekmeEkle`, sıra sabit).
- [x] **7.1 Şanzımanın içi (D1-A, B6):** ZF 4HP20 iç parçaları (8): tork konvertörü, yağ pompası, planet setleri, B/E debriyajları,
  C/D/F frenleri, valf gövdesi, çıkış dişlisi + ara mil, diferansiyel (`builders/aktarma.js`, `vites.js`, `vites.json`).
  "İçini göster", P R N D 1–4, oran + kapalı elemanlar + vites tablosu, otomatik geçiş gösterimi (1 → 4, açıklamalı),
  kilitleme debriyajı. Oranlar katalogdaki diş sayılarından Willis ile hesaplanıyor ve Wikipedia değerleriyle %0,04 içinde;
  `node tools/vites_test.mjs` sınıyor. Son çevrim katalogdan 3,5127. İç bağlantı türetildi (kaynakta tablo yok).
  Görseller `docs/medya/vites_{tablo,ic,dikey}.jpg`.
- [x] **7.2 Dersler (D1-B):** Rehber → Dersler: 4 zamanlı çevrim (1. silindir kesiti, p-V diyagramı), common rail (250–1650 bar,
  enjeksiyon çizelgesi, iğne), değişken kanatlı turbo (turbo içinde 11 kanatlı halka `S.vgt` ile döner, vakum çubuğu ve kol
  hareketli), FAP rejenerasyonu (kurum kesiti, fark basıncı, sıcaklık, Eolys). 30 adım, 13 kaynak (`dersler.js`, `dersler.json`).
  Görseller `docs/medya/ders_*.jpg`.
- [x] **7.3 Devir ve eğriler (D1-C):** alt çubukta Devir (800–4500), Çalıştır gerçeğin 1/25'i hızında, akışlar devirle hızlanır,
  `S.vgt` = f(devir); "Eğriler" kartı: tork, güç, turbo basıncı (mutlak), yakıt (`devir.js`, `devir.json`). 320 Nm @ 2000,
  100 kW @ 4000 ve 2,3 bar (2500–3500) kaynaklı; ara noktalar yaklaşık. Görseller `docs/medya/devir_*.jpg`, `egriler*.jpg`.
- [x] **7.4 İşlem rehberleri (D2a altyapı + D2b içerik):** Rehber → İşlemler (`islemler.js`, `islemler.json`): adım adım oynatma,
  sökülen parçalar kalkar ve geri adımda yerine döner, 3D işaretler, tork kutuları, parça numaraları parts.json'dan, her
  işlemde sabit uyarı. Triger seti + su pompası (16 adım), yağ + yağ filtresi + hava filtresi (15), yakıt filtresi + elcikle
  hava basma (13); 37 kaynak. Parça kancaları (`S.islem.alt`): gergi ibresi, üst triger kapağı, karter tapası, yağ filtresi
  kapağı/kartuşu, hava kutusu kapağı/elemanı, yakıt filtresi kapağı/elemanları/elcik. Görseller `docs/medya/islem_*.jpg`.
- [x] **Düzeltmeler:** gergi ve avaranın ön ayrıntıları motorun 24 cm dışında duruyordu (yerel/dünya x karışıklığı), makara
  yüzüne alındı; kartere tapa contası satırı (D2F111A32A/03); otomatik şanzıman katalog terimleri Türkçeleştirildi.
- [x] Her dalga kontrol kapısından geçti (check.py TEMİZ; D1'de 20, D2a'dan sonra 21 etkileşim); D2b birleştirmesi ayrı bir ajanla adım adım doğrulandı.

### Performans özeti (yazılım GPU'su, kaput önü)

| Ölçüm | D1 sonu | D2 sonu | D3 sonu | 2. gece başı | 2. gece D1 | 2. gece sonu |
|---|---|---|---|---|---|---|
| Çizim çağrısı, kaportasız | 953 | 270 | 274 | 274 | 285 | 295 |
| Çizim çağrısı, kaportalı | 985 | 293 | 297 | 297 | 308 | 318 |
| Kare süresi | ≈ 4 ms | ≈ 1,3 ms | ≈ 1,3–2,3 ms | ≈ 2,4–6,4 ms | ≈ 1,6 ms | ≈ 1,8–2,8 ms |
| Yükleme | ≈ 7 sn | ≈ 7,5 sn | ≈ 9,4 sn | ≈ 14–15 sn | ≈ 12,6 sn | ≈ 9–12 sn |

Kare ve yükleme süreleri bulut makinesinde yazılım GPU'suyla ölçüldü, gürültülüdür (aynı kodla iki koşu arasında 2–3 kat fark görüldü).

---

## Yapılacaklar

### Gece çalışmasından kalanlar (öncelikli)
- [ ] **Kapalı kaput taşmaları / motor yüksekliği:** kaput kapatılınca 8 parça kaput sacından > 1 cm taşıyor (motor beyni +9,7 cm,
  motor demeti +7,1, sağ takoz +6,8, intercooler hortumu +5,6, hava kelebeği +5,5, emme odası kapağı +3,7, ön demet +2,6,
  EGR valfi +1,1). Öneri: motor grubunu ~4–5 cm alçaltmak (`motor.position.y` 0,42 → ~0,375) ya da motor beynini fotoğraftaki
  gibi hava kutusunun altına/akü yanına taşımak. Bütün şasi bağlantılarını etkiler; ikinci açıdan fotoğrafla karar verilmeli.
- [ ] **Intercooler hortumunun güzergâhı ve motor beyninin yeri:** fotoğrafla henüz değiştirilmedi.
- [ ] **İkinci açıdan fotoğraflar** (aşağıda Öncelik 1): ilk fotoğraf (önden üstten) kullanıldı; diğer açılar bekleniyor.
- [ ] **OPR (üretim numarası):** tarihe göre bölünen numaralar kesinleşsin (`docs/sasi_numaralar.md`).
- [ ] **Gerçek tablette ölçüm:** performans yalnız yazılım GPU'sunda ölçüldü (kaput önü 295 çizim çağrısı, ≈ 2–3 ms); orta
  seviye tablette akıcılık denenmedi.
- [ ] **Eksik Türkçe terimler:** bazı elektrik terimleri (`WIRING.HARNESS`, `FUSE` …) `tools/ceviri.json`'da yok; panelde İngilizce kalıyor
  (otomatik şanzıman terimleri ikinci gece eklendi).
- [ ] **Tam devre şeması (Faz 4.2a) yok:** PSA devre şemaları açık kaynakta yok; demet güzergâhları Temsili. Veri bulunursa yeniden bakılır.
- [ ] **Ön fren numarası:** bu araç için katalog sayfası boş; aday numaralar (Ø283 × 26, 4246 P7 …) `docs/sasi_numaralar.md`'de,
  disk ölçülünce seçilecek.

### v6.0 · Fotoğraf farkları ve arayüz yenilemesi (28–29 Ara 2026)
Kullanıcı 6 yeni fotoğraf gönderdi (kaput önü, üstten yakın, sol, sağ, sağ ön 3/4, kaputun iç yüzü); model aynı açılardan
çekilip karşılaştırıldı. Kullanıcının arayüz yorumları ve kabul edilen öneriler uygulandı. 3 dalga, 6 ajan; ara kayıtlar
`ara-kayit` dalında, sonra main'e.
- [x] **Motorun üstü:** önde yatay "emme odası" borusu yerine fotoğraftaki kabarık, kaburgalı **Y emme manifoldu**; boyun
  önde ortada aşağı iner. **Hava kelebeği (DOSER) önde ortaya** alındı (0,045; 0,39; 0,178). YB boruları manifoldun altından
  geçer. (Yakıt rayı yerinde kaldı: katalog D2F114N87K ve üstten fotoğraf rayın önde-altta olduğunu gösterdi.)
- [x] **Sol taraf:** akü kapalı siyah kutunun içinde (`akukutusu`, kapakta + −); arkasında BSM ve motor beynini örten
  basamaklı büyük kapak (`beyinkutusu`, diyot simgesi, "E", uyarı etiketi). Beyin kutunun içine taşındı (kapalı kaput
  taşması +9,7 → −1,8 cm). Hava kutusu dar ve uzun, debimetre arka üstte, körüklü hortum turboya iner.
- [x] **Ön taraf:** farlar arası geniş radyatör üst örtüsü (kaput kilidi, servis etiketi yeri); kubbe biçimli **hava giriş
  kanalı** (`havagiris`, D2F114G75A).
- [x] **Sağ taraf:** **GEP sağ önde**, genleşme kabının altında (fotoğraf + D2F440H51A boru düzeni); boruları kremayere,
  dönüş soğutucudan. İlişkileri işlendi: 70 A maxi sigorta (MF3, kaynaklı), BSM 7 numaralı 10 A, araç hızı sinyali,
  "Direksiyon ağır" belirtisi; haritaya GEP ve direksiyon kutusu kutuları + "Direksiyon yağı" akış türü.
  Genleşme kabı koyu yeşilimsi, iki kapaklı; cam suyu kapağı lila.
- [x] **Sol menü** (☰): kategori → sistem → parça ağacı, arama, her satırda **göz** (gizle/göster); bilgi panelinde
  "Sadece bunu göster", "Gizle", "Tümünü göster"; kaporta Gövde'nin gözüyle. Dikey tablette menü üstte kayar ve seçimden
  sonra kapanır, bilgi paneli alttan açılır (sürüklenebilir).
- [x] **Giriş ekranı** (5 kart, yükleme ilerlemesi), **sade üst çubuk** (Menü, Harita, Rehber, Görünüm, Sıfırla, ?),
  **Görünüm** menüsü (X-ray, sistem renkleri, kaporta), **katlanır alt çubuk**.
- [x] **Kaldırılanlar:** Kaput önü (yerine "Görünümü sıfırla"), Fotoğraf (`?foto=1`), Ölç (`?olc=1`), Direksiyon kaydırıcısı.
- [x] **Bağlama göre kontroller:** Vites yalnız şanzıman/aktarma parçalarında, Devir yalnız Çalıştır açıkken.
  **Akışlar 0,4× hızda** (yavaş, izlenebilir).
- [x] Akış yolları, dersler, işlemler, harita ve rehber yeni yerleşime göre düzeltildi; kontrol kapısı beyaz listesi güncellendi.
- Kalan: manifold fotoğraftakinden hâlâ biraz basık; kaputun iç yüzü fotoğrafındaki yalıtım keçesi modelde yok;
  sağ motor takozu kapalı kaputta +6,8 cm (eski sorun).

### İkinci geceden kalanlar
- [ ] **YB pompası ve triger kayışı:** işlem rehberinin kaynakları (replace-timing-belt, Planète Citroën, katalog D2F008A72A)
  DW10BTED4'te kayışın YB pompasını çevirmediğini, pompa pimi olmadığını söylüyor; modelde pompa dişlisi kayış yolunda
  (`pompadisli`, ybpompa notu "Triger kayışıyla döner") ve makara sırası kaynaklardan farklı. Kaynak/fotoğrafla doğrulanıp
  kayış yolu düzeltilmeli (triger işlemi bunu "temsili" diye belirtiyor).
- [ ] **Tork değerleri:** su pompası, avara, eksantrik dişlisi, yakıt filtresi kapağı ve hava alma vidası için güvenilir kaynak
  bulunamadı ("kaynak bulunamadı"); yağ tapası 30 Nm ve filtre kapağı 25 Nm birkaç motoru kapsayan Autodoc rehberinden.
  PSA servis belgesi bulunursa doldurulmalı. Elcik basma sayısı (metinde "temsili") ve marş süresi (metinde verilmiyor) de kaynaksız.
- [ ] **Yakıt filtresi değişim aralığı:** kaynaklar farklı (Autodoc 40 000 km, idgarages 60 000 km, Haynes planında kalem yok);
  rehber.json'daki bakım kalemine bu not eklenebilir.
- [ ] **4HP20 vites tablosu:** debriyaj/fren bağlantısı katalogdaki diş sayıları ve eleman adlarından türetildi (A debriyajı yok;
  Wikipedia "3 debriyaj, 2 fren" diyor). ZF belgesi bulunursa doğrulanmalı.
- [ ] **Dikey ekranda alt çubuk** artık üç satır (Devir ve Eğriler eklendi); durum yazısı ayrı satırda.
- [ ] Ders ve şanzıman görselleri birleştirmeden önce çekildi (alt çubukta Devir yok, başlıkta v5.0); istenirse yeniden çekilebilir.
- [ ] Küçük veri çelişkileri: rail basıncı ybpompa notu/haritada 1600 bar, ders/işlemde 1650 bar (km77); sıkıştırma oranı 18:1 / 17,6:1.

### Öncelik 1 — Doğrulama (senin arabanla)
Bu adımlar "Temsili" etiketlerini "Doğrulanmış"a çevirir. Gereken tek şey kaput açıkken tabletle fotoğraf.

- [x] **Önden video** (v3.1): hava kutusu, debimetre, akü, yakıt filtresi, yağ çubuğu ve doldurma kapağı doğrulandı/düzeltildi.
- [x] **İlk fotoğraf** (motor bölmesi, önden üstten; gece D3): kamera eşleştirme, karşılaştırma görselleri, konum ve güven düzeltmeleri, 📷 Fotoğraf düğmesi.
- [ ] **Diğer gündüz fotoğrafları:** tam üstten, sağdan (triger tarafı), soldan (şanzıman tarafı) ve torpido tarafından. Bunlarla şunlar düzeltilecek:
  - [ ] Motor beyninin yeri (ilk fotoğrafta hava kutusunun altında/akü yanında görünüyor; model henüz taşınmadı)
  - [ ] Turbonun tam yeri ve yönü, EGR soğutucusunun yeri
  - [x] ~~Sağ öndeki silindirik kabın genleşme kabı mı, başka bir şey mi olduğu~~ — genleşme kabı; fotoğrafla yeri ve şekli düzeltildi (D3)
  - [ ] Triger kapağının şekli, sağ motor takozunun yeri
- [ ] **Üretim tarihi (OPR):** motor beyni 13.10.2004, şanzıman beyni 27.07.2004 tarihli. Bagajdaki ya da kapı direğindeki etiketten ya da servisten OPR öğrenilirse tarihe göre değişen parçalar kesinleşir.
- [ ] **Şanzıman:** ZF 4HP20 olduğunu etiketten doğrula.
- [ ] **Triger:** kayış güzergâhını ve hangi eksantrikin kayışla döndüğünü doğrula (servis kılavuzu ya da fotoğraf).

### Öncelik 2 — Dördüncü dalga parçalar
Çizimlerin bir kısmı indirildi (`data/catcar/`).

- [x] ~~Soğutma, yağlama, takozlar, aksesuar kayışı, şanzıman, akslar~~ (v3'te yapıldı)
- [x] ~~**Klima devresi:** kondenser, kurutucu, evaporatör, borular~~ (v4.1)
- [x] ~~**Kalorifer:** ısıtıcı peteği ve su hortumları~~ (v4.1)
- [x] ~~**Şanzımanın içi:** tork konvertörü, planet dişli takımı, valf gövdesi~~ (ikinci gece D1-A, 8 parça)
- [x] ~~**Ön takım:** salıncaklar, amortisör/yay, fren diskleri ve kaliperler~~ (v3.2); üst salıncak (gece D1)
- [ ] **Lastik ebadı:** lastik yanağı fotoğrafıyla doğrula (şu an 205/60 R16).
- [x] ~~**Aks şasisi**~~ (gece D1, D2F335A21A) · [ ] **ön fren numaraları** (yukarıda, kalanlar)
- [x] ~~**Direksiyon**~~ (v4.0)
- [x] ~~**Arka fren borularını** arka kaliperlere bağla; **direksiyon dönüşünü** canlandır~~ (v4.1)
- [x] ~~**Kablo demetleri ve sigorta kutusu**~~ (gece D2: Elektrik tesisatı sistemi, sigorta haritası)
- [x] ~~**Kabin mekaniği**~~ (gece D1: kolon, simit, pedallar, vites, gösterge iskeleti)

### Öncelik 3 — Görüntüleyici
- [x] ~~Katalogdaki İngilizce parça adlarını Türkçeye çevir~~ (gece D1; eksik elektrik terimleri yukarıda)
- [x] ~~Bilgi panelindeki PSA çiziminde parçanın çağrı numarasını işaretle~~ (gece D2)
- [ ] "Odakla" sonrası kamerayı parçanın etrafında otomatik döndürme seçeneği (C6).
- [x] ~~Akış yolları: emme havası, egzoz gazı, yakıt, soğutma suyu, yağ~~ (gece D1; 7 akış, fren hidroliği ve klima gazı dahil)
- [x] ~~Tablet performansı: aynı malzemeli parçaları birleştir~~ (gece D2, `birlestir.js`) · [ ] gerçek tablette ölçüm (yukarıda)
- [x] ~~Ölçüm aracı: iki noktaya dokunup mesafeyi gösterme~~ (gece D2, 📏 Ölç)
- [x] ~~Sistem akış haritası, belirti rehberi, bakım modu~~ (gece D3)
- [ ] Gece/gündüz görünümü.

### Öncelik 4 — Araç gövdesi
- [x] ~~Basit gövde kabuğunu kodla üret~~ (v4.1) → gerçekçi 407 kaportası (gece D1), kapılar/bagaj/kaput açılır (gece D2)
- [x] ~~Gerçek "kaput önü" görünümü: kaput açık, motor bölmesi gövdenin içinde~~ (v4.1)
- [x] ~~Gövde X-ray'i: motora odaklanınca gövde saydamlaşsın~~ (v4.1)
- [ ] Kaportayı aracın kendi fotoğraflarına oturt (tam yan/ön/arka/3/4 fotoğraflar gelince).

### Öncelik 5 — OBD bağlantısı (OBDKayit ile) · *rafta (karar: şimdilik yok)*
- [ ] OBDKayit kayıt dosyasını (CSV) atlasa yükle: devir → çalıştırma hızı, sensör değerleri ilgili parçanın üstünde (debimetre, turbo basıncı, rail basıncı, su sıcaklığı, FAP fark basıncı).
- [ ] Arıza kodu (DTC) gelince ilgili parçayı kırmızı vurgula ve bilgi panelinde açıkla.

### Teknik borç
- [x] ~~`builders.js`'i sistemlere göre dosyalara böl~~ (gece D0, `builders/`)
- [ ] Turbo, EGR, yakıt borularındaki güzergâh noktaları sabit kodlu; fotoğraflardan sonra tek yerde (`yerlesim.json`) topla.
- [x] ~~Otomatik test: her parçanın oluştuğunu ve sahnede çakışma olmadığını kontrol eden betik~~ (gece D2, `tools/check.py`)
- [ ] `tools/shoot2.py` adımları birbirinden bağımsız olsun (her adım temiz durumdan; Faz 0.5).
- [ ] Çizimler PSA'ya ait; repo herkese açık. Gerekirse `img/` çizimlerini kaldırıp yalnız parça numaralarını bırak.

---

## Bilinen sorunlar
- Triger kayışının güzergâhı ve yakıt pompası dişlisinin diş sayısı temsili (kaynaklara göre bu motorda kayış YB pompasını çevirmiyor olabilir; yukarıda).
- Turbo şaftının krank miliyle paralel olduğu varsayıldı.
- Kam lobları gerçek profil değil; kam kalkışı (4,5 mm) ve külbütör oranı (2:1) yaklaşık.
- Arka egzoz için katalogda yalnız erken üretim sürümü listeli.
- Yakıt deposu hacmi (≈66 L) katalogdan değil, genel bilgiden.
- Fan için katalogda 150 W ve 160 W iki sürüm var; hangisi olduğu donanıma bağlı.
- Akü sürümü (L1–L3) donanıma bağlı; L3 boyutu gösteriliyor.
- Şanzıman gövdesi, marş motoru, alternatör ve kompresörün şekilleri ve yerleri temsili. Şanzıman iç parçalarının diş sayıları
  katalogdan, planet dişli diş sayısı, planet sayısı, modüller ve konvertör kayması temsili.
- Ders ve işlem rehberlerindeki temsili değerler (p-V eğrisi, enjeksiyon açıları, kanat açıları, kurum yüzdesi, elcik basma sayısı) panelde etiketli.
- Kaput kapatılınca motorun üstündeki 8 parça kaput sacından taşıyor (yukarıda, kalanlar).
- Elektrik demetlerinin güzergâhları temsili; sigorta tablolarında kaynaklar arasında birkaç satırda fark var (panelde belirtiliyor).
- Rehberdeki bazı kaynaklar başka PSA araçlarına ait (C5, 406, 308 …); kaynak adında yazıyor. Ön fren balata/disk numarası katalogda yok.
- Cam suyu deposu ve radyatör üst örtüsünün katalog satırı bulunamadı (Temsili, numarasız).
- Test ortamı notu: yazılım GPU'sunda Playwright'ın gerçek `click()` beklemesi zaman aşımına uğruyor; testler JS tıklamasıyla yapılıyor.
