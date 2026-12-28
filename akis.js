// 407 atlası — akış animasyonları (Faz 2.1)
// Hava, egzoz, yakıt, soğutma suyu, yağ, fren hidroliği ve klima gazının yolu: parçaların içinden geçen, akan
// kesikli tüp + yön okları. Her akış tek mesh = tek çizim çağrısı. Geometri ilk gösterimde bir kez kurulur;
// sonra her karede yalnız shader'daki zaman (uT) ilerler (geometri yeniden kurulmaz).
//
// Yol noktaları gerçek parçalardan türetilir (motor çerçevesi, patlatma 0):
//   S(id, x, y, z[, R])  parçanın kendi köşelerine oturtulur: R yarıçaplı kürede kalan köşelerin ortalamasına
//                        birkaç adım kaydırılır → boru/hortumun ekseni, gövdenin içi.
//   P(id, x, y, z)       parçanın sınır kutusuna göre konum (parça taşınır ya da büyürse nokta da onunla gider).
//   K(id, [x, y, z])     builders/ortak.js sabitlerinden (TB, DOSER, RAD, PULLEYS, C …) nokta; parça varsa kullanılır.
// S ve P'deki koordinatlar REF kutularına göre yazıldı (docs/yerlesim.json); çalışırken parçanın gerçek kutusuna
// eşlenir. Parça sahnede yoksa onun noktaları atlanır; bir dal 2 noktanın altına düşerse çizilmez.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { C, TB, DOSER, RAD, PULLEYS, COLL, PORT_Y, VZ } from './builders/ortak.js';

const S = (p, x, y, z, R) => ({ k: 'S', p, g: [x, y, z], R });
const P = (p, x, y, z) => ({ k: 'P', p, g: [x, y, z] });
const K = (p, g) => ({ k: 'K', p, g });

// referans sınır kutuları (docs/yerlesim.json, v4.1; v6: hava hattı, kapak + manifold, yakıt filtresi, YB boruları, genleşme
// kabı ve hava giriş kubbesi yeni kutularına güncellendi → bu parçalarda S/P koordinatları doğrudan motor çerçevesidir): [min, max]
const REF = {
  havakutusu: [[0.354, 0.25, -0.006], [0.529, 0.406, 0.409]], debimetre: [[0.403, 0.328, -0.092], [0.487, 0.454, 0.018]],
  turbogiris: [[0.165, 0.153, -0.286], [0.486, 0.469, -0.07]], turbo: [[-0.036, 0.088, -0.335], [0.178, 0.272, -0.174]],
  ichortum: [[0.016, -0.304, -0.274], [0.489, 0.364, 0.555]], intercooler: [[0.46, -0.198, 0.495], [0.66, 0.158, 0.585]],
  dozaj: [[0.009, 0.359, 0.142], [0.081, 0.431, 0.256]], kapak: [[-0.218, 0.401, -0.122], [0.218, 0.509, 0.215]],
  havagiris: [[-0.246, 0.229, 0.355], [0.395, 0.333, 0.536]],
  kafa: [[-0.217, 0.237, -0.142], [0.221, 0.401, 0.119]], blok: [[-0.219, -0.107, -0.167], [0.229, 0.235, 0.167]],
  egzozman: [[-0.199, 0.222, -0.228], [0.199, 0.333, -0.051]], oncat: [[-0.124, -0.069, -0.371], [-0.006, 0.229, -0.201]],
  fap: [[-0.117, -0.283, -1.12], [0.057, -0.031, -0.304]], arkaegzoz: [[-0.475, -0.327, -3.696], [0.142, -0.075, -1.112]],
  depo: [[-0.765, -0.326, -3.075], [0.645, 0.464, -2.04]], yakithatti: [[-0.173, -0.316, -2.052], [0.172, 0.197, 0.244]],
  yakitfiltre: [[-0.221, 0.184, 0.161], [-0.053, 0.37, 0.291]], ybpompa: [[-0.222, 0.112, 0.095], [-0.112, 0.245, 0.217]],
  ybborular: [[-0.206, 0.21, 0.019], [0.145, 0.471, 0.154]], rail: [[-0.212, 0.325, 0.103], [0.24, 0.362, 0.14]],
  enjektorler: [[-0.153, 0.243, -0.022], [0.153, 0.483, 0.031]], donus: [[-0.273, 0.2, -0.025], [0.148, 0.488, 0.003]],
  supompasi: [[-0.25, 0.042, -0.14], [-0.207, 0.147, -0.037]], sucikis: [[0.215, 0.21, -0.065], [0.31, 0.31, 0.08]],
  hortumlar: [[-0.368, -0.189, 0.066], [0.344, 0.318, 0.528]], radyator: [[-0.373, -0.242, 0.52], [0.28, 0.202, 0.586]],
  genlesme: [[-0.64, -0.049, 0.197], [-0.331, 0.371, 0.535]], kaloriferhortumlari: [[0.018, 0.193, -0.561], [0.371, 0.282, -0.008]],
  kaloriferpetegi: [[-0.071, 0.14, -0.792], [0.2, 0.34, -0.563]], yagpompasi: [[-0.213, -0.213, -0.05], [0.098, 0.023, 0.05]],
  yagfiltresi: [[-0.147, -0.025, 0.098], [-0.035, 0.148, 0.203]], turboyag: [[0.057, -0.036, -0.252], [0.127, 0.239, -0.122]],
  karter: [[-0.22, -0.243, -0.135], [0.22, -0.061, 0.135]], hidrolikdeposu: [[0.378, 0.396, -0.355], [0.515, 0.51, -0.225]],
  anamerkez: [[0.391, 0.322, -0.372], [0.509, 0.396, -0.19]], frenborulari: [[-0.623, -0.274, -2.98], [0.783, 0.32, -0.235]],
  absblogu: [[0.297, 0.051, -0.56], [0.516, 0.181, -0.345]], kaliper: [[-0.726, -0.109, -0.332], [0.886, 0.043, -0.168]],
  arkakaliper: [[-0.723, -0.1, -3.052], [0.883, 0.048, -2.918]], kompresor: [[-0.306, -0.224, 0.146], [-0.114, -0.035, 0.294]],
  klimaborulari: [[-0.432, -0.29, -0.538], [0.275, 0.247, 0.622]], kondenser: [[-0.414, -0.236, 0.56], [0.345, 0.196, 0.641]],
  genlesmevalfi: [[-0.135, 0.17, -0.614], [-0.065, 0.27, -0.504]], isiticiunitesi: [[-0.46, -0.052, -0.925], [0.285, 0.481, -0.504]],
};

const CYL = C.cylX, SP = PULLEYS.supompasi, YP = PULLEYS.pompadisli;
const silindir = x => K('blok', [x, C.deck - 0.015, 0]);                              // yanma odası (silindir üstü)

// ---- akışlar: ana yol + dallar (dal: ilk noktası en yakın yola bağlanır; kat: true → son noktası bağlanır, akış ona doğru) ----
export const AKISLAR = [
  { id: 'hava', ad: 'Hava', renk: '#5fb4ff', sistem: 'hava', hiz: 0.22,
    yol: 'Hava giriş kubbesi → hava filtresi → debimetre → körüklü hortum → turbo kompresörü → intercooler → hava kelebeği → emme manifoldu → silindirler',
    ana: [
      // giriş kubbesi (ızgaranın arkası, radyatör örtüsünün altı) → emiş borusu → hava kutusunun ön iç köşesi
      K('havagiris', [-0.04, 0.25, 0.532]), K('havagiris', [-0.03, 0.272, 0.49]), K('havagiris', [0.05, 0.276, 0.462]),
      K('havagiris', [0.125, 0.273, 0.454]), K('havagiris', [0.19, 0.28, 0.44]), K('havagiris', [0.26, 0.292, 0.418]), K('havagiris', [0.33, 0.298, 0.397]),
      K('havagiris', [0.386, 0.285, 0.385]),
      // hava kutusu: alttaki kirli taraf → filtre elemanından yukarı → üstteki temiz taraf → arka çıkış ağzı
      P('havakutusu', 0.405, 0.29, 0.356), P('havakutusu', 0.438, 0.296, 0.29), P('havakutusu', 0.445, 0.30, 0.20), P('havakutusu', 0.445, 0.335, 0.135),
      P('havakutusu', 0.445, 0.36, 0.085), P('havakutusu', 0.445, 0.36, 0.035),
      // debimetre → körüklü hortum (hava kutusunun arkasından motorun arkasına iner) → kompresör girişi
      K('debimetre', [0.445, 0.3675, 0.006]), K('debimetre', [0.445, 0.3945, -0.08]),
      K('turbogiris', [0.445, 0.4035, -0.108]), K('turbogiris', [0.42, 0.43, -0.14]), K('turbogiris', [0.33, 0.415, -0.172]), K('turbogiris', [0.272, 0.34, -0.195]),
      K('turbogiris', [0.252, 0.28, -0.21]), K('turbogiris', [0.24, 0.2, -0.245]),
      S('turbo', 0.17, TB.y, TB.z), K('turbo', [TB.x + 0.07, TB.y, TB.z]), S('turbo', 0.113, 0.123, -0.189, 0.03),
      // intercooler hortumu (motorun altından öne) → intercooler (alt depo → petek → üst depo)
      K('ichortum', [0.125, 0.0, -0.22]), K('ichortum', [0.2, -0.2, -0.24]), K('ichortum', [0.36, -0.27, -0.04]), K('ichortum', [0.45, -0.25, 0.3]),
      K('ichortum', [0.46, -0.16, 0.54]), P('intercooler', 0.53, -0.16, 0.54), P('intercooler', 0.58, -0.02, 0.54), P('intercooler', 0.53, 0.12, 0.54),
      // üst depodan motorun önünden alçaktan ortaya → dik eksenli hava kelebeğine (DOSER) alttan
      K('ichortum', [0.46, 0.12, 0.54]), K('ichortum', [0.40, 0.14, 0.445]), K('ichortum', [0.22, 0.125, 0.345]), K('ichortum', [0.09, 0.2, 0.25]),
      K('ichortum', [0.056, 0.30, 0.205]), K('ichortum', [0.047, 0.33, 0.182]),
      K('dozaj', [DOSER[0], DOSER[1] - 0.025, DOSER[2]]), K('dozaj', DOSER), K('dozaj', [DOSER[0], DOSER[1] + 0.025, DOSER[2]]),
      // manifold boynu (öne-aşağı kıvrık) → Y gövdesi boyunca (silindir 4 ucuna doğru)
      K('kapak', [DOSER[0], 0.437, 0.171]), K('kapak', [DOSER[0], 0.455, 0.143]), K('kapak', [DOSER[0], 0.466, 0.116]), K('kapak', [DOSER[0], 0.474, 0.09]),
      K('kapak', [0.03, 0.486, 0.072]), K('kapak', [-0.05, 0.487, 0.066]), K('kapak', [-0.12, 0.487, 0.06]), K('kapak', [-0.184, 0.487, 0.054]),
    ],
    // 4 kol: gövdenin arka kenarından enjektörlerin arasından kafa kapağının üstüne → kafadaki emme kanalı → emme supapları → silindir
    dallar: CYL.map((x, i) => { const xr = x - 0.045, zc = [0.065, 0.075, 0.06, 0.054][i];
      return { pts: [K('kapak', [xr, 0.487, zc]), K('kapak', [xr, 0.48, 0.056]), K('kapak', [xr, 0.4775, 0.03]), K('kapak', [xr, 0.469, 0.012]),
        K('kapak', [xr, 0.456, 0.004]), K('kapak', [xr + 0.008, 0.43, 0.007]), K('kafa', [(xr + x) / 2, 0.37, 0.012]),
        K('kafa', [x, C.headBot + 0.06, VZ]), K('kafa', [x, C.headBot + 0.03, VZ]), silindir(x)] }; }),
  },
  { id: 'egzoz', ad: 'Egzoz', renk: '#ff6a3d', sistem: 'egzoz', hiz: 0.3,
    yol: 'Silindirler → egzoz manifoldu → turbo türbini → ön katalizör → katalizör + partikül filtresi (FAP) → susturucu',
    ana: [
      K('egzozman', COLL), S('egzozman', COLL[0], 0.24, -0.195, 0.03), S('turbo', 0.02, 0.215, -0.21, 0.03), K('turbo', [TB.x - 0.04, TB.y, TB.z]),
      S('turbo', -0.015, TB.y, TB.z, 0.03), K('oncat', [TB.x - 0.09, TB.y, TB.z]), S('oncat', -0.045, 0.18, -0.25), S('oncat', -0.06, 0.12, -0.27),
      S('oncat', -0.0675, 0.035, -0.30, 0.06), S('oncat', -0.075, -0.05, -0.33),
      S('fap', -0.07, -0.12, -0.38), S('fap', -0.045, -0.19, -0.45), S('fap', -0.03, -0.2, -0.5), S('fap', -0.03, -0.2, -0.6, 0.08),
      S('fap', -0.03, -0.2, -0.88, 0.12), S('fap', -0.03, -0.2, -1.09, 0.08),
      S('arkaegzoz', -0.03, -0.2, -1.12), S('arkaegzoz', -0.12, -0.24, -1.4), S('arkaegzoz', -0.42, -0.25, -2.0), S('arkaegzoz', -0.44, -0.2, -2.635),
      S('arkaegzoz', -0.44, -0.1, -2.885), S('arkaegzoz', -0.36, -0.19, -3.185), S('arkaegzoz', -0.22, -0.23, -3.13),
      S('arkaegzoz', -0.12, -0.23, -3.30, 0.2), S('arkaegzoz', -0.36, -0.25, -3.40), S('arkaegzoz', -0.42, -0.27, -3.64), S('arkaegzoz', -0.43, -0.275, -3.69),
    ],
    dallar: CYL.map(x => ({ kat: true, pts: [silindir(x), K('kafa', [x, C.headBot + 0.03, -VZ]), K('kafa', [x, PORT_Y, -0.09]), K('egzozman', [x, PORT_Y, -0.13]),
      S('egzozman', x * 0.75 + 0.006, PORT_Y - 0.004, -0.158, 0.025), S('egzozman', COLL[0] + (x - COLL[0]) * 0.3, 0.27, -0.185, 0.025)] })),
  },
  { id: 'yakit', ad: 'Yakıt', renk: '#d8e83c', sistem: 'yakit', hiz: 0.2,
    yol: 'Depo → yakıt filtresi → yüksek basınç pompası → rail → enjektörler → dönüş hattı → depo',
    ana: [
      S('depo', 0.33, -0.02, -2.28, 0.03), S('yakithatti', 0.13, -0.22, -2.05, 0.012), S('yakithatti', 0.13, -0.29, -1.9, 0.012),
      S('yakithatti', 0.13, -0.29, -1.2, 0.012), S('yakithatti', 0.05, -0.28, -0.3, 0.012), S('yakithatti', 0.0, -0.28, 0.1, 0.012),
      S('yakithatti', -0.06, -0.1, 0.2, 0.012), S('yakithatti', -0.1, 0.05, 0.24, 0.012), S('yakithatti', -0.17, 0.195, 0.21, 0.012),
      S('yakitfiltre', -0.17, 0.25, 0.21), S('yakitfiltre', -0.17, 0.31, 0.21), S('yakitfiltre', -0.15, 0.36, 0.19, 0.015),
      S('ybpompa', -0.12, YP.v - 0.02, YP.u + 0.06, 0.015), K('ybpompa', [-0.14, YP.v, YP.u]),
      S('ybborular', -0.155, YP.v + 0.045, YP.u - 0.02, 0.012), S('ybborular', -0.17, 0.25, 0.15, 0.012), S('ybborular', -0.2, 0.31, 0.14, 0.012),
      S('ybborular', -0.2, 0.345, 0.128, 0.012), S('rail', -0.19, 0.345, 0.128, 0.02), S('rail', 0.19, 0.345, 0.128, 0.02),
    ],
    dallar: [
      // raydan enjektörlere (yakit.js ybborular ile aynı eksen): manifold gövdesinin altından enjektör rakoruna; 2. silindirin
      // borusu manifold boynunun yanından (x 0,087) dolaşır
      ...CYL.map(x => { const yan = Math.abs(x - DOSER[0]) < 0.045;
        const T = yan ? [[x, 0.362, 0.128], [x, 0.385, 0.14], [0.087, 0.41, 0.15], [0.087, 0.452, 0.125], [0.087, 0.4655, 0.095], [0.062, 0.4655, 0.055], [x, 0.464, 0.03], [x, 0.462, 0.02]]
          : [[x, 0.362, 0.128], [x, 0.392, 0.142], [x, 0.44, 0.138], [x, 0.4655, 0.105], [x, 0.4655, 0.05], [x, 0.464, 0.028], [x, 0.462, 0.02]];
        return { r: 0.0042, pts: [...T.map(q => K('ybborular', q)), K('enjektorler', [x, 0.455, 0.008]), K('enjektorler', [x, 0.43, 0]), K('enjektorler', [x, 0.26, 0])] }; }),
      { r: 0.0038, pts: [K('donus', [CYL[0], 0.481, -0.006]), K('donus', [CYL[1], 0.481, -0.006]), K('donus', [CYL[2], 0.481, -0.006]),
        K('donus', [CYL[3], 0.481, -0.006]), S('donus', -0.2, 0.47, -0.02, 0.015), S('donus', -0.25, 0.4, -0.02, 0.015), S('donus', -0.27, 0.2, 0.0, 0.015),
        S('yakithatti', -0.15, 0.195, 0.21, 0.012), S('yakithatti', -0.08, 0.05, 0.24, 0.012), S('yakithatti', -0.04, -0.1, 0.2, 0.012),
        S('yakithatti', 0.02, -0.28, 0.1, 0.012), S('yakithatti', 0.07, -0.28, -0.3, 0.012), S('yakithatti', 0.14, -0.305, -1.0, 0.03),
        S('yakithatti', 0.15, -0.29, -1.9, 0.012), S('yakithatti', 0.15, -0.22, -2.05, 0.012), S('depo', 0.35, 0.01, -2.25, 0.02)] },
    ],
  },
  { id: 'sogutma', ad: 'Soğutma suyu', renk: '#29e0c6', sistem: 'sogutma', hiz: 0.16,
    yol: 'Su pompası → blok → silindir kapağı → termostat → radyatör → pompa · kalorifer peteği kolu · genleşme kabı',
    ana: [
      K('supompasi', [-0.205, SP.v, SP.u]), P('blok', -0.19, 0.12, -0.075), P('blok', -0.05, 0.13, -0.078), P('blok', 0.12, 0.13, -0.078),
      P('blok', 0.17, 0.2, -0.07), P('kafa', 0.18, 0.28, -0.05), P('kafa', 0.205, 0.265, -0.01), P('sucikis', 0.245, 0.255, 0.0),
      P('sucikis', 0.25, 0.255, 0.05), S('hortumlar', 0.25, 0.255, 0.075, 0.03), S('hortumlar', 0.32, 0.3, 0.22, 0.03), S('hortumlar', 0.3, 0.22, 0.42, 0.03),
      S('hortumlar', 0.249, 0.14, 0.515, 0.03), K('radyator', [0.249, 0.14, RAD.z - 0.02]), K('radyator', [RAD.x + 0.2985, 0.11, RAD.z]),
      K('radyator', [RAD.x + 0.2985, 0.04, RAD.z]), K('radyator', [RAD.x, 0.03, RAD.z]), K('radyator', [RAD.x - 0.2985, 0.02, RAD.z]),
      K('radyator', [RAD.x - 0.2985, -0.15, RAD.z]), K('radyator', [-0.349, -0.17, RAD.z - 0.025]),
      S('hortumlar', -0.349, -0.17, 0.515, 0.03), S('hortumlar', -0.33, -0.15, 0.35, 0.03), S('hortumlar', -0.33, -0.06, 0.2, 0.03),
      S('hortumlar', -0.25, -0.03, 0.12, 0.03), P('blok', -0.21, 0.03, 0.04), K('supompasi', [-0.205, SP.v, SP.u]),
    ],
    dallar: [
      { r: 0.0045, pts: [S('kaloriferhortumlari', 0.255, 0.225, -0.068, 0.015), S('kaloriferhortumlari', 0.272, 0.225, -0.092, 0.015),
        S('kaloriferhortumlari', 0.325, 0.23, -0.16, 0.015), S('kaloriferhortumlari', 0.322, 0.235, -0.27, 0.015), S('kaloriferhortumlari', 0.24, 0.245, -0.38, 0.015),
        S('kaloriferhortumlari', 0.13, 0.225, -0.49, 0.015), S('kaloriferhortumlari', 0.045, 0.205, -0.53, 0.015),
        S('kaloriferpetegi', 0.03, 0.205, -0.566, 0.015), S('kaloriferpetegi', 0.02, 0.205, -0.64, 0.015), S('kaloriferpetegi', -0.06, 0.21, -0.705, 0.015),
        P('kaloriferpetegi', -0.052, 0.21, -0.775), P('kaloriferpetegi', 0.08, 0.2, -0.775), P('kaloriferpetegi', 0.17, 0.24, -0.775),
        P('kaloriferpetegi', 0.08, 0.285, -0.775), P('kaloriferpetegi', -0.052, 0.28, -0.775),
        S('kaloriferpetegi', -0.06, 0.28, -0.705, 0.015), S('kaloriferpetegi', 0.065, 0.245, -0.64, 0.015), S('kaloriferpetegi', 0.075, 0.245, -0.566, 0.015),
        S('kaloriferhortumlari', 0.087, 0.245, -0.53, 0.015), S('kaloriferhortumlari', 0.16, 0.262, -0.48, 0.015), S('kaloriferhortumlari', 0.27, 0.268, -0.36, 0.015),
        S('kaloriferhortumlari', 0.355, 0.25, -0.2, 0.015), S('kaloriferhortumlari', 0.36, 0.245, -0.12, 0.015), S('kaloriferhortumlari', 0.345, 0.243, -0.05, 0.015),
        S('kaloriferhortumlari', 0.312, 0.24, -0.02, 0.015), P('sucikis', 0.28, 0.24, -0.02)] },
      // genleşme kabı (M3: sağ önde, GEP'in arkasında-üstünde): radyatörün sağ üst köşesinden hava alma hortumu kabın iç ön köşesine;
      // kabın altındaki çıkıştan inen hortum alt radyatör hortumuna (pompa girişi) bağlanır
      { r: 0.0035, pts: [K('genlesme', [-0.349, 0.16, 0.53]), K('genlesme', [-0.36, 0.24, 0.46]), K('genlesme', [-0.375, 0.31, 0.40]),
        K('genlesme', [-0.385, 0.315, 0.372]), K('genlesme', [-0.40, 0.305, 0.33]), K('genlesme', [-0.46, 0.295, 0.295]), K('genlesme', [-0.50, 0.295, 0.28])] },
      { r: 0.0042, kat: true, pts: [K('genlesme', [-0.50, 0.29, 0.28]), K('genlesme', [-0.45, 0.235, 0.27]), K('genlesme', [-0.42, 0.205, 0.26]),
        K('genlesme', [-0.42, 0.186, 0.26]), K('genlesme', [-0.41, 0.12, 0.25]), K('genlesme', [-0.375, 0.03, 0.225]), K('genlesme', [-0.338, -0.045, 0.205])] },
    ],
  },
  { id: 'yag', ad: 'Yağ', renk: '#ffb43b', sistem: 'yag', hiz: 0.15,
    yol: 'Karter (süzgeç) → yağ pompası → yağ filtresi → ana yataklar ve eksantrikler → turbo → karter',
    ana: [
      S('yagpompasi', 0.06, -0.21, 0, 0.03), S('yagpompasi', 0.04, -0.195, 0, 0.02), S('yagpompasi', -0.06, -0.165, 0, 0.02), S('yagpompasi', -0.16, -0.13, 0, 0.02),
      P('yagpompasi', -0.18, -0.11, 0), P('blok', -0.17, -0.06, 0.08), P('blok', -0.11, -0.01, 0.12), S('yagfiltresi', -0.08, 0.02, 0.122, 0.03),
      P('yagfiltresi', -0.06, 0.05, 0.16), P('yagfiltresi', -0.08, 0.11, 0.158), P('yagfiltresi', -0.096, 0.05, 0.155), P('yagfiltresi', -0.10, 0.02, 0.125),
      P('blok', -0.10, 0.03, 0.075), P('blok', 0.0, 0.03, 0.075), P('blok', 0.19, 0.03, 0.075), P('blok', 0.205, 0.07, 0.0), P('blok', 0.17, 0.11, -0.12),
      S('turboyag', 0.12, 0.12, -0.13, 0.015), S('turboyag', 0.12, 0.2, -0.16, 0.015), S('turboyag', 0.09, 0.235, -0.22, 0.015), S('turboyag', 0.067, 0.22, -0.245, 0.015),
      K('turbo', [TB.x + 0.006, TB.y, TB.z]), K('turbo', [TB.x + 0.006, TB.y - 0.045, TB.z]),
      S('turboyag', 0.07, 0.09, -0.22, 0.02), S('turboyag', 0.08, 0.02, -0.16, 0.02), S('turboyag', 0.085, -0.03, -0.135, 0.02),
      P('karter', 0.08, -0.09, -0.11), P('karter', 0.07, -0.2, -0.03),
    ],
    dallar: [
      ...C.mainX.map(x => ({ r: 0.0042, pts: [P('blok', x, 0.03, 0.075), K('krank', [x, 0, 0])] })),
      { r: 0.0042, pts: [P('blok', 0.19, 0.03, 0.075), P('blok', 0.2, 0.12, 0.06), P('kafa', 0.2, 0.30, 0.04), K('kamlar', [0.17, C.camY, C.camZin]),
        K('kamlar', [-0.2, C.camY, C.camZin])] },
    ],
  },
  { id: 'fren', ad: 'Fren hidroliği', renk: '#ff4f9a', sistem: 'fren', hiz: 0.18,
    yol: 'Hidrolik deposu → ana merkez → ABS bloğu → 4 tekerleğin kaliperi',
    ana: [
      P('hidrolikdeposu', 0.447, 0.50, -0.29), P('hidrolikdeposu', 0.447, 0.40, -0.29), P('anamerkez', 0.45, 0.36, -0.29), P('anamerkez', 0.45, 0.36, -0.33),
      S('frenborulari', 0.45, 0.32, -0.318, 0.01), S('frenborulari', 0.45, 0.29, -0.32, 0.01), S('frenborulari', 0.438, 0.25, -0.33, 0.01),
      S('frenborulari', 0.37, 0.205, -0.395, 0.01), S('frenborulari', 0.37, 0.186, -0.405, 0.01), P('absblogu', 0.40, 0.13, -0.39),
    ],
    dallar: [
      { pts: [S('frenborulari', 0.435, 0.186, -0.375, 0.008), S('frenborulari', 0.435, 0.212, -0.375, 0.008), S('frenborulari', 0.52, 0.16, -0.37, 0.01),
        S('frenborulari', 0.62, 0.06, -0.40, 0.01), S('frenborulari', 0.68, 0.02, -0.37, 0.01), S('frenborulari', 0.711, 0.0, -0.3275, 0.012),
        P('kaliper', 0.79, 0.0, -0.29), P('kaliper', 0.816, -0.019, -0.254)] },
      { pts: [S('frenborulari', 0.36, 0.186, -0.375, 0.008), S('frenborulari', 0.36, 0.212, -0.375, 0.008), S('frenborulari', 0.30, 0.15, -0.445, 0.01),
        S('frenborulari', 0.20, 0.05, -0.47, 0.01), S('frenborulari', 0.0, 0.035, -0.475, 0.01), S('frenborulari', -0.40, 0.03, -0.47, 0.01),
        S('frenborulari', -0.50, 0.02, -0.40, 0.01), S('frenborulari', -0.551, 0.0, -0.3275, 0.012), P('kaliper', -0.63, 0.0, -0.29), P('kaliper', -0.656, -0.019, -0.254)] },
      { pts: [S('frenborulari', 0.385, 0.186, -0.375, 0.008), S('frenborulari', 0.385, 0.212, -0.44, 0.008), S('frenborulari', 0.50, 0.10, -0.50, 0.01),
        S('frenborulari', 0.56, -0.10, -0.54, 0.01), S('frenborulari', 0.56, -0.24, -0.64, 0.01), S('frenborulari', 0.56, -0.24, -1.5, 0.01),
        S('frenborulari', 0.56, -0.24, -2.45, 0.01), S('frenborulari', 0.62, -0.22, -2.70, 0.01), S('frenborulari', 0.68, -0.16, -2.885, 0.012),
        P('arkakaliper', 0.783, 0.006, -2.973), P('arkakaliper', 0.835, -0.024, -2.983)] },
      { pts: [S('frenborulari', 0.41, 0.186, -0.375, 0.008), S('frenborulari', 0.41, 0.212, -0.445, 0.008), S('frenborulari', 0.52, 0.10, -0.505, 0.01),
        S('frenborulari', 0.58, -0.10, -0.545, 0.01), S('frenborulari', 0.58, -0.24, -0.65, 0.01), S('frenborulari', 0.58, -0.24, -1.5, 0.01),
        S('frenborulari', 0.58, -0.24, -2.45, 0.01), S('frenborulari', 0.50, -0.20, -2.58, 0.01), S('frenborulari', 0.30, -0.15, -2.61, 0.01),
        S('frenborulari', -0.30, -0.14, -2.62, 0.01), S('frenborulari', -0.48, -0.14, -2.68, 0.01), S('frenborulari', -0.52, -0.14, -2.885, 0.012),
        P('arkakaliper', -0.623, 0.006, -2.973), P('arkakaliper', -0.675, -0.024, -2.983)] },
    ],
  },
  { id: 'klima', ad: 'Klima gazı', renk: '#b9a8ff', sistem: 'klima', hiz: 0.2,
    yol: 'Kompresör → kondenser ve kurutucu → genleşme valfi → evaporatör (ısıtıcı ünitesinde) → kompresör',
    ana: [
      P('kompresor', -0.21, -0.13, 0.22), S('klimaborulari', -0.15, -0.035, 0.22, 0.015), S('klimaborulari', -0.15, 0.0, 0.235, 0.015),
      S('klimaborulari', -0.11, -0.04, 0.33, 0.015), S('klimaborulari', -0.03, -0.24, 0.40, 0.015), S('klimaborulari', 0.10, -0.275, 0.48, 0.015),
      S('klimaborulari', 0.235, -0.275, 0.575, 0.015), S('klimaborulari', 0.266, -0.205, 0.612, 0.015), S('kondenser', 0.262, -0.17, 0.612, 0.02),
      P('kondenser', 0.262, 0.13, 0.612), P('kondenser', -0.36, 0.12, 0.612), P('kondenser', -0.36, 0.01, 0.612), P('kondenser', 0.24, 0.0, 0.612),
      P('kondenser', 0.24, -0.11, 0.612), P('kondenser', -0.36, -0.12, 0.612), P('kondenser', -0.385, -0.05, 0.612), P('kondenser', -0.385, -0.2, 0.612),
      S('klimaborulari', -0.385, -0.212, 0.612, 0.012), S('klimaborulari', -0.405, -0.22, 0.572, 0.012), S('klimaborulari', -0.425, -0.12, 0.45, 0.012),
      S('klimaborulari', -0.42, -0.01, 0.25, 0.012), S('klimaborulari', -0.415, 0.05, 0.06, 0.012), S('klimaborulari', -0.415, 0.085, -0.10, 0.012),
      S('klimaborulari', -0.41, 0.105, -0.33, 0.012), S('klimaborulari', -0.28, 0.17, -0.48, 0.012), S('klimaborulari', -0.15, 0.205, -0.53, 0.012),
      P('genlesmevalfi', -0.10, 0.205, -0.56), P('isiticiunitesi', -0.10, 0.21, -0.64), P('isiticiunitesi', 0.18, 0.21, -0.64),
      P('isiticiunitesi', 0.18, 0.33, -0.64), P('isiticiunitesi', -0.08, 0.30, -0.635), P('genlesmevalfi', -0.10, 0.24, -0.555),
      S('klimaborulari', -0.15, 0.235, -0.53, 0.012), S('klimaborulari', -0.26, 0.20, -0.47, 0.012), S('klimaborulari', -0.385, 0.13, -0.32, 0.012),
      S('klimaborulari', -0.39, 0.10, -0.05, 0.012), S('klimaborulari', -0.385, 0.03, 0.12, 0.012), S('klimaborulari', -0.30, 0.012, 0.20, 0.015),
      S('klimaborulari', -0.19, 0.002, 0.21, 0.015), S('klimaborulari', -0.19, -0.035, 0.22, 0.015), P('kompresor', -0.21, -0.13, 0.22),
    ],
  },
];

// ---- shader: kayan kesikli çizgi (parlak baş akış yönünde), oklar düz renk; derinlik testi yok → X-ray'in üstünde okunur ----
const VS = `attribute float d; attribute float k; varying float vD; varying float vK; varying float vF;
void main() { vD = d; vK = k; vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vF = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }`;
const FS = `uniform float uT; uniform float uOp; uniform float uSp; uniform vec3 uCol; varying float vD; varying float vK; varying float vF;
void main() { float sh = 0.55 + 0.45 * vF; vec3 lite = mix(uCol, vec3(1.0), 0.45); vec3 col; float a;
  if (vK > 0.5) { col = mix(uCol, vec3(1.0), 0.2) * (0.7 + 0.3 * vF); a = 0.95; }
  else { float ph = fract((vD - uT) / uSp); float dash = smoothstep(0.0, 0.55, ph) * (1.0 - step(0.62, ph));
    col = mix(uCol * sh * 0.7, lite * sh, dash); a = mix(0.32, 1.0, dash); }
  gl_FragColor = vec4(col, a * uOp); }`;

const hexRGB = h => { const n = parseInt(h.slice(1), 16); return new THREE.Vector3((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
const Y = new THREE.Vector3(0, 1, 0);

export class Akis {
  constructor(parent, entries, S) {
    this.parent = parent; this.S = S; this.on = new Set(); this.acik = false; this.meshes = {}; this.cache = new Map();
    this.byId = Object.fromEntries(entries.map(e => [e.p.id, e]));
    this.defs = AKISLAR;
  }
  // parçanın motor çerçevesindeki köşeleri (patlatma 0) ve kutusu
  _verts(id) {
    if (this.cache.has(id)) return this.cache.get(id);
    const e = this.byId[id]; if (!e) return null;
    const o = e.obj; o.updateMatrixWorld(true);
    const rel = new THREE.Matrix4().compose(e.base, o.quaternion, o.scale).multiply(o.matrixWorld.clone().invert());
    const out = [], v = new THREE.Vector3(), m = new THREE.Matrix4();
    o.traverse(c => {
      const pa = c.isMesh && c.geometry?.attributes?.position; if (!pa) return;
      m.multiplyMatrices(rel, c.matrixWorld);
      for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(m); out.push(v.x, v.y, v.z); }
    });
    const V = new Float32Array(out), box = new THREE.Box3();
    for (let i = 0; i < V.length; i += 3) box.expandByPoint(v.set(V[i], V[i + 1], V[i + 2]));
    const r = { V, box }; this.cache.set(id, r); return r;
  }
  _map(id, g, box) {                                  // REF kutusundaki noktayı parçanın gerçek kutusuna eşle
    const ref = REF[id]; if (!ref) return new THREE.Vector3(...g);
    const mn = box.min.toArray(), mx = box.max.toArray();
    return new THREE.Vector3(...g.map((x, a) => { const s = ref[1][a] - ref[0][a];
      return s < 1e-6 ? x + mn[a] - ref[0][a] : mn[a] + (x - ref[0][a]) / s * (mx[a] - mn[a]); }));
  }
  _snap(V, g, R = 0.04) {                             // köşe ortalamasına kaydır (boru ekseni / gövde içi)
    const R2 = R * R, mean = c => { let x = 0, y = 0, z = 0, n = 0;
      for (let i = 0; i < V.length; i += 3) { const dx = V[i] - c.x, dy = V[i + 1] - c.y, dz = V[i + 2] - c.z;
        if (dx * dx + dy * dy + dz * dz < R2) { x += V[i]; y += V[i + 1]; z += V[i + 2]; n++; } }
      return n ? new THREE.Vector3(x / n, y / n, z / n) : null; };
    let c = g.clone();
    if (!mean(c)) { let best = Infinity, bi = 0;                       // kürede köşe yoksa en yakın köşeden başla
      for (let i = 0; i < V.length; i += 3) { const d = (V[i] - g.x) ** 2 + (V[i + 1] - g.y) ** 2 + (V[i + 2] - g.z) ** 2; if (d < best) { best = d; bi = i; } }
      c.set(V[bi], V[bi + 1], V[bi + 2]); }
    for (let it = 0; it < 6; it++) { const m = mean(c); if (!m || m.distanceToSquared(c) < 1e-8) break; c = m; }
    return c;
  }
  _point(w) {
    if (w.k === 'K') return this.byId[w.p] ? new THREE.Vector3(...w.g) : null;
    const pv = this._verts(w.p); if (!pv) return null;
    const g = this._map(w.p, w.g, pv.box);
    return w.k === 'S' ? this._snap(pv.V, g, w.R) : g;
  }
  _pts(list) {                                        // noktaları çöz, çok yakın olanları ele
    const out = [];
    for (const w of list) { const p = this._point(w); if (p && (!out.length || p.distanceTo(out[out.length - 1]) > 0.004)) out.push(p); }
    return out;
  }
  _build(def) {
    const geos = [], paths = [], r0 = def.r || 0.0055;
    const nearest = p => { let best = null, bd = Infinity;            // önceki yollar üzerinde en yakın örnek
      for (const P of paths) for (const s of P) { const d = s.p.distanceToSquared(p); if (d < bd) { bd = d; best = s; } } return best; };
    const add = (pts, r, d0, back) => {
      const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), L = curve.getLength();
      const seg = Math.max(8, Math.ceil(L / 0.012)), tg = new THREE.TubeGeometry(curve, seg, r, 8, false);
      tg.deleteAttribute('uv');
      const n = tg.attributes.position.count, dd = new Float32Array(n), samp = [];
      for (let i = 0; i <= seg; i++) { const s = L * i / seg, dv = back ? d0 - (L - s) : d0 + s;
        for (let j = 0; j <= 8; j++) dd[i * 9 + j] = dv;
        samp.push({ p: curve.getPointAt(i / seg), d: dv }); }
      tg.setAttribute('d', new THREE.BufferAttribute(dd, 1)); tg.setAttribute('k', new THREE.BufferAttribute(new Float32Array(n), 1));
      geos.push(tg); paths.push(samp);
      const na = Math.max(1, Math.round(L / 0.3));                    // yön okları ~30 cm'de bir
      for (let a = 0; a < na; a++) {
        const t = (a + 0.5) / na, p = curve.getPointAt(t), tan = curve.getTangentAt(t), cg = new THREE.ConeGeometry(r * 2.4, r * 6, 10);
        cg.deleteAttribute('uv'); cg.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, tan)); cg.translate(p.x, p.y, p.z);
        const m = cg.attributes.position.count, s = L * t;
        cg.setAttribute('d', new THREE.BufferAttribute(new Float32Array(m).fill(back ? d0 - (L - s) : d0 + s), 1));
        cg.setAttribute('k', new THREE.BufferAttribute(new Float32Array(m).fill(1), 1));
        geos.push(cg);
      }
    };
    const ana = this._pts(def.ana);
    if (ana.length >= 2) add(ana, r0, 0, false);
    for (const dal of def.dallar || []) {
      const pts = this._pts(dal.pts); if (!pts.length) continue;
      const hook = paths.length ? nearest(dal.kat ? pts[pts.length - 1] : pts[0]) : null;
      const ucu = dal.kat ? pts[pts.length - 1] : pts[0];
      if (hook && hook.p.distanceTo(ucu) > 0.004) { if (dal.kat) pts.push(hook.p.clone()); else pts.unshift(hook.p.clone()); }
      if (pts.length >= 2) add(pts, dal.r || r0 * 0.82, hook ? hook.d : 0, !!dal.kat);
    }
    if (!geos.length) return null;
    const geo = mergeGeometries(geos, false); geos.forEach(g => g.dispose());
    const mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
      uniforms: { uT: { value: 0 }, uOp: { value: 1 }, uSp: { value: 0.09 }, uCol: { value: hexRGB(def.renk) } } });
    const mesh = new THREE.Mesh(geo, mat); mesh.name = 'akis:' + def.id; mesh.renderOrder = 50; mesh.raycast = () => {};
    this.parent.add(mesh);
    return mesh;
  }
  _mesh(id) {
    if (!(id in this.meshes)) { const def = this.defs.find(d => d.id === id); this.meshes[id] = def ? this._build(def) : null; this.cache.clear(); }   // köşe önbelleği bellekte kalmasın
    return this.meshes[id];
  }
  _apply() { for (const d of this.defs) { const m = this.meshes[d.id]; if (m) m.visible = this.acik && this.on.has(d.id) && m.material.uniforms.uOp.value > 0; } }
  show(id, on = true) { if (!this.defs.some(d => d.id === id)) return false; if (on) { this.on.add(id); if (this.acik) this._mesh(id); } else this.on.delete(id); this._apply(); return true; }
  hide(id) { return this.show(id, false); }
  toggle(id) { return this.show(id, !this.on.has(id)); }
  setAcik(v) { this.acik = !!v; if (v) for (const id of this.on) this._mesh(id); this._apply(); }
  active() { return [...this.on]; }
  // [U2] genel hız çarpanı: kullanıcı akışları daha yavaş istedi (duruşta ≈ 6–12 cm/sn, hava ≈ 9 cm/sn ≈ 1 çizgi/sn).
  // Değiştirmek için __atlas.akis.carpan = 0.45 (1 = eski hız). Çalıştır'da 2 kat (eskiden 3), devir bağlantısı aynı.
  get carpan() { return this._carpan ?? 0.4; }
  set carpan(v) { this._carpan = Math.max(0.05, Math.min(2, +v || 0.4)); }
  // her karede: zaman ilerler (Çalıştır'da 2 kat hızlı); patlatmada akışlar söner
  // Devir (S.rpm, devir.js): hız √(devir/800) ile artar. Üst sınır: karede en çok 0,3 çizgi aralığı (9 cm → 60 fps'te ≈ 1,6 m/sn,
  // 30 fps'te ≈ 0,8 m/sn); daha hızlısı titrer, geri akıyor gibi görünür. Gerçek debi devirle ~doğrusal artar; gösterim sıkıştırılmıştır.
  // Fren hidroliği devirden bağımsız. S.rpm yoksa eski davranış.
  tick(dt) {
    const op = Math.max(0, Math.min(1, 1 - this.S.exp / 0.25)), k = (this.S.run ? 2 : 1) * this.carpan;   // [U2] yavaş akış
    const r = this.S.rpm > 0 ? Math.sqrt(this.S.rpm / 800) : 0;
    const lim = Math.max(0.6, Math.min(1.8, 0.027 / Math.max(dt, 1e-3)));
    this._lim = this._lim ? this._lim + (lim - this._lim) * 0.05 : lim;             // kare süresi oynasa da hız titremesin
    for (const d of this.defs) { const m = this.meshes[d.id]; if (!m) continue;
      const v = r && d.id !== 'fren' ? Math.min(this._lim, d.hiz * k * r) : d.hiz * k;
      const u = m.material.uniforms; u.uOp.value = op; if (m.visible || this.on.has(d.id)) u.uT.value += dt * v; }
    this._apply();
  }
  info() { return Object.fromEntries(Object.entries(this.meshes).filter(([, m]) => m).map(([id, m]) => [id, { visible: m.visible, verts: m.geometry.attributes.position.count }])); }
}
