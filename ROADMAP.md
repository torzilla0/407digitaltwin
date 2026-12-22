# 407digitaltwin · Yol haritası

Hazırlanma: 23 Aralık 2026 · Başlangıç sürümü: **v4.1** (135 parça, 21 sistem)
İlgili dosyalar: [YAPILANLAR_VE_YAPILACAKLAR.md](YAPILANLAR_VE_YAPILACAKLAR.md) (yapılanlar) · [AI_DEVIR.md](AI_DEVIR.md) (teknik devir)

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

| Faz | İş | Tahmini süre* | Senden gereken |
|---|---|---|---|
| 0 | Bakım: kaporta gizli, otomatik kontrol, kodu bölme, performans | 1 tur | — |
| 1 | Kaportayı gerçek 407'ye benzetme | 2–3 tur | Karar K1, K2 |
| 2 | Akış animasyonları + Türkçe katalog adları (öğrenme için) | 1–2 tur | — |
| 3 | Kabin mekaniği | 1–2 tur | — |
| 4 | Elektrik: devre verisi araştırması → şema ya da temsili demet | 1–2 tur | — |
| 5 | Şasi eksikleri (üst salıncak, aks şasisi, numaralar) | 1 tur | — |
| 6 | Portfolyo: demo videosu/GIF, README vitrini, teknik yazı | 1–2 tur | Karar K3, K4, K5 |
| F | Fotoğraflarla doğrulama (fotoğraflar gelince araya girer) | 1–2 tur | Fotoğraflar |
| Raf | OBD bağlantısı, tam iç mekan, İngilizce sürüm | — | İleride karar |

\* "Tur": benim bir çalışma oturumum (paralel ajanlarla). Sıra, ana amaçlara göre: önce görünür doğruluk ve öğrenme
değeri, portfolyo malzemesi en sona (model oturduktan sonra çekilen video daha iyi olur).

---

## Faz 0 · Bakım ve sağlamlaştırma

Amaç: Sonraki büyük işler (kaporta, kabin, elektrik) güvenle eklensin, tablet akıcı kalsın.

- **0.1 Kaporta varsayılan gizli** — `S.body = false` (kayıtlı durum yoksa). "Kaput önü" ve "Tümü" görünümleri gövdesiz açılır;
  üstteki **Kaporta** düğmesi gösterir. *Kabul:* ilk açılışta kaporta görünmez, düğmeyle gelir, durum hatırlanır.
- **0.2 Otomatik kontrol (`tools/check.py`)** — tüm parçalar hatasız oluşuyor mu (NaN, istisna), konsol hatası var mı,
  yeni çakışma var mı (ışın paritesi; bilinen bağlantılar beyaz listede), çizim çağrısı ve köşe sayısı.
  Tek komutla rapor. *Kabul:* v4.1'de temiz rapor; bilerek bozulmuş bir parçayı yakalıyor.
- **0.3 `builders.js`'i bölme** (3 745 satır) — `builders/` altında sisteme göre dosyalar (`govde.js`, `krank.js`, … `kaporta.js`),
  ortak yardımcılar `builders/ortak.js`; `BUILD` kaydı ve dış arayüz aynı. *Kabul:* görüntüler birebir aynı, check.py temiz.
- **0.4 Performans 2. adım** — şu an ~960 çizim çağrısı, ~1 milyon üçgen. Hareketli parçaların hareketsiz alt
  parçalarını da birleştir; supap/yay/segman gibi tekrarlı parçalarda `InstancedMesh`; lastik deseni ve petekler için
  uzak görünümde sade sürüm (LOD). *Hedef:* < 400 çizim çağrısı, orta seviye tablette akıcı.
- **0.5 Ekran görüntüsü aracı** — `shoot2.py` adımları birbirini etkilemesin (her adım temiz durumdan), kamera yolu ile
  video karesi üretme altyapısı (Faz 6 için).

## Faz 1 · Kaportayı gerçek 407'ye benzetme

Amaç: Yandan, önden, arkadan ve 3/4 açıdan bakan biri "bu bir 407" desin. Gri/gümüş metalik, varsayılan gizli.

- **1.0 Fotoğraf referansları** — gerçek ilk kasa (2004–2008) 407 sedan fotoğrafları (tam yan, tam ön, tam arka, 3/4) ve yayımlanmış ölçü çizimleri bulunur; **yalnız referans** olarak kullanılır (repoya konmaz, kopyalanmaz). Fotoğraf, bilinen ölçülerle (aks mesafesi, boy, yükseklik, jant çapı) ölçeklenip perspektif düzeltilir; siluet, kapı/cam çizgileri, far ve hava girişi hatları bu fotoğraflardan ölçülür. Senin fotoğrafların gelince (Faz F) aynı işlem onlarla tekrarlanır.
- **1.1 Referans ölçüleri toplama** — resmi teknik ölçüler (boy 4676, en 1811, yükseklik 1447, aks 2725, ön çıkıntı 1029,
  arka 922, iz), yayımlanmış ölçü çizimlerinden **ölçü alma** (görsel kopyalanmaz), katalogdaki kaporta grubu
  (sedan indeks 3) numaraları ve parça sınırları. *Çıktı:* `docs/kaporta_olculer.md` (30 istasyonda kesit yüksekliği ve
  genişliği tablosu, kaynaklarıyla).
- **1.2 Karakter çizgileri** — 407'yi tanıtan öğeler:
  - Büyük, alçak, trapez ön hava girişi ("kedi ağzı") ve ince üst ızgara.
  - Ön camın tabanına kadar uzanan, geriye kaçan uzun farlar.
  - Uzun ön çıkıntı, kısa arka.
  - Yan taraftan geçen yükselen omuz çizgisi.
  - Kuyruk kısmında hafif kamburlu tavan, kısa bagaj kapağı, yatay stoplar.
  - Kapı altında ince çizgi.
  - Belirgin çamurluk kemerleri.
- **1.3 Yüzeyin yeniden kurulması** — kesit tarama yöntemi korunur, istasyon sayısı ve kesit noktaları artırılır;
  kemerler gerçek kesimle (basamaksız), kapı/kaput/bagaj ayrım çizgileri gerçek boşluklu, cam kenarlarında conta.
- **1.4 Ayrıntılar** — aynalar, kapı kolları, silecekler, anten, plaka yerleri, sis farları, tampon alt ızgarası
  (marka amblemi yok). Gri/gümüş metalik malzeme, camlar koyu saydam.
- **1.5 Açılan parçalar** — kapılar ve bagaj kapağı dokununca/düğmeyle açılır (kaput zaten açık; kapat/aç düğmesi).
  *Karar K2: açılsın.*
- **1.6 Kontrol** — referans ölçü tablosuna karşı kesit karşılaştırması (±2 cm), referans fotoğraflarla aynı açıdan
  yan yana/üst üste karşılaştırma (yalnız çalışma sırasında; repoya konmaz), yandan/önden/arkadan siluet
  görüntüleri, şasiyle çakışma yok, kaputu açık motor görünümü bozulmuyor.
- *Kabul:* 4 açıdan ekran görüntüleri; siluetler ölçü tablosuyla örtüşüyor; varsayılan gizli; tablette akıcı.

> **Not:** Fotoğrafların gelirse (Faz F) kaporta fotoğraf üstüne bindirilerek son kez oturtulur.

## Faz 2 · Öğrenme özellikleri

Amaç: "Arabamı öğrenmek" hedefi için en çok işe yarayan görüntüleyici özellikleri.

- **2.1 Akış animasyonları (C3)** — hava (filtre → debimetre → turbo → intercooler → dozaj kelebeği → emme → silindir),
  egzoz (manifold → turbo → katalizör → FAP → susturucu), yakıt (depo → filtre → YB pompa → rail → enjektör → dönüş),
  soğutma suyu (pompa → blok → kafa → termostat → radyatör/kalorifer), yağ (karter → pompa → filtre → yataklar → turbo),
  fren hidroliği, klima gazı. Akan çizgiler/oklar, her biri çiple aç-kapa, Çalıştır'da hızlanır.
  *Kabul:* 7 akış; her biri doğru sırayla mevcut parçaların içinden geçiyor.
- **2.2 Türkçe katalog adları (C1)** — `tools/ceviri.json` sözlüğü; panelde Türkçe ad + küçük harfle orijinal.
  *Kabul:* parçaların kendi satırlarının tamamı Türkçe.
- **2.3 "Bu ne işe yarar?" kartları** — her sistem için 3–4 cümlelik sade anlatım ve sistemin parçalarını sırayla
  gezdiren "tur" düğmesi.
- **2.4 Çizimde çağrı numarası işaretleme (C2)** — çizimdeki rakamları OCR ile bulup panelde parçanın yerini daire
  içine alma. *Kabul:* ilk dalga parçalarının %80'inde doğru yer.
- **2.5 Ölçüm aracı (C5)** — iki noktaya dokun, mesafe mm.
- **2.6 Sistem akış haritası (büyük öğretici diyagram)** — motorun nasıl çalıştığını tek bir büyük haritada anlatan,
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
- **2.7 Belirti → olası parça rehberi (OBD'siz)** — "Turbo basmıyor / güç düşük", "İlk çalıştırmada zor çalışıyor",
  "Siyah duman", "Beyaz duman", "Rölantide titreme", "Hararet", "Yağ eksiltiyor", "Fren pedalı sert", "Direksiyon ağır",
  "Klima soğutmuyor", "FAP uyarısı", "Vites geçişleri sert" vb. Her belirti için olası parçalar (3D'de sırayla
  parlar), neden olabileceği, basitten zora kontrol sırası, ilgili parça numaraları. Kaynaklar belirtilir; "tavsiye
  değil, bilgi" notu. *Kabul:* en az 12 belirti, her biri 3–6 parçaya bağlı.
- **2.8 Bakım modu** — periyodik bakım parçaları vurgulanır: motor yağı ve filtresi, hava filtresi, yakıt filtresi,
  polen filtresi, triger seti + su pompası, aksesuar kayışı, fren balataları/diskleri, fren hidroliği, şanzıman yağı,
  antifriz, kızdırma bujileri. Her birinde katalog numarası, tipik değişim aralığı (kaynaklı, "üretici kitapçığına
  bakın" notuyla) ve parçanın yeri.

## Faz 3 · Kabin mekaniği

Katalog: mech 31 (direksiyon simidi ve kolonu), mech 43 (pedal braketi), mech 17 (vites kumandası),
equip 10–11 (gösterge paneli), elec 24 (gösterge).

- **3.1 Direksiyon kolonu ve simidi** — ara mile bağlı, sabit (simidin dönmesi gerekli değil — kullanıcı kararı).
  Hava yastığı göbeği şekil olarak, amblemsiz.
- **3.2 Pedallar** — otomatik şanzıman: fren ve gaz pedalı, pedal braketi, fren pedalı servo itme çubuğuna bağlı
  (fren servosu mevcut).
- **3.3 Vites kolu** — P-R-N-D (+ sıralı mod) konsolu; kol, kablo ile şanzımandaki seçici kola bağlı.
  Kolu oynatınca şanzıman kolu da döner.
- **3.4 Gösterge paneli iskeleti** — kabin traversi, gösterge kümesi, orta konsol iskeleti (döşeme yok);
  ısıtıcı ünitesiyle çakışmasın.
- *Kabul:* yeni "Kabin" sistemi; simit-direksiyon ve vites kolu-şanzıman bağlantıları hareketli; çakışma yok.

## Faz 4 · Elektrik

Karar: **veri bulunursa devre şemasıyla, bulunamazsa temsili demet.**

- **4.1 Veri araştırması** — katalogdaki demet grupları (elec 16–18 ön/orta/arka demetler, elec 3 sigorta eşleşmesi),
  açık kaynak 407 sigorta tabloları (BSM motor bölmesi kutusu, BSI kabin kutusu), PSA bağlantı şeması
  kaynaklarının erişilebilirliği. *Çıktı:* hangi bilginin bulunduğu ve güvenilirliği (`docs/elektrik_kaynaklar.md`).
- **4.2a (veri varsa) Devre görünümü** — bir parçaya dokununca: hangi sigorta, hangi röle, hangi beyin, hangi
  konnektör; ilgili kablo yolu parlar. BSM/BSI sigorta haritası panelde.
- **4.2b (veri yoksa) Temsili demet** — ana demet güzergâhları (motor, ön, kabin, arka), BSM ve BSI kutuları,
  akü kabloları, motor beyni/şanzıman beyni/ABS/GEP konnektörlerine giden kollar. Güven: Temsili.
- *Kabul:* yeni "Elektrik tesisatı" sistemi; mevcut beyin ve konnektörlere bağlanıyor.

## Faz 5 · Şasi eksikleri

- **5.1 Üst salıncak (katalog 07)** — salıncak piminin tepesindeki üst üçgen kol; hava kutusu ve takozla yer çakışması
  çözülerek (gerekirse hava kutusu yeniden konumlanır).
- **5.2 Ön aks şasisi (porya taşıyıcı çerçeve)** — katalogda bu araç için sayfa yok; başka 407 varyantlarından
  şekil/numara, yoksa temsili. Alt salıncakların ve kremayerin bağlandığı yer.
- **5.3 Ön fren numaraları** — diğer 407 motor varyantlarının fren sayfaları; disk çapı ve kalınlığı.
- **5.4 Belirsiz numaralar listesi** — kremayer stroku (174/184), ana merkez, ABS bloğu, viraj demiri çapı:
  OPR'ye göre hangisi, fotoğraf/etiketle nasıl doğrulanır (Faz F'ye girdi).

## Faz 6 · Portfolyo

Karar: **demo videosu/GIF** ve **teknik yazı**.

- **6.1 Demo videosu** — senaryolu kamera yolu:
  1. Kaputun önünden açılış.
  2. X-ray ile bir parçaya odak.
  3. Patlatma.
  4. Çalıştır, kesitte krank ve supaplar.
  5. Akış animasyonu.
  6. Direksiyon.
  7. Kaporta açılıp kapanma.
  8. Kapanış.

  Ekran kayıt aracıyla değil, sayfanın saatini adım adım ilerleterek kare kare çekilir: akıcı 60 fps.
  *Çıktı:* 30–45 sn **sessiz** MP4 (LinkedIn) + 8–10 sn GIF (README) + **`docs/video_senaryo.md`**: sahne sahne
  zaman kodlu seslendirme metni (Türkçe; kullanıcı seslendirecek), her sahnede ekranda ne göründüğü ve süre.
  Seslendirme süresine uysun diye sahne süreleri metnin okunma süresine göre ayarlanır (~2,5 kelime/sn).
- **6.2 README vitrini** — üstte GIF, 4–6 ekran görüntüsü, özellik listesi, canlı link, "nasıl yapıldı" özeti.
- **6.3 Teknik yazı** — konu akışı:
  1. Fikir.
  2. Katalog verisinden parça numaraları (Chrome ile tarama, varyant seçimi, OPR).
  3. Kod ile prosedürel modelleme (salyangoz, kayış yolu, kesit tarama).
  4. Kinematik.
  5. Paralel yapay zekâ ajanlarıyla çalışma ve birleştirme.
  6. Performans.
  7. Doğruluk etiketleri (Doğrulanmış / Yaklaşık / Temsili).
  8. Öğrendiklerim.

  **Türkçe**, Medium için biçimlendirilmiş (`docs/yazi_medium.md`, görseller ayrı klasörde) + LinkedIn için 4–6
  satırlık kısa gönderi metni (`docs/linkedin.md`) ve Medium linki için yer tutucu.
- *Kabul:* video ve GIF hazır, README güncel, yazı taslağı onayına sunulmuş.

## Faz F · Fotoğraflarla doğrulama

**İlk fotoğraf geldi (23 Ara):** motor bölmesi, önden üstten → [docs/foto_gozlemleri.md](docs/foto_gozlemleri.md). Gece bununla
kamera eşleştirmeli doğrulama yapılır (cam suyu deposu ve radyatör üst örtüsü yeni parça). Diğer fotoğraflar geldikçe aynı işlem.

**Çekilecek fotoğraflar (gündüz, mümkünse kaput açık):**
1. Motor bölmesi: tam üstten, sol yandan (akü/şanzıman), sağ yandan (triger), torpido tarafından.
2. Kapı direği etiketi ve/veya bagaj içi üretim etiketi (**OPR** numarası). Ruhsat/şase no paylaşma.
3. Şanzıman etiketi (şanzımanın üstünde/yanında).
4. Lastik yanağı (ebat yazısı) ve jantın düz karşıdan fotoğrafı.
5. Arabanın kendisi: tam yandan, tam önden, tam arkadan, 3/4 ön (kaporta için).
6. İsteğe bağlı: alttan ön takım (salıncaklar, kremayer), egzoz hattı.

**Yapılacaklar:**
- Konumları düzelt; `arac` notları ve güven etiketleri güncelle.
- OPR ile ikiye bölünen numaralarda doğru olanı seç.
- Jant deseni ve lastik ebadını düzelt; kaportayı fotoğrafa oturt.

*Kabul:* aynı açıdan model/fotoğraf karşılaştırma görselleri; "Temsili" sayısı azalmış.

## Rafa kalkanlar (ileride karar)

- **OBD bağlantısı (E)** — karar: şimdilik yok. İleride ilk adım olarak OBDKayit CSV yükleme + arıza kodu → parça önerilir.
- **Tam iç mekan** — koltuklar, döşemeler.
- **İngilizce sürüm** — teknik yazı İngilizce olursa arayüz için de düşünülebilir.

---

## Gece çalışması

Kullanıcı istediği gece tek seferlik görevle bütün roadmap paralel ajanlarla yapılacak; sonuçlar doğrudan siteye,
bildirim yok. Ayrıntılı talimat: [docs/GECE_CALISMASI.md](docs/GECE_CALISMASI.md) · durum: [docs/gece_durum.md](docs/gece_durum.md).

## Kararlar (kapandı)

K1 ilk kasa (2004–2008) · K2 kapılar ve bagaj açılsın · K3 sessiz video + seslendirme senaryosu · K4/K5 Türkçe,
Medium + kısa LinkedIn gönderisi · K6 fotoğraflar repoya girmesin (istisna: kullanıcının izin verdiği motor bölmesi fotoğrafı) · direksiyon simidinin dönmesi gerekli değil.

## Riskler

- **Performans:** Kaporta, kabin ve elektrik eklendikçe tablet yavaşlayabilir → Faz 0.4 önce, her fazda ölçüm.
- **Telif:** PSA çizimleri panelde gösteriliyor; portfolyoda paylaşırken "kişisel/eğitim amaçlı, çizimler PSA'ya ait"
  notu korunmalı. Kaporta ölçü çizimlerinden yalnız ölçü alınır, görsel kopyalanmaz; amblem yok.
- **Doğruluk:** Fotoğraf gelene kadar birçok konum temsili; portfolyoda bu açıkça (güven etiketleriyle) anlatılmalı —
  bu aslında projenin güçlü yanı.
