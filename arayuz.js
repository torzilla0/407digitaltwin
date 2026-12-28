// 407 atlası — sade üst çubuk, Görünüm menüsü, katlanır alt çubuk, bağlama göre Vites ve Devir (arayüz yenilemesi U2)
// - Üst çubuk: ☰ Menü, başlık, Harita, Rehber, Görünüm, Sıfırla, ?. "Kaput önü" yerine simgeli "Görünümü sıfırla" (app.js bReset);
//   X-ray ve sistem renkleri (kimlikleri değişmedi: bXray, bColor; işleyicileri app.js'te) ve Kaporta "Görünüm" menüsünde.
// - Alt çubuk katlanır: ▾ ile gizlenir, köşedeki küçük simgeyle geri açılır; kullanıcının seçimi tarayıcıda hatırlanır (alt.katli).
//   Dikey / dar ekranda bilgi paneli, yardım ya da Rehber alttan açılınca kendiliğinden katlanır, kapanınca geri açılır.
//   --dock-h, app.js'teki ResizeObserver'dan gelir (katlıyken simgenin yüksekliği), alttaki paneller ona oturur.
// - Vites düğmesi yalnız aktarma bağlamında görünür (aktarma sistemi odakta ya da şanzıman / konvertör / akslar / vites kolu ve
//   konsolu seçili, şanzıman içi açık ya da otomatik geçiş gösterimi). Devir kaydırıcısı ve "Eğriler" yalnız Çalıştır açıkken
//   ya da bir ders oynarken görünür; Çalıştır kapanınca eğri kartı da kapanır.
// - Dikey / dar ekranda sistem kartı (üstte) ile eğri kartı üst üste binmesin: eğri kartı sistem kartının altına iner.
// API: __atlas.alt = { katla(), ac(), get katli }, __atlas.arayuz = { guncelle(), gorunum(acik) }
const VITES_PARCA = new Set(['sanziman', 'sanzimanici', 'konvertor', 'akslar', 'secicikol', 'viteskolu', 'viteskonsolu', 'viteskablosu']);
const SVG_ASAGI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg>';
const SVG_YUKARI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14.5l6-6 6 6"/></svg>';

export function init(api) {
  const { S, $, LS, hooks } = api;

  // ---- üst çubuk sırası: Harita, Rehber, Görünüm, Sıfırla, ? ----
  // Harita ve Rehber düğmelerini kendi modülleri (JSON yüklenince, sonradan) ? önüne ekler: her eklemede Görünüm ve Sıfırla ? önüne geri
  const tools = document.querySelector('.top .tools');
  function siraDuzelt() {
    const help = $('bHelp'), g = $('gorunum'), r = $('bReset'); if (!help || !g || !r || help.parentNode !== tools) return;
    if (help.previousElementSibling !== r) tools.insertBefore(r, help);
    if (r.previousElementSibling !== g) tools.insertBefore(g, r);
  }
  siraDuzelt();
  if (tools) new MutationObserver(siraDuzelt).observe(tools, { childList: true });

  // ---- Görünüm menüsü ----
  const gb = $('bGorunum'), gm = $('gmMenu'), bK = $('gmKaporta');
  function gmYansit() {
    for (const [id, on] of [['bXray', S.xray], ['bColor', S.sysColor], ['gmKaporta', S.body]]) {
      const b = $(id); if (!b) continue; b.classList.toggle('on', !!on); b.setAttribute('aria-checked', String(!!on));
    }
  }
  function gorunum(on = gm.hidden) {
    gm.hidden = !on; gb.setAttribute('aria-expanded', String(!!on)); gb.classList.toggle('on', !!on);
    if (on) gmYansit();
    return !!on;
  }
  gb.addEventListener('click', () => gorunum());
  gm.addEventListener('click', ev => { if (ev.target.closest('button')) setTimeout(gmYansit); });   // app.js işleyicisinden sonra
  bK?.addEventListener('click', () => { if (S.body) api.nav.gizle('kat:govde'); else api.nav.goster('kaporta'); gmYansit(); });
  addEventListener('pointerdown', ev => { if (!gm.hidden && !ev.target.closest('#gorunum')) gorunum(false); }, true);
  addEventListener('keydown', ev => { if (ev.key === 'Escape' && !gm.hidden) { gorunum(false); gb.focus(); } });

  // ---- katlanır alt çubuk ----
  const dock = document.querySelector('.dock'), ctrl = dock.querySelector('.ctrl');
  const bKatla = document.createElement('button');
  bKatla.id = 'bKatla'; bKatla.type = 'button'; bKatla.innerHTML = SVG_ASAGI;
  bKatla.setAttribute('aria-label', 'Alt çubuğu gizle'); bKatla.title = 'Alt çubuğu gizle (köşedeki simgeyle geri açılır)';
  ctrl.appendChild(bKatla);
  const bAc = document.createElement('button');
  bAc.id = 'bAltAc'; bAc.type = 'button'; bAc.className = 'alt-ac'; bAc.hidden = true; bAc.innerHTML = SVG_YUKARI;
  bAc.setAttribute('aria-label', 'Kontrolleri göster'); bAc.title = 'Kontrolleri göster: Çalıştır, Akışlar, Patlat';
  dock.appendChild(bAc);
  let katli = false, oto = false;
  function katla(v = true, { kullanici = true } = {}) {
    katli = !!v;
    dock.classList.toggle('katli', katli); bAc.hidden = !katli;
    bKatla.setAttribute('aria-expanded', String(!katli)); bAc.setAttribute('aria-expanded', String(!katli));
    if (kullanici) { oto = false; LS.set('alt.katli', katli); }
    bAc.classList.toggle('calisiyor', katli && !!S.run);
    api.frame();
  }
  bKatla.addEventListener('click', () => katla(true));
  bAc.addEventListener('click', () => { katla(false); bKatla.focus({ preventScroll: true }); });
  // dikey / dar ekranda alttan açılan panel (bilgi, yardım, Rehber) çubuğu kendiliğinden katlar
  const panelAcik = () => ['info', 'help'].some(id => $(id)?.classList.contains('show')) || ($('rehber') ? !$('rehber').hidden : false);
  let sonPanel = false;
  function panelBak() {
    const p = panelAcik(); if (p === sonPanel) return; sonPanel = p;
    if (p && api.nav?.dar && !katli) { katla(true, { kullanici: false }); oto = true; }
    else if (!p && oto) { oto = false; katla(false, { kullanici: false }); }
  }
  const mo = new MutationObserver(panelBak);
  for (const id of ['info', 'help', 'rehber']) { const el = $(id); if (el) mo.observe(el, { attributes: true, attributeFilter: ['class', 'hidden'] }); }
  if (LS.get('alt.katli', false)) katla(true, { kullanici: false });
  sonPanel = panelAcik();

  // ---- bağlama göre görünen düğmeler ----
  // görünürlük sınıfı u2-acik (yoksa CSS gizler: devir.js düğmeleri JSON yüklenince sonradan eklese de ilk anda görünmez)
  const dersId = () => String(S.ders?.id ?? S.ders ?? '');
  function vitesBaglam() {
    const p = S.sel;
    if (p && (p.sistem === 'aktarma' || VITES_PARCA.has(p.id))) return true;
    if (S.focus === 'aktarma' || S.vitesIc) return true;
    if (/vites|sanziman/i.test(dersId())) return true;
    return !!api.vites?.durum?.otomatik;
  }
  let sonV = false, sonD = false;
  function guncelle() {
    const v = vitesBaglam(), d = !!S.run || !!S.ders;
    $('bVites')?.classList.toggle('u2-acik', v);
    ctrl.querySelector('label.dv')?.classList.toggle('u2-acik', d); $('bEgri')?.classList.toggle('u2-acik', d);
    if (sonD && !d) api.devir?.egriler(false);                   // Çalıştır kapandı: eğri kartı da kapansın
    sonV = v; sonD = d;
    bAc.classList.toggle('calisiyor', katli && !!S.run);
    egriYer();
  }
  // ---- dikey / dar ekranda eğri kartı sistem kartının altına ----
  let sonTop = '';
  function egriYer() {
    const eg = $('egri'), k = $('kart'); if (!eg) return;
    let top = '';
    if (!eg.hidden && k && !k.hidden && api.nav?.dar) {
      const r = k.getBoundingClientRect();
      if (r.height > 0) top = `${Math.round(r.bottom + 8)}px`;
    }
    if (top === sonTop) return; sonTop = top;
    eg.style.top = top;
    if (top) eg.style.setProperty('--eg-top', top); else eg.style.removeProperty('--eg-top');
  }
  hooks.look.push(guncelle);
  hooks.info.push(() => guncelle());
  let sonT = 0;
  hooks.tick.push((dt, now) => { if (now - sonT > 200) { sonT = now; guncelle(); } });
  $('bRun')?.addEventListener('click', () => guncelle());
  addEventListener('resize', () => { sonTop = null; egriYer(); });
  gmYansit(); guncelle();

  api.alt = { katla: () => katla(true), ac: () => katla(false), get katli() { return katli; }, get otomatik() { return oto; } };
  api.arayuz = { guncelle, gorunum, get durum() { return { vites: !!sonV, devir: !!sonD, gorunum: !gm.hidden, katli, egriTop: sonTop }; } };
}
