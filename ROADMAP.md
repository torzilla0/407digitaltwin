# 407digitaltwin · Yol haritası

Hazırlanma: 23 Aralık 2026 · Başlangıç sürümü: **v4.1** (135 parça, 20 sistem) · Güncel: **v5.1** (167 parça, 22 sistem; ikinci gece sonu, 25 Ara)
İlgili dosyalar: [YAPILANLAR_VE_YAPILACAKLAR.md](YAPILANLAR_VE_YAPILACAKLAR.md) (yapılanlar) · [AI_DEVIR.md](AI_DEVIR.md) (teknik devir) ·
gece raporları [1](docs/gece_raporu.md) · [2](docs/gece_raporu_2.md)

**Durum işaretleri:** ✔ bitti · ◐ kısmen · ☐ yapılmadı (kalan iş). 23 Ara gecesi (D0–D4) fotoğraf istemeyen bütün fazlar
yapıldı; kalanlar en altta "Kalan işler" bölümünde.

## Kullanıcının verdiği kararlar (23 Ara 2026)

| Konu | Karar | Etkisi |
|---|---|---|
| Ana amaç | **Arabamı öğrenmek (atlas)** + **Portfolyo / CV** | Doğruluk ve görünüm öncelikli; OBD ve eğlence özellikleri sonraya |
| Fotoğraflar | **Sonra çekecek** | Doğrulama fazı bekliyor; fotoğraflar gelince araya alınır |
| OBD bağlantısı | **Şimdilik yok** | Faz E rafa kalktı |
| Kaporta | **Varsayılan gizli**, **gerçek 407'ye daha çok benzesin** | Faz 1 büyük iş |
| Renk | **Gri / gümüş metalik** | Kaporta malzemesi |
| Kabin | **Mekanik kısımlar** (pedallar, kolon ve simit, vites kolu, gösterge paneli iskeleti) | Tam iç mekan yok |
| Portfolyo | **Demo videosu / GIF** + **teknik yazı** | İngilizce sürüm ve açılış sayfası yok |
| Kaporta referansı (K1) | **2004–2008 ilk kasa**; gerçek 407 fotoğraflarından modellenecek | Faz 1 fotoğraf referanslı |
| Açılan parçalar (K2) | **Kapılar ve bagaj açılsın** | Faz 1.5 |
| Video (K3) | **Sessiz görüntü + video senaryosu**; seslendirmeyi kullanıcı yapacak | Faz 6.1 senaryo metni üretir |
| Teknik yazı (K4, K5) | **Türkçe**, **Medium**'da; LinkedIn'e kısa gönderi + link | Faz 6.3 |
| Fotoğraflar repoya (K6) | Genel kural **girmesin**; ama kullanıcı **motor bölmesi fotoğrafının** repoda saklanmasına izin verdi | `docs/arac_foto/` (EXIF temizlendi) |
| Ek öğretici özellikler | **Sistem akış haritası** (büyük diyagram), **belirti → olası parça rehberi**, **bakım modu** | Faz 2.6–2.8 |
| Direksiyon simidinin dönmesi | **Gerekli değil** | Faz 3.1'de simit sabit; düşük öncelik |
| Elektrik | **Veri bulunursa devre şemasıyla, bulunamazsa temsili demet** | Faz 4'te önce veri araştırması |

## Önerilen sıra (özet)

| Faz | İş | Tahmini süre* | Senden gereken | Durum (25 Ara, ikinci gece sonu) |
|---|---|---|---|---|
| 0 | Bakım: kaporta gizli, otomatik kontrol, kodu bölme, performans | 1 tur | — | ✔ (0.5 ◐) — D0, D2 |
| 1 | Kaportayı gerçek 407'ye benzetme | 2–3 tur | Karar K1, K2 | ✔ — D1, D2 (fotoğrafa oturtma ☐) |
| 2 | Akış animasyonları + Türkçe katalog adları (öğrenme için) | 1–2 tur | — | ✔ — D1, D2, D3 |
| 3 | Kabin mekaniği | 1–2 tur | — | ✔ — D1 |
| 4 | Elektrik: devre verisi araştırması → şema ya da temsili demet | 1–2 tur | — | ◐ — D2 (temsili demet + sigorta haritası; tam şema verisi yok) |
| 5 | Şasi eksikleri (üst salıncak, aks şasisi, numaralar) | 1 tur | — | ✔ (5.3 ◐) — D1 |
| 6 | Portfolyo: demo videosu/GIF, README vitrini, teknik yazı | 1–2 tur | Karar K3, K4, K5 | ✔ — D4 (video 30 fps çekildi; 60 fps ◐) |
| 7 | Derinlemesine öğrenme: şanzıman içi, dersler, devir/eğriler, işlem rehberleri | 1 gece | Seçim (1–4) | ✔ — ikinci gece (v5.1) |
| F | Fotoğraflarla doğrulama (fotoğraflar gelince araya girer) | 1–2 tur | Fotoğraflar | ◐ — D3 (ilk fotoğraf); diğer açılar bekleniyor |
| Raf | OBD bağlantısı, tam iç mekan, İngilizce sürüm | — | İleride karar | ☐ rafta |

\* "Tur": benim bir çalışma oturumum (paralel ajanlarla). Sıra, ana amaçlara göre: önce görünür doğruluk ve öğrenme
değeri, portfolyo malzemesi en sona (model oturduktan sonra çekilen video daha iyi olur).

---

## Faz 0 · Bakım ve sağlamlaştırma · ✔ (0.5 ◐)

Amaç: Sonraki büyük işler (kaporta, kabin, elektrik) güvenle eklensin, tablet akıcı kalsın.

- ✔ **0.1 Kaporta varsayılan gizli** (gece D0) — `S.body = false` (kayıtlı durum yoksa). "Kaput önü" ve "Tümü" görünümleri gövdesiz açılır;
  üstteki **Kaporta** düğmesi gösterir. *Kabul:* ilk açılışta kaporta görünmez, düğmeyle gelir, durum hatırlanır.
- ✔ **0.2 Otomatik kontrol (`tools/check.py`)** (gece D2; ≈ 90 sn, bilerek bozulan parçayı yakaladı) — tüm parçalar hatasız oluşuyor mu (NaN, istisna), konsol hatası var mı,
  yeni çakışma var mı (ışın paritesi; bilinen bağlantılar beyaz listede), çizim çağrısı ve köşe sayısı.
  Tek komutla rapor. *Kabul:* v4.1'de temiz rapor; bilerek bozulmuş bir parçayı yakalıyor.
- ✔ **0.3 `builders.js`'i bölme** (3 745 satır; gece D0, sınır kutuları ve görüntüler birebir aynı) — `builders/` altında sisteme göre dosyalar (`govde.js`, `krank.js`, … `kaporta.js`),
  ortak yardımcılar `builders/ortak.js`; `BUILD` kaydı ve dış arayüz aynı. *Kabul:* görüntüler birebir aynı, check.py temiz.
- ✔ **0.4 Performans 2. adım** (gece D2: `birlestir.js`, kaput önü **953 → 270** çizim çağrısı, kare ≈ 4 → 1,3 ms yazılım GPU'sunda;
  InstancedMesh/LOD gerekmedi; ☐ gerçek tablette ölçülmedi) — o sırada ~960 çizim çağrısı, ~1 milyon üçgen. Hareketli parçaların hareketsiz alt
  parçalarını da birleştir; supap/yay/segman gibi tekrarlı parçalarda `InstancedMesh`; lastik deseni ve petekler için
  uzak görünümde sade sürüm (LOD). *Hedef:* < 400 çizim çağrısı, orta seviye tablette akıcı.
- ◐ **0.5 Ekran görüntüsü aracı** (video karesi altyapısı gece D4'te `tools/video.py`; ☐ shoot2 adımlarının bağımsızlığı) — `shoot2.py` adımları birbirini etkilemesin (her adım temiz durumdan), kamera yolu ile
  video karesi üretme altyapısı (Faz 6 için).

## Faz 1 · Kaportayı gerçek 407'ye benzetme · ✔

Amaç: Yandan, önden, arkadan ve 3/4 açıdan bakan biri "bu bir 407" desin. Gri/gümüş metalik, varsayılan gizli.

- ✔ **1.0 Fotoğraf referansları** (gece D1) — gerçek ilk kasa (2004–2008) 407 sedan fotoğrafları (tam yan, tam ön, tam arka, 3/4) ve yayımlanmış ölçü çizimleri bulunur; **yalnız referans** olarak kullanılır (repoya konmaz, kopyalanmaz). Fotoğraf, bilinen ölçülerle (aks mesafesi, boy, yükseklik, jant çapı) ölçeklenip perspektif düzeltilir; siluet, kapı/cam çizgileri, far ve hava girişi hatları bu fotoğraflardan ölçülür. Senin fotoğrafların gelince (Faz F) aynı işlem onlarla tekrarlanır.
- ✔ **1.1 Referans ölçüleri toplama** (gece D1, `docs/kaporta_olculer.md`) — resmi teknik ölçüler (boy 4676, en 1811, yükseklik 1447, aks 2725, ön çıkıntı 1029,
  arka 922, iz), yayımlanmış ölçü çizimlerinden **ölçü alma** (görsel kopyalanmaz), katalogdaki kaporta grubu
  (sedan indeks 3) numaraları ve parça sınırları. *Çıktı:* `docs/kaporta_olculer.md` (30 istasyonda kesit yüksekliği ve
  genişliği tablosu, kaynaklarıyla).
- ✔ **1.2 Karakter çizgileri** (gece D1) — 407'yi tanıtan öğeler:
  - Büyük, alçak, trapez ön hava girişi ("kedi ağzı") ve ince üst ızgara.
  - Ön camın tabanına kadar uzanan, geriye kaçan uzun farlar.
  - Uzun ön çıkıntı, kısa arka.
  - Yan taraftan geçen yükselen omuz çizgisi.
  - Kuyruk kısmında hafif kamburlu tavan, kısa bagaj kapağı, yatay stoplar.
  - Kapı altında ince çizgi.
  - Belirgin çamurluk kemerleri.
- ✔ **1.3 Yüzeyin yeniden kurulması** (gece D1: ~270 kesit, gerçek kemer kesimi, panel boşlukları) — kesit tarama yöntemi korunur, istasyon sayısı ve kesit noktaları artırılır;
  kemerler gerçek kesimle (basamaksız), kapı/kaput/bagaj ayrım çizgileri gerçek boşluklu, cam kenarlarında conta.
- ✔ **1.4 Ayrıntılar** (gece D1) — aynalar, kapı kolları, silecekler, anten, plaka yerleri, sis farları, tampon alt ızgarası
  (marka amblemi yok). Gri/gümüş metalik malzeme, camlar koyu saydam.
- ✔ **1.5 Açılan parçalar** (gece D2: ikinci dokunuş ya da panel düğmesi, altta "Kapıları aç"; `kapilar.js`) — kapılar ve bagaj kapağı dokununca/düğmeyle açılır (kaput zaten açık; kapat/aç düğmesi).
  *Karar K2: açılsın.*
- ✔ **1.6 Kontrol** (gece D2: 30/30 istasyon, 97/97 ölçü ±2 cm içinde, en büyük fark 1,4 cm; `tools/kaporta_kontrol.mjs`) — referans ölçü tablosuna karşı kesit karşılaştırması (±2 cm), referans fotoğraflarla aynı açıdan
  yan yana/üst üste karşılaştırma (yalnız çalışma sırasında; repoya konmaz), yandan/önden/arkadan siluet
  görüntüleri, şasiyle çakışma yok, kaputu açık motor görünümü bozulmuyor.
- *Kabul:* 4 açıdan ekran görüntüleri; siluetler ölçü tablosuyla örtüşüyor; varsayılan gizli; tablette akıcı.

> **Not:** Fotoğrafların gelirse (Faz F) kaporta fotoğraf üstüne bindirilerek son kez oturtulur. ☐ (aracın dış fotoğrafları henüz yok)
> ☐ **Kalan:** kaput kapatılınca motorun üstündeki 8 parça kaput sacından > 1 cm taşıyor (aşağıda "Kalan işler").

## Faz 2 · Öğrenme özellikleri · ✔

Amaç: "Arabamı öğrenmek" hedefi için en çok işe yarayan görüntüleyici özellikleri.

- ✔ **2.1 Akış animasyonları (C3)** (gece D1, `akis.js`) — hava (filtre → debimetre → turbo → intercooler → dozaj kelebeği → emme → silindir),
  egzoz (manifold → turbo → katalizör → FAP → susturucu), yakıt (depo → filtre → YB pompa → rail → enjektör → dönüş),
  soğutma suyu (pompa → blok → kafa → termostat → radyatör/kalorifer), yağ (karter → pompa → filtre → yataklar → turbo),
  fren hidroliği, klima gazı. Akan çizgiler/oklar, her biri çiple aç-kapa, Çalıştır'da hızlanır.
  *Kabul:* 7 akış; her biri doğru sırayla mevcut parçaların içinden geçiyor.
- ✔ **2.2 Türkçe katalog adları (C1)** (gece D1; ☐ bazı elektrik terimleri `ceviri.json`'da eksik) — `tools/ceviri.json` sözlüğü; panelde Türkçe ad + küçük harfle orijinal.
  *Kabul:* parçaların kendi satırlarının tamamı Türkçe.
- ✔ **2.3 "Bu ne işe yarar?" kartları** (gece D1) — her sistem için 3–4 cümlelik sade anlatım ve sistemin parçalarını sırayla
  gezdiren "tur" düğmesi.
- ✔ **2.4 Çizimde çağrı numarası işaretleme (C2)** (gece D2: OCR %87, elle düzeltmeyle motor sistemlerinde 191/191; `cagri.js`) — çizimdeki rakamları OCR ile bulup panelde parçanın yerini daire
  içine alma. *Kabul:* ilk dalga parçalarının %80'inde doğru yer.
- ✔ **2.5 Ölçüm aracı (C5)** (gece D2, 📏 Ölç) — iki noktaya dokun, mesafe mm.
- ✔ **2.6 Sistem akış haritası (büyük öğretici diyagram)** (gece D3: 88 kutu, 110 ok, 10 akış türü; `harita.js`) — motorun nasıl çalıştığını tek bir büyük haritada anlatan,
  ayrı bir "Harita" görünümü:
  - Kutular: yakıt deposu → besleme pompası → filtre → YB pompası → rail → enjektör → silindir; hava filtresi →
    debimetre → turbo kompresörü → intercooler → dozaj kelebeği → emme → silindir; silindir → egzoz manifoldu →
    EGR (geri emmeye) / turbo türbini → katalizör → FAP → susturucu; yanma → piston → biyel → krank → volan/tork
    konvertörü → şanzıman → diferansiyel → akslar → tekerlek.
  - Krank → triger kayışı → eksantrikler → supaplar; krank → aksesuar kayışı → alternatör/klima kompresörü;
    eksantrik → vakum pompası → fren servosu ve turbo aktüatörü.
  - Yağ ve su devreleri, motor beyninin sensörleri ve aktüatörleri (kesikli sinyal çizgileri).
  - Okların türü/rengi akış cinsine göre (yakıt, hava, egzoz, güç, yağ, su, elektrik sinyali, vakum).
  - Bir kutuya dokununca 3D'de o parça odaklanır; 3D'de bir parçaya dokununca haritada yeri yanar.
  - Yakınlaştırılıp kaydırılabilen büyük SVG; tablette rahat okunur; Türkçe kısa açıklamalar.
  - *Kabul:* en az 60 kutu, 8 akış türü, iki yönlü 3D bağlantısı; "Çalıştır"da akış okları hareket eder.
- ✔ **2.7 Belirti → olası parça rehberi (OBD'siz)** (gece D3: 14 belirti, 33 kaynak; `rehber.js`) — "Turbo basmıyor / güç düşük", "İlk çalıştırmada zor çalışıyor",
  "Siyah duman", "Beyaz duman", "Rölantide titreme", "Hararet", "Yağ eksiltiyor", "Fren pedalı sert", "Direksiyon ağır",
  "Klima soğutmuyor", "FAP uyarısı", "Vites geçişleri sert" vb. Her belirti için olası parçalar (3D'de sırayla
  parlar), neden olabileceği, basitten zora kontrol sırası, ilgili parça numaraları. Kaynaklar belirtilir; "tavsiye
  değil, bilgi" notu. *Kabul:* en az 12 belirti, her biri 3–6 parçaya bağlı.
- ✔ **2.8 Bakım modu** (gece D3: 12 bakım kalemi) — periyodik bakım parçaları vurgulanır: motor yağı ve filtresi, hava filtresi, yakıt filtresi,
  polen filtresi, triger seti + su pompası, aksesuar kayışı, fren balataları/diskleri, fren hidroliği, şanzıman yağı,
  antifriz, kızdırma bujileri. Her birinde katalog numarası, tipik değişim aralığı (kaynaklı, "üretici kitapçığına
  bakın" notuyla) ve parçanın yeri.

## Faz 3 · Kabin mekaniği · ✔ (gece D1, sistem "Kabin mekaniği", 11 parça)

Katalog: mech 31 (direksiyon simidi ve kolonu), mech 43 (pedal braketi), mech 17 (vites kumandası),
equip 10–11 (gösterge paneli), elec 24 (gösterge).

- ✔ **3.1 Direksiyon kolonu ve simidi** — ara mile bağlı, sabit (simidin dönmesi gerekli değil — kullanıcı kararı).
  Hava yastığı göbeği şekil olarak, amblemsiz.
- ✔ **3.2 Pedallar** — otomatik şanzıman: fren ve gaz pedalı, pedal braketi, fren pedalı servo itme çubuğuna bağlı
  (fren servosu mevcut).
- ✔ **3.3 Vites kolu** (Vites düğmesi P-R-N-D-M) — P-R-N-D (+ sıralı mod) konsolu; kol, kablo ile şanzımandaki seçici kola bağlı.
  Kolu oynatınca şanzıman kolu da döner.
- ✔ **3.4 Gösterge paneli iskeleti** — kabin traversi, gösterge kümesi, orta konsol iskeleti (döşeme yok);
  ısıtıcı ünitesiyle çakışmasın.
- *Kabul:* yeni "Kabin" sistemi; simit-direksiyon ve vites kolu-şanzıman bağlantıları hareketli; çakışma yok.

## Faz 4 · Elektrik · ◐ (gece D2)

Karar: **veri bulunursa devre şemasıyla, bulunamazsa temsili demet.**

- ✔ **4.1 Veri araştırması** (`docs/elektrik_kaynaklar.md`) — katalogdaki demet grupları (elec 16–18 ön/orta/arka demetler, elec 3 sigorta eşleşmesi),
  açık kaynak 407 sigorta tabloları (BSM motor bölmesi kutusu, BSI kabin kutusu), PSA bağlantı şeması
  kaynaklarının erişilebilirliği. *Çıktı:* hangi bilginin bulunduğu ve güvenilirliği (`docs/elektrik_kaynaklar.md`).
- ◐ **4.2a (veri varsa) Devre görünümü** (sigorta haritası ve parça → sigorta/röle/beyin yapıldı; konnektör pinleri, tel renkleri ve devre şeması açık kaynakta yok → ☐) — bir parçaya dokununca: hangi sigorta, hangi röle, hangi beyin, hangi
  konnektör; ilgili kablo yolu parlar. BSM/BSI sigorta haritası panelde.
- ✔ **4.2b (veri yoksa) Temsili demet** (8 parça: akü kabloları, BSM, motor/ön/kabin/arka demetleri, BSI, bagaj sigorta kutusu) — ana demet güzergâhları (motor, ön, kabin, arka), BSM ve BSI kutuları,
  akü kabloları, motor beyni/şanzıman beyni/ABS/GEP konnektörlerine giden kollar. Güven: Temsili.
- *Kabul:* yeni "Elektrik tesisatı" sistemi; mevcut beyin ve konnektörlere bağlanıyor.

## Faz 5 · Şasi eksikleri · ✔ (5.3 ◐; gece D1)

- ✔ **5.1 Üst salıncak (katalog 07)** — salıncak piminin tepesindeki üst üçgen kol; hava kutusu ve takozla yer çakışması
  çözülerek (gerekirse hava kutusu yeniden konumlanır).
- ✔ **5.2 Ön aks şasisi (porya taşıyıcı çerçeve)** (D2F335A21A — sayfa kaporta grubunda bulundu) — katalogda bu araç için sayfa yok; başka 407 varyantlarından
  şekil/numara, yoksa temsili. Alt salıncakların ve kremayerin bağlandığı yer.
- ◐ **5.3 Ön fren numaraları** (bu araç için sayfa boş; diğer 407 varyantlarının adayları `docs/sasi_numaralar.md`'de, disk ölçülünce seçilecek) — diğer 407 motor varyantlarının fren sayfaları; disk çapı ve kalınlığı.
- ✔ **5.4 Belirsiz numaralar listesi** (`docs/sasi_numaralar.md`) — kremayer stroku (174/184), ana merkez, ABS bloğu, viraj demiri çapı:
  OPR'ye göre hangisi, fotoğraf/etiketle nasıl doğrulanır (Faz F'ye girdi).

## Faz 6 · Portfolyo · ✔ (gece D4)

Karar: **demo videosu/GIF** ve **teknik yazı**.

- ✔ **6.1 Demo videosu** (gece D4; 36 sn, 30 fps — 60 fps sürüm ◐: `FPS=60 python3 tools/video.py`) — senaryolu kamera yolu:
  1. Kaputun önünden açılış.
  2. X-ray ile bir parçaya odak.
  3. Patlatma.
  4. Çalıştır, kesitte krank ve supaplar.
  5. Akış animasyonu.
  6. Direksiyon.
  7. Kaporta açılıp kapanma.
  8. Kapanış.

  Ekran kayıt aracıyla değil, sayfanın saatini adım adım ilerleterek kare kare çekilir: akıcı 60 fps.
  *Çıktı:* 30–45 sn **sessiz** MP4 (LinkedIn) + 8–10 sn GIF (README) + seslendirme senaryosu (repoda tutulmaz): sahne sahne
  zaman kodlu seslendirme metni (Türkçe; kullanıcı seslendirecek), her sahnede ekranda ne göründüğü ve süre.
  Seslendirme süresine uysun diye sahne süreleri metnin okunma süresine göre ayarlanır (~2,5 kelime/sn).
- ✔ **6.2 README vitrini** (gece D4: GIF, canlı link, 6 ekran görüntüsü + fotoğraf karşılaştırması, özellik listesi, sistem tablosu, "nasıl yapıldı") — üstte GIF, 4–6 ekran görüntüsü, özellik listesi, canlı link, "nasıl yapıldı" özeti.
- ✔ **6.3 Teknik yazı** (gece D4) — konu akışı:
  1. Fikir.
  2. Katalog verisinden parça numaraları (Chrome ile tarama, varyant seçimi, OPR).
  3. Kod ile prosedürel modelleme (salyangoz, kayış yolu, kesit tarama).
  4. Kinematik.
  5. Paralel yapay zekâ ajanlarıyla çalışma ve birleştirme.
  6. Performans.
  7. Doğruluk etiketleri (Doğrulanmış / Yaklaşık / Temsili).
  8. Öğrendiklerim.

  **Türkçe**, Medium için biçimlendirilmiş yazı + LinkedIn için 4–6 satırlık kısa gönderi metni ve Medium linki için
  yer tutucu. Taslaklar repoda tutulmaz (yayımlanmamış metinler; kullanıcıya ayrıca verilir).
- *Kabul:* video ve GIF hazır, README güncel, yazı taslağı onayına sunulmuş.

## Faz 7 · Derinlemesine öğrenme · ✔ (ikinci gece, 25 Ara 04:00; v5.1)
Kullanıcı 25 Ara'da önerilen listeden 1–4'ü seçti. Plan: [docs/GECE_CALISMASI_2.md](docs/GECE_CALISMASI_2.md) · rapor:
[docs/gece_raporu_2.md](docs/gece_raporu_2.md).
- ✔ **7.1 Şanzıman içi ve vites geçişleri** (D1-A): ZF 4HP20 tork konvertörü, yağ pompası, iki planet seti, B/E debriyajları,
  C/D/F frenleri, valf gövdesi, çıkış dişlisi + ara mil, diferansiyel (8 parça). P R N D 1–4; oranlar (Willis, diş sayıları
  katalogdan; `tools/vites_test.mjs`), kapalı elemanlar yeşil, otomatik geçiş gösterimi, kilitleme debriyajı.
  ◐ İç bağlantı (hangi eleman neyi tutar) türetildi; ZF vites tablosu kaynağı bulunamadı.
- ✔ **7.2 "Nasıl çalışır" dersleri** (D1-B, Rehber → Dersler): 4 zamanlı çevrim + p-V diyagramı (1. silindir kesitte),
  common rail enjeksiyon, değişken kanatlı turbo (kanat halkası 3D'de), FAP rejenerasyonu; 30 adım, her adımın görseli.
- ✔ **7.3 Devir kaydırıcısı ve motor eğrileri** (D1-C): 800–4500 dev/dk; tork/güç eğrisi (tepe noktaları kaynaklı, ara noktalar
  yaklaşık), yaklaşık turbo basıncı ve yakıt. Çalıştır (1/25 hız), akışlar ve turbo kanatları devirle değişir.
- ✔ **7.4 Adım adım işlem rehberleri** (D2a altyapı + D2b, Rehber → İşlemler): triger seti ve su pompası (16 adım), yağ ve
  filtre + hava filtresi (15), yakıt filtresi ve elcikle hava basma (13); sökülen parçalar kalkar, işaretler, tork kutuları.
  ◐ Bazı torklar ve elcik basma sayısı için kaynak bulunamadı (panelde "kaynak bulunamadı"/"temsili").
- Önerilip seçilmeyenler (ileride): servis defteri, "sanayiye götür" PDF'i, paylaşılabilir link, çevrimdışı kurulum,
  AR, A3 posterler, araç holteri görüntüleyicisi.

## Faz 8 · Fotoğraf farkları ve arayüz yenilemesi · ✔ (28–29 Ara, v6.0)
Kullanıcının 6 yeni fotoğrafı ve arayüz yorumları. Motor üstü (Y manifold, kelebek ortada), sol taraf (akü ve beyin
kutuları, dar hava kutusu), ön (radyatör örtüsü, hava giriş kanalı), sağ (GEP + ilişkileri, genleşme kabı, cam suyu);
sol menü + göz/izole/gizle, giriş ekranı, sade üst çubuk, Görünüm menüsü, katlanır alt çubuk, bağlama göre vites/devir,
yavaş akışlar; Kaput önü, Fotoğraf, Ölç, Direksiyon kaydırıcısı kaldırıldı. Ayrıntı: YAPILANLAR "v6.0".
Kullanıcı kararları: iç çamurluk/kuleler önemli değil; kablolar sade kalsın.

## Faz F · Fotoğraflarla doğrulama · ◐

**İlk fotoğraf geldi (23 Ara):** motor bölmesi, önden üstten → [docs/foto_gozlemleri.md](docs/foto_gozlemleri.md). Diğer fotoğraflar
geldikçe aynı işlem.

**İlk fotoğrafla yapılanlar (gece D3) ✔:**
- Kamera eşleştirme: 7 yer işaretine en küçük kareler uydurması; kamera (0,189; 1,639; 1,026), hedef (−0,025; 0,747; 0,251),
  dikey fov 55,2° (araç çerçevesi). Sapma: enjektör sırası ve akü ±15 px, fren deposu 25 px, yakıt filtresi 55 px.
- Karşılaştırma görselleri: `docs/arac_foto/karsilastirma_once.jpg`, `karsilastirma_sonra.jpg`, `karsilastirma_yanyana.jpg`.
- Düzeltmeler: genleşme kabı 6 cm sağa, daha geniş ve sarımsı; fren hidroliği deposu ve yağ çubuğu alçaltıldı; BSM kapağı kapatıldı.
- Güven T → Y: genleşme kabı, BSM, emme odası kapağı, enjektörler. Fotoğrafla örtüşen 10 parçaya "Araçta" notu.
- Yeni parçalar (katalog satırı bulunamadı, Temsili): **cam suyu deposu**, **radyatör üst örtüsü**.
- Uygulamada **📷 Fotoğraf** düğmesi: kamera fotoğrafın bakışına uçar, fotoğraf saydamlık kaydırıcısıyla üste biner.

**İlk fotoğraftan kalanlar ☐:** kaput kapatılınca 8 parça kaput sacından taşıyor (motor beyni +9,7 cm …) — motor grubunu ~4–5 cm
alçaltmak ya da motor beynini fotoğraftaki gibi hava kutusunun altına/akü yanına taşımak gerekiyor; intercooler hortumu
güzergâhı ve motor beyninin yeri değiştirilmedi. İkinci açıdan fotoğrafla karar verilmeli.

**Çekilecek fotoğraflar (gündüz, mümkünse kaput açık):**
1. Motor bölmesi: tam üstten, sol yandan (akü/şanzıman), sağ yandan (triger), torpido tarafından.
2. Kapı direği etiketi ve/veya bagaj içi üretim etiketi (**OPR** numarası). Ruhsat/şase no paylaşma.
3. Şanzıman etiketi (şanzımanın üstünde/yanında).
4. Lastik yanağı (ebat yazısı) ve jantın düz karşıdan fotoğrafı.
5. Arabanın kendisi: tam yandan, tam önden, tam arkadan, 3/4 ön (kaporta için).
6. İsteğe bağlı: alttan ön takım (salıncaklar, kremayer), egzoz hattı.

**Yapılacaklar:**
- ◐ Konumları düzelt; `arac` notları ve güven etiketleri güncelle (ilk fotoğrafla yapıldı; diğer açılar bekleniyor).
- ☐ OPR ile ikiye bölünen numaralarda doğru olanı seç.
- ☐ Jant deseni ve lastik ebadını düzelt; kaportayı fotoğrafa oturt.

*Kabul:* aynı açıdan model/fotoğraf karşılaştırma görselleri; "Temsili" sayısı azalmış.

## Rafa kalkanlar (ileride karar) · ☐

- **OBD bağlantısı (E)** — karar: şimdilik yok. İleride ilk adım olarak OBDKayit CSV yükleme + arıza kodu → parça önerilir.
- **Tam iç mekan** — koltuklar, döşemeler.
- **İngilizce sürüm** — teknik yazı İngilizce olursa arayüz için de düşünülebilir.

---

## Gece çalışması

Kullanıcı istediği gece tek seferlik görevle bütün roadmap paralel ajanlarla yapılacak; sonuçlar doğrudan siteye,
bildirim yok. Ayrıntılı talimat: [docs/GECE_CALISMASI.md](docs/GECE_CALISMASI.md) · durum: [docs/gece_durum.md](docs/gece_durum.md).

**Sonuç (23 Ara 2026) ✔** — rapor: **[docs/gece_raporu.md](docs/gece_raporu.md)**. İlk oturum D2'nin ortasında kesildi, aynı gün
devam edildi. 135 → **159 parça**, **22 sistem** (yeni: Kabin mekaniği, Elektrik tesisatı).

| Dalga | Yapılan | Parça |
|---|---|---|
| D0 | `builders/` bölündü (görüntüler birebir aynı), kaporta varsayılan gizli | 135 |
| D1 | gerçekçi kaporta, 7 akış, Türkçe katalog adları, sistem kartları + tur, kabin + vites, üst salıncak, ön aks şasisi | 149 |
| D2 | kapı/bagaj/kaput açma, çağrı numarası halkaları, elektrik tesisatı + sigorta haritası, check.py, birlestir.js (953 → 270), Ölç | 157 |
| D3 | ilk fotoğrafla doğrulama + 📷 Fotoğraf, cam suyu deposu, radyatör örtüsü, Harita, Rehber + bakım modu | 159 |
| D4 | demo videosu + GIF + senaryo, README vitrini, teknik yazı + LinkedIn, belgeler | 159 |

Her dalga kontrol kapısından (make_parts, check.py TEMİZ, konsol hatası yok, performans) geçtikten sonra gönderildi.

**İkinci gece (25 Ara 2026) ✔** — rapor: **[docs/gece_raporu_2.md](docs/gece_raporu_2.md)**. Plan: [docs/GECE_CALISMASI_2.md](docs/GECE_CALISMASI_2.md).
159 → **167 parça**; Faz 7 (7.1–7.4) bitti; sürüm **v5.1**.

| Dalga | Yapılan | Çizim çağrısı (kaput önü) |
|---|---|---|
| Hazırlık | `S.vites` dizgesi, `S.rpm/vgt/ders`, Rehber sekme API'si, işaretli bloklar | 274 |
| D1 | şanzıman içi (8 parça) + vites geçişleri; 4 ders; Devir + Eğriler | 285 |
| D2a | işlem rehberi altyapısı (`islemler.js`) | 285 |
| D2b | 3 işlem rehberi (44 adım), parça kancaları, gergi ayrıntısı düzeltmesi | 295 |
| D3 | belgeler, v5.1, rapor | 295 |

## Kalan işler (gece sonrası)

| # | İş | Durum | Senden gereken |
|---|---|---|---|
| 1 | Kapalı kaput taşmaları: motor grubunu ~4–5 cm alçaltmak ya da motor beynini taşımak | ☐ | İkinci açıdan fotoğraf (karar için) |
| 2 | Intercooler hortumu güzergâhı ve motor beyninin yeri | ☐ | Fotoğraf |
| 3 | İkinci açıdan motor bölmesi fotoğrafları; aracın dış fotoğrafları (kaporta) | ☐ | Fotoğraflar |
| 4 | OPR (üretim numarası) → tarihe göre bölünen numaralar | ☐ | Kapı direği / bagaj etiketi |
| 5 | Gerçek tablette akıcılık ölçümü | ☐ | Tabletten deneme |
| 6 | `tools/ceviri.json`'da eksik elektrik terimleri (`WIRING.HARNESS`, `FUSE` …) | ☐ | — |
| 7 | Tam devre şeması (4.2a): veri açık kaynakta yok | ☐ | Veri bulunursa |
| 8 | Ön fren numarası (5.3), lastik ebadı | ◐ | Disk ölçüsü, lastik yanağı fotoğrafı |
| 9 | Odakla + otomatik dönüş (C6), `yerlesim.json` (F2), shoot2 adımları (0.5) — şanzıman içi (B6) ikinci gece bitti | ☐ | — |
| 10 | Triger kayışı yolu: kaynaklara göre DW10BTED4'te kayış YB pompasını çevirmiyor olabilir (modelde çeviriyor) | ☐ | Servis kılavuzu ya da sağdan fotoğraf |
| 11 | Kaynağı bulunamayan torklar (su pompası, avara, eksantrik dişlisi, yakıt filtresi kapağı), 4HP20 vites tablosu doğrulaması | ☐ | Servis belgesi bulunursa |

## Kararlar (kapandı)

K1 ilk kasa (2004–2008) · K2 kapılar ve bagaj açılsın · K3 sessiz video + seslendirme senaryosu · K4/K5 Türkçe,
Medium + kısa LinkedIn gönderisi · K6 fotoğraflar repoya girmesin (istisna: kullanıcının izin verdiği motor bölmesi fotoğrafı) · direksiyon simidinin dönmesi gerekli değil.

## Riskler

- **Performans:** Kaporta, kabin ve elektrik eklendikçe tablet yavaşlayabilir → Faz 0.4 önce, her fazda ölçüm.
- **Telif:** PSA çizimleri panelde gösteriliyor; portfolyoda paylaşırken "kişisel/eğitim amaçlı, çizimler PSA'ya ait"
  notu korunmalı. Kaporta ölçü çizimlerinden yalnız ölçü alınır, görsel kopyalanmaz; amblem yok.
- **Doğruluk:** Fotoğraf gelene kadar birçok konum temsili; portfolyoda bu açıkça (güven etiketleriyle) anlatılmalı —
  bu aslında projenin güçlü yanı.
