# Gece çalışması raporu

Plan: [GECE_CALISMASI.md](GECE_CALISMASI.md) · anlık durum: [gece_durum.md](gece_durum.md).
Başlangıç 23 Ara 2026 04:05. İlk oturum D2'nin ortasında (≈05:50) kesildi; görev 10:11'de yeniden başladı, D2 kopyaları
(wt_A/B/C) yerinde duruyordu, ajanlar kaldıkları yerden bitirdi.

## Dalga 0 · bitti
- `builders.js` → `builders/` altında 20+ sistem dosyası (`ortak.js` ortak yardımcılar). Bölmeden önce/sonra tüm parçaların
  sınır kutuları ve imzaları birebir aynı.
- Kaporta varsayılan gizli (üstteki **Kaporta** düğmesiyle gelir, durum hatırlanır).

## Dalga 1 · bitti (149 parça)
- **Kaporta (Faz 1.0–1.4):** 30 istasyonlu ölçü tablosu (`docs/kaporta_olculer.md`), ~270 kesitli yeni gövde, gerçek kemer
  kesimi, panel boşlukları, karakter çizgileri, ayna/kol/silecek/sis farı; gümüş metalik, amblem yok.
- **Öğrenme (Faz 2.1–2.3):** 7 akış animasyonu (Akışlar), katalog adlarının Türkçesi (`tools/ceviri.json`), sistem kartları ve tur.
- **Kabin (Faz 3):** kolon ve simit (sabit), pedallar, vites konsolu ve kolu (şanzımandaki seçici kol birlikte döner), travers,
  gösterge kümesi, orta konsol.
- **Şasi (Faz 5):** üst salıncak, ön aks şasisi (D2F335A21A), ön fren ve belirsiz numaralar (`docs/sasi_numaralar.md`).

## Dalga 2 · bitti (157 parça)
- **A · Kaporta açma (Faz 1.5–1.6) + çağrı numaraları (Faz 2.4):**
  - Kapılar, bagaj ve kaput: ilk dokunuş bilgi panelini açar, ikinci dokunuş açar/kapatır; panelde "Kapıyı aç / Kaputu kapat"
    düğmeleri, altta "Kapıları aç". Kaput varsayılan açık.
  - Kesit kontrolü: 30/30 istasyon, 97/97 ölçü ±2 cm içinde (en büyük fark 1,4 cm). Açık kapılar/bagaj kabin ve şasi
    parçalarına girmiyor. Görüntüler `docs/medya/kaporta_{yan,on,arka,34,acik}.jpg`.
  - Çağrı numaraları: OCR (`tools/ocr_cagri.py`) motor parçalarında kod bazında %87 doğru; elle düzeltme tablosuyla
    (`tools/cagrilar.json` → `_elle`) motor sistemlerinde 191/191. 9 kod bulunamadı (panelde "bulunamadı" yazar).
- **B · Elektrik (Faz 4):** yeni sistem **Elektrik tesisatı** (`tesisat`, 8 parça): akü kabloları, BSM, motor/ön/kabin/arka
  demetleri, BSI, bagaj sigorta kutusu. Sigorta kutularına dokununca sigorta haritası (`sigortalar.json`, üç bağımsız kaynak +
  katalog); motor beyni, fan, GEP, akü, marş, alternatör, şanzıman beyni, ABS, enjektörlerde sigorta/röle/beyin bilgisi ve
  demet vurgusu. Kaynak değerlendirmesi `docs/elektrik_kaynaklar.md`.
  - **Karar:** 4.2a (tam devre şeması) yapılamadı — PSA devre şemaları açık değil. 4.2b temsili demet + verinin izin verdiği
    kadar 4.2a (sigorta haritası, parça → sigorta/beyin). Güzergâhlar Temsili.
  - Katalog satırıyla uyuşmayan iki "yenisi" notu (AM6 şanzımanlı araçların satırı) silindi.
- **C · Kontrol, performans, ölçüm (Faz 0.2, 0.4, 2.5):**
  - `tools/check.py`: parça/NaN/anim, sayfa + 15 etkileşim, voksel çakışma (beyaz liste), sayılar; ≈ 90 sn. Bilerek bozulan
    parçayı yakaladı.
  - `birlestir.js`: kaput önü çizim çağrısı **953 → 270** (kaportalı 985 → 293), kare süresi yazılım GPU'sunda ≈ 4 → 1,3 ms.
    Görsel eşdeğerlik 22 durumda piksel karşılaştırmasıyla kontrol edildi. InstancedMesh/LOD gerekmedi (bütçe < 400).
  - **Ölç** düğmesi: iki dokunuş → mm; noktalar parçaya bağlı (patlatmada güncellenir).
- **Kapı:** make_parts, 157 parça hatasız, check.py TEMİZ, shoot2 konsol hatası yok, layout güncel.
- **Bilinen:** kaput kapatılınca 10 parça kaput sacından taşıyor (motor beyni +9,7 cm, sağ takoz +6,8 cm …) → D3-A'ya verildi.
  Bazı elektrik terimleri (`WIRING.HARNESS`, `FUSE` …) `tools/ceviri.json`'da yok.

## Performans

| Ölçüm (yazılım GPU'su, kaput önü) | D1 sonu | D2 sonu |
|---|---|---|
| Çizim çağrısı, kaportasız | 953 | 270 |
| Çizim çağrısı, kaportalı | 985 | 293 |
| Kare süresi | ≈ 4 ms | ≈ 1,3 ms |
| Yükleme | ≈ 7 sn | ≈ 7 sn |
