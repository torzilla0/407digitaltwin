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
