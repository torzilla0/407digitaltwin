# Araç fotoğrafı gözlemleri

Fotoğraf: [arac_foto/motor_bolmesi_on_ust.jpg](arac_foto/motor_bolmesi_on_ust.jpg). Kullanıcının kendi aracı, 23 Ara 2026.
Gündüz, kaput açık, aracın önünden ve yukarıdan. Kullanıcı repoda saklanmasına izin verdi; EXIF temizlendi.

**Yön çevirisi (önemli):**
- Fotoğrafın **sol** tarafı = aracın **sağı** = triger tarafı (motor çerçevesinde −X).
- Fotoğrafın **sağ** tarafı = aracın **solu** = sürücü, şanzıman, akü tarafı (+X).
- Fotoğrafın **altı** = aracın önü (+Z), **üstü** = torpido ve ön cam (−Z).

## Fotoğrafta görülenler → modeldeki karşılığı

| Fotoğrafta | Konum (fotoğrafta) | Model durumu | Yapılacak |
|---|---|---|---|
| Plastik motor üst kapağı yok | — | `motorkapagi` gizli ✔ | Doğrulandı (arac notu) |
| Siyah plastik emme odası/kafa kapağı, üstünde 4 enjektör ve dönüş hatları, enjektörler torpido tarafında | orta-üst | kapak siyah ✔, enjektörler arkada ✔ | Doğrulandı; enjektör dönüş hatlarının görünümü fotoğrafa göre |
| Yakıt filtresi (yuvarlak, kahverengi/bej gövde, siyah kapak) + el pompası, motorun önünde, triger tarafına yakın | orta-sol, önde | `yakitfiltre` FF önde triger tarafında ✔ | Konum/yükseklik fotoğrafa göre ince ayar |
| Su genleşme kabı (sarımsı yarı saydam, siyah kapak) — aracın sağında, amortisör kulesinin önünde/yanında | sol, orta | `genlesme` (−0.40, 0.33, 0.25) | Konum ve şekil fotoğrafa göre (kabın üstü kule hizasında, daha geniş) |
| Sağ ön amortisör kulesi ve yayı (üstten görünüyor) | sol, orta | `amortisor`/`yay` sağ | Kule konumuyla karşılaştır |
| Cam suyu deposu sarı kapağı, sağ ön köşede, altta | sol alt köşe | **yok** | Yeni parça: cam suyu deposu (temsili) |
| Büyük körüklü hava hortumu (siyah, kaburgalı), sol üstteki kutudan motorun üstünden arkaya/turboya | orta-sağ | `turbogiris` ✔ | Güzergâh fotoğrafa göre |
| Büyük siyah kutu, aracın sol arkasında (torpidoya yakın) | sağ üst | `havakutusu` ✔ (şanzıman tarafı) | Boyut ve konum fotoğrafa göre |
| Akü, sol önde, kırmızı + kutup kapağı; üstünde/yanında siyah sigorta kutusu (BSM) | sağ, orta-alt | `aku` ✔; **BSM yok** | BSM sigorta kutusu (Faz 4'te) akünün üstünde/yanında |
| Fren hidroliği deposu (siyah kapaklı), sol arkada torpido dibinde | sağ üst köşe | `hidrolikdeposu` sürücü tarafında ✔ | Konum ince ayar |
| Yağ çubuğu sarı halka + yağ doldurma kapağı, motorun önünde ortada-sağda | orta-sağ | `yagcubugu` sarı ✔, doldurma kapağı | Doğrulandı |
| Önden gelip yukarı çıkan büyük siyah hava borusu (intercooler → dozaj kelebeği) | alt orta | `ichortum` | Güzergâh: önden ortadan yükseliyor |
| Önde radyatör üst plastik kapağı (ızgara arkası örtü) | alt boydan boya | **yok** | Yeni parça: radyatör üst örtüsü (temsili) |
| Torpido üstü hava kanalı/cam altı ızgara, silecekler, yapraklar | üst | kaporta `tavan` cam altı | Kaporta Faz 1 ile karşılaştır |
| Motorun sağında (triger tarafı) kablo demetleri, hortumlar | sol | kısmen | Faz 4 elektrik için referans |

## Nasıl kullanılacak (gece)
1. **Kamera eşleştirme:** Modelde fotoğrafla aynı bakış açısı bulunur. Kaput önü kamerasından başlanır, odak uzaklığı
   ve kamera konumu ayarlanır, referans olarak aks/kule/akü köşeleri alınır. Ekran görüntüsü fotoğrafla
   yarı saydam üst üste konur (`docs/arac_foto/karsilastirma_*.jpg`).
2. Tablodaki "Yapılacak" sütunu uygulanır. Konumu fotoğrafla örtüşen parçaya `arac` notu eklenir,
   güven T → Y yapılır.
3. Yeni parçalar: cam suyu deposu, radyatör üst örtüsü (ve Faz 4'te BSM).
4. Kaporta (Faz 1): kaput açıklığı, cam altı, çamurluk iç kenarları bu fotoğrafla da karşılaştırılır.

## Sonuç (gece D3)

**Kamera eşleştirme.** Playwright ile 932×699 tuvalde model çekildi, Pillow ile fotoğrafla %50 üst üste kondu; 7 yer işaretine
(4 enjektör, akü artı kutbu, fren hidroliği deposu kapağı, yakıt filtresi kapağı) en küçük kareler uyduruldu. Sonuç (araç çerçevesi,
metre): kamera **(0,189; 1,639; 1,026)**, hedef **(−0,025; 0,747; 0,251)**, dikey görüş açısı **55,2°**. Enjektör sırası ve akü
±15 px, fren deposu 25 px, yakıt filtresi 55 px içinde. Uygulamada "📷 Fotoğraf" düğmesi (`foto.js`) bu bakışa uçar.
Görseller: [önce](arac_foto/karsilastirma_once.jpg) · [sonra](arac_foto/karsilastirma_sonra.jpg) · [yan yana](arac_foto/karsilastirma_yanyana.jpg).

| Satır | Ne yapıldı | Güven |
|---|---|---|
| Motor üst kapağı yok | `motorkapagi` gizli kalır; araç notu eklendi | T (gizli) |
| Emme odası, enjektörler | Konum fotoğrafla örtüşüyor; araç notları | `kapak` T→Y, `enjektorler` T→Y |
| Yakıt filtresi | Konum uyumlu (≈5 cm içinde); değiştirilmedi, araç notu | Y |
| Genleşme kabı | Merkez (−0,40; 0,33; 0,25) → (−0,46; 0,328; 0,26) motor çerçevesi: 6 cm dışa; üst kısım 17 → 21 cm geniş, sarımsı; kapak dış tarafta | T→Y |
| Sağ amortisör kulesi | Kabın arkasında görülüyor, konum uyumlu; araç notu | T (değişmedi) |
| Cam suyu deposu | **Yeni** `camsuyu` (elektrik): sağ ön köşede, gövde alçakta, sarı kapaklı dolum boynu yukarıda | T (katalog satırı yok) |
| Körüklü hava hortumu | Debimetreden torpido tarafına giden güzergâh uyumlu; araç notu | Y |
| Hava kutusu | Sol arkada büyük siyah kutu: uyumlu; araç notu | Y |
| Akü ve BSM | Akü uyumlu (artı kutbu motor tarafında). BSM kapağı kapatıldı (fotoğraftaki gibi); kaputtan 13,6 cm taşıyordu → 0 | `bsm` T→Y |
| Fren hidroliği deposu | Hazneler basıklaştırıldı, kapak 3,8 cm alçak (kaputtan +2,8 → −1,0 cm) | Y |
| Yağ çubuğu | Ağız ve sarı halka 4,5 cm alçaltıldı (+3,2 → −1,3 cm) | Y |
| İntercooler → kelebek borusu | Fotoğrafta önden ortadan yükseliyor; **yapılmadı** (aşağıya bak) | T |
| Radyatör üst örtüsü | **Yeni** `radyatorortu` (soğutma): radyatörün üstünde boydan boya siyah plastik örtü, hava girişi kamburu | T (katalog satırı yok) |
| Cam altı, silecekler | Kaporta ile karşılaştırıldı: cam altı çizgisi fotoğrafla birkaç cm içinde örtüşüyor; değişiklik yok | — |

**Kalan belirsizlikler.**
- Uydurma, tek fotoğraf ve temsili parçalarla yapıldı: modelin bazı yer işaretleri (motor beyni, takoz, intercooler borusu) yanlışsa
  kamera da biraz kayar. İkinci açıdan (yandan/torpidodan) fotoğraf gelirse yeniden uydurulmalı.
- Fotoğraftaki ön hava kanalları (radyatör örtüsünün arkasındaki gri kambur kanal ve sağa kıvrılan boru, hava kutusuna gider) modelde yok.
- Motor beyni (`beyin`) fotoğrafta görünmüyor (hava kutusunun altında/akü yanında olmalı); modeldeki yeri (hava kutusunun üstü)
  kapalı kaputtan 9,7 cm taşıyor ve fotoğrafla çelişiyor. Altında hava kutusu olduğu için yalnız alçaltmak çakışma yaratır; taşımak
  motor demetinin (`motordemeti`) güzergâhını da değiştirmeyi gerektirir → yapılmadı.
- Sağ motor takozu (+6,8), turbo basınç hortumu (+5,6), hava kelebeği (+5,5), üst kapak (+3,7), ön demet (+2,6), EGR valfi (+1,1):
  bunlar motorun üstüne bağlı; tek tek alçaltmak bağlantıları koparır. Öneri: motor grubunun tamamını ~4–5 cm alçaltmak
  (app.js çekirdeği `motor.position.y` 0,42 → ~0,375) ve kalanları sonra yeniden ölçmek.
