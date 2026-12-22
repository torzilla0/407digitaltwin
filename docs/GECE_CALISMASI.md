# Gece çalışması planı (tek seferlik, kullanıcı istediği gece başlatır)

Kullanıcı kararları (23 Ara 2026):
- Sonuçlar **doğrudan siteye** (main) gider.
- Çalışma **yalnız istenen gece** yapılır.
- **Ayrı ayrı ajanlarla bütün roadmap** bir gecede bitirilir.
- **Bildirim yok**; kullanıcı girip bakar.

Bu dosya, zamanlanmış görevin okuyup uygulayacağı talimattır. Ayrıntılı iş tanımları [ROADMAP.md](../ROADMAP.md)'de,
teknik kurallar [AI_DEVIR.md](../AI_DEVIR.md)'de.

## Temel kurallar
1. Kimseye soru sorulmaz. Belirsizlikte ROADMAP'teki önerilen seçenek seçilir, karar `docs/gece_raporu.md`'ye yazılır.
2. **main'e yalnız kontrol kapısı temizken** gönderilir (aşağıda). Kapıdan geçmeyen iş gönderilmez, raporda
   "yarım kaldı" olarak yazılır, sonraki dalgaya geçilir.
3. Her dalga sonunda ayrı commit + push (yarıda kesilirse kaldığı yerden devam edilebilsin).
   İlerleme `docs/gece_durum.md`'de tutulur; görev başında bu dosya okunur ve biten dalgalar atlanır.
4. Kişisel veri yok: şase no, ruhsat, kullanıcının video/fotoğrafı repoya girmez. Web'den bulunan referans fotoğraflar
   **repoya konmaz** (yalnız çalışma klasöründe ölçü almak için).
5. Parça numarası uydurulmaz; emin olunmayan konum/şekil "T" (Temsili).
6. Arayüz ve tüm metinler Türkçe.
7. Faz F: yalnız mevcut fotoğraf (`docs/arac_foto/motor_bolmesi_on_ust.jpg`, kullanıcının aracı, repoda saklanmasına izin var)
   kullanılır; gözlemler `docs/foto_gozlemleri.md`'de. Web'den bulunan referans fotoğraflar repoya konmaz.

## Kurulum (görevin başında)
1. Repoyu ekle ve klonla: `torzilla0/407digitaltwin`, push yetkisiyle. Çalışma klasörü `~/407digitaltwin`.
2. Araçlar:
   - three.js testleri için `npm install three@0.170.0` (bir `tools` klasörüne; `THREE_DIR` bunu gösterir).
   - `pip install playwright pillow --break-system-packages`.
   - Chrome: varsa `/usr/bin/google-chrome`, yoksa `playwright install chromium`.
3. Ön kontrol: `python3 tools/make_parts.py`, `tools/shoot2.py front` hatasız çalışmalı.
   `docs/gece_durum.md` okunur.

## Kontrol kapısı (her birleştirmeden sonra, push öncesi)
- `python3 tools/make_parts.py` hatasız.
- Node ile bütün `BUILD`'ler oluşuyor; NaN yok, istisna yok (Faz 0'dan sonra: `python3 tools/check.py`).
- `tools/shoot2.py front tap portrait run explode`: konsol hatası yok; görüntüler gözle kontrol edilir
  (boş ekran, dağılmış parça yok).
- Performans ölçümü (çizim çağrısı, kare süresi) raporlanır; bir önceki dalgadan **%30'dan fazla kötüleşirse**
  sebebi bulunup düzeltilmeden push yapılmaz.
- `tools/layout.py` çalıştırılır; `docs/yerlesim.*` güncel.

## Paralel çalışma düzeni
- En fazla **3 ajan** aynı anda.
- Her ajan kendi kopyasında çalışır: `~/wt_<ad>`; `PORT` ortam değişkeni benzersiz.
- Her ajana dokunabileceği dosya, bölüm ve BUILD'ler açıkça verilir. Yardımcı adları önekli olur.
- Ajanlar commit veya push yapmaz.
- Ana ajan, her ajan bitince `diff -u <taban> <kopya> | patch` ile birleştirir ve kapıyı çalıştırır.
- Yeni sistemler için önce `builders` ve `make_parts.py`'ye işaretli bölümler/dosyalar eklenir, sonra kopyalar alınır.

## Dalgalar

### Dalga 0 · Tek başına (ana ajan): Faz 0.1 + 0.3
- **0.1** Kaporta varsayılan gizli (`S.body` kayıtlı değilse `false`).
- **0.3** `builders.js`'i `builders/` altında sistem dosyalarına böl. Ortak yardımcılar `builders/ortak.js`. `BUILD`
  kaydı ve `app.js`'in kullandığı dışa aktarımlar aynı kalır.
  - Bölmeden önce ve sonra tüm parçaların sınır kutuları (`tools/layout.py`) ve 5 görüntü karşılaştırılır; fark olmamalı.
  - Bundan sonra her ajan kendi sistem dosyasında çalışır ve birleştirme çakışması olmaz.
- Kapı → commit "Gece D0: kodu bölme, kaporta gizli" → push.

### Dalga 1 · 3 ajan paralel
- **A · Faz 1.0–1.4 Kaporta (fotoğraf referanslı)**
  - Ölçü kaynakları: ilk kasa (2004–2008) 407 sedan fotoğrafları (tam yan/ön/arka/3/4) ve ölçü çizimleri. Ölçeklenip
    ölçü alınır; fotoğraflar repoya girmez.
  - Çıktı: `docs/kaporta_olculer.md` (30 istasyon kesit tablosu, kaynaklarıyla).
  - Model: karakter çizgileri (trapez alt hava girişi, geriye kaçan uzun farlar, omuz çizgisi, kamburlu tavan, kısa
    bagaj), gerçek kemer kesimi, ayrım boşlukları, ayna/kol/silecek. Gri/gümüş metalik. Amblem yok.
  - Yalnız `builders/kaporta.js` ve make_parts kaporta bölümü değişir.
- **B · Faz 2.1–2.3 Öğrenme özellikleri**
  - 7 akış animasyonu, akış çipleri (`app.js`, `index.html`, yeni `builders/akis.js` ya da `akis.js`).
  - `tools/ceviri.json` + Türkçe katalog adları.
  - Sistem anlatım kartları ve "tur" düğmesi (`parts.json`'a `sistemler[].anlatim`).
  - `app.js`/`index.html` yalnız bu ajana açık.
- **C · Faz 3 Kabin + Faz 5 Şasi eksikleri**
  - Önce katalog indirilir (mech 31, 43, 17; equip 10–11).
  - Kabin: kolon ve simit (sabit), pedallar, vites kolu (şanzıman seçici koluna bağlı), gösterge paneli iskeleti.
    Yeni sistem `kabin`.
  - Şasi: üst salıncak (07), ön aks şasisi, ön fren numarası araştırması, belirsiz numaralar listesi.
  - Yalnız ilgili `builders/*.js` dosyaları ve make_parts bölümleri değişir.
- Birleştir → kapı → commit "Gece D1" → push.

### Dalga 2 · 3 ajan paralel
- **A · Faz 1.5–1.6 Kaporta**
  - Kapılar ve bagaj dokununca açılır, kaput aç/kapa. Hareket `userData.anim` ya da ayrı durumla yapılır;
    `mergeStatic` ile uyumlu olmalı.
  - Referans karşılaştırması ±2 cm; 4 açıdan görüntü.
  - `app.js`'e küçük ekleme gerekiyorsa B'ninkiyle çakışmayan ayrı bir blok olarak yazılır.
- **B · Faz 4 Elektrik**
  - Önce kaynak araştırması: `docs/elektrik_kaynaklar.md`, katalog elec 3, 16–18.
  - Veri varsa devre görünümü, yoksa temsili demet + BSM/BSI. Yeni sistem `elektrik`.
- **C · Faz 2.4–2.5 + Faz 0.2 + 0.4**
  - OCR ile çağrı numarası işaretleme.
  - Ölçüm aracı.
  - `tools/check.py` (NaN, konsol, çakışma beyaz listesi, sayılar).
  - Performans 2. adım: InstancedMesh, LOD, hareketli parçaların sabit alt parçaları. Hedef < 400 çizim çağrısı.
- Birleştir → kapı (artık `check.py` ile) → commit "Gece D2" → push.

### Dalga 3 · 3 ajan paralel (öğretici özellikler + fotoğraf doğrulaması)
- **A · Faz F fotoğrafla doğrulama** — `docs/foto_gozlemleri.md` tablosunu uygula: kamera eşleştirme (fotoğrafla aynı
  bakış), yarı saydam üst üste karşılaştırma görselleri `docs/arac_foto/karsilastirma_*.jpg`, konum düzeltmeleri,
  `arac` notları ve güven yükseltmeleri, yeni parçalar (cam suyu deposu, radyatör üst örtüsü). Kaporta kaput
  açıklığı ve cam altı da karşılaştırılır. Yalnız ilgili `builders/*.js` ve make_parts notları.
- **B · Faz 2.6 Sistem akış haritası** — ayrı modül (`harita.js` + `harita.json`), büyük yakınlaştırılabilir SVG,
  "Harita" düğmesi; 3D ile iki yönlü bağlantı. `app.js`/`index.html`'e yalnız küçük bağlama kancaları
  (ayrı, işaretli blok).
- **C · Faz 2.7 Belirti rehberi + 2.8 Bakım modu** — ayrı modül (`rehber.js` + `rehber.json`), "Rehber" düğmesi
  (Belirtiler / Bakım sekmeleri). Kaynakları web'den doğrula ve yaz. `app.js`/`index.html`'e yalnız küçük
  kancalar (ayrı, işaretli blok, B'ninkiyle çakışmayan).
- Birleştir (`app.js`/`index.html` kancalarını elle birleştir) → kapı → commit "Gece D3" → push.

### Dalga 4 · Portfolyo (Faz 6), en son
- **A · Video**
  - Sahne senaryosu: kaput önü açılış (gerçek fotoğrafla geçiş) → X-ray odak → patlatma → Çalıştır → akış →
    sistem haritası → belirti rehberi örneği (turbo basmıyor) → kaporta açılıp kapanma → kapanış.
  - Sayfa saatini adım adım ilerleterek kare kare çekim, 60 fps; ffmpeg ile 30–45 sn sessiz MP4 + 8–10 sn GIF.
  - `docs/video_senaryo.md`: zaman kodlu Türkçe seslendirme metni, sahne süreleri okuma süresine (~2,5 kelime/sn) göre.
  - Video ve GIF `docs/medya/`'ya; büyükse yalnız GIF repoya, MP4 rapordaki yere.
- **B · Yazı**
  - `docs/yazi_medium.md`: Türkçe teknik yazı, Medium biçiminde; görseller `docs/medya/`.
  - `docs/linkedin.md`: 4–6 satırlık kısa gönderi ve Medium linki için yer tutucu.
- **C · README vitrini**
  - En üstte GIF; 4–6 ekran görüntüsü; özellik listesi; canlı link; "nasıl yapıldı" özeti.
  - YAPILANLAR, AI_DEVIR ve ROADMAP güncellenir (biten fazlar ✔).
- Kapı → commit "Gece D4" → push.

## Bitiş
- `docs/gece_raporu.md` yazılır, push'lanır:
  - Her dalgada ne yapıldı, ne yarım kaldı ve neden.
  - Alınan kararlar.
  - Performans öncesi/sonrası.
  - Görsellerin yerleri.
  - Kullanıcının bakması gerekenler.
- Bildirim gönderilmez.

## Süre ve kesinti
- Oturum yarıda kesilirse (sunucu yeniden başlatma vb.) yarım dalganın kopyaları kaybolabilir. Bu yüzden her dalga
  kendi içinde biter ve hemen push'lanır.
- `docs/gece_durum.md` her dalganın başında "başladı", sonunda "bitti" olarak güncellenip commit'lenir.
