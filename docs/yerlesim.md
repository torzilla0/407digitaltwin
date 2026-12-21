# Parça yerleşimi (sınır kutuları)

Motor çerçevesi, metre: orijin krank ekseni ortası; +X şanzıman tarafı, +Y yukarı, +Z aracın önü. Patlatma 0, krank açısı 0,35 rad. `tools/layout.py` ile üretildi; yeni parça eklerken çakışma kontrolü için kullan.

| Parça | id | Sistem | Güven | min (x / y / z) | max (x / y / z) |
|---|---|---|---|---|---|
| Silindir bloğu | `blok` | govde | Y | -0.215 / -0.107 / -0.167 | +0.229 / +0.235 / +0.167 |
| Ana yatak kepleri (5) | `kepler` | govde | T | -0.198 / -0.043 / -0.061 | +0.198 / +0.001 / +0.061 |
| Yağ karteri | `karter` | govde | T | -0.220 / -0.231 / -0.135 | +0.220 / -0.073 / +0.135 |
| Silindir kapağı | `kafa` | govde | D | -0.215 / +0.237 / -0.124 | +0.215 / +0.401 / +0.112 |
| Silindir kapağı contası | `conta` | govde | D | -0.215 / +0.235 / -0.106 | +0.215 / +0.237 / +0.106 |
| Eksantrik yatak gövdesi | `kamyatagi` | govde | T | -0.217 / +0.371 / -0.098 | +0.215 / +0.405 / +0.098 |
| Üst kapak (emme odası dahil) | `kapak` | govde | T | -0.209 / +0.401 / -0.096 | +0.263 / +0.496 / +0.219 |
| Motor üst koruma kapağı | `motorkapagi` | govde | T | -0.212 / +0.472 / -0.127 | +0.237 / +0.529 / +0.162 |
| Krank mili | `krank` | krank | Y | -0.300 / -0.098 / -0.091 | +0.233 / +0.098 / +0.091 |
| Pistonlar (4) | `pistonlar` | krank | Y | -0.182 / +0.070 / -0.042 | +0.182 / +0.232 / +0.042 |
| Segmanlar (3 × 4) | `segmanlar` | krank | D | -0.182 / +0.124 / -0.042 | +0.182 / +0.223 / +0.042 |
| Biyeller (4) | `biyeller` | krank | D | -0.152 / -0.094 / -0.067 | +0.152 / +0.213 / +0.067 |
| Krank triger dişlisi (21 diş) | `krankdisli` | krank | D | -0.250 / -0.040 / -0.040 | -0.222 / +0.040 / +0.040 |
| Krank göbeği / devir sensörü hedefi | `hedef` | krank | D | -0.262 / -0.064 / -0.064 | -0.253 / +0.064 / +0.064 |
| Krank kasnağı (titreşim sönümleyici) | `kasnak` | krank | T | -0.309 / -0.092 / -0.092 | -0.229 / +0.092 / +0.092 |
| Tahrik plakası (otomatik şanzıman) | `flexplate` | krank | Y | +0.232 / -0.187 / -0.187 | +0.243 / +0.187 / +0.187 |
| Eksantrik milleri (emme + egzoz) | `kamlar` | supap | T | -0.250 / +0.345 / -0.059 | +0.205 / +0.400 / +0.060 |
| Emme supapları (8) | `emmesupap` | supap | D | -0.171 / +0.237 / -0.000 | +0.171 / +0.343 / +0.029 |
| Egzoz supapları (8) | `egzozsupap` | supap | D | -0.169 / +0.232 / -0.027 | +0.169 / +0.343 / -0.002 |
| Supap yayları ve tablaları (16) | `yaylar` | supap | D | -0.167 / +0.298 / -0.026 | +0.167 / +0.344 / +0.026 |
| Makaralı parmak külbütörler (16) | `kulbutor` | supap | D | -0.161 / +0.334 / -0.055 | +0.161 / +0.355 / +0.055 |
| Hidrolik boşluk ayarlayıcılar (16) | `itici` | supap | D | -0.162 / +0.311 / -0.061 | +0.162 / +0.344 / +0.061 |
| Eksantrikler arası zincir | `kamzincir` | supap | T | -0.199 / +0.346 / -0.058 | -0.191 / +0.403 / +0.058 |
| Triger kayışı (116 diş) | `kayis` | triger | D | -0.249 / -0.035 / -0.139 | -0.223 / +0.439 / +0.187 |
| Eksantrik dişlisi (42 diş) | `kamdisli` | triger | D | -0.250 / +0.299 / -0.105 | -0.222 / +0.446 / +0.041 |
| Gergi makarası | `gergi` | triger | D | -0.250 / +0.279 / +0.033 | -0.217 / +0.361 / +0.111 |
| Avara makarası | `avara` | triger | D | -0.250 / +0.199 / -0.145 | -0.222 / +0.277 / -0.067 |
| Yakıt pompası dişlisi | `pompadisli` | triger | T | -0.250 / +0.126 / +0.108 | -0.222 / +0.210 / +0.192 |
| Triger kapakları (üst, alt, arka) | `kapaklar` | triger | Y | -0.266 / -0.054 / -0.158 | -0.217 / +0.458 / +0.205 |
| Su pompası | `supompasi` | sogutma | D | -0.250 / +0.055 / -0.135 | -0.207 / +0.145 / -0.045 |
| Turbo (Garrett GT1749V, değişken geometrili) | `turbo` | hava | T | -0.030 / +0.100 / -0.337 | +0.178 / +0.253 / -0.171 |
| Turbo yağ besleme ve dönüş boruları | `turboyag` | hava | T | +0.059 / -0.034 / -0.252 | +0.126 / +0.239 / -0.126 |
| Hava filtresi kutusu | `havakutusu` | hava | Y | +0.330 / +0.126 / -0.120 | +0.710 / +0.405 / +0.567 |
| Hava debimetresi (MAF) | `debimetre` | hava | D | +0.240 / +0.272 / -0.128 | +0.330 / +0.370 / -0.052 |
| Turbo emiş hortumu | `turbogiris` | hava | Y | +0.166 / +0.156 / -0.277 | +0.277 / +0.342 / -0.075 |
| Intercooler (hava-hava soğutucu) | `intercooler` | hava | Y | +0.460 / -0.186 / +0.498 | +0.660 / +0.148 / +0.582 |
| Turbo basınç hortumları | `ichortum` | hava | T | +0.088 / -0.300 / -0.274 | +0.487 / +0.482 / +0.565 |
| Hava kelebeği (dozaj valfi) | `dozaj` | hava | T | +0.203 / +0.423 / +0.215 | +0.295 / +0.487 / +0.265 |
| Egzoz manifoldu | `egzozman` | egzoz | D | -0.199 / +0.222 / -0.228 | +0.199 / +0.333 / -0.116 |
| Manifold ısı kalkanı | `isikalkani` | egzoz | T | -0.200 / +0.237 / -0.228 | +0.200 / +0.345 / -0.122 |
| Ön katalizör (turbo çıkışı) | `oncat` | egzoz | T | -0.122 / -0.060 / -0.365 | -0.013 / +0.214 / -0.217 |
| Katalizör + partikül filtresi (FAP) | `fap` | egzoz | Y | -0.112 / -0.282 / -1.120 | +0.052 / -0.031 / -0.304 |
| FAP fark basınç sensörü ve boruları | `fapsensor` | egzoz | T | -0.054 / -0.153 / -1.081 | +0.192 / +0.345 / -0.155 |
| Ara boru ve arka susturucu | `arkaegzoz` | egzoz | T | -0.474 / -0.315 / -3.646 | +0.130 / -0.075 / -1.112 |
| EGR valfi | `egrvalf` | egr | T | +0.233 / +0.343 / +0.107 | +0.305 / +0.454 / +0.241 |
| EGR soğutucusu ve boruları | `egrsogutucu` | egr | T | +0.180 / +0.294 / -0.151 | +0.303 / +0.395 / +0.122 |
| Vakum elektrovalfleri ve vakum deposu | `egrvakum` | egr | T | -0.045 / -0.080 / -0.297 | +0.292 / +0.411 / +0.203 |
| Yüksek basınç pompası (Siemens) | `ybpompa` | yakit | T | -0.222 / +0.126 / +0.108 | -0.115 / +0.230 / +0.192 |
| Common rail (yakıt rampası) | `rail` | yakit | T | -0.190 / +0.334 / +0.117 | +0.225 / +0.362 / +0.139 |
| Enjektörler (4) | `enjektorler` | yakit | T | -0.150 / +0.243 / -0.021 | +0.150 / +0.480 / +0.020 |
| Yüksek basınç boruları | `ybborular` | yakit | T | -0.206 / +0.211 / +0.018 | +0.151 / +0.481 / +0.154 |
| Enjektör dönüş hattı | `donus` | yakit | T | -0.273 / +0.200 / -0.025 | +0.140 / +0.485 / +0.003 |
| Yakıt filtresi (su sensörlü) | `yakitfiltre` | yakit | Y | -0.216 / +0.195 / +0.164 | -0.124 / +0.354 / +0.290 |
| Yakıt gidiş-dönüş hatları ve yakıt soğutucu | `yakithatti` | yakit | T | -0.173 / -0.312 / -2.052 | +0.170 / +0.197 / +0.244 |
| Yakıt deposu ve FAP katkı deposu | `depo` | yakit | T | -0.717 / -0.260 / -3.046 | +0.645 / +0.299 / -2.040 |
| Motor beyni (enjeksiyon kontrol ünitesi) | `beyin` | yakit | T | +0.420 / +0.380 / +0.205 | +0.620 / +0.498 / +0.355 |
| Radyatör | `radyator` | sogutma | Y | -0.369 / -0.220 / +0.520 | +0.269 / +0.180 / +0.585 |
| Elektrikli soğutma fanı | `fan` | sogutma | T | -0.252 / -0.222 / +0.475 | +0.152 / +0.182 / +0.535 |
| Genleşme (su) kabı | `genlesme` | sogutma | T | -0.485 / +0.156 / +0.190 | -0.315 / +0.415 / +0.534 |
| Su çıkış gövdesi ve termostat | `sucikis` | sogutma | T | +0.215 / +0.220 / -0.040 | +0.310 / +0.310 / +0.080 |
| Radyatör hortumları | `hortumlar` | sogutma | T | -0.367 / -0.188 / +0.066 | +0.342 / +0.318 / +0.528 |
| Yağ pompası ve zinciri | `yagpompasi` | yag | T | -0.213 / -0.212 / -0.050 | +0.095 / +0.023 / +0.050 |
| Yağ filtresi gövdesi ve kartuşu | `yagfiltresi` | yag | T | -0.147 / -0.010 / +0.102 | -0.038 / +0.137 / +0.200 |
| Yağ çubuğu ve kılavuzu | `yagcubugu` | yag | Y | +0.139 / -0.030 / +0.135 | +0.171 / +0.474 / +0.155 |
| Piston yağ fıskiyeleri (4) | `fiskiyeler` | yag | T | -0.146 / +0.046 / -0.056 | +0.146 / +0.084 / -0.021 |
| Alternatör (şarj dinamosu) | `alternator` | aksesuar | T | -0.294 / +0.042 / +0.188 | -0.140 / +0.198 / +0.352 |
| Klima kompresörü | `kompresor` | aksesuar | T | -0.300 / -0.224 / +0.146 | -0.120 / -0.060 / +0.294 |
| Aksesuar (V) kayışı | `akskayis` | aksesuar | D | -0.293 / -0.208 / -0.075 | -0.271 / +0.168 / +0.301 |
| Aksesuar kayışı gergi makarası | `akgergi` | aksesuar | D | -0.294 / +0.065 / +0.051 | -0.261 / +0.179 / +0.149 |
| Marş motoru | `mars` | elektrik | T | +0.225 / +0.005 / -0.235 | +0.400 / +0.134 / -0.145 |
| Akü | `aku` | elektrik | Y | +0.572 / +0.165 / +0.140 | +0.748 / +0.385 / +0.420 |
| Kızdırma bujileri (4) ve kontrol kutusu | `kizdirma` | elektrik | D | -0.330 / +0.243 / -0.117 | +0.146 / +0.368 / +0.093 |
| Otomatik şanzıman (ZF 4HP20) | `sanziman` | aktarma | T | +0.227 / -0.210 / -0.255 | +0.600 / +0.185 / +0.185 |
| Şanzıman beyni (TCU) | `sanzimanbeyni` | aktarma | T | +0.390 / +0.167 / +0.025 | +0.510 / +0.197 / +0.115 |
| Şanzıman yağ soğutucusu | `sanzimansogutucu` | aktarma | T | +0.365 / -0.083 / +0.115 | +0.464 / +0.080 / +0.200 |
| Aks milleri (sol, sağ) | `akslar` | aktarma | Y | -0.730 / -0.154 / -0.220 | +0.860 / -0.034 / -0.100 |
| Sağ motor takozu (hidrolik) | `takozsag` | aktarma | T | -0.535 / +0.398 / -0.035 | -0.215 / +0.501 / +0.256 |
| Sol takoz (şanzıman) | `takozsol` | aktarma | T | +0.540 / +0.165 / -0.090 | +0.780 / +0.250 / +0.030 |
| Tork kolu (alt bağlantı) | `torkkolu` | aktarma | T | +0.095 / -0.265 / -0.385 | +0.145 / -0.160 / -0.095 |
| Ön lastikler (205/60 R16) | `lastik` | ontakim | Y | -0.803 / -0.421 / -0.486 | +0.962 / +0.233 / +0.167 |
| Ön jantlar (6,5J16) | `jant` | ontakim | Y | -0.783 / -0.309 / -0.375 | +0.942 / +0.121 / +0.055 |
| Ön fren diskleri | `frendiski` | ontakim | T | -0.744 / -0.239 / -0.305 | +0.904 / +0.051 / -0.015 |
| Ön fren kaliperleri ve balatalar | `kaliper` | ontakim | T | -0.719 / -0.078 / -0.315 | +0.879 / +0.043 / -0.200 |
| Ön göbekler ve rulmanlar | `gobek` | ontakim | Y | -0.756 / -0.162 / -0.228 | +0.916 / -0.026 / -0.092 |
| Porya (aks taşıyıcı) ve salıncak pimi | `porya` | ontakim | T | -0.704 / -0.204 / -0.345 | +0.864 / +0.176 / -0.065 |
| Alt salıncaklar ve burçlar | `altsalincak` | ontakim | T | -0.689 / -0.258 / -0.388 | +0.849 / -0.189 / +0.030 |
| Rotiller | `rotiller` | ontakim | T | -0.703 / -0.227 / -0.184 | +0.863 / +0.012 / -0.136 |
| Ön amortisörler | `amortisor` | ontakim | T | -0.560 / +0.106 / -0.270 | +0.720 / +0.412 / -0.150 |
| Ön helezon yaylar | `yay` | ontakim | Y | -0.580 / +0.212 / -0.290 | +0.740 / +0.374 / -0.130 |
| Ön viraj demiri ve bağlantı çubukları | `virajdemiri` | ontakim | T | -0.548 / -0.174 / -0.392 | +0.708 / +0.159 / -0.203 |
| Silindir kapağı cıvataları (10) | `kafacivata` | civata | D | -0.198 / +0.192 / -0.087 | +0.198 / +0.327 / +0.087 |
| Ana yatak cıvataları (10) | `kepcivata` | civata | D | -0.198 / -0.051 / -0.057 | +0.198 / +0.039 / +0.057 |
| Biyel cıvataları (8) | `biyelcivata` | civata | D | -0.148 / -0.080 / -0.060 | +0.148 / +0.068 / +0.060 |
