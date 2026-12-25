// Şanzıman içi ve vites geçişleri (ikinci gece D1-A; ROADMAP 7.1, AI_DEVIR B6).
// - İç parçalar (builders/aktarma.js: konvertör, yağ pompası, B/E debriyajları, planet setleri, C/D/F frenleri, valf gövdesi,
//   ara mil, diferansiyel) varsayılan gizli. "İçini göster" açıkken ya da biri seçiliyken görünür; şanzıman gövdesi yarı saydam
//   olur (malzemede userData.shell > 0: app.js pick() kabuğun arkasındaki parçayı seçer). Tork konvertörü hep görünür (yarı saydam kabuk).
// - Bilgi paneli (şanzıman ya da iç parça seçiliyken): İçini göster, vites düğmeleri P R N D 1 2 3 4, oran, kapalı elemanlar,
//   küçük vites tablosu, D'de otomatik geçiş gösterimi (1 → 2 → 3 → 4, her geçişte kısa açıklama).
// - Kapalı debriyaj ve frenler yeşil yanar (pakete emissive; hooks.look ve hooks.pose içinde). X-ray ve Renkler bozulmaz.
// - Durum alanları (yalnız bu modül yazar): S.vites (app.js vitesSec ile), S.vitesD (D'deki iç vites '1'–'4'),
//   S.vitesIc (iç görünüm), S.vitesDevir (gösterim devri; null → S.rpm okunur), S.vitesFaz (vites değişiminde açı sürekliliği),
//   S.vitesNot (gösterim açıklaması). S.rpm yalnız OKUNUR (sahibi devir.js).
// - window.__atlas.vites = { ic(on), sec(v), otomatik(on), durum (salt okunur nesne), kin() }.
// Veri: vites.json (tablo, oranlar, diş sayıları, açıklamalar, kaynaklar). Hareket: builders/aktarma.js hp20Kin (aynı sayılar).
import { hp20Kin } from './builders/aktarma.js';

let J = {};                                                                       // açılışı bekletmemek için arka planda yüklenir
const jHazir = fetch('vites.json').then(r => r.json()).then(j => { J = j; }).catch(e => console.warn('vites.json okunamadı', e));

const CSS = `
.vt{border-top:1px solid var(--line);margin:2px 0 12px;padding-top:9px}
.vt-ust{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 8px}
.vt-ust button{min-height:40px;padding:6px 12px;font-size:14.5px}
.vt-ust button.on{border-color:#3ccf8e;background:#123326}
.vt-v{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin:0 0 8px}
.vt-v button{min-height:42px;padding:4px 0;font-weight:700;font-size:16px}
.vt-v button.on{border-color:var(--acc);background:#3a1d17}
.vt-d{font-size:14px;line-height:1.45;margin:0 0 4px}
.vt-d b{color:var(--ink)}
.vt-k{color:#3ccf8e;font-weight:600}
.vt-m{color:#d3d8de;font-size:13.5px;margin:2px 0 4px}
.vt-not{font-size:13.5px;background:#0c0e11;border:1px solid #3ccf8e55;border-radius:10px;padding:6px 9px;margin:6px 0}
.vt-not[hidden]{display:none}
.vt table{border-collapse:collapse;width:100%;font-size:13px;margin:6px 0 4px;font-variant-numeric:tabular-nums}
.vt th,.vt td{border-bottom:1px solid var(--line);padding:3px 4px;text-align:center}
.vt th{color:var(--mut);font-weight:600}
.vt td:first-child,.vt th:first-child{text-align:left}
.vt td:last-child,.vt th:last-child{text-align:right}
.vt tr.on td{background:#3a1d17}
.vt td.k{color:#3ccf8e;font-weight:700}
.vt details{font-size:13px;color:var(--mut);margin-top:4px}
.vt details p{margin:4px 0}
.vt details a{color:var(--mut)}
`;

const GIZLI = ['sanzimanpompasi', 'debriyajlar', 'planetsetleri', 'frenler', 'valfgovdesi', 'aradisli', 'diferansiyel'];   // varsayılan gizli
const IC = new Set([...GIZLI, 'konvertor']);                                     // iç parçalar (konvertör hep görünür)
const AILE = new Set([...IC, 'sanziman']);
const KABUK = 0.2;                                                               // iç görünümde gövde opaklığı (0,2: büyük ölçüde saydam)
const PAKET = { B: ['debriyajlar', 'paket_B'], E: ['debriyajlar', 'paket_E'], C: ['frenler', 'paket_C'], D: ['frenler', 'paket_D'],
  F: ['frenler', 'paket_F'], K: ['konvertor', 'paket_K'] };
const ANAHTAR = ['pompa', 'turbin', 'stator', 'S1', 'S2', 'O', 'Q', 'P1', 'P2', 'ara', 'dif', 'yagpompa', 'halka'];
const VDUG = ['P', 'R', 'N', 'D', '1', '2', '3', '4'];
const ELAD = { B: 'B debriyajı', E: 'E debriyajı', C: 'C freni', D: 'D freni', F: 'F freni' };
const sayi = (x, n = 2) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(n).replace('.', ',');

export function init(api) {
  const { S, byId, hooks, esc } = api;
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  S.vitesFaz = S.vitesFaz || {}; S.vitesIc = !!S.vitesIc; S.vitesDevir = S.vitesDevir ?? null; S.vitesNot = null;
  const ent = id => byId[id]?._e;
  const icAcik = () => !!S.vitesIc || IC.has(S.sel?.id);
  const isGhost = p => S.xray && (S.sel ? S.sel !== p : (S.focus ? p.sistem !== S.focus : false));
  const paketler = {};
  const paket = (pid, ad) => (paketler[ad] ??= ent(pid)?.obj.getObjectByName(ad) || null);

  // ---- görünüm: gizle/göster, gövde kabuğu, iç parçaların hayaletliği, kapalı elemanların vurgusu ----
  function vurgula() {
    const k = hp20Kin(S), on = new Set(k.kapali); if (k.kilit) on.add('K');
    for (const [el, [pid, ad]] of Object.entries(PAKET)) {
      const o = paket(pid, ad), m = o?.material; if (!m?.emissive) continue;
      const sel = S.sel === byId[pid];
      if (on.has(el)) { m.emissive.setHex(0x22e07a); m.emissiveIntensity = 0.9; }
      else { m.emissive.setHex(sel ? 0xff6b4a : 0); m.emissiveIntensity = sel ? 0.2 : 0; }
    }
  }
  hooks.look.push(() => {
    const on = icAcik();
    for (const id of GIZLI) { const e = ent(id); if (e) e.obj.visible = on; }
    const sz = ent('sanziman');
    if (sz) {
      const ghost = isGhost(sz.p), sh = on ? KABUK : 0;
      for (const m of sz.mats) {
        m.userData.shell = sh;                                               // > 0: pick() bu kabuğun arkasındakini seçer
        const tr = ghost || sh > 0;
        if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
        m.opacity = ghost ? 0.045 : (sh > 0 ? sh : 1); m.depthWrite = !m.transparent;
        if (sh > 0 && S.sel === sz.p) m.emissiveIntensity = 0.05;            // seçim rengi kabuğu kırmızıya boyamasın (iç parçalar görünsün)
      }
    }
    // şanzıman ya da bir iç parça seçiliyken X-ray iç parçaları yok etmesin (seçili olan opak, diğerleri yarı saydam)
    if (on && S.xray && S.sel && AILE.has(S.sel.id)) {
      const op = S.sel.id === 'sanziman' ? 1 : 0.4;
      for (const id of IC) {
        const e = ent(id); if (!e || e.p === S.sel) continue;
        for (const m of e.mats) {
          const o = m.userData.shell > 0 ? Math.min(m.userData.shell, op) : op, tr = o < 1;
          if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
          m.opacity = o; m.depthWrite = !tr; m.forceSinglePass = false;
        }
      }
    }
    vurgula();
  });

  // ---- vites değişiminde açı sürekliliği: açı = c·th + faz; c değişince faz th'de kayar (anim'ler saf kalır) ----
  let sonC = null, sonSig = '', sonVites = S.vites, sonPanel = '';
  function animler() { for (const id of IC) ent(id)?.obj.traverse(o => o.userData.anim?.(S.th, S)); }
  function fazGuncelle() {
    const k = hp20Kin(S), sig = `${k.g}|${k.kilit}|${k.kayma}`;
    if (!sonC) { sonC = k.c; sonSig = sig; return false; }
    if (sig === sonSig) return false;
    const th = Number.isFinite(S.th) ? S.th : 0;
    for (const a of ANAHTAR) S.vitesFaz[a] = ((S.vitesFaz[a] || 0) + (sonC[a] - k.c[a]) * th) % (Math.PI * 2);
    sonC = k.c; sonSig = sig; return true;
  }
  hooks.pose.push(() => {
    if (S.vites !== sonVites) {                                              // vites başka yerden (alt düğme, kabin) değişti
      if (S.vites !== 'D') { if (oto) otoDur(); S.vitesDevir = null; S.vitesNot = null; }
      else if (!oto) S.vitesD = '1';
      sonVites = S.vites;
    }
    if (fazGuncelle()) animler();
    vurgula();
    panelCiz();
  });

  // ---- dokunma: kabuk yarı saydamken (seçili olsa bile) arkadaki iç parçayı seç ----
  hooks.pick.push((hit, hits) => {
    if (!icAcik()) return false;
    const ic = hits.find(h => IC.has(h.object.userData.part?.id));
    if (!ic) return false;
    const ip = ic.object.userData.part, hp = hit?.object.userData.part;
    if (hp === ip) return false;
    if (hp && !AILE.has(hp.id) && !isGhost(hp) && hits.indexOf(hit) < hits.indexOf(ic)) return false;   // önde başka, opak bir parça var
    api.showInfo(ip); return true;
  });

  // ---- işlemler ----
  function sec(v) {
    v = String(v);
    if (!VDUG.includes(v)) return;
    if (oto) otoDur();
    S.vitesDevir = null; S.vitesNot = null;
    if (v === 'D') S.vitesD = '1';
    sonVites = v;                                                            // pose kancası "dışarıdan değişti" saymasın
    api.vitesSec(v);                                                         // S.vites, alt düğme ve kabindeki kol, pose(), save()
    panelCiz(true);
  }
  function ic(on) {
    S.vitesIc = !!on;
    if (!on && IC.has(S.sel?.id) && byId.sanziman) { api.showInfo(byId.sanziman); return; }
    api.applyLook(); panelCiz(true);
  }
  let oto = null, otoT = 0;
  function otoDur() { clearTimeout(otoT); oto = null; }
  function otomatik(on) {
    otoDur();
    if (!on) { S.vitesNot = null; panelCiz(true); return; }
    const adim = J.otomatik?.length ? J.otomatik : ['1', '2', '3', '4'].map((v, i) => ({ vites: v, devir: [2400, 1900, 1700, 1800][i], ms: 3800 }));
    if (S.vites !== 'D') { S.vitesD = '1'; sonVites = 'D'; api.vitesSec('D'); }
    if (!S.run) document.getElementById('bRun')?.click();                   // dönüş görünsün
    if (!icAcik()) { S.vitesIc = true; api.applyLook(); }
    oto = { i: 0, kilit: false };
    const git = () => {
      const a = adim[oto.i];
      S.vitesD = String(a.vites); S.vitesDevir = a.devir ?? null;
      const k = hp20Kin(S);
      let metin = a.metin || J.gecisler?.[a.gecis] || `${a.vites}. vites`;
      if (k.kilit && !oto.kilit && J.gecisler?.kilit) metin += ' ' + J.gecisler.kilit;
      oto.kilit = k.kilit;
      S.vitesNot = `${oto.i + 1}/${adim.length} · ${metin}` + (a.devir ? ` (gösterim devri ${a.devir} dev/dk)` : '');
      api.pose(); panelCiz(true);
      otoT = setTimeout(() => {
        if (!oto) return;
        if (++oto.i < adim.length) git();
        else { oto = null; S.vitesNot = 'Gösterim bitti: araç 4. viteste kaldı. Tekrar izlemek için düğmeye yeniden bas.'; panelCiz(true); }
      }, a.ms || 3800);
    };
    git();
  }

  // ---- bilgi paneli ----
  function durumHtml() {
    const k = hp20Kin(S), v = String(S.vites), jv = J.vitesler || {};
    const ad = v === 'D' ? `<b>D</b> (şu an ${k.g}. vites)` : `<b>${esc(jv[v]?.ad || v)}</b>`;
    let oran;
    if (k.oran == null) oran = v === 'P' ? 'Güç çıkışa geçmiyor; park kilidi tekerlekleri tutuyor.' : 'Güç çıkışa geçmiyor (boş).';
    else oran = `Oran <b>${sayi(k.oran)}</b>${k.oran < 0 ? ' (ters yön)' : ''} · tekerleğe toplam <b>${sayi(k.oran * k.son)}</b> <small>(son çevrim ${sayi(k.son)})</small>`;
    const kap = k.kapali.length ? `Kapalı: <span class="vt-k">${k.kapali.map(e => ELAD[e]).join(', ')}</span>` : 'Kapalı eleman yok';
    const kon = k.kilit ? '<span class="vt-k">kilitli</span> (kayma yok)' : `kayıyor (%${Math.round(k.kayma * 100)})`;
    const metin = jv[k.g]?.metin || '';
    return `<div class="vt-d">Vites: ${ad} · ${oran}</div>
      <div class="vt-d">${kap} · Tork konvertörü ${kon}</div>
      <div class="vt-m">${esc(v === 'D' && !oto ? (jv.D?.metin || '') + ' ' : '')}${esc(metin)}${S.run ? '' : ' Dönüşü görmek için ▶ Çalıştır\'a bas.'}</div>`;
  }
  function tabloHtml() {
    const k = hp20Kin(S), O = J.oranlar || {};
    const satir = v => { const kap = (J.vitesler?.[v]?.kapali) || [], o = O[v];
      return `<tr class="${k.g === v ? 'on' : ''}"><td>${esc(v)}</td>${['B', 'E', 'C', 'D', 'F'].map(e => kap.includes(e) ? '<td class="k">●</td>' : '<td>·</td>').join('')}<td>${o != null ? sayi(o) : '—'}</td></tr>`; };
    return `<table aria-label="Vites tablosu"><tr><th>Vites</th><th>B</th><th>E</th><th>C</th><th>D</th><th>F</th><th>Oran</th></tr>${['P', 'R', 'N', '1', '2', '3', '4'].map(satir).join('')}</table>`;
  }
  function detayHtml() {
    const T = J.terimler || {}, K = J.kaynaklar || {};
    return `<details><summary>Nasıl çalışır? Kaynaklar</summary>
      ${['planet', 'debriyaj', 'fren', 'oran', 'willis'].map(t => T[t] ? `<p>${esc(T[t])}</p>` : '').join('')}
      ${J.baglanti ? `<p>${esc(J.baglanti.aciklama)} ${esc(J.baglanti.not || '')}</p>` : ''}
      ${J.disler?.not ? `<p>Diş sayıları: ${esc(J.disler.not)}</p>` : ''}
      ${J.kilitleme ? `<p>${esc(J.kilitleme.metin)} ${esc(J.kayma || '')}</p>` : ''}
      <p>${Object.values(K).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.ad)}</a>`).join('<br>')}</p></details>`;
  }
  function panelCiz(zorla = false) {
    const el = document.getElementById('vt'); if (!el) return;
    const k = hp20Kin(S), imza = [S.vites, k.g, k.kilit, icAcik(), !!oto, S.vitesNot, S.run, S.sel?.id].join('|');
    if (!zorla && imza === sonPanel) return;
    sonPanel = imza;
    el.querySelector('[data-vt=ic]').classList.toggle('on', icAcik());
    el.querySelector('[data-vt=ic]').setAttribute('aria-pressed', String(icAcik()));
    el.querySelector('[data-vt=oto]').textContent = oto ? '■ Gösterimi durdur' : '▶ Otomatik geçişi göster (D)';
    for (const b of el.querySelectorAll('[data-v]')) { const on = b.dataset.v === String(S.vites); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }
    el.querySelector('.vt-durum').innerHTML = durumHtml();
    const n = el.querySelector('.vt-not'); n.hidden = !S.vitesNot; n.textContent = S.vitesNot || '';
    el.querySelector('.vt-tablo').innerHTML = tabloHtml();
    const dt = el.querySelector('.vt-detay'); if (dt && !dt.firstChild && J.terimler) dt.innerHTML = detayHtml();
  }
  hooks.info.push((p, el) => {
    if (!AILE.has(p.id)) return;
    const d = document.createElement('div'); d.className = 'vt'; d.id = 'vt';
    d.innerHTML = `<div class="vt-ust"><button data-vt="ic">İçini göster</button><button data-vt="oto"></button></div>
      <div class="vt-v" role="group" aria-label="Vites seç">${VDUG.map(v => `<button data-v="${v}" title="${esc(J.vitesler?.[v]?.ad || v)}">${v}</button>`).join('')}</div>
      <div class="vt-durum"></div><div class="vt-not" role="status" hidden></div><div class="vt-tablo"></div><div class="vt-detay"></div>`;
    const meta = el.querySelector('.meta');                                  // başlığın hemen altına: dikey ekranda da hemen görünsün
    if (meta) meta.after(d); else el.append(d);
    d.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.v) sec(b.dataset.v);
      else if (b.dataset.vt === 'ic') { const on = !icAcik(); ic(on); if (on && S.sel) api.flyTo(byId.sanziman || S.sel); }
      else if (b.dataset.vt === 'oto') otomatik(!oto);
    });
    panelCiz(true);
  });

  api.vites = { ic, sec, otomatik, kin: () => hp20Kin(S),
    get durum() { const k = hp20Kin(S); return { vites: S.vites, icVites: k.g, oran: k.oran, toplam: k.oran == null ? null : k.oran * k.son, son: k.son,
      kapali: k.kapali, kilit: k.kilit, kayma: k.kayma, ic: icAcik(), otomatik: !!oto, not: S.vitesNot || null }; } };
  api.applyLook();
  jHazir.then(() => panelCiz(true));                                       // metinler geç geldiyse açık paneli tamamla
}
