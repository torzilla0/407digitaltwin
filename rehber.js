// Belirti → olası parça rehberi (Faz 2.7) ve bakım modu (Faz 2.8) — gece D3-C.
// "Rehber" düğmesi: iki sekme (Belirtiler / Bakım). Belirti seçilince olası parçalar 3D'de sırayla parlar (~1,5 sn, döngü);
// bakım modu tüm bakım parçalarını vurgular, diğerleri X-ray gibi soluklaşır.
// Veri: rehber.json (her belirti ve bakım kalemi kaynaklı). Parça numaraları YALNIZ parts.json satırlarından okunur.
// Sözleşme (AI_DEVIR 8b): parça malzemelerine yalnız hooks.look / hooks.tick içinde emissive + saydamlık yazılır;
// kapanınca api.applyLook() her şeyi eski hâline getirir. Seçim (S.sel) varken rehber vurgusu durur, seçim vurgusu bozulmaz.
const CSS = `
#bRehber{white-space:nowrap}
.rh{position:fixed;top:78px;right:10px;bottom:calc(var(--dock-h,110px) + 22px);width:min(410px,calc(100% - 20px));background:var(--panel);border:1px solid var(--line);
  border-radius:16px;overflow-y:auto;padding:12px 14px 14px;overscroll-behavior:contain;z-index:3;font-size:15px;line-height:1.4}
.rh[hidden],.rh-pill[hidden]{display:none}
.rh h2{margin:0 36px 8px 0;font-size:21px;line-height:1.15}
.rh .x{position:sticky;float:right;top:0;margin:-6px -8px 0 0;background:none;border:0;font-size:24px;padding:4px 12px}
.rh-tabs{display:flex;gap:6px;margin:0 0 10px}
.rh-tabs button{flex:1;min-height:42px;padding:6px 10px}
.rh-tabs.cok button{padding:6px 6px;font-size:14.5px}
.rh-tabs button[aria-selected=true]{border-color:var(--acc);background:#3a1d17}
.rh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:6px}
.rh-grid button{text-align:left;min-height:50px;padding:7px 10px;font-size:14.5px;line-height:1.25}
.rh-grid button small{display:block;color:var(--mut);font-size:12px;margin-top:2px}
.rh .rh-back{background:none;border:0;padding:2px 0;min-height:34px;color:var(--mut);font-size:14px}
.rh h3{margin:0 0 4px;font-size:18px;line-height:1.2}
.rh p{margin:0 0 8px;color:#d3d8de;font-size:14px}
.rh h4{margin:12px 0 4px;font-size:13.5px;color:var(--mut);font-weight:600}
.rh-ctl{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:2px 0 6px}
.rh-ctl button{min-height:40px;padding:6px 12px;font-size:14px}
.rh-ctl button.on{border-color:#ffa23a;background:#3a2a14}
.rh-ctl span{color:var(--mut);font-size:13px}
.rh-p,.rh-bk{border-top:1px solid var(--line);padding:7px 2px 8px}
.rh-p.on{background:#ffa23a1a;box-shadow:inset 3px 0 0 #ffa23a;padding-left:9px;border-radius:0 8px 8px 0}
.rh .rh-ad{background:none;border:0;padding:0;min-height:34px;font-weight:600;font-size:15px;text-align:left;color:var(--ink)}
.rh .rh-ad::after{content:' ›';color:var(--mut)}
.rh-n{font-size:13.5px;color:#d3d8de}
.rh-ar{font-size:14px;font-weight:600;color:#3ccf8e}
.rh-pn{display:flex;flex-wrap:wrap;gap:4px 6px;margin-top:4px}
.rh-pn span{font-size:12.5px;background:#0c0e11;border:1px solid var(--line);border-radius:8px;padding:1px 7px;color:var(--mut)}
.rh-pn b{color:var(--ink);font-weight:600;font-variant-numeric:tabular-nums;margin-right:4px}
.rh-ps{display:flex;flex-wrap:wrap;gap:4px;margin-top:3px}
.rh-ps button{min-height:32px;padding:2px 10px;font-size:13px;border-radius:999px}
.rh ol{margin:2px 0 6px;padding-left:22px;font-size:14px}
.rh ol li{margin:2px 0}
.rh-k{margin:2px 0 6px;padding-left:18px;font-size:12.5px;color:var(--mut)}
.rh-k a,.rh-src a{color:#9cc3ff;word-break:break-word}
.rh-src{font-size:12px;color:var(--mut);margin-top:3px}
.rh-uyari{margin:10px 0 0;font-size:13px;color:#f2b84b;border:1px solid #f2b84b55;border-radius:10px;padding:6px 9px}
.rh-pill{position:fixed;left:10px;top:74px;z-index:3;min-height:40px;padding:6px 12px;font-size:14px;border-color:#ffa23a;max-width:calc(100% - 20px);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body:has(#list.show) .rh-pill,body:has(#help.show) .rh-pill{display:none}
body:has(#rehber:not([hidden])) .kart{display:none}
.rh-info{margin:4px 0 12px;padding:7px 10px 6px;border:1px solid #ffa23a50;border-radius:12px;background:#ffa23a0d;font-size:13.5px;line-height:1.35}
.rh-info b{color:#ffa23a;font-weight:600}
.rh-info div{margin:2px 0}
.rh-info button{min-height:30px;padding:2px 9px;margin:2px 4px 0 0;font-size:12.5px;border-radius:999px}
@media (orientation:portrait),(max-width:720px){
  .rh{top:auto;left:10px;right:10px;width:auto;bottom:calc(var(--dock-h,110px) + 18px);max-height:min(54%,640px)}
}`;

// ---- ek sekmeler (ikinci gece): Dersler (dersler.js), İşlemler (islemler.js) ----
// Modül, rehber.js'ten sekmeEkle'yi içe aktarıp kendi sekmesini kaydeder (init sırası önemli değil; panel sonra kurulsa da olur):
//   sekmeEkle({ id, ad, sira?, ciz(body) → html | void, tikla?(ev, düğme) → true (işlendi), birak?(), pill?() → kısa ad })
//   ciz: sekme açıkken panel her çizildiğinde çağrılır (html dönerse body'ye yazılır, dönmezse body'yi kendisi doldurur).
//   tikla: paneldeki düğme tıklamaları (sekme düğmeleri ve × hariç) önce buraya gelir.
//   birak: sekmeden çıkılınca ya da panel kapanınca (oynayan dersi/işlemi durdurmak için).
// rehberCiz() paneli yeniden çizer; rehberAc(id) paneli o sekmede açar (rehber henüz kurulmadıysa kurulunca açılır).
const EK = [];
let _ciz = null, _ac = null, _bekleyen = null;
// Sıra sabittir (modüllerin veri dosyaları farklı sürede yüklendiği için kayıt sırasına güvenilmez): def.sira ya da SIRA, yoksa sona.
const SIRA = { ders: 10, islem: 20 };
const siraOf = d => d.sira ?? SIRA[d.id] ?? 99;
export function sekmeEkle(def) { if (!def?.id || EK.some(d => d.id === def.id)) return; EK.push(def); EK.sort((a, b) => siraOf(a) - siraOf(b)); _ciz?.(true); }
export function rehberCiz() { _ciz?.(); }
export function rehberAc(id) { if (_ac) _ac(id); else _bekleyen = id; }
export function rehberKapat() { window.__atlas?.rehber?.kapat?.(); }

const ADIM = 1.5;                                        // belirti parlatmasında parça başına süre (sn)
const RENK_B = 0xffa23a, RENK_K = 0x3ccf8e;              // belirti (turuncu), bakım (yeşil)

export async function init(api) {
  const { hooks, esc, byId, S, entries, $, camera } = api;
  let D;
  try { D = await (await fetch('rehber.json')).json(); } catch (e) { console.warn('rehber.json okunamadı', e); return; }
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const low = s => String(s ?? '').toLocaleLowerCase('tr');
  const BEL = Object.fromEntries(D.belirtiler.map(b => [b.id, b]));
  const BAK = Object.fromEntries(D.bakim.map(k => [k.id, k]));
  const bakimIds = [...new Set(D.bakim.flatMap(k => k.parcalar.map(r => r.id)))].filter(id => byId[id]?._e);

  // ---- parça numaraları: yalnız parts.json satırları ('ara' satır adında süzgeç, eşleşme yoksa ilk satırlar) ----
  function satirlar(ref) {
    const p = byId[ref.id]; if (!p) return [];
    let rows = p.satirlar;
    if (ref.ara) { const q = low(ref.ara), f = rows.filter(r => low(r.name_tr).includes(q) || low(r.name).includes(q)); if (f.length) rows = f; }
    const gor = new Set();
    return rows.filter(r => !gor.has(r.pn) && gor.add(r.pn)).slice(0, ref.ara ? 4 : 3);
  }
  const pnHtml = ref => { const rows = satirlar(ref);
    return `<div class="rh-pn">${rows.length ? rows.map(r => `<span><b>${esc(r.pn)}</b>${esc(r.name_tr || r.name)}</span>`).join('') : '<span>Katalogda bu araç için numara yok</span>'}</div>`; };
  const kalemPn = k => { const rows = k.parcalar.flatMap(satirlar);
    return `<div class="rh-pn">${rows.length ? rows.map(r => `<span><b>${esc(r.pn)}</b>${esc(r.name_tr || r.name)}</span>`).join('') : '<span>Katalogda bu kalem için numara yok</span>'}</div>`; };
  const kaynakLink = k => { const s = D.kaynaklar[k]; return s ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.kisa)}</a>` : ''; };

  // ---- DOM ----
  const btn = document.createElement('button');
  btn.id = 'bRehber'; btn.type = 'button'; btn.textContent = 'Rehber';
  btn.title = 'Belirti → olası parça rehberi ve bakım'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'rehber');
  const help = $('bHelp'); help.parentNode.insertBefore(btn, help);   // Harita (harita.js) her zaman bunun önüne girer
  const panel = document.createElement('aside');
  panel.id = 'rehber'; panel.className = 'rh'; panel.hidden = true; panel.setAttribute('aria-label', 'Rehber: belirtiler ve bakım');
  panel.innerHTML = `<button class="x" data-rh="kapat" aria-label="Kapat">×</button><h2>Rehber</h2>
    <div class="rh-tabs" role="tablist"></div>
    <div class="rh-body"></div>`;
  document.body.appendChild(panel);
  const body = panel.querySelector('.rh-body'), tabs = panel.querySelector('.rh-tabs');
  const ekOf = id => EK.find(d => d.id === id);
  function sekmeler() {
    tabs.innerHTML = [['belirti', 'Belirtiler'], ['bakim', 'Bakım'], ...EK.map(d => [d.id, d.ad])]
      .map(([id, ad]) => `<button role="tab" data-tab="${esc(id)}">${esc(ad)}</button>`).join('');
    tabs.classList.toggle('cok', EK.length > 0);
  }
  sekmeler();
  const pill = document.createElement('button');
  pill.className = 'rh-pill'; pill.type = 'button'; pill.hidden = true; pill.dataset.rh = 'geri';
  document.body.appendChild(pill);

  // ---- durum ----
  const R = { acik: false, kucuk: false, sekme: 'belirti', belirti: null, parlat: false, bakim: false, i: 0, t: 0, cur: null, devam: null };
  const dikey = () => matchMedia('(orientation: portrait), (max-width: 720px)').matches;
  const gorunur = p => !!p?._e && p._e.obj.visible;
  const belirtiParcalari = () => (BEL[R.belirti]?.parcalar || []).map(r => byId[r.id]).filter(p => p?._e);
  const dongu = () => belirtiParcalari().filter(gorunur);       // gizli parça ve kapalı kaporta atlanır

  // ---- 3D vurgu (look / tick kancaları) ----
  function aktifSet() {
    if (S.sel) return null;
    if (R.parlat && R.belirti) return new Set(belirtiParcalari().map(p => p.id));
    if (R.bakim) return new Set(bakimIds);
    return null;
  }
  function boya(now) {
    const k = 0.5 + 0.5 * Math.sin(now * 0.008);
    if (R.parlat && R.cur?._e) for (const m of R.cur._e.mats) { m.emissive.setHex(RENK_B); m.emissiveIntensity = 0.45 + 0.55 * k; }
    if (R.bakim) for (const id of bakimIds) for (const m of byId[id]._e.mats) { m.emissive.setHex(RENK_K); m.emissiveIntensity = 0.16 + 0.14 * k; }
  }
  hooks.look.push(() => {
    if (S.sel && (R.parlat || R.bakim)) {                  // kullanıcı bir parça seçti: rehber vurgusu durur (seçim vurgusu applyLook'ta)
      R.devam = R.parlat ? 'parlat' : 'bakim'; R.parlat = false; R.bakim = false; R.cur = null; ciz(); return;
    }
    if (R.kucuk && !S.sel && !$('info').classList.contains('show')) queueMicrotask(() => { if (R.kucuk && !S.sel) geriAc(); });
    const set = aktifSet(); if (!set) return;
    for (const e of entries) {
      if (!e.obj.visible) continue;
      const ic = set.has(e.p.id);
      for (const m of e.mats) {
        if (ic) {                                          // vurgulanan: X-ray/odak hayaleti kalkar (kabuk parçalar yarı saydam kalır)
          const sh = m.userData.shell, tr = sh > 0;
          if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
          m.opacity = tr ? Math.max(sh, 0.3) : 1; m.depthWrite = !tr; m.forceSinglePass = false;
        } else {                                           // diğerleri: X-ray hayaleti gibi soluk
          if (!m.transparent) { m.transparent = true; m.needsUpdate = true; }
          m.opacity = 0.045; m.depthWrite = false; m.forceSinglePass = true;
        }
      }
    }
    boya(performance.now());
  });
  hooks.tick.push((dt, now) => {
    if (R.acik && !R.kucuk) kaydir();
    if (S.sel || !(R.parlat || R.bakim)) return;
    if (R.parlat) { R.t += dt; if (R.t >= ADIM) { R.t = 0; adim(R.i + 1); } }
    boya(now);
  });
  function adim(i) {
    const L = dongu();
    if (!L.length) { R.cur = null; api.applyLook(); ciz(); return; }
    R.i = ((i % L.length) + L.length) % L.length; R.cur = L[R.i];
    api.applyLook();                                       // öncekinin emissive'i sıfırlanır, look kancası yenisini boyar
    isaretle();
  }
  function parlatBaslat() { R.bakim = false; R.parlat = true; R.t = 0; R.devam = null; adim(0); ciz(); }
  function durdur() { R.parlat = false; R.bakim = false; R.cur = null; R.devam = null; api.applyLook(); ciz(); }
  function bakimModu(on = !R.bakim) {
    R.parlat = false; R.cur = null; R.bakim = !!on; R.devam = null;
    if (S.sel) api.closeInfo();
    api.applyLook(); ciz();
    if (on) sigdir(bakimIds.map(id => byId[id]));
  }

  // kamera: verilen parçaları ekrana sığdır (bakış yönü korunur)
  function sigdir(ps) {
    const box = new api.THREE.Box3();
    for (const p of ps) if (gorunur(p)) box.expandByObject(p._e.obj);
    if (box.isEmpty()) return;
    const c = box.getCenter(new api.THREE.Vector3()), size = box.getSize(new api.THREE.Vector3()).length();
    const dir = camera.position.clone().sub(api.controls.target).normalize();
    api.startFly(c.clone().addScaledVector(dir, Math.max(0.9, size * 1.6)), c);
  }
  // açık panel görüntünün bir kısmını örter: app.js'in frame() mantığıyla aynı kaydırma (her karede korunur)
  function kaydir() {
    const w = innerWidth, h = innerHeight, r = panel.getBoundingClientRect();
    const ox = dikey() ? 0 : (r.width - (api.navDockW || 0)) / 2, oy = dikey() ? Math.max(0, (h - r.top) / 2 - 40) : 0;   // [U1] soldaki sabit menü
    const v = camera.view;
    if (v && v.enabled && Math.abs(v.offsetX - ox) < 0.5 && Math.abs(v.offsetY - oy) < 0.5 && v.fullWidth === w && v.fullHeight === h) return;
    camera.setViewOffset(w, h, ox, oy, w, h);
  }

  // ---- panel içeriği ----
  function belirtiListe() {
    return `<p>Bir belirti seç: olası parçalar 3D'de sırayla parlar. Parçaya dokununca seçilir.</p>
      <div class="rh-grid">${D.belirtiler.map(b => `<button data-b="${esc(b.id)}">${esc(b.ad)}<small>${b.parcalar.length} olası parça</small></button>`).join('')}</div>
      <div class="rh-uyari">${esc(D.uyari)}</div>`;
  }
  function belirtiDetay(b) {
    const L = dongu();
    return `<button class="rh-back" data-rh="liste">‹ Tüm belirtiler</button>
      <h3>${esc(b.ad)}</h3><p>${esc(b.ozet)}</p>
      <div class="rh-ctl"><button data-rh="parlat" class="${R.parlat ? 'on' : ''}">${R.parlat ? '■ Durdur' : '▶ Parlat'}</button><button data-rh="sigdir">⤢ Sığdır</button>
        <span class="rh-simdi">${R.parlat && R.cur ? `Parlayan: <b>${esc(R.cur.ad)}</b> (${R.i + 1}/${L.length})` : ''}</span></div>
      <h4>Olası parçalar</h4>
      ${b.parcalar.map(r => { const p = byId[r.id];
        return `<div class="rh-p${R.parlat && R.cur === p ? ' on' : ''}" data-pid="${esc(r.id)}"><button class="rh-ad" data-p="${esc(r.id)}">${esc(p?.ad || r.id)}</button>
          <div class="rh-n">${esc(r.neden)}</div>${pnHtml(r)}</div>`; }).join('')}
      <h4>Kontrol sırası (basitten zora)</h4><ol>${b.kontrol.map(k => `<li>${esc(k)}</li>`).join('')}</ol>
      <h4>Kaynaklar</h4><ul class="rh-k">${b.kaynak.map(k => { const s = D.kaynaklar[k]; return s ? `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.ad)}</a></li>` : ''; }).join('')}</ul>
      <div class="rh-uyari">${esc(D.uyari)}</div>`;
  }
  function bakimHtml() {
    return `<div class="rh-ctl"><button data-rh="bakim" class="${R.bakim ? 'on' : ''}">${R.bakim ? '■ Vurguyu kapat' : 'Bakım parçalarını göster'}</button></div>
      <p>Bir kaleme dokun: parçası seçilir ve yakınlaşır.</p>
      ${D.bakim.map(k => `<div class="rh-bk"><button class="rh-ad" data-bk="${esc(k.id)}">${esc(k.ad)}</button>
        <div class="rh-ar">${esc(k.aralik)}</div>${k.not ? `<div class="rh-n">${esc(k.not)}</div>` : ''}
        <div class="rh-ps">${k.parcalar.filter(r => byId[r.id]).map(r => `<button data-p="${esc(r.id)}">${esc(byId[r.id].ad)}</button>`).join('')}</div>
        ${kalemPn(k)}
        <div class="rh-src">Kaynak: ${k.kaynak.map(kaynakLink).join(', ')}</div></div>`).join('')}
      <div class="rh-uyari">${esc(D.bakimUyari)} ${esc(D.uyari)}</div>`;
  }
  function ciz() {
    btn.classList.toggle('on', R.acik); btn.setAttribute('aria-expanded', String(R.acik && !R.kucuk));
    panel.hidden = !R.acik || R.kucuk;
    pill.hidden = !(R.acik && R.kucuk);
    const ek = ekOf(R.sekme);
    pill.textContent = `‹ Rehber${R.sekme === 'belirti' && BEL[R.belirti] ? ': ' + BEL[R.belirti].ad : R.sekme === 'bakim' ? ': Bakım' : ek ? ': ' + (ek.pill?.() || ek.ad) : ''}`;
    panel.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === R.sekme)));
    if (!R.acik) return;
    const y = panel.scrollTop;
    if (ek) { const h = ek.ciz(body); if (typeof h === 'string') body.innerHTML = h; }
    else body.innerHTML = R.sekme === 'bakim' ? bakimHtml() : (BEL[R.belirti] ? belirtiDetay(BEL[R.belirti]) : belirtiListe());
    panel.scrollTop = y;
  }
  function isaretle() {                                    // döngü adımında yalnız satır vurgusu ve "Parlayan" yazısı (panel yeniden çizilmez)
    if (!R.acik || R.sekme !== 'belirti') return;
    panel.querySelectorAll('.rh-p').forEach(el => el.classList.toggle('on', !!R.cur && el.dataset.pid === R.cur.id));
    const s = panel.querySelector('.rh-simdi'), n = dongu().length;
    if (s) s.innerHTML = R.parlat && R.cur ? `Parlayan: <b>${esc(R.cur.ad)}</b> (${R.i + 1}/${n})` : '';
  }

  // ---- aç / kapat / küçült ----
  function ac(sekme = R.sekme) {
    if (sekme === 'belirti' || sekme === 'bakim' || ekOf(sekme)) {
      if (sekme !== R.sekme && (R.parlat || R.bakim)) { R.parlat = false; R.bakim = false; R.cur = null; api.applyLook(); }
      if (sekme !== R.sekme) ekOf(R.sekme)?.birak?.();
      R.sekme = sekme;
    }
    R.acik = true; R.kucuk = false;
    if (S.sel || $('info').classList.contains('show')) api.closeInfo();
    if (api.nav?.dar) api.nav.kapat(); $('help').classList.remove('show');   // [U1] dar ekranda menü kapanır (geniş ekranda solda kalır)
    ciz(); api.frame(); kaydir();
  }
  function kapat() {
    const vardi = R.parlat || R.bakim;
    if (R.acik) ekOf(R.sekme)?.birak?.();
    R.acik = false; R.kucuk = false; R.parlat = false; R.bakim = false; R.cur = null; R.devam = null;
    ciz(); camera.clearViewOffset(); api.frame();
    if (vardi) api.applyLook();
  }
  function kucult() { if (!R.acik || R.kucuk) return; R.kucuk = true; ciz(); camera.clearViewOffset(); api.frame(); }
  function geriAc() {
    if (!R.acik) return;
    if (S.sel) api.closeInfo();
    R.kucuk = false; ciz(); kaydir();
    const d = R.devam; R.devam = null;
    if (d === 'parlat' && R.belirti && R.sekme === 'belirti') parlatBaslat();
    else if (d === 'bakim' && R.sekme === 'bakim') bakimModu(true);
  }
  function belirti(id) {
    if (!BEL[id]) return;
    ac('belirti'); R.belirti = id; panel.scrollTop = 0;
    parlatBaslat(); sigdir(belirtiParcalari());
  }
  function parcayaGit(id) { const p = byId[id]; if (p) api.showInfo(p, true); }   // info kancası rehberi küçültür

  btn.addEventListener('click', () => { if (R.acik) kapat(); else ac(); });
  pill.addEventListener('click', () => geriAc());
  panel.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b || !panel.contains(b)) return;
    if (b.dataset.tab) { ac(b.dataset.tab); return; }
    if (b.dataset.rh === 'kapat') { kapat(); return; }
    const ek = ekOf(R.sekme);
    if (ek) { if (ek.tikla?.(ev, b)) return; }
    if (b.dataset.b) { belirti(b.dataset.b); return; }
    if (b.dataset.p) { parcayaGit(b.dataset.p); return; }
    if (b.dataset.bk) { const k = BAK[b.dataset.bk], p = k?.parcalar.map(r => byId[r.id]).find(gorunur); if (p) parcayaGit(p.id); return; }
    const a = b.dataset.rh;
    if (a === 'kapat') kapat();
    else if (a === 'liste') { durdur(); R.belirti = null; ciz(); panel.scrollTop = 0; }
    else if (a === 'parlat') { if (R.parlat) durdur(); else parlatBaslat(); }
    else if (a === 'sigdir') sigdir(belirtiParcalari());
    else if (a === 'bakim') bakimModu();
  });
  addEventListener('keydown', ev => { if (ev.key === 'Escape' && R.acik && !R.kucuk) kapat(); });
  // Parça listesi ya da yardım açılınca rehber küçülür (aynı yerde açılırlar)
  // [U1] dar ekranda üstte açılan sol menü (#nav) ya da yardım açılınca rehber küçülür
  const navUst = () => $('nav')?.classList.contains('show') && api.nav?.dar;
  const mo = new MutationObserver(() => { if (R.acik && !R.kucuk && (navUst() || $('help').classList.contains('show'))) { R.devam = R.parlat ? 'parlat' : R.bakim ? 'bakim' : null; R.parlat = false; R.bakim = false; R.cur = null; api.applyLook(); kucult(); } });
  for (const id of ['nav', 'help']) if ($(id)) mo.observe($(id), { attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', () => { if (R.acik && !R.kucuk) kaydir(); });

  // ---- bilgi paneli: "İlgili belirtiler" ve "Bakım" satırı; panel açılınca rehber küçülür ----
  hooks.info.push((p, el) => {
    const bs = D.belirtiler.filter(b => b.parcalar.some(r => r.id === p.id));
    const ks = D.bakim.filter(k => k.parcalar.some(r => r.id === p.id));
    if (bs.length || ks.length) {
      const sec = document.createElement('section'); sec.className = 'rh-info';
      sec.innerHTML = `${bs.length ? `<div><b>İlgili belirtiler:</b> ${bs.map(b => `<button data-rb="${esc(b.id)}">${esc(b.ad)}</button>`).join('')}</div>` : ''}
        ${ks.map(k => `<div><b>Bakım:</b> ${esc(k.ad)} — ${esc(k.aralik)} <small class="src">(${k.kaynak.map(x => esc(D.kaynaklar[x]?.kisa || '')).join(', ')}; kitapçığa bakın)</small></div>`).join('')}`;
      const dl = el.querySelector(':scope > dl');
      (dl || el.lastElementChild).after(sec);
      sec.addEventListener('click', ev => { const b = ev.target.closest('[data-rb]'); if (b) { ev.stopPropagation(); api.closeInfo(); belirti(b.dataset.rb); } });
    }
    if (R.acik && !R.kucuk) kucult();
  });

  _ciz = (yeniSekme) => { if (yeniSekme) sekmeler(); ciz(); };
  _ac = id => ac(id);
  if (_bekleyen) { const id = _bekleyen; _bekleyen = null; ac(id); }
  window.__atlas.rehber = { ac, belirti, kapat, bakimModu, durdur, geriAc, D, sekmeEkle, ciz: () => ciz(), kucult,
    get durum() { return { acik: R.acik, kucuk: R.kucuk, sekme: R.sekme, belirti: R.belirti, parlat: R.parlat, bakim: R.bakim, i: R.i, cur: R.cur?.id ?? null }; } };
}
