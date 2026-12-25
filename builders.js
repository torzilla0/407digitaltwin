// 407 2.0 HDi — parça şekil üreticileri: dizin.
// Şekiller builders/ altında sistem dosyalarındadır (govde.js, krank.js … kaporta.js); ortak yardımcılar,
// sabitler ve BUILD kaydı builders/ortak.js'te. app.js yalnız bu dosyadan içe aktarır.
import './builders/govde.js';
import './builders/krank.js';
import './builders/supap.js';
import './builders/triger.js';
import './builders/sogutma.js';
import './builders/hava.js';
import './builders/egzoz.js';
import './builders/egr.js';
import './builders/yakit.js';
import './builders/yag.js';
import './builders/aksesuar.js';
import './builders/elektrik.js';
import './builders/aktarma.js';
import './builders/ontakim.js';
import './builders/direksiyon.js';
import './builders/fren.js';
import './builders/arkatakim.js';
import './builders/klima.js';
import './builders/tesisat.js';
import './builders/kabin.js';
import './builders/kaporta.js';
import './builders/civata.js';
export { C, beltPath, PULLEYS, BUILD, slider, VITESLER, kolKonumu } from './builders/ortak.js';
export { camLift } from './builders/supap.js';
export { steerInfo } from './builders/ontakim.js';
