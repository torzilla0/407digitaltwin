# 407digitaltwin · Peugeot 407 2.0 HDi 3D atlası

![Demo](docs/medya/demo.gif)

▶ Videonun tamamı: [docs/medya/demo.mp4](docs/medya/demo.mp4)

## 👉 Canlı sayfa: **[torzilla0.github.io/407digitaltwin](https://torzilla0.github.io/407digitaltwin/)**

Kurulum yok; tablette, telefonda ve bilgisayarda tarayıcıda açılır.

Peugeot 407 2.0 HDi (2005, sedan, 4 ileri otomatik) için tarayıcıda çalışan 3D motor ve araç atlası.
Motor: **DW10BTED4 · RHR** · 1997 cm³ · 16 supap · common rail · değişken geometrili turbo · FAP.

Açınca kaputun önünde duruyormuş gibi motora bakarsın. Parmağınla etrafında dönersin, bir parçaya dokunursun: o parça
öne çıkar, gerisi X-ray gibi saydamlaşır. Panelde orijinal PSA parça numarası, ölçüsü, güven etiketi ve parçanın katalog
çizimi görünür; çizimde parçanın yeri halkayla işaretlidir.

**v6.0 · 170 parça · 22 sistem.** Bütün parçalar kodla üretildi; parça numaraları PSA kataloğundan, uydurma numara yok.
v6.0'da yeni: aracın gerçek fotoğraflarına göre düzeltilen motor bölmesi (Y emme manifoldu, akü ve beyin kutuları, hava giriş kanalı, sağ öndeki direksiyon pompası), giriş ekranı, sol menü ve sade arayüz. v5.1: şanzımanın içi, dersler, devir ve motor eğrileri, işlem rehberleri.

Belgeler: [Yapılanlar ve yapılacaklar](YAPILANLAR_VE_YAPILACAKLAR.md) · [Yol haritası](ROADMAP.md) ·
[AI'a devir (mimari, kurallar)](AI_DEVIR.md) · Gece raporları: [1](docs/gece_raporu.md) · [2](docs/gece_raporu_2.md)

## Ekran görüntüleri

| | |
|---|---|
| ![Kaporta: kapılar, bagaj ve kaput açık](docs/medya/kaporta_acik.jpg) | ![X-ray odak: turbo, PSA numaraları ve çizimde çağrı halkası](docs/medya/ekran_xray.jpg) |
| **Kaporta** · kapılar, bagaj ve kaput açılır | **X-ray + bilgi paneli** · PSA numarası, çizimde halkalı çağrı no |
| ![Patlatma: motor gövdesi sökülmüş](docs/medya/ekran_patlatma.jpg) | ![Yedi akış: hava, egzoz, yakıt, su, yağ, fren, klima](docs/medya/ekran_akis.jpg) |
| **Patlatma** · motor gövdesi parçalarına ayrılmış, sistem kartıyla | **Akışlar** · 7 akış Çalıştır'da birlikte |
| ![Sistem akış haritası](docs/medya/harita_yatay.jpg) | ![Belirti rehberi](docs/medya/rehber_belirti.jpg) |
| **Harita** · 88 kutu, 10 akış türü, 3D ile iki yönlü bağlantı | **Rehber** · belirti → olası parçalar, kontrol sırası |
| ![Şanzımanın içi: planet setleri, debriyaj ve fren paketleri](docs/medya/vites_ic.jpg) | ![Ders: 4 zamanlı çevrim, kesit ve p-V diyagramı](docs/medya/ders_dortzaman_3.jpg) |
| **Şanzıman içi** · ZF 4HP20, P R N D 1–4, kapalı elemanlar yeşil | **Dersler** · 4 zamanlı çevrim (kesit + p-V), common rail, VGT, FAP |
| ![İşlem rehberi: triger seti, ayar pimlerinin yerleri](docs/medya/islem_triger_1.jpg) | ![Motor eğrileri ve devir kaydırıcısı](docs/medya/devir_2000.jpg) |
| **İşlemler** · triger seti, yağ ve filtreler, yakıt filtresi; adım adım | **Devir + Eğriler** · 800–4500 dev/dk, tork, güç, turbo basıncı |

**Gerçek araçla karşılaştırma** (solda aracın kendi fotoğrafı, sağda aynı bakış açısından model):

![Fotoğraf ve model yan yana](docs/arac_foto/karsilastirma_yanyana.jpg)

## Özellikler

- **Giriş ekranı** — ilk açılışta, model arkada kurulurken (ilerleme çubuğuyla) beş başlangıç: Motoru keşfet, Nasıl çalışır,
  Sistem haritası, Arıza ve bakım rehberi, Adım adım işlemler. "Bir daha gösterme" hatırlanır; başlığa dokununca yeniden açılır.
- **Sol menü (☰)** — kategori → sistem → parça ağacı, arama; her satırda göz simgesiyle gizle/göster. Bilgi panelinde "Sadece bunu göster", "Gizle", "Tümünü göster".
- **X-ray odak** — dokunduğun parça opak kalır, gerisi saydamlaşır. Menüde bir sisteme dokununca o sistem öne çıkar.
- **Dokun-bilgi** — PSA parça numaraları (Türkçe ad + katalogdaki özgün ad), ölçü, not, kaynak ve katalog çizimi.
  Çizimde parçanın **çağrı numarası halkayla** işaretlenir (OCR + elle düzeltme).
- **Güven etiketleri** — her parçada **Doğrulanmış / Yaklaşık / Temsili**; aracın kendisinde görülenlerde "Araçta" notu.
  Şu an 24 Doğrulanmış, 37 Yaklaşık, 106 Temsili; 17 parçada "Araçta" notu.
- **Patlat** — kaydırıcıyla parçalar yönlerine doğru ayrılır.
- **Çalıştır** — krank, pistonlar, biyeller, eksantrikler ve supaplar gerçek kinematikle hareket eder; kayışlar, kasnaklar
  ve fan da döner. Hız **Devir** kaydırıcısıyla orantılıdır (gerçeğin 1/25'i; 800 dev/dk → 32 dev/dk). Durum satırında krank
  açısı, 1. silindirin zamanı ve gösterim hızı yazar.
- **Devir + Eğriler** — alt çubukta 800–4500 dev/dk; yalnız Çalıştır açıkken (ya da ders oynarken) görünür. Akışlar ve turbo kanatları devirle değişir. "Eğriler" kartı: tork, güç,
  yaklaşık turbo basıncı ve yakıt miktarı; o anki devirde işaret, grafiğe dokununca devir oraya gelir (136 hp @ 4000,
  320 Nm @ 2000 kaynaklı; ara noktalar yaklaşık).
- **Akışlar (7)** — hava, egzoz, yakıt, soğutma suyu, yağ, fren hidroliği, klima gazı: parçaların içinden geçen
  akan çizgiler; çiple aç/kapa. Varsayılan yavaş (saniyede ≈ 6–12 cm), Çalıştır'da 2 kat ve devirle hızlanır.
- **Sistem kartları + Tur** — "Bu ne işe yarar?" anlatımı; Tur, sistemin parçalarını sırayla gösterir.
- **Vites** (P R N D 1 2 3 4) — yalnız şanzıman ve aktarma parçalarına (konvertör, akslar, vites kolu ve konsolu) bakarken
  alt çubukta görünür; kabindeki kolu ve şanzımandaki seçici kolu birlikte oynatır. (Direksiyon kaydırıcısı kaldırıldı.)
- **Şanzımanın içi (ZF 4HP20)** — şanzımana dokun → "İçini göster": tork konvertörü, yağ pompası, iki planet seti, B/E
  debriyajları, C/D/F frenleri, valf gövdesi, ara dişli ve diferansiyel. Her viteste elemanlar doğru oranla döner, kapalı
  debriyaj ve frenler yeşil yanar; oran ve vites tablosu panelde. "Otomatik geçişi göster": 1 → 2 → 3 → 4, her geçiş anlatılır.
- **Kaporta** — ölçü tablosuna göre kurulmuş 407 gövdesi (gümüş metalik, amblemsiz; varsayılan gizli).
  **Kapılar, bagaj ve kaput açılır**: parçaya ikinci dokunuş ya da paneldeki düğme; altta "Kapıları aç".
- **Kabin mekaniği** — direksiyon kolonu ve simidi, pedallar, vites konsolu, travers, gösterge kümesi, orta konsol.
- **Elektrik tesisatı** — akü kabloları, motor/ön/kabin/arka demetleri, BSM, BSI, bagaj sigorta kutusu.
  Sigorta kutusuna dokununca **sigorta haritası**; motor beyni, fan, akü, marş gibi parçalarda sigorta/röle/beyin bilgisi
  ve kablo dalının vurgusu (güzergâh temsili).
- **📏 Ölç** — arayüzden kaldırıldı; adres `?olc=1` ile açılır: iki noktaya dokun, mesafe mm olarak.
- **Harita** — motorun nasıl çalıştığını anlatan büyük akış haritası: 88 kutu, 110 ok, 10 akış türü. Kutuya dokun →
  "3D'de göster"; bilgi panelinde "Haritada göster". Çalıştır'da oklar akar.
- **Rehber** — 14 belirti (ör. "Turbo basmıyor"): olası parçalar 3D'de sırayla parlar, neden ve basitten zora kontrol sırası.
  **Bakım modu**: 12 bakım kalemi aralık ve kaynakla, parçalar yeşil. Bilgi amaçlıdır, tavsiye değildir.
  - **Dersler** sekmesi: "Nasıl çalışır?" — 4 zamanlı çevrim (1. silindir kesitte, p-V diyagramı), common rail enjeksiyon
    (pilot/ana/son enjeksiyon çizelgesi), değişken kanatlı turbo (kanatlar 3D'de açılıp kapanır), FAP rejenerasyonu. 30 adım.
  - **İşlemler** sekmesi: adım adım triger seti + su pompası (16 adım), yağ + yağ filtresi + hava filtresi (15), yakıt filtresi
    + elcikle hava basma (13). Sökülen parçalar 3D'de kalkar, geri adımda yerine döner; ayar pimleri gibi noktalar işaretli;
    tork değerleri kaynaklı (bulunamayanlar "kaynak bulunamadı"). Bilgi amaçlıdır; servis kılavuzuna bakın.
- **📷 Fotoğraf** — arayüzden kaldırıldı; adres `?foto=1` ile açılır: aracın motor bölmesi fotoğrafı modelin üstüne biner.
- **Üst çubuk** — ☰ Menü (ad ya da PSA no ile arama), Harita, Rehber, **Görünüm** (göz simgesi: X-ray, sistem renkleri,
  kaporta), **⟲ Görünümü sıfırla** (başlangıç kamerası), ?.
- **Alt çubuk** — ▾ ile gizlenir, köşedeki küçük simgeyle geri açılır (seçim hatırlanır); dikey ekranda bilgi paneli ya da
  Rehber açılınca kendiliğinden katlanır. Giriş ekranını atlamak için adres `?giris=0`.

## Sistemler ve parçalar (167 parça, 22 sistem)

| Sistem | Adet | Parçalar |
|---|---|---|
| Motor gövdesi | 8 | blok, ana yatak kepleri, karter, silindir kapağı, conta, eksantrik yatağı, üst kapak (emme odası), HDi plastik kapak |
| Krank mekanizması | 8 | krank mili, pistonlar, segmanlar, biyeller, krank dişlisi, sensör hedefi, kasnak, tahrik plakası |
| Supap mekanizması | 7 | eksantrik milleri, emme ve egzoz supapları (16), yaylar, parmak külbütörler, hidrolik iticiler, eksantrikler arası zincir |
| Triger | 6 | kayış, eksantrik dişlisi, gergi, avara, yakıt pompası dişlisi, triger kapakları |
| Soğutma | 7 | su pompası, radyatör, fan, genleşme kabı, su çıkış gövdesi + termostat, hortumlar, **radyatör üst örtüsü** |
| Hava ve turbo | 8 | GT1749V turbo, yağ boruları, hava filtresi kutusu, debimetre, emiş hortumu, intercooler, basınç hortumları, hava kelebeği |
| Egzoz ve FAP | 6 | manifold, ısı kalkanı, ön katalizör, katalizör + FAP, fark basınç sensörü, arka susturucu |
| EGR | 3 | EGR valfi, EGR soğutucusu, vakum elektrovalfleri |
| Yakıt sistemi | 9 | yüksek basınç pompası, common rail, enjektörler, YB boruları, dönüş hattı, filtre, yakıt hatları, depo + katkı deposu, motor beyni |
| Yağlama | 4 | yağ pompası + zinciri, filtre gövdesi, yağ çubuğu, piston yağ fıskiyeleri |
| Aksesuar kayışı | 4 | alternatör, klima kompresörü, 6PK kayış, gergi |
| Elektrik | 4 | marş motoru, akü, kızdırma bujileri, **cam suyu deposu** |
| Şanzıman ve aktarma | 16 | ZF 4HP20 otomatik şanzıman, şanzıman beyni, yağ soğutucusu, aks milleri, sağ/sol takoz, tork kolu, vites seçici kolu; **içi:** tork konvertörü, yağ pompası, planet setleri, B/E debriyajları, C/D/F frenleri, valf gövdesi, çıkış dişlisi ve ara mil, diferansiyel |
| Ön takım ve fren | 13 | lastik, jant, fren diski, kaliper, göbek, porya, alt salıncaklar, rotiller, amortisör, yay, viraj demiri, **üst salıncaklar**, **ön aks şasisi** |
| Direksiyon | 5 | direksiyon kutusu, rot kolları, elektro-hidrolik pompa (GEP), borular, ara mil |
| Fren hidroliği | 7 | servo, ana merkez, hidrolik deposu, vakum pompası, vakum hortumu, ABS bloğu, fren boruları |
| Arka takım | 12 | lastik, jant, göbek, porya, disk, el frenli kaliper, kollar, travers, viraj demiri, yay, amortisör, el freni |
| Klima ve kalorifer | 8 | kondenser, klima boruları, genleşme valfi, ısıtıcı ünitesi, kabin fanı, polen filtresi, kalorifer peteği ve hortumları |
| Elektrik tesisatı | 8 | akü kabloları, BSM, motor demeti, ön demet, BSI, kabin demeti, arka demet, bagaj sigorta kutusu |
| Kabin mekaniği | 11 | direksiyon kolonu, simit + hava yastığı, pedal braketi, fren ve gaz pedalı, vites konsolu, vites kolu, vites kablosu, kabin traversi, gösterge kümesi, orta konsol |
| Kaporta | 10 | kaput, ön tampon ve ızgara, çamurluklar, sol/sağ kapılar, tavan ve direkler, camlar, bagaj kapağı, farlar ve stoplar, gövde iskeleti |
| Cıvatalar | 3 | silindir kapağı, ana yatak ve biyel cıvataları |

## Nasıl yapıldı

1. **Katalog verisi** — `tools/ccb.py` ve `tools/crawl.py`, catcar.info'daki PSA parça kataloğundan "407 · 4 kapı sedan ·
   2.0 HDi 138 FAP" gruplarının çizimlerini ve parça satırlarını indirir (`data/catcar/`). Varyant seçimi: 4 ileri otomatik
   (BVA4), Siemens enjeksiyon, sol direksiyon, FAP'lı, OPR 10311–10555.
2. **Parça ağacı** — `tools/make_parts.py` her parçanın çizimini, numaralarını, Türkçe adını (`tools/ceviri.json`), ölçüsünü,
   güven etiketini ve çizimdeki çağrı konumunu (`tools/ocr_cagri.py` + `tools/cagrilar.json`) yazar → `parts.json`, `img/`.
3. **Prosedürel modelleme** — `builders/` altında her sistemin parçaları kodla çizilir: profil uzatma, döndürme, boru
   güzergâhı, turbo salyangozu, dişli ve kayış yolu, kaporta için 30 istasyonlu kesit tarama. Ölçek bilinen sabitlerden gelir.
4. **Görüntüleyici** — `app.js` (sahne, seçim, X-ray, patlatma, kinematik) + ayrı eklenti modülleri (`kapilar.js`, `cagri.js`,
   `elektrik.js`, `olcum.js`, `foto.js`, `harita.js`, `rehber.js`, `akis.js`, `vites.js`, `dersler.js`, `devir.js`,
   `islemler.js`), hepsi kancalarla bağlanır. Şanzıman oranları planet diş sayılarından (Willis denklemi) hesaplanır ve
   `tools/vites_test.mjs` ile sayısal olarak sınanır.
5. **Paralel ajanlar + kontrol kapısı** — işler 3 yapay zekâ ajanına bölünüp ayrı kopyalarda yapıldı, sonra birleştirildi.
   Her birleştirmeden sonra `tools/check.py`: her parça hatasız oluşuyor mu (NaN, istisna), sayfa ve 21 etkileşim konsol
   hatası üretiyor mu, 8 mm vokselle yeni çakışma var mı, çizim çağrısı bütçesi aşıldı mı.
6. **Performans** — `birlestir.js` her parçanın hareketsiz meshlerini köşe renkli birkaç mesh'e indirir:
   kaput önünde **953 → 270 çizim çağrısı**, kare süresi (yazılım GPU'sunda) ≈ 4 → 1,3 ms. v5.1'de yeni hareketli parçalarla
   295 (bütçe 400).
7. **Fotoğrafla doğrulama** — aracın motor bölmesi fotoğrafıyla kamera eşleştirildi (7 yer işareti), parçaların yeri
   düzeltildi, güven etiketleri yükseltildi.

## Yerelde çalıştırma

```bash
python3 -m http.server 8000
# tarayıcıda http://localhost:8000
```

Derleme yok: `index.html` + `app.js` + modüller (`*.js`) + `builders/` + `parts.json` + `harita.json` + `rehber.json` +
`sigortalar.json` + `vites.json` + `dersler.json` + `devir.json` + `islemler.json` + `img/` + `docs/arac_foto/motor_bolmesi_on_ust.jpg` (📷 Fotoğraf). three.js 0.170.0 jsDelivr'dan yüklenir. Kontrol: `python3 tools/check.py` (ayrıntı: [AI_DEVIR.md](AI_DEVIR.md)).

### Ölçek sabitleri

Çap 85 · strok 88 · silindir aralığı 93 · biyel 145 · silindir kapağı 134 mm. Katalog satırlarındaki
ölçüler (ör. "M12×1,5 – 126 mm", "Ø62 × 70, 21 diş") olduğu gibi kullanıldı. Araç: 4676 × 1811 × 1447 mm, aks 2725 mm.

### Koordinatlar

Birim metre. Motor çerçevesi: orijin krank ekseni ortası, **+X** krank boyunca şanzıman tarafına
(1. silindir bu uçta, PSA numaralandırması), **+Y** yukarı, **+Z** aracın önüne (emme önde, egzoz arkada).
Araç çerçevesi: orijin zeminde ön aks ortası; motor krank ekseni zeminden ~42 cm, aksın ~16 cm önünde (tahmini; sağ aks mili karterin arkasından geçebilsin diye).

### Güven etiketleri

- **Doğrulanmış** — ölçü ya da numara katalogdan / dokümandan
- **Yaklaşık** — ölçü bilinen sabitlerden türetildi
- **Temsili** — şekil ya da konum çizimden yorumlandı, ölçü yok

Üretim tarihi (OPR) bilinmiyor. Katalogda 4 ileri otomatik en geç OPR 10555'e kadar var; motor beyni 13.10.2004 tarihli. Bu yüzden OPR 10311–10555 varsayıldı. Tarihe göre değişen parçalarda iki numara da listelenir.
4 ileri otomatik araçların enjeksiyon parçaları katalogda Siemens sürümüyle aynı çıktığı için Siemens seçildi.

## Sırada

Ayrıntılı liste: [YAPILANLAR_VE_YAPILACAKLAR.md](YAPILANLAR_VE_YAPILACAKLAR.md). Kısaca: kaput kapalıyken motorun üstündeki
birkaç parçanın kaputtan taşması (motor yüksekliği), motor beyninin ve intercooler hortumunun yeri, ikinci açıdan
fotoğraflar, üretim numarası (OPR), gerçek tablette akıcılık ölçümü.

## Kaynaklar ve telif

- Parça adları, numaraları ve çizimler: PSA (Stellantis) parça kataloğu, catcar.info üzerinden.
  **Çizimler PSA'ya aittir; bu proje kişisel ve eğitim amaçlıdır.** Ticari kullanım yok.
- Çap/strok: mymotorlist.com · biyel boyu ve silindir aralığı: PSA DW10 eğitim dokümanı ·
  silindir kapağı yüksekliği: Revue Technique DW10BTED4 · turbo numarası: winparts.co.uk, opisto.fr ·
  araç ölçüleri: cararac.com.
- Sigorta tabloları: [docs/elektrik_kaynaklar.md](docs/elektrik_kaynaklar.md) · belirti ve bakım kaynakları (33):
  `rehber.json` · kaporta ölçüleri: [docs/kaporta_olculer.md](docs/kaporta_olculer.md).
- Şanzıman oranları ve vites tablosu: `vites.json` · ders değerleri (sıkıştırma oranı, rail basıncı, FAP sıcaklıkları): `dersler.json` ·
  motor eğrileri: `devir.json` · işlem rehberleri (37 kaynak; torklar ve yağ miktarı): `islemler.json`. Her dosyada `kaynaklar` alanı.
- Kaporta yayımlanmış ölçülerden kodla kuruldu; fotoğraf ya da ölçü çizimi kopyalanmadı, amblem yok.
- `docs/arac_foto/` altındaki motor bölmesi fotoğrafı aracın sahibinin izniyle repoda (EXIF temizlendi).
