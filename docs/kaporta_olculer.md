# Kaporta ölçü tablosu (Faz 1.0–1.4)

Peugeot 407 sedan, ilk kasa (2004–2008). Bu tablo `builders/kaporta.js` içindeki `G_T` tablolarının kaynağıdır.
Gövde bu değerlerden kesit taramasıyla (loft) kurulur. Görseller repoya konmadı; yalnız ölçü alındı.

## Koordinatlar
- **Araç çerçevesi**, metre. Orijin zeminde, ön aks ortasında. **+Z** öne, **+Y** yukarı, **+X** sola (sürücü tarafı).
- Ön uç z = +1,029; arka uç z = −3,647; arka aks z = −2,725.
- Motor çerçevesine geçiş: `G_OFF = (0,08; −0,42; −0,16)` eklenir.

## Bilinen resmî ölçüler (sabit)
| Ölçü | Değer |
|---|---|
| Boy / en (aynasız) / yükseklik | 4676 / 1811 / 1447 mm |
| Aks mesafesi / ön çıkıntı / arka çıkıntı | 2725 / 1029 / 922 mm |
| Ön iz / arka iz | 1552–1560 / 1518–1526 mm |
| Lastik | 205/60 R16, çap ≈ 652 mm (teker merkezi 326 mm) |

## Kaynaklar
- **Ç** — Peugeot'nun resmî ölçü çizimi (broşür görseli: yandan, önden, arkadan, üstten; üzerinde 1029 / 2725 / 922 / 4676,
  1447/1455, 1552/1560, 1811, 1518/1526 yazılı). Bulunduğu yer: getoutlines.com "2004 Peugeot 407 Sedan" sayfası, 702 × 405 piksel.
  Kısaltmalar: **Ç-Y** yandan, **Ç-Ö** önden, **Ç-A** arkadan, **Ç-Ü** üstten.
- **TB** — the-blueprints.com Peugeot 407 sedan önizlemesi (makyajlı 2009 kasa). Yalnız cam, kapı ve kol çizgilerinin
  yerini kontrol için. Tampon ve farları farklı olduğu için ölçüde kullanılmadı.
- **GO** — getoutlines.com 2005 çizgi çizimi. Orantıları %3 kadar hatalı çıktı; yalnız çizgilerin sırası için bakıldı.
- **F58** — Wikimedia Commons, "Peugeot 407 SR 2005 (9580385808).jpg": tam yandan (sağ taraf), ilk kasa.
- **F44** — Wikimedia Commons, "Peugeot 407 HDi (front view).jpg": 3/4 önden. Far, hava girişi, sis farı, yarıklar.
- **F45** — Wikimedia Commons, "Peugeot 407 HDi (rear view).jpg": 3/4 arkadan. Stop, bagaj kapağı, tampon şeridi, plaka.

## Nasıl ölçüldü
1. **Ç bir perspektif çizim.** Aks çizgileri arası 252,1 piksel (2725 mm), uçlar arası 421,5 piksel (4676 mm).
   Tek ölçek ikisini birden tutmuyor. Bu yüzden kamera ≈ 33,5 m uzakta kabul edildi:
   - teker düzleminde (yan yüzey) ölçek **92,5 px/m**, araç ortasında (tavan, tampon ucu) **90,1 px/m**;
   - kameranın baktığı nokta z = −1,29 m, kamera yüksekliği 1,82 m (zemin + tavan 1447 mm'den çözüldü).
   - Her ayrıntı kendi derinliğindeki ölçekle metreye çevrildi.
2. **Zemin ve teker:** iki lastiğin alt yayına daire oturtuldu. Merkezler aks çizgilerine 1 piksel içinde denk geldi.
3. **Üst siluet:** her piksel sütununda ilk dolu piksel (kenar yumuşatması hesaba katıldı), 5 piksellik ortanca süzgeç.
4. **Çizgiler** (bel, kapı aralıkları, far, kemer, stop): Ç-Y üstüne 10 cm'lik metrik ızgara çizildi ve okundu; TB ve F58 ile karşılaştırıldı.
5. **Genişlik:** Ç-Ü'de her sütundaki yarı genişlik, en geniş yer 1811 mm'ye ölçeklendi. Kesit eğimi (cam evi içe yatıklığı),
   ayna, hava girişi ve far çizgileri Ç-Ö ve Ç-A ızgaralarından.
6. **Doğrulama:** model aynı sanal kamerayla (x = 34,4 m, y = 1,82 m, z = −1,29) çizildi ve Ç ile üst üste kondu.
   Siluet farkı çoğu yerde 1 piksel (≈ 1 cm), uçlarda en çok 2–3 cm. Karşılaştırma görselleri yalnız çalışma klasöründe.

## 30 istasyon
Sütunlar: **üst** = orta hattaki en yüksek nokta (kaput, cam, tavan, bagaj) · **bel** = yan camın alt kenarı / kapı üstü
(önde çamurluk üstü, arkada bagaj kenarı) · **ray** = tavan rayı ya da A/C direği dış kenarı · **alt** = deri alt kenarı
(tampon, marşpiyel; kemer içinde anlamsız) · **W** = en geniş yarı genişlik · **Wb** = bel hizasında yarı genişlik ·
**Wr** = rayın yarı genişliği. Yükseklikler zeminden, metre.

| z | üst | bel | ray | alt | W | Wb | Wr | Kaynak | Doğruluk |
|---|---|---|---|---|---|---|---|---|---|
| 1,029 | 0,520 | 0,500 | — | 0,310 | 0,260 | 0,240 | — | Ç-Y burun, Ç-Ü uç | ±2 cm (W ±3) |
| 0,868 | 0,718 | 0,715 | — | 0,198 | 0,723 | 0,679 | — | Ç-Y üst siluet ve tampon altı, Ç-Ü | ±1,5 cm |
| 0,707 | 0,778 | 0,775 | — | 0,195 | 0,828 | 0,779 | — | Ç-Y, Ç-Ü | ±1,5 cm |
| 0,545 | 0,824 | 0,816 | — | 0,195 | 0,855 | 0,804 | — | Ç-Y (far üstü), Ç-Ü | ±1,5 cm |
| 0,384 | 0,865 | 0,836 | — | 0,200 | 0,880 | 0,828 | — | Ç-Y far arka ucu, Ç-Ü | ±1,5 cm |
| 0,223 | 0,902 | 0,853 | — | 0,198 | 0,898 | 0,844 | — | Ç-Y kaput, çamurluk üstü | ±2 cm |
| 0,062 | 0,936 | 0,871 | — | 0,192 | 0,905 | 0,850 | — | Ç-Y, Ç-Ö (1811) | ±2 cm |
| −0,100 | 0,957 | 0,889 | — | 0,183 | 0,905 | 0,850 | — | Ç-Y kaput arkası | ±1,5 cm |
| −0,261 | 0,992 | 0,908 | 0,936 | 0,168 | 0,905 | 0,848 | 0,793 | Ç-Y ön cam dibi, Ç-Ö | ±2 cm |
| −0,422 | 1,069 | 0,928 | 0,959 | 0,158 | 0,905 | 0,847 | 0,775 | Ç-Y A direği dibi, ön kapı ön kenarı | ±2 cm |
| −0,583 | 1,146 | 0,945 | 1,078 | 0,157 | 0,905 | 0,847 | 0,754 | Ç-Y ön cam, A direği, ayna | ±1,5 cm |
| −0,745 | 1,216 | 0,957 | 1,176 | 0,156 | 0,905 | 0,847 | 0,733 | Ç-Y, Ç-Ö A direği (±0,78 → 0,70) | ±1,5 cm |
| −0,906 | 1,281 | 0,968 | 1,259 | 0,156 | 0,905 | 0,846 | 0,709 | Ç-Y, Ç-Ö | ±1,5 cm |
| −1,067 | 1,339 | 0,976 | 1,325 | 0,155 | 0,905 | 0,846 | 0,684 | Ç-Y ön cam üstü, Ç-Ü | ±1,5 cm |
| −1,228 | 1,385 | 0,984 | 1,370 | 0,155 | 0,905 | 0,846 | 0,664 | Ç-Y tavan, ön kapı camı üstü | ±1 cm |
| −1,390 | 1,418 | 0,990 | 1,396 | 0,155 | 0,905 | 0,846 | 0,657 | Ç-Y, F58 ön kapı kolu hizası | ±1 cm |
| −1,551 | 1,435 | 0,994 | 1,407 | 0,155 | 0,905 | 0,845 | 0,655 | Ç-Y B direği, Ç-Ö tavan rayı ±0,65 | ±1 cm |
| −1,712 | 1,445 | 0,998 | 1,411 | 0,155 | 0,905 | 0,845 | 0,655 | Ç-Y tavan tepesi | ±1 cm |
| −1,873 | 1,446 | 1,001 | 1,411 | 0,156 | 0,905 | 0,845 | 0,655 | Ç-Y (tavan 1447 resmî) | ±0,5 cm |
| −2,035 | 1,434 | 1,003 | 1,404 | 0,156 | 0,905 | 0,845 | 0,655 | Ç-Y arka kapı camı üstü | ±1 cm |
| −2,196 | 1,412 | 1,006 | 1,392 | 0,157 | 0,905 | 0,844 | 0,658 | Ç-Y, F58 arka kapı kolu hizası | ±1 cm |
| −2,357 | 1,381 | 1,007 | 1,369 | 0,161 | 0,905 | 0,844 | 0,665 | Ç-Y, arka kemer önü | ±1,5 cm |
| −2,518 | 1,341 | 1,008 | 1,329 | 0,180 | 0,905 | 0,844 | 0,679 | Ç-Y arka cam üstü, arka kapı arka kenarı | ±1,5 cm |
| −2,680 | 1,290 | 1,008 | 1,270 | 0,215 | 0,905 | 0,844 | 0,699 | Ç-Y C direği, Ç-A | ±1,5 cm |
| −2,841 | 1,223 | 1,008 | 1,198 | 0,248 | 0,905 | 0,844 | 0,721 | Ç-Y, Ç-A C direği (±0,70) | ±1,5 cm |
| −3,002 | 1,135 | 1,007 | 1,114 | 0,277 | 0,902 | 0,840 | 0,745 | Ç-Y arka cam dibi, Ç-Ü | ±2 cm |
| −3,163 | 1,080 | 1,005 | — | 0,262 | 0,891 | 0,829 | — | Ç-Y bagaj kapağı, Ç-Ü | ±1,5 cm |
| −3,325 | 1,050 | 1,003 | — | 0,267 | 0,871 | 0,810 | — | Ç-Y, Ç-Ü, F45 stop ucu | ±1,5 cm |
| −3,486 | 1,026 | 0,991 | — | 0,304 | 0,816 | 0,758 | — | Ç-Y bagaj dudağı, Ç-Ü | ±2 cm |
| −3,647 | 0,600 | 0,590 | — | 0,460 | 0,440 | 0,410 | — | Ç-Y arka uç, Ç-Ü | ±3 cm |

Notlar:
- Önde ve arkada (|z| uçlara yakın) kesitler hızla daralır; üst ve bel değerleri burada ön/arka yüzün eğimini verir.
- "Alt" değeri teker kemerleri içinde (z ≈ ±0,39 m) kullanılmaz; deri orada kemer dairesiyle kesilir.
- Kesitin yan yüzde en geniş noktası (W) ön bölümde y ≈ 0,46–0,50, kapılarda 0,52, arkada 0,58–0,60 m yüksekliktedir (Ç-Ö, Ç-A).

## Diğer ana ölçüler
| Öğe | Değer (araç çerçevesi) | Kaynak | Doğruluk |
|---|---|---|---|
| Kemer açıklığı | merkez y = 0,335, yarıçap 0,39 (ön z = 0, arka z = −2,725) | Ç-Y kemer üst ve yan kenarları | ±1,5 cm |
| Kapı aralıkları (yan) | ön kapı önü z ≈ −0,42; ön/arka kapı −1,52; arka kapı arkası −2,53 (altta kemere göre kesilir); kapı altı y = 0,285 | Ç-Y, TB, F58 | ±2 cm |
| Kapı kolları | ön z −1,36 / y 0,845; arka z −2,235 / y 0,875 | Ç-Y, TB | ±1,5 cm |
| Alt koruma şeridi | y 0,544–0,566 (iki kapı boyunca) | Ç-Y, TB, F58 | ±1,5 cm |
| B direği (siyah) | bel hizasında z −1,48…−1,665, yukarıda 10 cm geriye yatık | Ç-Y | ±1,5 cm |
| Arka kapı camı arka kenarı | z ≈ −2,45 (üstte yuvarlatılmış) | Ç-Y, F58 | ±2 cm |
| Ön cam kenarları | alt kenar orta z −0,265, köşe −0,415; üst kenar −1,07 | Ç-Y, Ç-Ü | ±2 cm |
| Arka cam kenarları | üst z −2,45; alt kenar −3,025 | Ç-Y, Ç-Ü | ±2 cm |
| Kaput | ön kenar orta z 0,80 (V biçimi, kenarda 0,40); arka kenar −0,215; menteşe ekseni y 0,925, z −0,235; açıklık 48° | Ç-Y, Ç-Ö, F44; menteşe yorum | ±2 cm |
| Ön far | dış ucu çamurluk üstünde z 0,36; alt kenar önde y 0,62–0,65, arkada 0,835; iç ucu |x| ≈ 0,29 | Ç-Y, Ç-Ö, F44 | ±2 cm |
| Hava girişi ("kedi ağzı") | y 0,378–0,568; yarı genişlik altta 0,41, üstte 0,53; yuvarlak köşe; 4 yatay çıta | Ç-Ö, F44 | ±2 cm |
| Üst ızgara yarığı | y 0,691–0,715, |x| ≤ 0,21 | Ç-Ö, F44 | ±1,5 cm |
| Sis farları | |x| 0,762, y 0,42, çap ≈ 8 cm; koyu cep 15 × 10 cm | Ç-Ö, F44 | ±1,5 cm |
| Tampon yan yarıkları | y ≈ 0,55, |x| 0,585'ten köşeye | Ç-Ö, F44 | ±2 cm |
| Ön plaka yeri | 0,52 × 0,11 m, y 0,25–0,36 | Ç-Ö (AB plakası ölçüsü) | ±2 cm |
| Arka plaka yeri | 0,53 × 0,12 m, y 0,44–0,56 (tamponda) | Ç-A, F45 | ±2 cm |
| Stop lambaları | yanda uç z ≈ −3,27, üst y 0,988, alt kenar arkaya doğru 0,82'ye iner; iç kenar |x| 0,50 | Ç-Y, Ç-A, F45 | ±2 cm |
| Bagaj kapağı | ön kenar arka cam dibinde; alt kenar y 0,762; stoplar arasında |x| ≤ 0,50 | Ç-A, F45 | ±2 cm |
| Arka tampon | üst kenar y 0,735, koyu şerit y 0,605–0,635 (köşeleri sarar) | Ç-A, F45 | ±2 cm |
| Dikiz aynası | ayak z −0,56, gövde dış ucu |x| ≈ 1,05, y ≈ 0,96–1,07 | Ç-Ö | ±2 cm |
| Yakıt kapağı | sağ arka çamurluk, z −2,86, y 0,835, 17 × 13 cm | F58 | ±3 cm |

## Bilinen eksikler
- Kesitler sabit z düzlemlerinde; ön ve arka yüzde kesit başına tek genişlik kullanıldığından tampon köşeleri biraz yuvarlak.
- Çamurluk üstü ve omuz çizgisi yumuşak; gerçek araçtaki keskin omuz kırımı tam verilmedi.
- Fotoğraflar başka 407'lere ait. Kullanıcının kendi fotoğrafları gelince (Faz F) aynı yöntemle tekrar kontrol edilecek.


## Kontrol (gece D2)
Komut: `node tools/kaporta_kontrol.mjs`. Model gerçekten kurulur (BUILD, kapılar/bagaj/kaput kapalı) ve ekrana çizilen üçgenler
30 istasyonun z düzleminde kesilir; tablo fonksiyonları değil, geometri ölçülür. Her istasyonda 5 ölçü: orta hatta üst (`üst`),
yan camın alt kenarı (`bel`), kapı/marşpiyel altı (`alt`), en geniş yarı genişlik (`W`), bel hizasında yarı genişlik (`Wb`).

**Sonuç: 30/30 istasyon, 97/97 ölçü ±2 cm içinde; en büyük fark 1,4 cm.** Büyük sapma olmadığı için şekil değiştirilmedi
(bu dalgada yalnız omuz noktası W'nin 2,2 cm içine alındı; önceki sürümde kesit eğrisi W'yi 0,9 cm aşıyordu).
- `bel` her istasyonda +1,2 cm: ölçülen, camın görünen alt kenarı. Cam, kapı sacının üst kenarındaki contanın 12 mm üstünden
  başlar (bilerek); sacın kenarı tablodaki değerde.
- `Wb` arka kapıda +1,1…+1,4 cm: bel hizasının 1,5 cm altında ölçülür, gövde yanı orada hâlâ dışa açılır. Tolerans içinde.
- Ön uç (`z 1,029*`): orta hatta deri yok (hava girişi deliği), üst karşılaştırılmaz.

### Kesit karşılaştırması (model − tablo, cm; hedef ±2 cm)

| z | üst | Δ | bel | Δ | alt | Δ | W | Δ | Wb | Δ | ±2 cm |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1,029* | 0,376 | — | — | — | — | — | 0,296 | -0,0 | — | — | ✔ |
| 0,868 | 0,718 | -0,0 | — | — | 0,198 | -0,0 | 0,723 | -0,0 | — | — | ✔ |
| 0,707 | 0,778 | -0,0 | — | — | 0,195 | 0,0 | 0,827 | -0,1 | — | — | ✔ |
| 0,545 | 0,824 | -0,0 | — | — | 0,195 | 0,0 | 0,855 | -0,0 | — | — | ✔ |
| 0,384 | 0,865 | 0,0 | — | — | — | — | 0,880 | 0,0 | — | — | ✔ |
| 0,223 | 0,902 | -0,0 | — | — | — | — | 0,895 | -0,3 | — | — | ✔ |
| 0,062 | 0,935 | -0,1 | — | — | — | — | 0,899 | -0,6 | — | — | ✔ |
| -0,100 | 0,957 | 0,0 | — | — | — | — | 0,901 | -0,4 | — | — | ✔ |
| -0,261 | 0,992 | 0,0 | — | — | — | — | 0,905 | -0,0 | — | — | ✔ |
| -0,422 | 1,069 | -0,0 | — | — | 0,158 | -0,0 | 0,905 | 0,0 | — | — | ✔ |
| -0,583 | 1,146 | -0,0 | — | — | 0,157 | -0,0 | 0,905 | 0,0 | — | — | ✔ |
| -0,745 | 1,216 | 0,0 | 0,969 | 1,2 | 0,156 | 0,0 | 0,905 | 0,0 | 0,849 | 0,2 | ✔ |
| -0,906 | 1,281 | -0,0 | 0,980 | 1,2 | 0,156 | -0,0 | 0,905 | 0,0 | 0,849 | 0,3 | ✔ |
| -1,067 | 1,339 | -0,0 | 0,988 | 1,2 | 0,155 | 0,0 | 0,906 | 0,1 | 0,850 | 0,4 | ✔ |
| -1,228 | 1,385 | 0,0 | 0,996 | 1,2 | 0,155 | 0,0 | 0,906 | 0,1 | 0,851 | 0,5 | ✔ |
| -1,390 | 1,418 | -0,0 | 1,002 | 1,2 | 0,155 | 0,0 | 0,906 | 0,1 | 0,859 | 1,3 | ✔ |
| -1,551 | 1,435 | 0,0 | — | — | 0,155 | 0,0 | 0,906 | 0,1 | — | — | ✔ |
| -1,712 | 1,445 | -0,0 | 1,010 | 1,2 | 0,155 | 0,0 | 0,906 | 0,1 | 0,857 | 1,2 | ✔ |
| -1,873 | 1,446 | -0,0 | 1,013 | 1,2 | 0,156 | -0,0 | 0,906 | 0,1 | 0,856 | 1,1 | ✔ |
| -2,035 | 1,434 | 0,0 | 1,015 | 1,2 | 0,156 | 0,0 | 0,906 | 0,1 | 0,857 | 1,2 | ✔ |
| -2,196 | 1,412 | -0,0 | 1,018 | 1,2 | 0,157 | 0,0 | 0,906 | 0,1 | 0,858 | 1,4 | ✔ |
| -2,357 | 1,381 | -0,0 | 1,019 | 1,2 | — | — | 0,906 | 0,1 | 0,851 | 0,7 | ✔ |
| -2,518 | 1,342 | 0,1 | — | — | — | — | 0,906 | 0,1 | — | — | ✔ |
| -2,680 | 1,290 | 0,0 | — | — | — | — | 0,905 | 0,0 | — | — | ✔ |
| -2,841 | 1,223 | -0,0 | — | — | — | — | 0,905 | 0,0 | — | — | ✔ |
| -3,002 | 1,135 | 0,0 | — | — | — | — | 0,902 | -0,0 | — | — | ✔ |
| -3,163 | 1,080 | 0,0 | — | — | 0,262 | 0,0 | 0,891 | -0,0 | — | — | ✔ |
| -3,325 | 1,050 | 0,0 | — | — | 0,267 | -0,0 | 0,871 | -0,0 | — | — | ✔ |
| -3,486 | 1,025 | -0,1 | — | — | 0,305 | 0,1 | 0,816 | -0,0 | — | — | ✔ |
| -3,647* | 0,611 | 0,0 | — | — | 0,453 | — | 0,462 | 0,2 | — | — | ✔ |

* Uç istasyon: kesit 3 mm içeriden; fark aynı z'deki tablo eğrisine göre (önde orta hatta deri yok: en uç yüzey hava girişi deliğidir, ızgara 5,8 cm geride; bu yüzden ön uçta üst karşılaştırılmaz).

Özet: 97/97 ölçü ±2 cm içinde (%100). En büyük fark: 1,4 cm (Wb z -2,196).

### Kapalı kaput boşluğu (kaputun altına 3,3 cm'den fazla yaklaşan parçalar)

Pozitif = parça kaput sacının iç yüzeyinden yukarı taşar (kaput kapalıyken içinden geçer). −3,3 cm'e kadar olanlar iç takviye çerçevesine değebilir.

| Parça | Sistem | Kaput sacı iç yüzeyine göre (cm) | En yüksek nokta (x; y; z, araç çerçevesi) | Kaputun dışında: çamurluk/far üst yüzeyine göre (cm) |
|---|---|---|---|---|
| Motor beyni (enjeksiyon kontrol ünitesi) (`beyin`) | yakit | +9,7 | 0,515; 0,929; 0,486 | — |
| Sağ motor takozu (hidrolik) (`takozsag`) | aktarma | +6,8 | -0,490; 0,920; 0,398 | — |
| Turbo basınç hortumları (`ichortum`) | hava | +5,6 | 0,188; 0,898; 0,466 | — |
| Hava kelebeği (dozaj valfi) (`dozaj`) | hava | +5,5 | 0,181; 0,905; 0,440 | — |
| Üst kapak (emme odası dahil) (`kapak`) | govde | +3,7 | 0,158; 0,903; 0,372 | — |
| Yağ çubuğu ve kılavuzu (`yagcubugu`) | yag | +3,2 | 0,075; 0,911; 0,318 | — |
| Fren hidroliği deposu (`hidrolikdeposu`) | fren | +2,8 | 0,394; 0,968; -0,083 | — |
| EGR valfi (`egrvalf`) | egr | +1,1 | 0,175; 0,873; 0,388 | — |
| Yüksek basınç boruları (`ybborular`) | yakit | +0,9 | -0,212; 0,899; 0,256 | — |
| Akü (`aku`) | elektrik | +0,7 | 0,599; 0,829; 0,550 | — |
| Enjektör dönüş hattı (`donus`) | yakit | -0,2 | -0,224; 0,908; 0,160 | — |
| Genleşme (su) kabı (`genlesme`) | sogutma | -0,4 | -0,527; 0,838; 0,435 | — |
| Enjektörler (4) (`enjektorler`) | yakit | -0,8 | -0,228; 0,900; 0,169 | — |

### Açık kapı/bagaj — kabin ve şasi parçalarının kutularına giren köşe sayısı

- on-sol: yok
- arka-sol: yok
- on-sag: yok
- arka-sag: yok
- bagaj: yok

**Kapalı kaput yorumu (gece D3, Faz F sonrası güncel ölçü).** Kaput varsayılan açık; kapatılınca 10 parça kaput sacının iç
yüzeyinden 1 cm'den fazla taşar: motor beyni +9,7 cm, motor kablo demeti +7,1, sağ motor takozu +6,8, turbo basınç hortumu +5,6,
hava kelebeği +5,5, üst kapak +3,7, ön demet +2,6, EGR valfi +1,1 (yüksek basınç boruları +0,9, akü +0,7, BSM 0,0 sınırda).
Faz F'de fotoğrafla düzeltilenler: BSM +13,6 → 0,0 (kapak kapalı), fren hidroliği deposu +2,8 → −1,0, yağ çubuğu +3,2 → −1,3;
genleşme kabı fotoğraftaki yerine taşındı (−0,5). Kaputun yüksekliği ölçü tablosuyla ±2 cm uyumlu olduğundan kaput yükseltilmedi.
Kalan taşmaların çoğu motorun üstüne bağlı parçalar: tek tek alçaltmak bağlantıları koparır. Öneri: motor grubunu ~4–5 cm
alçaltmak (krank zeminden 42 → ~37,5 cm; app.js çekirdeği) ve motor beynini fotoğraftaki gibi hava kutusunun altına/akünün yanına
taşımak (motor demeti güzergâhıyla birlikte). Ayrıntı: [foto_gozlemleri.md](foto_gozlemleri.md) "Sonuç (gece D3)".

**Açık kapı ve bagaj.** Dört kapı ~65°, bagaj ~70° açıkken kabin, ön/arka takım, fren ve direksiyon parçalarının kutularına
giren köşe yok. Menteşe eksenleri kapının en geniş yerinde dış yüzeyin 2 mm dışında: kapı açılırken çamurluğa girmez.

**Görüntüler** (`docs/medya/`, 1280 × 820, JPEG kalite 80, kaput varsayılan açık hâlinde):
`kaporta_yan.jpg` (sol yan), `kaporta_on.jpg`, `kaporta_arka.jpg`, `kaporta_34.jpg` (sol ön 3/4), `kaporta_acik.jpg`
(kapılar, bagaj ve kaput açık, sağ ön 3/4). Referans fotoğraflarla üst üste karşılaştırma yalnız çalışma sırasında yapılır;
fotoğraflar repoya konmaz.
