// Devir kaydırıcısı ve motor eğrileri (ikinci gece D1-C, ROADMAP 7.3).
// Alt çubuğa (.ctrl, Direksiyon'un yanına) "Devir" kaydırıcısı (800–4500 dev/dk → S.rpm) ve küçük "Eğriler" düğmesi ekler.
// Eğriler kartı: tork, güç, turbo basıncı, yakıt miktarı (tam yük; dört küçük grafik, ortak devir ekseni, her grafikte tek eksen).
// O anki devirde dikey işaret; grafiğe dokununca (ya da sürükleyince) devir oraya gelir.
//   S.rpm  sahibi bu modül. Tarayıcıda hatırlanır (api.LS 'rpm').
//   S.vgt  turbo kanat açıklığı 0 kapalı … 1 açık: devirden (devir.json "vgt") yazılır; S.ders doluyken (ders oynarken) YAZILMAZ.
//          Ders bitince bir sonraki karede devire göre geri yazılır. S.rpm/S.vgt değişince api.pose() çağrılır.
//   Çalıştır hızı app.js döngüsünde: dev/sn = S.rpm / 60 / GOSTERIM_N (gerçek hız göz için çok yüksek; gösterim yavaşlatılır).
//   Akış hızı akis.js tick'inde (devirle artar, okunur kalsın diye sınırlı).
// Veri: devir.json (eğri noktaları, kaynaklar; kaynağı olmayan her değer "yaklaşık"). Güç torktan hesaplanır: P = T·n/9549.
// app.js'e kancayla bağlanır: init(api) — api = window.__atlas + yardımcılar. Test/video: window.__atlas.devir.

export const GOSTERIM_N = 25;                  // gösterim = gerçek devrin 1/25'i: 800 dev/dk (13,3 dev/sn) → 32 dev/dk (0,53 dev/sn)
export const RPM_MIN = 800, RPM_MAX = 4500, RPM_ADIM = 50;

// ---- saf hesaplar (Node'dan da çağrılabilir; DOM yok) ----
export const sinirla = n => Math.max(RPM_MIN, Math.min(RPM_MAX, Math.round((+n || RPM_MIN) / RPM_ADIM) * RPM_ADIM));   // kullanıcı girişi: 50'ye yuvarla
const aralikta = n => (Number.isFinite(+n) ? Math.max(RPM_MIN, Math.min(RPM_MAX, +n)) : RPM_MIN);                                 // başka modülün yazdığı değer: yalnız sınırla
export function ara(xs, ys, x) {                // doğrusal ara değer; uçlarda sabit
  if (x <= xs[0]) return ys[0];
  for (let i = 1; i < xs.length; i++) if (x <= xs[i]) { const t = (x - xs[i - 1]) / (xs[i] - xs[i - 1]); return ys[i - 1] + t * (ys[i] - ys[i - 1]); }
  return ys[ys.length - 1];
}
export const vgtHesap = (D, rpm) => ara(D.vgt.map(p => p[0]), D.vgt.map(p => p[1]), rpm);
export function hesapla(D, rpm) {               // rpm sınırlanmaz (grafik çizimi ara değerleri de ister)
  const tork = ara(D.rpm, D.tork, rpm);
  return { rpm, tork, guc: tork * rpm / 9549, basinc: ara(D.rpm, D.basinc, rpm), yakit: ara(D.rpm, D.yakit, rpm), vgt: vgtHesap(D, rpm) };
}

// ---- grafik ölçeği: her küçük grafik 200 × 131 birim (viewBox) ----
export const G = { w: 200, h: 131, x0: 31, x1: 192, y0: 26, y1: 104 };
export const PANOLAR = [
  { id: 'tork', ad: 'Tork', birim: 'Nm', min: 0, max: 400, adim: 100 },
  { id: 'guc', ad: 'Güç', birim: 'kW', min: 0, max: 120, adim: 40 },
  { id: 'basinc', ad: 'Turbo basıncı', birim: 'bar, mutlak', min: 1, max: 2.5, adim: 0.5 },
  { id: 'yakit', ad: 'Yakıt', birim: 'mg/çevrim', min: 0, max: 70, adim: 20 },
];
export const xOf = rpm => G.x0 + (rpm - RPM_MIN) / (RPM_MAX - RPM_MIN) * (G.x1 - G.x0);
export const rpmOf = x => RPM_MIN + (x - G.x0) / (G.x1 - G.x0) * (RPM_MAX - RPM_MIN);
export const yOf = (v, p) => G.y1 - (v - p.min) / (p.max - p.min) * (G.y1 - G.y0);
// çizilen yol: her 25 dev/dk'da bir nokta (güç torktan hesaplandığı için iki tablo noktası arasında da doğru eğilir)
export function yolNoktalari(D, id) {
  const out = [];
  for (let n = RPM_MIN; n <= RPM_MAX; n += 25) out.push([n, hesapla(D, n)[id]]);
  return out;
}

const CSS = `
#bEgri{white-space:nowrap}
.dv{display:flex;gap:8px;align-items:center;color:var(--mut);font-size:14px}
#rDevir{width:min(170px,24vw)}
.dv output{min-width:6.6em;color:var(--ink);font-variant-numeric:tabular-nums;white-space:nowrap}
.egri{position:fixed;top:78px;left:10px;width:min(440px,calc(100% - 20px));max-height:calc(100% - var(--dock-h,110px) - 110px);overflow-y:auto;
  background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:8px 12px 10px;z-index:3;font-size:14px;line-height:1.35;overscroll-behavior:contain}
.egri[hidden]{display:none}
.egri h3{margin:0 34px 2px 0;font-size:17px}
.egri .x{position:absolute;top:2px;right:2px;background:none;border:0;font-size:22px;padding:2px 12px;min-height:40px}
.egri .eg-alt{color:var(--mut);font-size:12.5px;margin:0 0 5px}
.egri .eg-oku{font-variant-numeric:tabular-nums;font-size:14.5px;margin:0 0 1px}
.egri .eg-oku b{font-weight:600}
.egri .eg-oku2{color:var(--mut);font-size:12.5px;margin:0 0 6px}
.eg-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.eg-grid svg{display:block;width:100%;height:auto;background:#0f1216;border:1px solid var(--line);border-radius:10px;touch-action:none;cursor:crosshair;user-select:none;-webkit-user-select:none}
.eg-grid text{fill:var(--mut);font-size:10.5px;font-family:inherit}
.eg-grid .eg-ad{fill:var(--ink);font-size:12px;font-weight:600}
.eg-grid .eg-yk{fill:#f2b84b;font-size:10px}
.eg-grid .eg-kl{fill:var(--ink);font-size:10.5px;font-weight:600;paint-order:stroke;stroke:#0f1216;stroke-width:3px;stroke-linejoin:round}
.eg-grid .eg-izgara{stroke:#262b33;stroke-width:1}
.eg-grid .eg-eksen{stroke:#3a414b;stroke-width:1}
.eg-grid .eg-cizgi{fill:none;stroke:#338ced;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
.eg-grid .eg-kay{fill:#0f1216;stroke:var(--ink);stroke-width:2}
.eg-grid .eg-isaret{stroke:var(--ink);stroke-width:1.5;opacity:.75}
.eg-grid .eg-nokta{fill:#338ced;stroke:#0f1216;stroke-width:2}
.egri .eg-not{color:var(--mut);font-size:12px;margin:6px 0 2px}
.egri .eg-hk{width:11px;height:11px;vertical-align:-1px;fill:none;stroke:var(--ink);stroke-width:2}
.egri details{font-size:13px;margin:4px 0 0}
.egri summary{cursor:pointer;color:var(--mut);padding:4px 0}
.egri table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:12.5px;margin:2px 0 6px}
.egri th,.egri td{border-top:1px solid var(--line);padding:2px 4px;text-align:right}
.egri th{color:var(--mut);font-weight:600}
.egri ul{margin:2px 0 4px;padding-left:18px;font-size:12px;color:var(--mut)}
.egri a{color:#9cc3ff;word-break:break-word}
body:has(#list.show) .egri,body:has(#help.show) .egri{display:none}
body:has(.rh-pill:not([hidden])) .egri{top:124px}
@media (orientation:portrait) and (min-width:721px){.egri{width:min(400px,calc(100% - 430px))}}
@media (max-width:720px){
  .egri{top:64px;left:10px;right:10px;width:auto}
  body:has(#egri:not([hidden])) .kart{display:none}
}
.egri .eg-oku span,.egri .eg-oku2 span{white-space:nowrap}`;

export async function init(api) {
  const { S, hooks, $, esc, LS } = api;
  let D;
  try { D = await (await fetch('devir.json')).json(); } catch (e) { console.warn('devir.json okunamadı', e); return; }
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const sayi = (v, b = 0) => v.toLocaleString('tr-TR', { minimumFractionDigits: b, maximumFractionDigits: b });

  // ---- alt çubuk: Devir kaydırıcısı + Eğriler düğmesi (Direksiyon'un hemen sağına) ----
  const lab = document.createElement('label');
  lab.className = 'dv'; lab.title = 'Motor devri (dev/dk) · çift dokunuş: rölanti (800)';
  lab.innerHTML = `Devir <input id="rDevir" type="range" min="${RPM_MIN}" max="${RPM_MAX}" step="${RPM_ADIM}" value="800" aria-label="Motor devri, dakikada devir"><output for="rDevir">800 dev/dk</output>`;
  const btn = document.createElement('button');
  btn.id = 'bEgri'; btn.type = 'button'; btn.textContent = 'Eğriler';
  btn.title = 'Motor eğrileri: tork, güç, turbo basıncı, yakıt'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'egri');
  const ctrl = document.querySelector('.dock .ctrl'), steer = $('rSteer')?.closest('label');
  if (steer && steer.parentNode === ctrl) steer.after(lab, btn);
  else { const stat = $('stat'); if (stat && stat.parentNode === ctrl) ctrl.insertBefore(lab, stat); else ctrl?.appendChild(lab); lab.after(btn); }
  const kay = lab.querySelector('input'), cikti = lab.querySelector('output');

  // ---- eğriler kartı ----
  const kart = document.createElement('aside');
  kart.id = 'egri'; kart.className = 'egri'; kart.hidden = true; kart.setAttribute('aria-label', 'Motor eğrileri');
  const kaynakli = D.kaynakli;
  function panoSvg(p) {
    const ticks = []; for (let v = p.min; v <= p.max + 1e-9; v += p.adim) ticks.push(+v.toFixed(3));
    const yt = ticks.map(v => `<line class="eg-izgara" x1="${G.x0}" x2="${G.x1}" y1="${yOf(v, p).toFixed(1)}" y2="${yOf(v, p).toFixed(1)}"/>`
      + `<text x="${G.x0 - 4}" y="${(yOf(v, p) + 3.5).toFixed(1)}" text-anchor="end">${esc(sayi(v, p.adim < 1 ? 1 : 0))}</text>`).join('');
    const xt = [1000, 2000, 3000, 4000].map(n => `<line class="eg-izgara" x1="${xOf(n).toFixed(1)}" x2="${xOf(n).toFixed(1)}" y1="${G.y0}" y2="${G.y1}"/>`
      + `<text x="${xOf(n).toFixed(1)}" y="${G.y1 + 13}" text-anchor="middle">${n}</text>`).join('');
    const yol = yolNoktalari(D, p.id).map(([n, v], i) => `${i ? 'L' : 'M'}${xOf(n).toFixed(1)} ${yOf(v, p).toFixed(1)}`).join('');
    // kaynaklı değerler: içi boş halka + yazı
    let kl = '';
    for (const k of kaynakli.filter(k => k.olcu === p.id)) {
      const ns = Array.isArray(k.rpm) ? k.rpm : [k.rpm], y = yOf(k.deger, p);
      kl += ns.map(n => `<circle class="eg-kay" cx="${xOf(n).toFixed(1)}" cy="${y.toFixed(1)}" r="3.6"/>`).join('');
      const xm = ns.reduce((a, b) => a + b, 0) / ns.length, sag = xOf(xm) > (G.x0 + G.x1) / 2;
      const yazi = `${sayi(k.deger, k.deger % 1 ? 1 : 0)} ${k.birim.split(' ')[0]}`;
      kl += `<text class="eg-kl" x="${(xOf(xm) + (ns.length > 1 ? 0 : sag ? -7 : 7)).toFixed(1)}" y="${(y - 7).toFixed(1)}" text-anchor="${ns.length > 1 ? 'middle' : sag ? 'end' : 'start'}">${esc(yazi)}</text>`;
    }
    return `<svg viewBox="0 0 ${G.w} ${G.h}" data-pano="${p.id}" role="img" aria-label="${esc(`${p.ad} (${p.birim}), yaklaşık eğri; dokun: devir buraya gelsin`)}">
      <text class="eg-ad" x="4" y="13">${esc(p.ad)} <tspan class="eg-bi" style="font-weight:400;fill:var(--mut);font-size:10.5px">${esc(p.birim)}</tspan></text>
      <text class="eg-yk" x="${G.w - 4}" y="13" text-anchor="end">yaklaşık</text>
      ${yt}${xt}<line class="eg-eksen" x1="${G.x0}" x2="${G.x1}" y1="${G.y1}" y2="${G.y1}"/>
      <path class="eg-cizgi" d="${yol}"/><line class="eg-isaret" x1="0" x2="0" y1="${G.y0 - 4}" y2="${G.y1}"/>
      ${kl}<circle class="eg-nokta" cx="0" cy="0" r="4.2"/>
      <text x="${G.x1}" y="${G.h - 2}" text-anchor="end" style="font-size:9.5px">dev/dk</text>
    </svg>`;
  }
  const tablo = () => `<table><tr><th>dev/dk</th><th>Nm</th><th>kW</th><th>bar*</th><th>mg</th></tr>${D.rpm.map(n => { const v = hesapla(D, n);
    return `<tr><td>${n}</td><td>${sayi(v.tork)}</td><td>${sayi(v.guc, 1)}</td><td>${sayi(v.basinc, 2)}</td><td>${sayi(v.yakit, 1)}</td></tr>`; }).join('')}</table>`;
  kart.innerHTML = `<button class="x" data-eg="kapat" aria-label="Eğrileri kapat">×</button>
    <h3>Motor eğrileri</h3>
    <p class="eg-alt">Tam yükte (gaz sonuna kadar). Grafiğe dokun: devir oraya gelir.</p>
    <p class="eg-oku" aria-live="polite"></p><p class="eg-oku2"></p>
    <div class="eg-grid">${PANOLAR.map(panoSvg).join('')}</div>
    <p class="eg-not"><svg class="eg-hk" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4"/></svg> Kaynaklı değer. Gerisi yaklaşık: yayımlanmış eğri tablosu bulunamadı. Basınç mutlak (atmosfer ≈ 1 bar dahil); yakıt torktan hesaplandı.</p>
    <details><summary>Tablo ve kaynaklar</summary>${tablo()}
      <p class="eg-not">* bar, mutlak.</p>${[['Tork ve güç', D.torkNot], ['Turbo basıncı', D.basincNot], ['Yakıt', D.yakitNot], ['Turbo kanatları', D.vgtNot]]
        .map(([b, t]) => `<p class="eg-not"><b>${esc(b)}:</b> ${esc(t)}</p>`).join('')}
      <ul>${D.kaynaklar.map(k => `<li><a href="${esc(k.url)}" target="_blank" rel="noopener">${esc(k.ad)}</a>: ${esc(k.ne)}</li>`).join('')}</ul></details>`;
  document.body.appendChild(kart);
  const oku = kart.querySelector('.eg-oku'), oku2 = kart.querySelector('.eg-oku2');
  const svgs = [...kart.querySelectorAll('svg[data-pano]')];
  const isaret = svgs.map(s => ({ s, p: PANOLAR.find(p => p.id === s.dataset.pano), l: s.querySelector('.eg-isaret'), c: s.querySelector('.eg-nokta') }));

  // ---- durum ----
  const kaynakliMi = (olcu, n) => kaynakli.some(k => k.olcu === olcu && (Array.isArray(k.rpm) ? n >= k.rpm[0] && n <= k.rpm[1] : n === k.rpm));
  let son = null, sonVgt = null;                          // en son yansıtılan devir ve kanat açıklığı
  function yansit() {                                     // S.rpm → kaydırıcı, yazılar, işaretler
    const n = S.rpm, nY = Math.round(n); son = n; sonVgt = S.vgt;
    if (+kay.value !== n) kay.value = n;
    cikti.textContent = `${nY} dev/dk`;
    if (kart.hidden) return;
    const v = hesapla(D, n), t = (o, s) => (kaynakliMi(o, n) || (o === 'guc' && kaynakliMi('tork', n)) ? s : `~${s}`);
    const sp = a => a.map(x => `<span>${x}</span>`).join(' · ');
    oku.innerHTML = sp([`<b>${nY} dev/dk</b>`, t('tork', `${sayi(v.tork)} Nm`), t('guc', `${sayi(v.guc)} kW`), t('basinc', `${sayi(v.basinc, 1)} bar`), `~${sayi(v.yakit)} mg/çevrim`]);
    const vg = S.ders ? S.vgt : v.vgt;
    oku2.innerHTML = sp([`Turbo kanatları ~%${Math.round(vg * 100)} açık${S.ders ? ' (ders)' : ''}`, `gerçek ${sayi(n / 60, 1)} dev/sn`, `Çalıştır'da 1/${GOSTERIM_N} hız`]);
    const x = xOf(Math.max(RPM_MIN, Math.min(RPM_MAX, n)));
    for (const { p, l, c } of isaret) {
      l.setAttribute('x1', x.toFixed(1)); l.setAttribute('x2', x.toFixed(1));
      c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', yOf(v[p.id], p).toFixed(1));
    }
  }
  function vgtYaz() {                                     // S.ders doluyken dokunma; değiştiyse true
    if (S.ders) return false;
    const v = +vgtHesap(D, S.rpm).toFixed(4);
    if (S.vgt === v) return false;
    S.vgt = v; return true;
  }
  function ayarla(rpm, { kaydet = true } = {}) {
    const n = sinirla(rpm);
    const degisti = n !== S.rpm;
    S.rpm = n;
    const vg = vgtYaz();
    yansit();
    if (degisti || vg) api.pose();
    if (kaydet) LS.set('rpm', n);
    return n;
  }
  function egriler(on = kart.hidden) {
    kart.hidden = !on;
    btn.classList.toggle('on', !!on); btn.setAttribute('aria-expanded', String(!!on));
    if (on) { yansit(); yerlestir(); }
    return !!on;
  }
  // altında açık bir panel varsa (sistem kartı sol altta, Rehber ya da bilgi paneli dikeyde altta) eğri kartı onun üstünde biter, içi kayar
  const ENGEL = ['kart', 'rehber', 'info'];
  let sonYer = 0;
  function yerlestir() {
    sonYer = performance.now();
    if (kart.hidden) return;
    const eski = kart.style.maxHeight; kart.style.maxHeight = '';
    const er = kart.getBoundingClientRect();
    let alt = Infinity;
    for (const id of ENGEL) {
      const el = $(id); if (!el || el.hidden) continue;
      const r = el.getBoundingClientRect();
      if (!r.height || r.left >= er.right || r.right <= er.left || r.top <= er.top + 40 || r.top >= er.bottom) continue;
      alt = Math.min(alt, r.top);
    }
    const yeni = alt < Infinity ? `${Math.max(170, alt - er.top - 8)}px` : '';
    kart.style.maxHeight = yeni;
    if (yeni !== eski && !yeni) kart.scrollTop = 0;
  }
  addEventListener('resize', () => yerlestir());

  // ---- olaylar ----
  kay.addEventListener('input', () => ayarla(+kay.value, { kaydet: false }));
  kay.addEventListener('change', () => LS.set('rpm', S.rpm));
  kay.addEventListener('dblclick', () => ayarla(RPM_MIN));
  let sonDokunus = 0;                                     // dokunmatik çift dokunuş (dblclick her tarayıcıda gelmeyebilir)
  kay.addEventListener('pointerup', ev => {
    if (ev.pointerType === 'mouse') return;
    const t = performance.now();
    if (t - sonDokunus < 320) { ayarla(RPM_MIN); sonDokunus = 0; } else sonDokunus = t;
  });
  btn.addEventListener('click', () => egriler());
  kart.addEventListener('click', ev => { if (ev.target.closest('[data-eg=kapat]')) egriler(false); });
  // grafiğe dokun / sürükle → devir
  const svgRpm = (svg, ev) => {
    const m = svg.getScreenCTM(); if (!m) return null;
    const pt = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
    return rpmOf(pt.x);
  };
  for (const svg of svgs) {
    let basili = false;
    svg.addEventListener('pointerdown', ev => {
      const n = svgRpm(svg, ev); if (n == null) return;
      basili = true; try { svg.setPointerCapture(ev.pointerId); } catch { /* yapay olay */ }
      ayarla(n); ev.preventDefault();
    });
    svg.addEventListener('pointermove', ev => { if (basili) { const n = svgRpm(svg, ev); if (n != null) ayarla(n, { kaydet: false }); } });
    const birak = () => { if (basili) { basili = false; LS.set('rpm', S.rpm); } };
    svg.addEventListener('pointerup', birak); svg.addEventListener('pointercancel', birak);
  }
  // Çalıştır'a basılınca durum satırı hemen yenilensin (app.js'in onclick'inden sonra çalışır)
  $('bRun')?.addEventListener('click', () => api.pose());

  // durum satırı (#stat): pose() her çağrıda yeniden yazar, bu kanca ondan sonra ekler
  hooks.pose.push(() => {
    const el = $('stat'); if (!el || !S.run) return;
    el.textContent += ` · ${Math.round(S.rpm)} dev/dk, gösterim 1/${GOSTERIM_N} hız`;
  });
  // her karede: başka modül S.rpm'i değiştirdiyse yansıt; ders bitince S.vgt'yi devire göre geri yaz
  hooks.tick.push((dt, now) => {
    if (!kart.hidden && now - sonYer > 250) yerlestir();
    let p = false;
    if (S.rpm !== son) { const n = aralikta(S.rpm); if (n !== S.rpm) S.rpm = n; yansit(); p = true; }
    if (vgtYaz()) p = true;
    if (p) api.pose();
    if (!kart.hidden && S.vgt !== sonVgt) yansit();        // ders kanat açıklığını değiştirdiyse yazı güncel kalsın
  });

  // başlangıç: hatırlanan devir
  ayarla(LS.get('rpm', 800), { kaydet: false });
  yansit();

  api.devir = {
    ayarla, egriler,
    deger: (rpm = S.rpm) => { const v = hesapla(D, rpm); return { tork: v.tork, guc: v.guc, basinc: v.basinc, yakit: v.yakit, vgt: v.vgt }; },
    D, N: GOSTERIM_N,
    get durum() { return { rpm: S.rpm, vgt: S.vgt, egriler: !kart.hidden, N: GOSTERIM_N, ders: !!S.ders }; },
  };
}
