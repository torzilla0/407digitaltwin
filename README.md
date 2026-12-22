# 407digitaltwin

> Yol haritası ve kullanıcının verdiği kararlar: [ROADMAP.md](ROADMAP.md)

> Başka bir yapay zekâya/geliştiriciye devretmek için: [AI_DEVIR.md](AI_DEVIR.md) (mimari, kurallar, kalan işler, hazır prompt).

Peugeot 407 2.0 HDi (2005, sedan, 4 ileri otomatik) için tarayıcıda çalışan 3D motor atlası.
Motor: **DW10BTED4 · RHR** · 1997 cm³ · 16 supap · common rail · değişken geometrili turbo · FAP.

Açınca kaputun önünde duruyormuş gibi motora bakarsın. Parmağınla etrafında dönersin, bir parçaya
dokunursun: o parça öne çıkar, gerisi X-ray gibi saydamlaşır. Panelde orijinal PSA parça numarası,
ölçüsü, güven etiketi ve parçanın katalog çizimi görünür.

**Canlı sayfa:** https://torzilla0.github.io/407digitaltwin/

Ne yapıldı, sırada ne var: [YAPILANLAR_VE_YAPILACAKLAR.md](YAPILANLAR_VE_YAPILACAKLAR.md)

## Neler var (v4.1 · 135 parça)

| Sistem | Parçalar |
|---|---|
| Motor gövdesi | blok, ana yatak kepleri, karter, silindir kapağı, conta, eksantrik yatağı, üst kapak, HDi plastik kapak |
| Krank mekanizması | krank mili, pistonlar, segmanlar, biyeller, krank dişlisi, sensör hedefi, kasnak, tahrik plakası |
| Supap mekanizması | eksantrik milleri, 16 supap, yaylar, parmak külbütörler, hidrolik iticiler, eksantrikler arası zincir |
| Triger | kayış, eksantrik dişlisi, gergi, avara, yakıt pompası dişlisi, triger kapakları |
| Hava ve turbo | GT1749V turbo, yağ boruları, hava filtresi kutusu, debimetre, intercooler, hortumlar, hava kelebeği |
| Egzoz ve FAP | manifold, ısı kalkanı, ön katalizör, katalizör + FAP, fark basınç sensörü, arka susturucu |
| EGR | EGR valfi, EGR soğutucusu, vakum elektrovalfleri |
| Yakıt sistemi | yüksek basınç pompası, common rail, enjektörler, borular, filtre, depo + katkı deposu, motor beyni |
| Soğutma | su pompası, radyatör, fan, genleşme kabı, su çıkış gövdesi + termostat, hortumlar |
| Yağlama | yağ pompası + zinciri, filtre gövdesi, yağ çubuğu, piston yağ fıskiyeleri |
| Aksesuar kayışı | alternatör, klima kompresörü, 6PK kayış, gergi |
| Elektrik | marş motoru, akü, kızdırma bujileri |
| Şanzıman ve aktarma | ZF 4HP20 otomatik şanzıman, şanzıman beyni, yağ soğutucusu, aks milleri, motor takozları, tork kolu |
| Ön takım ve fren | lastik ve jant (16″), göbek ve rulman, porya ve salıncak pimi, alt salıncaklar, rotiller, amortisör, yay, viraj demiri, fren diski, kaliper |
| Direksiyon | elektro-hidrolik direksiyon kutusu, rot kolları, elektrikli pompa (GEP), borular, ara mil |
| Fren hidroliği | servo, ana merkez, hidrolik deposu, vakum pompası, ABS bloğu, fren boruları |
| Arka takım | jant ve lastik, göbek, porya, disk, el frenli kaliper, kollar, travers, viraj demiri, yay, amortisör, el freni |
| Klima ve kalorifer | kondenser, klima boruları, genleşme valfi, ısıtıcı ünitesi, kabin fanı, polen filtresi, kalorifer peteği ve hortumları |
| Kaporta | açık kaput, tamponlar, çamurluklar, kapılar, tavan, camlar, farlar, gövde iskeleti (yarı saydam, gizlenebilir) |
| Cıvatalar | silindir kapağı, ana yatak ve biyel cıvataları |

Düğmeler: **Direksiyon** (tekerlekleri çevir), **Kaporta** (göster/gizle), **X-ray** (odak dışını saydamlaştır), **Patlat** (sök), **Çalıştır** (pistonlar, biyeller,
supaplar ve kamlar 30 dev/dk'da döner), **Parçalar** (ad ya da PSA no ile ara), **Renkler** (sisteme göre boya).

## Yerelde çalıştırma

```bash
python3 -m http.server 8000
# tarayıcıda http://localhost:8000
```

Derleme yok: `index.html` + `app.js` + `builders.js` + `parts.json` + `img/`. three.js 0.170.0 jsDelivr'dan yüklenir.

## Nasıl yapıldı (pipeline)

1. **Katalog** — `tools/ccb.py` ve `tools/crawl.py`, catcar.info'daki PSA parça kataloğundan
   "407 · 4 kapı sedan · 2.0 HDi 138 FAP" motor gruplarının çizimlerini ve parça listelerini indirir
   → `data/catcar/<grup>/<çizim>.json` (motor, şanzıman, aks, direksiyon, elektrik ve klima grupları).
2. **Parça ağacı** — `tools/make_parts.py` hangi parçanın hangi çizimde, hangi numarayla geçtiğini,
   ölçüsünü, notunu ve güven etiketini yazar → `parts.json`, kullanılan çizimleri `img/` altına koyar.
3. **Şekiller** — `builders.js` her parçayı kodla üretir (Roadster Atlas yaklaşımı): profil çizip
   uzatma, döndürme (lathe), boru güzergâhı, salyangoz (volute), dişli. Ölçek bilinen sabitlerden gelir.
4. **Görüntüleyici** — `app.js`: sahne, dokunarak seçme, X-ray, patlatma, krank/supap kinematiği.
5. **Test** — `tools/shoot2.py` headless Chromium'da açıp ekran görüntüsü alır.

### Ölçek sabitleri

Çap 85 · strok 88 · silindir aralığı 93 · biyel 145 · silindir kapağı 134 mm. Katalog satırlarındaki
ölçüler (ör. "M12×1,5 – 126 mm", "Ø62 × 70, 21 diş") olduğu gibi kullanıldı.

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

Ayrıntılı liste: [YAPILANLAR_VE_YAPILACAKLAR.md](YAPILANLAR_VE_YAPILACAKLAR.md). Kısaca: motor bölmesi fotoğraflarıyla
konum doğrulama, soğutma/yağlama/şanzıman, araç gövdesi, OBDKayit verisini atlasa bağlama.

## Kaynaklar

- Parça adları, numaraları ve çizimler: PSA (Stellantis) parça kataloğu, catcar.info üzerinden.
  Çizimler PSA'ya aittir; bu proje kişisel ve eğitim amaçlıdır.
- Çap/strok: mymotorlist.com · biyel boyu ve silindir aralığı: PSA DW10 eğitim dokümanı ·
  silindir kapağı yüksekliği: Revue Technique DW10BTED4 · turbo numarası: winparts.co.uk, opisto.fr
