# İkinci gece raporu (25 Ara 2026)

Plan: [GECE_CALISMASI_2.md](GECE_CALISMASI_2.md) · anlık durum: [gece_durum.md](gece_durum.md) · sürüm **v5.1** (159 → **167 parça**, 22 sistem).
Başlangıç 04:00. Hazırlık 04:10, D1 05:22, D2a 05:32, D2b 09:37 (D2b ajanları bittikten sonra oturum bir süre bekledi; sen
yazınca "birleştirirken daha dikkatli ol" dediğin için D2b birleştirmesi ayrıca bağımsız bir ajanla doğrulandı, aşağıda), D3 sonrası.
Her dalga kontrol kapısından geçtikten sonra gönderildi: `make_parts.py` hatasız, `tools/check.py` TEMİZ (21 etkileşim, istisna/NaN/
konsol hatası yok, eski parçalar arasında yeni çakışma yok; etkileşim adımı D1'de 20, D2a'dan sonra 21), ekran görüntüleri gözle
kontrol, çizim çağrısı < 400.

## Hazırlık (ana ajan)
- `S.vites` artık `'P' | 'R' | 'N' | 'D' | '1'…'4'`. Kabindeki kol ve şanzımandaki seçici kol yalnız kol konumunu okur
  (`builders/ortak.js` `kolKonumu`: 1–4 → M konumu); eski sayısal değer de okunur. Alt çubuktaki **Vites** düğmesi 8 değeri gezer.
- Yeni paylaşılan alanlar: `S.rpm` (800), `S.vgt`, `S.ders`; sonra `S.islem`.
- Rehber'e sekme ekleme API'si (`rehber.js` `sekmeEkle`) — Dersler ve İşlemler buna bağlandı; üst çubuğa düğme eklenmedi.
- `app.js` ve `check.py`'de her ajan için işaretli boş bloklar; `birlestir.js` ve `check_build.mjs` deneme durumlarına yeni alanlar.

## Dalga 1 · bitti (3 ajan paralel)
- **A · Şanzıman içi ve vites geçişleri (7.1):**
  - 8 yeni parça (sistem "Şanzıman ve aktarma"): tork konvertörü, yağ pompası, iki planet seti, B ve E debriyajları, C, D ve F
    frenleri, valf gövdesi, çıkış dişlisi + ara mil, diferansiyel. Hepsi katalog çizimlerine bağlı (D2F223F40A, F03A, F07A, F65A,
    D2F225C01A, D2F223F57A, D2F331A75A, D2F222E01A); 8 çizim `img/` altına geldi.
  - Şanzımana dokun → **İçini göster**: gövde yarı saydam olur (opaklık 0,2), iç parçalar görünür ve dokunarak seçilir. P R N D 1 2 3 4 düğmeleri,
    oran, tekerleğe toplam oran, "Kapalı: B debriyajı, F freni" gibi satır, konvertör kayıyor/kilitli, vites tablosu.
  - Her eleman o vitesin oranıyla döner; kapalı debriyaj ve frenler yeşil yanar. P'de park kilidi tırnağı dişliye girer, P ve N'de
    çıkış durur. **Otomatik geçişi göster**: 1 → 2 → 3 → 4, her geçişte hangi elemanın açılıp kapandığı yazar; kilitleme debriyajı
    2. viteste 2500, 3–4. viteste 1500 dev/dk üstünde kapanır (eşikler temsili; kaynak "2. vitesten itibaren" diyor).
  - Oranlar: R −2,568 · 1. 2,718 · 2. 1,481 · 3. 1,000 · 4. 0,720 (Wikipedia). Katalogdaki diş sayılarından (81/39, 95/37) Willis
    denklemiyle hesaplanan oranlar bunlarla %0,04 içinde. Son çevrim katalogdan: 71/58 × 66/23 = 3,5127. Sayısal test:
    `node tools/vites_test.mjs` (anim'den ölçülen oran ↔ tablo ↔ Willis).
  - Görseller: `docs/medya/vites_tablo.jpg` (8 vites), `vites_ic.jpg`, `vites_dikey.jpg`.
- **B · "Nasıl çalışır" dersleri (7.2):** Rehber → **Dersler**, 4 ders, 30 adım, ileri/geri/otomatik oynatma.
  1. 4 zamanlı çevrim (8 adım): 1. silindir kesitte, supaplar krank açısıyla eşzamanlı, yanında p-V diyagramı (sıkıştırma oranı
     18:1 kaynaklı; eğri temsili), kızdırma bujisinin rolü, ateşleme sırası 1-3-4-2.
  2. Common rail (8 adım): yakıt akışı, rail basıncı 250–1650 bar (km77), pilot/ana/son enjeksiyon çizelgesi, enjektör iğnesi.
  3. Değişken kanatlı turbo (7 adım): turbonun içine **11 kanatlı halka** eklendi, `S.vgt` ile açılıp kapanır; vakum kapsülü çubuğu
     ve kol birlikte oynar. Sonda "Turbo basmıyor" belirtisine düğme.
  4. FAP rejenerasyonu (7 adım): kurum kesiti, fark basınç sensörü, son enjeksiyonla ısınma, Eolys (katkısız > 550 °C, katkıyla
     ≈ 450 °C), kurumun yanması. Eolys için ayrı parça yok, katkı deposu yakıt deposu parçasının içinde.
  - Kesit düzlemi ders bitince, sekme değişince ve panel kapanınca kalkıyor (check.py denetliyor).
  - Görseller: `docs/medya/ders_<ders>_<n>.jpg` (30) + `ders_dikey.jpg`.
- **C · Devir kaydırıcısı ve motor eğrileri (7.3):**
  - Alt çubukta **Devir** 800–4500 dev/dk (çift dokunuş → 800, tarayıcıda hatırlanır). Çalıştır gerçeğin **1/25**'i hızında
    (800 dev/dk → 32 dev/dk; durum satırında "gösterim 1/25 hız"). Akışlar devirle hızlanır. Turbo kanatları devirle açılır.
  - **Eğriler** kartı: tork, güç, turbo basıncı (bar, mutlak), yakıt (mg/çevrim); o anki devirde işaret, grafiğe dokununca devir
    oraya gelir. Kaynaklı noktalar: 320 Nm @ 2000, 100 kW @ 4000, 2,3 bar (2500–3500). Ara noktalar, yakıt eğrisi ve kanat
    açıklığı eğrisi **yaklaşık** (grafikte etiketli).
  - Görseller: `docs/medya/devir_{800,2000,4000,dikey}.jpg`, `egriler.jpg`, `egriler_tablo.jpg`.
- **Ana ajan:** birleştirme, otomatik şanzıman katalog terimlerinin Türkçesi (`tools/ceviri.json`, 16 baş + 10 kelime), beyaz liste
  (iç parçaların şanzıman gövdesiyle teması beklenen; gövde içi dolu modellendiği için), yerleşim.
- Kapı: 167 parça, check.py TEMİZ, kaput önü 274 → **285** çizim çağrısı.

## Dalga 2a · bitti (ana ajan)
- `islemler.js` + `islemler.json` (şema `islemler.js` başında). Rehber → **İşlemler**: işlem listesi → giriş (sabit uyarı, süre,
  zorluk, aletler, uyarılar, parça numaraları) → adımlar (ileri/geri/otomatik).
- Sökülen parçalar yumuşak hareketle kalkar ve sonraki adımlarda sökülmüş kalır; geri adımda yerine döner. Dönen parçalar kendi
  ortaları (ya da verilen pivot) etrafında döner; dönüş birikmez, işlem bitince her şey yerine döner (check.py denetliyor).
- 3D işaretler (halka + yazı), tork kutusu (kaynak yoksa "kaynak bulunamadı"), parça numaraları yalnız parts.json satırlarından.
- Builder kancaları için `S.islem.alt` kanalları (`altSure` ile süreli, ör. elcik basma sayacı).
- Her işlemin başında: "Bilgi amaçlıdır; işlem öncesi servis kılavuzuna bakın, emin değilseniz ustaya yaptırın." Her adımda kısa hâli.

## Dalga 2b · bitti (3 ajan paralel)
- **Triger seti ve su pompası değişimi** (16 adım, "≈ 3,5 saat, usta işi"): akü, üst örtü, sağ ön tekerlek ve davlumbaz, aksesuar
  kayışı, motor desteği ve sağ takoz, üst kapak, krank ÜÖN + **ayar pimlerinin yerleri** (eksantrik ve volan pimi işaretli), kasnak
  ve alt kapak, gergi gevşetme, kayış/avara/gergi/su pompası, takma, ön gerginlik ve 4 tur, gergi ibresi çentikte, **iki tur ve pim
  kontrolü** (büyük uyarı: yanlış ayar supap–piston çarpışmasıyla motor hasarı). Kaynaklı torklar: gergi 21 Nm, kasnak geçici 50 Nm
  ve son 70 Nm + 60°, takoz 60 Nm. Kaynak bulunamadı: su pompası, avara, eksantrik dişlisi cıvataları.
- **Motor yağı ve yağ filtresi (+ hava filtresi)** (15 adım, "45–60 dk"): yağ 5W-30 ACEA C2 / PSA B71 2290, **≈ 5,25 L filtreyle**
  (407 el kitabı, Comma, auto-abc), karter tapası 30 Nm ve filtre kapağı 25 Nm (Autodoc; PSA belgesiyle doğrulanamadı, notta yazıyor),
  yağ çubuğu, sızıntı kontrolü, bakım göstergesi sıfırlama, hava filtresi kapağı ve elemanı. İki çizgi arası kaç litre: kaynak bulunamadı.
- **Yakıt filtresi değişimi ve elcikle hava basma** (13 adım, "30–45 dk"): büyük uyarı (rail ≈ 1650 bara kadar; motor çalışırken YB
  devresi açılmaz; durduktan sonra 30 sn bekleme — Citroën C5 belgesi), kapak (22 mm), eleman ve conta, elcikle hava basma (direnç
  gelince durulur), marş, havalı hat belirtileri; ilgili adımlarda yakıt akışı açık. Kaynak bulunamadı: kapak ve hava alma vidası
  torku, elcik basma sayısı (metinde "temsili"), marş süresi (metinde süre verilmiyor; aradaki ≈ 15 sn bekleme başka bir
  Peugeot 2.0 HDi kılavuzundan, öyle yazıyor).
- Parça kancaları (her biri işlem yokken bugünkü görünümde): gergi ibresi, üst triger kapağı (kapaklar ikiye bölündü), karter tapası,
  yağ filtresi kapağı + kartuş, hava kutusu kapağı + eleman, yakıt filtresi hatları/kapağı/eski-yeni eleman/elcik.
- **Düzeltme:** gergi ve avaranın ön ayrıntıları (pul, cıvata başı, eksantrik plaka, ibre) yerel/dünya koordinatı karışıklığı yüzünden
  motorun ≈ 24 cm dışında havada duruyordu; makara yüzüne alındı (varsayılan görünüm değişti, `docs/yerlesim.md` güncel).
- Kartere katalogdaki tapa contası satırı eklendi (D2F111A32A/03, 14×21×2) — yağ işleminde numarası görünür.
- Görseller: `docs/medya/islem_triger_{1..4,dikey}.jpg`, `islem_yag_{1..5,dikey}.jpg`, `islem_yakitfiltre_{1..4,dikey}.jpg`.
- **Birleştirme ve doğrulama:** her ajan yalnız kendi kaydını ve kendi builder dosyalarını değiştirdi (dosyalar ayrık). Builder'lar
  önce kuru denemeyle (`git apply --check`), sonra tek tek uygulandı, her birinden sonra Node kontrolü. `islemler.json` metin yamasıyla
  değil, betikle birleştirildi: her kopyadan yalnız kendi kaydı ve kendi önekli kaynakları alındı; diğer kayıtların değişmediği,
  her kaynak ve parça başvurusunun var olduğu, metinde numara benzeri dizgi olmadığı denetlendi. Sonra **ayrı bir ajan** (işi
  görmemiş) birleştirilmiş repoyu her kopyayla dosya dosya ve adım adım karşılaştırdı: builder dosyaları bayt bayt aynı; 167 parçanın
  konumu/dönüşü/görünürlüğü her adımda aynı (farklar yalnız öbür kopyaların builder'larından; bunu karışık kopyalarla kanıtladı);
  her işlem bitince bütün parçalar tam yerine dönüyor. Bu sırada bir hata yakalandı ve düzeltildi: Rehber sekmelerinin sırası JSON
  dosyalarının yüklenme hızına göre değişebiliyordu ("İşlemler" "Dersler"in önüne geçebiliyordu); artık sabit
  (Belirtiler / Bakım / Dersler / İşlemler; dosyalar geciktirilerek sınandı).
- Kapı: check.py TEMİZ, kaput önü **295** çizim çağrısı.

## Dalga 3 · bitti
- Sürüm **v5.1** (başlık altı yazısı ve parts.json `surum`). README (özellikler, 4 yeni ekran görüntüsü, sistem tablosu, kaynaklar),
  YAPILANLAR (bölüm 19, kalanlar), AI_DEVIR (mimari, paylaşılan alanlar, `__atlas` API'si, sözleşmeler, kalan işler), ROADMAP
  (Faz 7 ✔, ikinci gece tablosu, kalan işler) güncellendi. Bu rapor.

## Performans (yazılım GPU'su, kaput önü)

| Ölçüm | Gece başı | D1 sonu | D2a sonu | D2b sonu |
|---|---|---|---|---|
| Çizim çağrısı, kaportasız | 274 | 285 | 285 | 295 |
| Çizim çağrısı, kaportalı | 297 | 308 | 308 | 318 |
| Kare süresi | ≈ 2,4–6,4 ms | ≈ 1,6 ms | ≈ 2,7–5,8 ms | ≈ 1,8–2,8 ms |
| Yükleme | ≈ 14–15 sn | ≈ 12,6 sn | ≈ 12,5 sn | ≈ 9–12 sn |

Bütçe < 400 ve dalga başına %30 sınırı rahat (gece boyunca +%7,7). Artış, her zaman görünen hareketli alt parçalardan (konvertör,
turbo kanatları/çubuğu/kolu/kapsülü, işlem kancaları). Şanzıman iç parçaları ve işlem elemanları varsayılan gizli. Kare ve yükleme
süreleri bulut makinesinde yazılım GPU'suyla ölçüldü ve gürültülü (aynı kodla iki koşu arasında 2–3 kat fark); gerçek tablette ölçülmedi.

## Alınan kararlar (soru sorulmadan)
- `S.vites` dizgesine geçiş ve paylaşılan alanlar ana ajan tarafından ajanlardan önce yapıldı (birleştirme çakışmasın diye).
- Şanzıman iç parçaları `gizli` bayrağıyla değil, "İçini göster" ile görünür (parça listesinde "araçta takılı değil" yazmasın,
  çakışma denetimine girsinler). Konvertör hep görünür (çan boş kalmasın; +7 çizim çağrısı).
- 4HP20 iç bağlantısı ZF tablosu bulunamadığı için katalogdaki diş sayıları ve eleman adlarından türetildi; dört ileri ve geri oranı
  birebir veren tek bağlantı seçildi. Katalogda "A" debriyajı yok (B, E, C, D, F var); Wikipedia "3 debriyaj, 2 fren" diyor — `vites.json`'da not.
- Plandaki yaklaşık geri vites oranı (2,43) kaynağa göre **2,568** olarak alındı; ileri oranlar plandaki yaklaşık değerlere yakın (1. 2,72 → 2,718 · 2. 1,50 → 1,481 · 3. 1,00 · 4. 0,71 → 0,720).
- Planet dişli diş sayıları, planet sayısı, modüller, konvertör kayması ve kilitleme eşikleri temsili (etiketli).
- Devir gösterim oranı 1/25 (800 dev/dk'da eski Çalıştır hızına yakın). Eğriler tam yük için; overboost (340 Nm, manuel şanzıman)
  gösterilmedi.
- Dersler alt çubuktaki akış satırını açmaz (dar ekranda sahneyi küçültüyordu); akışları doğrudan gösterir ve sonra eski hâline getirir.
- Enjeksiyon Siemens kaldı (projenin kararı, km77); mymotorlist RHR'yi Delphi diye yazıyor (çelişki yalnız bu raporda not edildi).
- İşlem rehberlerinde iki ön tekerlek tek parça olduğu için triger işleminde ikisi birlikte gizlenir.
- Yakıt filtresi kataloğunda ayrı su boşaltma tapası yok (yalnız su sensörü); "boşaltma vidası" adımı yazılmadı. Hava alma vidasının
  yeri "temsili" diye işaretlendi.
- Yakıt filtresi aralığı rehberdeki 40 000 km'de bırakıldı; kaynakların farklı değerler verdiği metinde yazıyor.
- Yağ tapası anahtarı için kaynaklar çelişiyor (H8 alyan / 21 mm); ikisi de yazıldı.

## Kaynak özeti
- Şanzıman: Wikipedia "ZF 4HP transmission" (oranlar), PSA kataloğu (diş sayıları, son çevrim, eleman adları), ZF 4HP20 onarım
  kılavuzu (parça adları), go4trans (kilitleme). `vites.json` → `kaynaklar`.
- Dersler (13): km77 (Siemens common rail, 250–1650 bar, enjeksiyon sayısı, Eolys, Garrett VGT), PSA DW10BTED4 belgesi ve mymotorlist
  (sıkıştırma oranı), BERU (kızdırma bujisi), paultan.org (VGT ilkesi), AutoHints, Millet ve ark. 2003 (kurum yanma sıcaklıkları),
  Stellantis basın (FAP), Rhodia/DEER 2003, Fry's Garage. `dersler.json` → `kaynaklar`.
- Eğriler (3): auto-data.net, eduscol BTS AVA 2012 sınavı (DW10BTED4 değişken kanatlı turbo: 100 kW @ 4000, 2,3 bar mutlak), km77.
- İşlemler (37): triger 7 (Haynes, replace-timing-belt, Planète Citroën DW10BTED4 rehberi, Sealey/Gates alet talimatları, NTN-SNR,
  French Car Forum), yağ 13 (407 el kitabı, Autodoc, Comma, TotalEnergies, Motul, cararac, auto-abc, Haynes, HSE, GEM), yakıt 17
  (Norauto 407 2.0 HDi 136 rehberi, 407 kullanım kılavuzu, Citroën C5 ve Peugeot 508 kılavuzları, MAHLE, Delphi, USU, km77, Autodoc,
  idgarages, Haynes, forumlar). Bazı kaynaklar başka PSA araçlarına ait; kaynak adında ve metinde yazıyor.

## Görsellerin yerleri
- `docs/medya/vites_{tablo,ic,dikey}.jpg` — şanzıman içi, 8 vites.
- `docs/medya/ders_{dortzaman,commonrail,vgt,fap}_<n>.jpg`, `ders_dikey.jpg` — her ders adımı (30).
- `docs/medya/devir_{800,2000,4000,dikey}.jpg`, `egriler.jpg`, `egriler_tablo.jpg` — devir ve eğriler.
- `docs/medya/islem_{triger,yag,yakitfiltre}_<n>.jpg` ve `_dikey.jpg` — işlem rehberleri.

## Yarım kalanlar ve neden
- **YB pompası ve triger kayışı:** triger işleminin kaynakları DW10BTED4'te kayışın YB pompasını çevirmediğini ve pompa pimi
  olmadığını söylüyor; modelde pompa dişlisi kayış yolunda, makara sırası da farklı. Kayış yolunu değiştirmek bütün triger
  parçalarını ve akışları etkilediği için bu gece yapılmadı; işlem rehberi pompa dişlisini "temsili" diye belirtiyor ve soluk gösteriyor.
- **Kaynaksız sayılar:** yukarıda listelenen torklar, elcik basma sayısı, marş süresi, yağ çubuğu iki çizgi arası litre.
- **Küçük veri çelişkileri** (bu gece değiştirilmedi): rail basıncı parts.json ybpompa notu ve haritada "1600 bar", ders ve işlemde
  "1650 bar" (km77); sıkıştırma oranı derste 18:1 (PSA belgesi), eduscol kaynağında 17,6:1 (mymotorlist 17,6–18).
- **Dikey ekranda alt çubuk** üç satır oldu (Devir ve Eğriler eklendi; durum yazısı ayrı satırda). Taşma yok.
- Ders ve şanzıman görselleri birleştirmeden önce çekildi (alt çubukta Devir görünmüyor); bu gecenin görsellerinin başlığında
  "v5.0" yazıyor (sürüm yazısı en sonda değişti). İçerik aynı.
- Dersler sırasında dikey ekranda Rehber paneli ekranın yarısını kaplıyor, 3D alan küçük.

## Senin bakman gerekenler
1. **Canlı sayfa:** https://torzilla0.github.io/407digitaltwin/ — tablette dene:
   - Şanzımana dokun → İçini göster → P R N D 1–4 → "Otomatik geçişi göster".
   - Rehber → Dersler → "4 zamanlı çevrim" ve "Değişken kanatlı turbo" (Otomatik oynat).
   - Alt çubukta Devir'i kaydır, Çalıştır'a bas; Eğriler'i aç, grafiğe dokun.
   - Rehber → İşlemler → "Triger seti ve su pompası değişimi" adım adım (ayar pimi işaretleri, iki tur kontrolü).
2. **İşlem rehberleri bilgi amaçlıdır.** Tork değerlerini ve yağ miktarını kendi servis kılavuzunla karşılaştır; "kaynak bulunamadı"
   yazanlar için servis belgesi varsa söyle, eklenir.
3. **Triger kayışı yolu:** servis kılavuzunda ya da sağdan (triger tarafı) bir fotoğrafta YB pompasının kayışla dönüp dönmediğine
   bakılabilirse model düzeltilir.
4. **4HP20 vites tablosu:** iç bağlantı türetildi (oranlar kaynaklarla birebir); ZF belgesi bulursan doğrulanır.
5. Önceki geceden kalanlar hâlâ açık: kaput kapalıyken motorun üstündeki parçaların taşması, motor beyninin yeri, OPR, gerçek
   tablette akıcılık ölçümü (ROADMAP "Kalan işler").
