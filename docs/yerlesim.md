# Parça yerleşimi (sınır kutuları)

Motor çerçevesi, metre: orijin krank ekseni ortası; +X şanzıman tarafı, +Y yukarı, +Z aracın önü. Patlatma 0, krank açısı 0,35 rad. `tools/layout.py` ile üretildi; yeni parça eklerken çakışma kontrolü için kullan.

| Parça | id | Sistem | Güven | min (x / y / z) | max (x / y / z) |
|---|---|---|---|---|---|
| Silindir bloğu | `blok` | govde | Y | -0.219 / -0.107 / -0.167 | +0.229 / +0.235 / +0.167 |
| Ana yatak kepleri (5) | `kepler` | govde | T | -0.198 / -0.046 / -0.061 | +0.198 / +0.001 / +0.061 |
| Yağ karteri | `karter` | govde | T | -0.220 / -0.243 / -0.135 | +0.220 / -0.061 / +0.135 |
| Silindir kapağı | `kafa` | govde | D | -0.217 / +0.237 / -0.142 | +0.221 / +0.401 / +0.119 |
| Silindir kapağı contası | `conta` | govde | D | -0.215 / +0.235 / -0.106 | +0.215 / +0.237 / +0.119 |
| Eksantrik yatak gövdesi | `kamyatagi` | govde | T | -0.219 / +0.359 / -0.102 | +0.216 / +0.405 / +0.102 |
| Üst kapak (emme odası dahil) | `kapak` | govde | T | -0.218 / +0.401 / -0.122 | +0.264 / +0.506 / +0.219 |
| Motor üst koruma kapağı | `motorkapagi` | govde | T | -0.212 / +0.470 / -0.127 | +0.237 / +0.529 / +0.162 |
| Krank mili | `krank` | krank | Y | -0.301 / -0.100 / -0.095 | +0.233 / +0.100 / +0.095 |
| Pistonlar (4) | `pistonlar` | krank | Y | -0.182 / +0.070 / -0.043 | +0.182 / +0.232 / +0.043 |
| Segmanlar (3 × 4) | `segmanlar` | krank | D | -0.182 / +0.124 / -0.042 | +0.182 / +0.223 / +0.042 |
| Biyeller (4) | `biyeller` | krank | D | -0.151 / -0.094 / -0.067 | +0.151 / +0.213 / +0.067 |
| Krank triger dişlisi (21 diş) | `krankdisli` | krank | D | -0.252 / -0.046 / -0.046 | -0.221 / +0.046 / +0.046 |
| Krank göbeği / devir sensörü hedefi | `hedef` | krank | D | -0.262 / -0.064 / -0.064 | -0.253 / +0.064 / +0.064 |
| Krank kasnağı (titreşim sönümleyici) | `kasnak` | krank | T | -0.310 / -0.092 / -0.092 | -0.229 / +0.092 / +0.092 |
| Tahrik plakası (otomatik şanzıman) | `flexplate` | krank | Y | +0.217 / -0.187 / -0.187 | +0.244 / +0.187 / +0.187 |
| Eksantrik milleri (emme + egzoz) | `kamlar` | supap | T | -0.250 / +0.345 / -0.059 | +0.207 / +0.400 / +0.060 |
| Emme supapları (8) | `emmesupap` | supap | D | -0.171 / +0.237 / -0.000 | +0.171 / +0.343 / +0.029 |
| Egzoz supapları (8) | `egzozsupap` | supap | D | -0.169 / +0.232 / -0.027 | +0.169 / +0.343 / -0.002 |
| Supap yayları ve tablaları (16) | `yaylar` | supap | D | -0.168 / +0.298 / -0.027 | +0.168 / +0.344 / +0.027 |
| Makaralı parmak külbütörler (16) | `kulbutor` | supap | D | -0.161 / +0.334 / -0.055 | +0.161 / +0.355 / +0.055 |
| Hidrolik boşluk ayarlayıcılar (16) | `itici` | supap | D | -0.162 / +0.311 / -0.061 | +0.162 / +0.344 / +0.061 |
| Eksantrikler arası zincir | `kamzincir` | supap | T | -0.200 / +0.346 / -0.058 | -0.190 / +0.403 / +0.058 |
| Triger kayışı (116 diş) | `kayis` | triger | D | -0.249 / -0.035 / -0.139 | -0.223 / +0.440 / +0.187 |
| Eksantrik dişlisi (42 diş) | `kamdisli` | triger | D | -0.260 / +0.299 / -0.105 | -0.222 / +0.446 / +0.041 |
| Gergi makarası | `gergi` | triger | D | -0.498 / +0.283 / +0.033 | -0.222 / +0.366 / +0.111 |
| Avara makarası | `avara` | triger | D | -0.498 / +0.199 / -0.145 | -0.222 / +0.277 / -0.067 |
| Yakıt pompası dişlisi | `pompadisli` | triger | T | -0.260 / +0.126 / +0.108 | -0.222 / +0.210 / +0.192 |
| Triger kapakları (üst, alt, arka) | `kapaklar` | triger | Y | -0.269 / -0.054 / -0.158 | -0.217 / +0.458 / +0.205 |
| Su pompası | `supompasi` | sogutma | D | -0.250 / +0.042 / -0.140 | -0.207 / +0.147 / -0.037 |
| Turbo (Garrett GT1749V, değişken geometrili) | `turbo` | hava | T | -0.036 / +0.088 / -0.335 | +0.178 / +0.272 / -0.174 |
| Turbo yağ besleme ve dönüş boruları | `turboyag` | hava | T | +0.057 / -0.036 / -0.252 | +0.127 / +0.239 / -0.122 |
| Hava filtresi kutusu | `havakutusu` | hava | Y | +0.324 / +0.119 / -0.131 | +0.718 / +0.410 / +0.567 |
| Hava debimetresi (MAF) | `debimetre` | hava | D | +0.240 / +0.268 / -0.132 | +0.330 / +0.387 / -0.048 |
| Turbo emiş hortumu | `turbogiris` | hava | Y | +0.166 / +0.153 / -0.285 | +0.281 / +0.345 / -0.072 |
| Intercooler (hava-hava soğutucu) | `intercooler` | hava | Y | +0.460 / -0.198 / +0.495 | +0.660 / +0.158 / +0.585 |
| Turbo basınç hortumları | `ichortum` | hava | T | +0.087 / -0.304 / -0.274 | +0.493 / +0.484 / +0.565 |
| Hava kelebeği (dozaj valfi) | `dozaj` | hava | T | +0.199 / +0.419 / +0.211 | +0.313 / +0.491 / +0.280 |
| Egzoz manifoldu | `egzozman` | egzoz | D | -0.199 / +0.222 / -0.228 | +0.199 / +0.333 / -0.051 |
| Manifold ısı kalkanı | `isikalkani` | egzoz | T | -0.200 / +0.237 / -0.230 | +0.200 / +0.351 / -0.122 |
| Ön katalizör (turbo çıkışı) | `oncat` | egzoz | T | -0.124 / -0.069 / -0.371 | -0.006 / +0.229 / -0.201 |
| Katalizör + partikül filtresi (FAP) | `fap` | egzoz | Y | -0.117 / -0.283 / -1.120 | +0.057 / -0.031 / -0.304 |
| FAP fark basınç sensörü ve boruları | `fapsensor` | egzoz | T | -0.054 / -0.155 / -1.081 | +0.195 / +0.360 / -0.155 |
| Ara boru ve arka susturucu | `arkaegzoz` | egzoz | T | -0.475 / -0.327 / -3.696 | +0.142 / -0.075 / -1.112 |
| EGR valfi | `egrvalf` | egr | T | +0.233 / +0.340 / +0.098 | +0.306 / +0.454 / +0.241 |
| EGR soğutucusu ve boruları | `egrsogutucu` | egr | T | +0.180 / +0.294 / -0.151 | +0.303 / +0.395 / +0.122 |
| Vakum elektrovalfleri ve vakum deposu | `egrvakum` | egr | T | -0.045 / -0.080 / -0.297 | +0.307 / +0.411 / +0.203 |
| Yüksek basınç pompası (Siemens) | `ybpompa` | yakit | T | -0.222 / +0.112 / +0.095 | -0.112 / +0.245 / +0.217 |
| Common rail (yakıt rampası) | `rail` | yakit | T | -0.212 / +0.325 / +0.103 | +0.240 / +0.362 / +0.140 |
| Enjektörler (4) | `enjektorler` | yakit | T | -0.153 / +0.243 / -0.022 | +0.153 / +0.483 / +0.031 |
| Yüksek basınç boruları | `ybborular` | yakit | T | -0.206 / +0.210 / +0.018 | +0.151 / +0.481 / +0.154 |
| Enjektör dönüş hattı | `donus` | yakit | T | -0.273 / +0.200 / -0.025 | +0.148 / +0.488 / +0.003 |
| Yakıt filtresi (su sensörlü) | `yakitfiltre` | yakit | Y | -0.221 / +0.184 / +0.161 | -0.120 / +0.370 / +0.291 |
| Yakıt gidiş-dönüş hatları ve yakıt soğutucu | `yakithatti` | yakit | T | -0.173 / -0.316 / -2.052 | +0.172 / +0.197 / +0.244 |
| Yakıt deposu ve FAP katkı deposu | `depo` | yakit | T | -0.765 / -0.326 / -3.075 | +0.645 / +0.464 / -2.040 |
| Motor beyni (enjeksiyon kontrol ünitesi) | `beyin` | yakit | T | +0.408 / +0.380 / +0.205 | +0.632 / +0.509 / +0.467 |
| Radyatör | `radyator` | sogutma | Y | -0.373 / -0.242 / +0.520 | +0.280 / +0.202 / +0.586 |
| Elektrikli soğutma fanı | `fan` | sogutma | T | -0.320 / -0.257 / +0.441 | +0.220 / +0.217 / +0.542 |
| Genleşme (su) kabı | `genlesme` | sogutma | T | -0.485 / +0.156 / +0.190 | -0.315 / +0.418 / +0.534 |
| Su çıkış gövdesi ve termostat | `sucikis` | sogutma | T | +0.215 / +0.210 / -0.065 | +0.310 / +0.310 / +0.080 |
| Radyatör hortumları | `hortumlar` | sogutma | T | -0.368 / -0.189 / +0.066 | +0.344 / +0.318 / +0.528 |
| Yağ pompası ve zinciri | `yagpompasi` | yag | T | -0.213 / -0.213 / -0.050 | +0.098 / +0.023 / +0.050 |
| Yağ filtresi gövdesi ve kartuşu | `yagfiltresi` | yag | T | -0.147 / -0.025 / +0.098 | -0.035 / +0.148 / +0.203 |
| Yağ çubuğu ve kılavuzu | `yagcubugu` | yag | Y | +0.143 / -0.030 / +0.112 | +0.167 / +0.493 / +0.169 |
| Piston yağ fıskiyeleri (4) | `fiskiyeler` | yag | T | -0.146 / +0.043 / -0.056 | +0.146 / +0.088 / -0.018 |
| Alternatör (şarj dinamosu) | `alternator` | aksesuar | T | -0.302 / +0.040 / +0.185 | -0.100 / +0.200 / +0.350 |
| Klima kompresörü | `kompresor` | aksesuar | T | -0.306 / -0.224 / +0.146 | -0.114 / -0.035 / +0.294 |
| Aksesuar (V) kayışı | `akskayis` | aksesuar | D | -0.293 / -0.208 / -0.075 | -0.271 / +0.168 / +0.301 |
| Aksesuar kayışı gergi makarası | `akgergi` | aksesuar | D | -0.298 / +0.028 / +0.051 | -0.268 / +0.179 / +0.156 |
| Marş motoru | `mars` | elektrik | T | +0.225 / -0.016 / -0.240 | +0.418 / +0.134 / -0.140 |
| Akü | `aku` | elektrik | Y | +0.560 / +0.153 / +0.125 | +0.769 / +0.410 / +0.435 |
| Kızdırma bujileri (4) ve kontrol kutusu | `kizdirma` | elektrik | D | -0.330 / +0.243 / -0.117 | +0.150 / +0.409 / +0.095 |
| Otomatik şanzıman (ZF 4HP20) | `sanziman` | aktarma | T | +0.227 / -0.222 / -0.264 | +0.600 / +0.212 / +0.203 |
| Şanzıman beyni (TCU) | `sanzimanbeyni` | aktarma | T | +0.351 / +0.167 / +0.025 | +0.523 / +0.207 / +0.127 |
| Şanzıman yağ soğutucusu | `sanzimansogutucu` | aktarma | T | +0.363 / -0.083 / +0.115 | +0.466 / +0.128 / +0.228 |
| Aks milleri (sol, sağ) | `akslar` | aktarma | Y | -0.744 / -0.144 / -0.207 | +0.904 / -0.027 / -0.113 |
| Sağ motor takozu (hidrolik) | `takozsag` | aktarma | T | -0.535 / +0.398 / -0.035 | -0.215 / +0.501 / +0.256 |
| Sol takoz (şanzıman) | `takozsol` | aktarma | T | +0.540 / +0.165 / -0.090 | +0.780 / +0.250 / +0.030 |
| Tork kolu (alt bağlantı) | `torkkolu` | aktarma | T | +0.090 / -0.276 / -0.396 | +0.150 / -0.139 / -0.090 |
| Ön lastikler (205/60 R16) | `lastik` | ontakim | Y | -0.804 / -0.421 / -0.487 | +0.965 / +0.233 / +0.167 |
| Ön jantlar (6,5J16) | `jant` | ontakim | Y | -0.786 / -0.315 / -0.381 | +0.946 / +0.127 / +0.061 |
| Ön fren diskleri | `frendiski` | ontakim | T | -0.746 / -0.239 / -0.305 | +0.905 / +0.051 / -0.015 |
| Ön fren kaliperleri ve balatalar | `kaliper` | ontakim | T | -0.726 / -0.109 / -0.332 | +0.886 / +0.043 / -0.168 |
| Ön göbekler ve rulmanlar | `gobek` | ontakim | Y | -0.756 / -0.162 / -0.228 | +0.916 / -0.026 / -0.092 |
| Porya (aks taşıyıcı) ve salıncak pimi | `porya` | ontakim | T | -0.670 / -0.216 / -0.341 | +0.830 / +0.176 / -0.096 |
| Alt salıncaklar ve burçlar | `altsalincak` | ontakim | T | -0.678 / -0.260 / -0.409 | +0.838 / -0.187 / +0.056 |
| Rotiller | `rotiller` | ontakim | T | -0.664 / -0.240 / -0.190 | +0.824 / +0.046 / -0.124 |
| Ön amortisörler | `amortisor` | ontakim | T | -0.566 / +0.106 / -0.276 | +0.726 / +0.432 / -0.144 |
| Ön helezon yaylar | `yay` | ontakim | Y | -0.585 / +0.212 / -0.295 | +0.745 / +0.376 / -0.125 |
| Ön viraj demiri ve bağlantı çubukları | `virajdemiri` | ontakim | T | -0.545 / -0.180 / -0.403 | +0.705 / +0.159 / -0.204 |
| Direksiyon kutusu (kremayer) | `direksiyonkutusu` | direksiyon | T | -0.220 / -0.225 / -0.395 | +0.380 / -0.012 / -0.264 |
| Rot kolları, rot başları ve körükler | `rotkollari` | direksiyon | T | -0.654 / -0.169 / -0.344 | +0.814 / -0.073 / -0.267 |
| Elektro-hidrolik direksiyon pompası (GEP) | `gep` | direksiyon | T | +0.555 / -0.185 / +0.175 | +0.792 / +0.136 / +0.404 |
| Direksiyon boruları ve yağ soğutucusu | `direksiyonboru` | direksiyon | T | +0.268 / -0.236 / -0.367 | +0.733 / +0.066 / +0.481 |
| Direksiyon ara mili ve kardan | `direksiyonmili` | direksiyon | T | +0.270 / -0.050 / -0.752 | +0.491 / +0.342 / -0.356 |
| Fren servosu (Ø250) | `frenservosu` | fren | Y | +0.321 / +0.231 / -0.570 | +0.579 / +0.489 / -0.352 |
| Fren ana merkezi | `anamerkez` | fren | T | +0.391 / +0.322 / -0.372 | +0.509 / +0.396 / -0.190 |
| Fren hidroliği deposu | `hidrolikdeposu` | fren | Y | +0.378 / +0.396 / -0.355 | +0.515 / +0.548 / -0.225 |
| Vakum pompası | `vakumpompasi` | fren | T | +0.216 / +0.329 / -0.074 | +0.238 / +0.431 / -0.000 |
| Servo vakum hortumu ve çek valf | `vakumhortumu` | fren | T | +0.219 / +0.427 / -0.356 | +0.391 / +0.475 / -0.037 |
| ABS hidrolik bloğu ve beyni | `absblogu` | fren | T | +0.297 / +0.051 / -0.560 | +0.516 / +0.181 / -0.345 |
| Fren boruları ve klipsleri | `frenborulari` | fren | T | -0.623 / -0.274 / -2.980 | +0.783 / +0.320 / -0.235 |
| Arka lastikler (205/60 R16) | `arkalastik` | arkatakim | Y | -0.780 / -0.421 / -3.212 | +0.940 / +0.233 / -2.558 |
| Arka jantlar (6,5J16) | `arkajant` | arkatakim | Y | -0.761 / -0.315 / -3.106 | +0.921 / +0.127 / -2.664 |
| Arka göbek rulmanları ve ABS çarkı | `arkagobek` | arkatakim | Y | -0.731 / -0.160 / -2.951 | +0.891 / -0.028 / -2.819 |
| Arka porya (salıncak pimi) | `arkaporya` | arkatakim | T | -0.658 / -0.246 / -3.073 | +0.818 / +0.081 / -2.742 |
| Arka fren diskleri ve toz sacları | `arkadisk` | arkatakim | T | -0.720 / -0.246 / -3.037 | +0.879 / +0.058 / -2.733 |
| Arka kaliperler (el frenli) ve balatalar | `arkakaliper` | arkatakim | Y | -0.723 / -0.100 / -3.052 | +0.883 / +0.048 / -2.918 |
| Arka kollar ve burçlar | `arkakollar` | arkatakim | T | -0.641 / -0.249 / -3.115 | +0.801 / +0.142 / -2.655 |
| Arka travers (aks şasisi) | `arkatravers` | arkatakim | T | -0.265 / -0.244 / -3.151 | +0.425 / -0.054 / -2.619 |
| Arka viraj demiri ve bağlantı çubukları | `arkavirajdemiri` | arkatakim | T | -0.284 / -0.225 / -3.038 | +0.444 / -0.190 / -2.959 |
| Arka helezon yaylar | `arkayay` | arkatakim | T | -0.397 / -0.211 / -2.957 | +0.557 / +0.062 / -2.813 |
| Arka amortisörler | `arkaamortisor` | arkatakim | T | -0.576 / -0.219 / -3.120 | +0.736 / +0.252 / -3.031 |
| El freni kolu ve telleri | `elfreni` | arkatakim | T | -0.606 / -0.273 / -3.022 | +0.766 / +0.092 / -1.104 |
| Klima kondenseri ve kurutucu | `kondenser` | klima | T | -0.414 / -0.236 / +0.560 | +0.345 / +0.196 / +0.641 |
| Klima boruları ve servis ventilleri | `klimaborulari` | klima | T | -0.432 / -0.290 / -0.538 | +0.275 / +0.247 / +0.622 |
| Genleşme valfi (ekspansiyon valfi) | `genlesmevalfi` | klima | Y | -0.135 / +0.170 / -0.614 | -0.065 / +0.270 / -0.504 |
| Isıtıcı / klima ünitesi (evaporatör gövdesi) | `isiticiunitesi` | klima | T | -0.460 / -0.052 / -0.925 | +0.285 / +0.481 / -0.504 |
| Kabin fanı (kalorifer motoru) | `kabinfani` | klima | Y | -0.434 / +0.140 / -0.884 | -0.166 / +0.297 / -0.616 |
| Polen filtresi (aktif karbonlu) | `polenfiltresi` | klima | Y | -0.433 / +0.172 / -0.860 | -0.165 / +0.212 / -0.640 |
| Kalorifer peteği | `kaloriferpetegi` | klima | T | -0.071 / +0.140 / -0.792 | +0.200 / +0.340 / -0.563 |
| Kalorifer hortumları | `kaloriferhortumlari` | klima | T | +0.018 / +0.193 / -0.561 | +0.371 / +0.282 / -0.008 |
| Kaput (açık) | `kaput` | kaporta | T | -0.775 / +0.418 / -0.625 | +0.935 / +1.382 / +0.501 |
| Ön tampon ve ızgara | `onpanel` | kaporta | T | -0.757 / -0.225 / +0.709 | +0.917 / +0.341 / +0.904 |
| Çamurluklar, marşpiyeller ve davlumbazlar | `camurluklar` | kaporta | T | -0.832 / -0.261 / -3.551 | +0.992 / +0.625 / +0.709 |
| Sol kapılar (ön ve arka) | `solkapilar` | kaporta | T | +0.889 / -0.260 / -2.363 | +1.089 / +0.647 / -0.651 |
| Sağ kapılar (ön ve arka) | `sagkapilar` | kaporta | T | -0.929 / -0.260 / -2.363 | -0.729 / +0.647 / -0.651 |
| Tavan ve direkler | `tavan` | kaporta | T | -0.791 / +0.533 / -3.071 | +0.951 / +1.030 / -0.591 |
| Camlar | `camlar` | kaporta | T | -0.775 / +0.571 / -3.071 | +0.935 / +0.985 / -0.651 |
| Bagaj kapağı ve arka tampon | `bagaj` | kaporta | T | -0.813 / -0.144 / -3.842 | +0.973 / +0.643 / -3.071 |
| Farlar ve stop lambaları | `farlar` | kaporta | T | -0.816 / +0.127 / -3.760 | +0.976 / +0.603 / +0.670 |
| Gövde iskeleti | `govdeiskeleti` | kaporta | T | -0.700 / -0.165 / -3.710 | +0.860 / +0.554 / +0.795 |
| Silindir kapağı cıvataları (10) | `kafacivata` | civata | D | -0.198 / +0.192 / -0.087 | +0.198 / +0.327 / +0.087 |
| Ana yatak cıvataları (10) | `kepcivata` | civata | D | -0.198 / -0.051 / -0.057 | +0.198 / +0.039 / +0.057 |
| Biyel cıvataları (8) | `biyelcivata` | civata | D | -0.149 / -0.081 / -0.061 | +0.149 / +0.068 / +0.061 |
