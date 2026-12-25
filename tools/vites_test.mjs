// Şanzıman içi sayısal testi (ikinci gece D1-A): ZF 4HP20 vites oranları.
// 1) BUILD'leri Node'da oluşturur; her viteste birkaç krank açısında (th) giriş mili, çıkış dişlisi ve diferansiyel düğümlerinin
//    dönüş açılarını ölçer. Oran = Δgiriş / Δçıkış; vites.json'daki oranla karşılaştırır (tolerans %1). Diferansiyelle toplam oran
//    = oran × son çevrim. P ve N'de çıkış durmalı.
// 2) vites.json'daki diş sayılarından Willis denklemiyle oranları hesaplar ve tabloyla uyumunu yazar.
// 3) Planet setinin çıkış elemanı (O) ile çıkış dişlisi, konvertör türbini ile giriş mili aynı açıda mı; anim'ler saf mı.
// Kullanım: node tools/vites_test.mjs [site_dir]   (three: site_dir/node_modules/three; check_build.mjs gibi)
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const site = path.resolve(process.argv[2] || path.join(path.dirname(new URL(import.meta.url).pathname), '..'));
const imp = f => import(pathToFileURL(path.join(site, f)).href);
const THREE = await imp('node_modules/three/build/three.module.js');
const { BUILD } = await imp('builders.js');
const { birlestir } = await imp('birlestir.js');
const J = JSON.parse(fs.readFileSync(path.join(site, 'vites.json'), 'utf8'));
const mkCtx = () => ({ mat: (c, o = {}) => { const m = new THREE.MeshStandardMaterial({ color: c }); m.userData = { base: new THREE.Color(c), shell: o.kabuk || 0 }; return m; } });

let hata = 0;
const yaz = s => console.log(s);
const bad = s => { hata++; yaz('  HATA ' + s); };
const parts = {};
for (const id of ['konvertor', 'debriyajlar', 'planetsetleri', 'aradisli', 'diferansiyel', 'sanzimanpompasi', 'frenler', 'valfgovdesi']) {
  parts[id] = birlestir(BUILD[id](mkCtx()));                                   // uygulamadaki gibi birleştirilmiş kopya
}
const node = (id, ad) => { const n = parts[id].getObjectByName(ad); if (!n) throw new Error(`${id}: '${ad}' düğümü yok`); return n; };
const giris = node('debriyajlar', 'giris'), cikis = node('aradisli', 'cikis'), dif = node('diferansiyel', 'dif');
const turbin = node('konvertor', 'turbin'), O = node('planetsetleri', 'O');
const run = S => { for (const p of Object.values(parts)) p.traverse(o => o.userData.anim?.(S.th, S)); };
const aci = (S, n) => { run(S); return n.rotation.x; };

yaz('== 1) anim ölçümü: oran = Δgiriş / Δçıkış (th = 0,3 → 0,3 + k·1,7)');
const son = J.sonCevrim.oran, TOL = 0.01;
const durumlar = [['R'], ['1'], ['2'], ['3'], ['4'], ['D', '1'], ['D', '2'], ['D', '3'], ['D', '4'], ['P'], ['N']];
yaz('  vites | ölçülen oran | tablo | fark   | toplam (dif.) | beklenen');
for (const [v, d] of durumlar) {
  for (const rpm of [800, 3000]) {
    const S0 = { vites: v, vitesD: d, rpm, th: 0.3, vitesFaz: {} };
    const g0 = aci(S0, giris), c0 = cikis.rotation.x, f0 = dif.rotation.x, t0 = turbin.rotation.x, o0 = O.rotation.x;
    for (const k of [1, 2, 5]) {
      const S1 = { ...S0, th: 0.3 + k * 1.7 };
      const g1 = aci(S1, giris), dg = g1 - g0, dc = cikis.rotation.x - c0, df = dif.rotation.x - f0;
      if (Math.abs((turbin.rotation.x - t0) - dg) > 1e-9) bad(`${v}${d || ''}: türbin ile giriş mili farklı döndü`);
      if (Math.abs((O.rotation.x - o0) - dc) > 1e-9) bad(`${v}${d || ''}: planet çıkışı (O) ile çıkış dişlisi farklı döndü`);
      const tv = d || v;
      if (v === 'P' || v === 'N') { if (Math.abs(dc) > 1e-12 || Math.abs(df) > 1e-12) bad(`${v}: çıkış dönmemeli (Δ=${dc})`); if (k === 1 && rpm === 800) yaz(`  ${v.padEnd(5)} | çıkış durdu   |   —   |   —    |       —       |    —`); continue; }
      const oran = dg / dc, tablo = J.oranlar[tv], fark = (oran - tablo) / tablo, top = dg / df;
      if (Math.abs(fark) > TOL) bad(`${v}${d || ''} rpm ${rpm} th +${k * 1.7}: oran ${oran.toFixed(4)} ≠ tablo ${tablo}`);
      if (Math.abs(top / (tablo * son) - 1) > TOL) bad(`${v}${d || ''}: toplam ${top.toFixed(3)} ≠ ${(tablo * son).toFixed(3)}`);
      if (k === 1 && rpm === 800) yaz(`  ${(v + (d ? '/' + d : '')).padEnd(5)} | ${oran.toFixed(4).padStart(12)} | ${String(tablo).padStart(5)} | ${(fark * 100).toFixed(2).padStart(5)}% | ${top.toFixed(3).padStart(13)} | ${(tablo * son).toFixed(3)}`);
    }
  }
}

yaz('== 2) diş sayılarından Willis (vites.json disler + vitesler.kapali)');
const D = J.disler, a1 = D.R1 / D.S1, a2 = D.R2 / D.S2;
const KOS = { B: ['S2', 1], E: ['Q', 1], C: ['S2', 0], D: ['Q', 0], F: ['S1', 0] }, IX = { S1: 0, S2: 1, O: 2, Q: 3 };
function coz(kapali) {
  const A = [[1, 0, -(1 + a1), a1, 0], [0, 1, a2, -(1 + a2), 0]];
  for (const k of kapali) { const [u, val] = KOS[k], r = [0, 0, 0, 0, val]; r[IX[u]] = 1; A.push(r); }
  for (let c = 0; c < 4; c++) { let p = c; for (let r = c + 1; r < 4; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < 4; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 5; k++) A[r][k] -= f * A[c][k]; } }
  return A[2][4] / A[2][2];
}
yaz(`  1. takım çember/güneş ${D.R1}/${D.S1} = ${a1.toFixed(4)} · 2. takım ${D.R2}/${D.S2} = ${a2.toFixed(4)}`);
yaz('  vites | kapalı | Willis  | tablo (Wikipedia) | fark');
for (const v of ['R', '1', '2', '3', '4']) {
  const kap = J.vitesler[v].kapali, w = 1 / coz(kap), t = J.oranlar[v], f = (w - t) / t;
  yaz(`  ${v.padEnd(5)} | ${kap.join('+').padEnd(6)} | ${w.toFixed(4).padStart(7)} | ${String(t).padStart(17)} | ${(f * 100).toFixed(2)}%`);
  if (Math.abs(f) > TOL) bad(`Willis ${v}: ${w.toFixed(4)} ≠ ${t}`);
}
const sc = D.araBuyuk / D.cikis * D.diferansiyel / D.araPinyon;
yaz(`  son çevrim: ${D.araBuyuk}/${D.cikis} × ${D.diferansiyel}/${D.araPinyon} = ${sc.toFixed(4)} (vites.json ${son})`);
if (Math.abs(sc / son - 1) > 1e-3) bad('son çevrim tutarsız');
for (const [k, n] of [['P1', (D.R1 - D.S1) / 2], ['P2', (D.R2 - D.S2) / 2]]) if (D[k] !== n) bad(`${k} diş sayısı ${D[k]} ≠ (R−S)/2 = ${n}`);

yaz('== 3) saflık: aynı (th, S) → aynı poz; S = {} ile hata/NaN yok');
const poz = () => { const out = []; for (const p of Object.values(parts)) p.traverse(o => { out.push(o.position.x, o.position.y, o.position.z, o.quaternion.x, o.quaternion.y, o.quaternion.z, o.quaternion.w);
  if (o.isInstancedMesh) out.push(...o.instanceMatrix.array); }); return out; };
const SA = { vites: '2', rpm: 3000, th: 4.2, vitesFaz: { O: 0.3 } };
run(SA); const p1 = poz(); run({ vites: '4', th: 9.1 }); run(SA); const p2 = poz();
if (p1.some((x, i) => Math.abs(x - p2[i]) > 1e-12)) bad('anim saf değil (aynı durum farklı poz)');
try { run({}); run({ th: NaN, vites: 7, rpm: 'x' }); if (poz().some(x => !Number.isFinite(x))) bad('S eksikken NaN'); } catch (e) { bad('S eksikken istisna: ' + e.message); }
yaz(hata ? `SONUÇ: ${hata} HATA` : 'SONUÇ: TEMİZ (her viteste ölçülen oran tabloyla %1 içinde; Willis oranları tabloyla uyumlu)');
process.exit(hata ? 1 : 0);
