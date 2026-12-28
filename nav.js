// 407 atlası — sol gezinme menüsü ve görünürlük (arayüz yenilemesi U1)
// Eski "Parçalar" listesi, alttaki sistem çipleri ve "Kaporta" düğmesi tek bir sol menüde toplandı:
//   kategori → sistem → parça ağacı, üstte arama. Sistem satırına dokununca o sisteme odaklanılır (sistem opak,
//   diğerleri saydam; "Bu ne işe yarar?" kartı açılır), parçaya dokununca parça seçilir ve bilgi paneli açılır.
// Görünürlük (CAD programlarındaki gibi): her satırda göz simgesi. Bilgi panelinde "Sadece bunu göster", "Gizle",
// "Tümünü göster". Durum S.gizlenen (Set, kullanıcının gizlediği parça id'leri) ve S.izole (tek gösterilen parça id'si
// ya da null); app.js applyLook() bunları okur. Kaporta, Gövde kategorisinin / Kaporta sisteminin gözüyle açılıp
// kapanır (S.body; varsayılan kapalı). Seçim ya da odak kullanıcının gizlediği parçayı görünür yapmaz; menüden bir
// parçaya ya da sisteme dokunmak ise onu (gizliyse) yeniden gösterir.
// Ekran: geniş ekranda menü solda sabit durur (görüntü sağa kayar); dikey/dar ekranda (≤ 900 px ya da dikey) 3D'nin
// üstüne kayan bir paneldir, seçimden sonra kendiliğinden kapanır. Dar ekranda bilgi paneli alttan açılır (sürükle).
// API: __atlas.nav = { ac, kapat, sistem, parca, gizle, goster, izole, tumu, gizliler, durum, dar }
//   id çözümü: önce sistem id'si, sonra parça id'si, sonra kategori id'si ("krank" hem sistem hem parça: sistem
//   sayılır; parça için "parca:krank"). Ön ekler: "sistem:", "parca:", "kat:".
export const KATEGORILER = [
  { id: 'motor', ad: 'Motor', s: ['govde', 'krank', 'supap', 'triger', 'civata'] },
  { id: 'hyz', ad: 'Hava · Yakıt · Egzoz', s: ['hava', 'yakit', 'egzoz', 'egr'] },
  { id: 'sy', ad: 'Soğutma ve Yağlama', s: ['sogutma', 'yag'] },
  { id: 'aktarma', ad: 'Aktarma', s: ['aktarma'] },
  { id: 'sasi', ad: 'Şasi', s: ['ontakim', 'arkatakim', 'direksiyon', 'fren'] },
  { id: 'elk', ad: 'Elektrik ve Konfor', s: ['elektrik', 'tesisat', 'aksesuar', 'klima', 'kabin'] },
  { id: 'govde', ad: 'Gövde', s: ['kaporta'] },
];

const STIL = `
#bMenu{display:flex;gap:7px;align-items:center;padding:8px 13px}
#bMenu svg{width:20px;height:20px}
.top .sol{display:flex;gap:8px;align-items:flex-start;min-width:0}
.nv{position:fixed;left:10px;top:78px;bottom:10px;width:var(--nav-w);z-index:5;display:none;flex-direction:column;background:var(--panel);
  border:1px solid var(--line);border-radius:16px;overflow:hidden}
:root{--nav-w:min(310px,34vw)}
.nv.show{display:flex}
.nv-bas{display:flex;align-items:center;justify-content:space-between;padding:6px 4px 0 14px;flex:none}
.nv-bas b{font-size:18px}
.nv-bas .x{background:none;border:0;font-size:24px;padding:4px 12px;min-height:44px}
.nv-ara{flex:none;margin:4px 10px 6px;width:calc(100% - 20px);font-size:16px;background:#0c0e11;border:1px solid var(--line);border-radius:10px;padding:10px 12px}
.nv-agac{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:0 6px 8px}
.nv-row{display:flex;align-items:center;min-height:44px;border-radius:10px}
.nv-row>button{background:none;border:0;border-radius:10px;min-height:44px;padding:6px 8px;text-align:left}
.nv-row>button:hover{background:#262b33}
.nv-exp{width:34px;flex:none;padding:0!important;color:var(--mut);text-align:center!important;font-size:13px}
.nv-exp[aria-expanded=true] span{display:inline-block;transform:rotate(90deg)}
.nv-exp span{transition:transform .15s}
.nv-ad{flex:1;display:flex;align-items:center;gap:8px;min-width:0;overflow:hidden}
.nv-ad>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nv-ad small{color:var(--mut);font-size:12px;margin-left:auto;padding-left:6px;flex:none}
.nv-ad i{width:10px;height:10px;border-radius:50%;flex:none}
.nv-krow .nv-ad{font-weight:600;color:var(--ink);font-size:15px;letter-spacing:.01em}
.nv-krow{margin-top:6px}
.nv-sys{margin-left:14px}
.nv-sys .nv-ic{margin-left:22px;border-left:1px solid var(--line);padding-left:4px}
.nv-prow .nv-ad{font-size:15px}
.nv-prow .nv-ad small{max-width:9.5em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nv-row.on>.nv-ad{background:#3a1d17;box-shadow:inset 0 0 0 1px var(--acc)}
.nv-row.gz>.nv-ad{opacity:.45}
.nv-goz{width:44px;flex:none;display:grid;place-items:center;padding:0!important;color:var(--ink)}
.nv-goz svg{width:20px;height:20px}
.nv-goz.off{color:#69717a}.nv-goz.yari{color:var(--mid)}
.nv-goz:disabled{opacity:.35;cursor:default}
.nv-tumu{margin:0 6px 2px}
.nv-tumu .nv-ad{font-size:15px}
.nv-tumu.on>.nv-ad{background:#262b33;box-shadow:none}
.nv-alt{flex:none;border-top:1px solid var(--line);padding:6px 8px 8px 14px;display:flex;align-items:center;gap:8px;color:var(--mut);font-size:14px;min-height:52px}
.nv-alt span{flex:1;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.nv-alt button{padding:6px 12px;min-height:40px;font-size:14px}
.nv-alt[hidden]{display:none}
.nv-bos{color:var(--mut);font-size:14px;padding:10px 12px}
.nv-perde{position:fixed;inset:0;background:#0009;z-index:29;display:none}
/* geniş ekran: menü sabit; alttaki çubuk, kart ve sol paneller menünün sağına kayar */
body.nv-dock .dock,body.nv-dock .kart,body.nv-dock .egri,body.nv-dock .rh-pill{left:calc(var(--nav-w) + 20px)}
body.nv-dock .kart,body.nv-dock .egri{width:min(350px,calc(100% - var(--nav-w) - 30px))}
/* bilgi panelindeki görünürlük düğmeleri */
.nv-iacts{display:contents}
/* dar / dikey ekran: menü 3D'nin üstüne kayar; bilgi paneli alttan açılır */
@media (max-width:900px),(orientation:portrait){
  .nv{top:10px;bottom:10px;width:min(380px,calc(100% - 56px));z-index:30;box-shadow:0 10px 40px #000a}
  body.nv-ust .nv-perde{display:block}
  body.nv-ust .egri,body.nv-ust .rh-pill,body.nv-ust .kart,body.nv-ust .hint{display:none}
  #info,#help{top:auto;left:10px;right:10px;width:auto;bottom:calc(var(--dock-h,110px) + 18px);height:var(--sheet-h,46vh);
    max-height:calc(100% - var(--dock-h,110px) - 96px);border-radius:16px;padding-top:0}
  .grip{position:sticky;top:0;z-index:2;margin:0 -16px 6px;height:26px;display:grid;place-items:center;cursor:grab;touch-action:none;
    background:linear-gradient(var(--panel) 70%,transparent)}
  .grip::before{content:'';width:46px;height:5px;border-radius:3px;background:#4a515b}
  #info>.x,#help>.x{top:26px;margin-top:-26px}
}
@media (min-width:901px) and (orientation:landscape){.grip{display:none}}
@media (max-width:720px){#bMenu .yz{display:none}}
`;

const IKON = {
  on: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/></svg>',
  off: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2" opacity=".55"/><path d="M4 20 20 4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  yari: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 2.4"/><circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
};

export function init(api) {
  const { S, DATA, SYS, byId, esc, $, hooks, LS } = api;
  const dar = () => matchMedia('(max-width: 900px), (orientation: portrait)').matches;
  const norm = t => String(t ?? '').toLocaleLowerCase('tr').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' })[c]);

  // ---- kategoriler: parts.json'daki her sistem bir kategoriye girer; listede olmayan "Diğer"e ----
  const KAT = KATEGORILER.map(k => ({ ...k, s: k.s.filter(id => SYS[id]) }));
  const yer = new Set(KAT.flatMap(k => k.s)), kalan = DATA.sistemler.map(s => s.id).filter(id => !yer.has(id));
  if (kalan.length) KAT.push({ id: 'diger', ad: 'Diğer', s: kalan });
  const KATB = Object.fromEntries(KAT.map(k => [k.id, k]));
  const var_ = p => !!p._e;                                                     // sahnede gerçekten olan parça
  const sysParts = sid => DATA.parcalar.filter(p => p.sistem === sid && var_(p));
  const coz = raw => {                                                          // id → { tur, id, parcalar }
    let s = String(raw ?? ''), t = null;
    const m = s.match(/^(sistem|parca|kat):(.+)$/); if (m) { t = m[1]; s = m[2]; }
    if ((!t || t === 'sistem') && SYS[s]) return { tur: 'sistem', id: s, ps: sysParts(s) };
    if ((!t || t === 'parca') && byId[s]?._e) return { tur: 'parca', id: s, ps: [byId[s]] };
    if ((!t || t === 'kat') && KATB[s]) return { tur: 'kat', id: s, ps: KATB[s].s.flatMap(sysParts) };
    return null;
  };

  // ---- görünürlük durumu (S.gizlenen, S.izole) ----
  const tum = DATA.parcalar.filter(var_);
  S.gizlenen = new Set((LS.get('gizlenen', []) || []).filter(id => byId[id]?._e));
  S.izole = byId[LS.get('izole', null)]?._e ? LS.get('izole', null) : null;
  const kaydet = () => { LS.set('gizlenen', [...S.gizlenen]); LS.set('izole', S.izole); };
  // kullanıcı düzeyinde görünür mü (seçim/odak hariç; araçta takılı olmayan parçalar hesaba katılmaz)
  const gorunur = p => S.izole ? S.izole === p.id : (!S.gizlenen.has(p.id) && (p.sistem !== 'kaporta' || S.body));
  const sayilan = ps => ps.filter(p => !p.gizli);
  function gozDurum(ps) {
    const L = sayilan(ps); if (!L.length) return 'yok';
    const n = L.filter(gorunur).length;
    return n === L.length ? 'on' : n === 0 ? 'off' : 'yari';
  }
  function govde(v) { S.body = !!v; LS.set('body', S.body); }
  // tek gösterimden çıkarken: o an görünen hâl açık gizlemeye çevrilir (CAD'deki gibi), sonra değişiklik uygulanır
  function izoleCoz() {
    if (!S.izole) return;
    const kalsin = byId[S.izole];
    S.gizlenen = new Set(tum.filter(p => p !== kalsin).map(p => p.id));
    if (kalsin.sistem === 'kaporta') govde(true);
    S.izole = null;
  }
  function uygula() {
    if (S.sel && !gorunur(S.sel)) api.closeInfo();                            // gizlenen seçili parça bırakılır
    kaydet(); api.applyLook(); api.save?.();
  }
  function gizle(raw) {
    const r = coz(raw); if (!r) return false;
    izoleCoz();
    for (const p of r.ps) S.gizlenen.add(p.id);
    if (r.tur !== 'parca' && r.ps.some(p => p.sistem === 'kaporta') && r.ps.filter(p => p.sistem === 'kaporta').length === sysParts('kaporta').length) {
      govde(false); for (const p of r.ps) if (p.sistem === 'kaporta') S.gizlenen.delete(p.id);   // bütün kaporta: S.body ile
    }
    uygula(); return true;
  }
  function goster(raw) {
    const r = coz(raw); if (!r) return false;
    izoleCoz();
    for (const p of r.ps) S.gizlenen.delete(p.id);
    if (r.ps.some(p => p.sistem === 'kaporta')) {                              // kaporta görünmesi için gövde açılır
      if (!S.body) { govde(true); if (r.tur === 'parca') for (const p of sysParts('kaporta')) if (!r.ps.includes(p)) S.gizlenen.add(p.id); }
    }
    uygula(); return true;
  }
  function izole(raw) {
    if (raw == null || raw === false) { S.izole = null; uygula(); return true; }
    const id = String(raw).replace(/^parca:/, ''); if (!byId[id]?._e) return false;
    S.izole = id; S.gizlenen.delete(id);
    uygula(); return true;
  }
  function tumu() { S.gizlenen.clear(); S.izole = null; uygula(); }
  function gizliSayisi() { return S.izole ? sayilan(tum).length - 1 : sayilan(tum).filter(p => S.gizlenen.has(p.id)).length; }

  // ---- DOM: üst çubukta ☰ Menü, sol panel, karartma ----
  const st = document.createElement('style'); st.textContent = STIL; document.head.appendChild(st);
  const bMenu = document.createElement('button');
  bMenu.id = 'bMenu'; bMenu.setAttribute('aria-controls', 'nav'); bMenu.setAttribute('aria-expanded', 'false');
  bMenu.title = 'Sistemler ve parçalar'; bMenu.innerHTML = `${IKON.menu}<span class="yz">Menü</span>`;
  bMenu.setAttribute('aria-label', 'Menü: sistemler ve parçalar');
  const title = document.querySelector('.top .title');
  const sol = document.createElement('div'); sol.className = 'sol';
  title.before(sol); sol.append(bMenu, title);
  const nav = document.createElement('aside');
  nav.id = 'nav'; nav.className = 'nv'; nav.setAttribute('aria-label', 'Sistemler ve parçalar');
  nav.innerHTML = `<div class="nv-bas"><b>Sistemler ve parçalar</b><button class="x" data-nv="kapat" aria-label="Menüyü kapat">×</button></div>
    <input class="nv-ara" id="nvAra" type="search" placeholder="Ara: parça, sistem ya da PSA no (ör. 0816)" aria-label="Parça ara">
    <div class="nv-agac" id="nvAgac"></div>
    <div class="nv-alt" id="nvAlt" hidden><span></span><button data-nv="hepsi">Tümünü göster</button></div>`;
  const perde = document.createElement('div'); perde.className = 'nv-perde';
  document.body.append(perde, nav);
  const agac = nav.querySelector('#nvAgac'), ara = nav.querySelector('#nvAra'), alt = nav.querySelector('#nvAlt');

  // ---- ağaç ----
  const acikKat = new Set(LS.get('nav.kat', KAT.map(k => k.id))), acikSys = new Set();
  let q = '';
  const eslesir = (p, qq, qn) => norm(p.ad).includes(qq) || p.satirlar.some(r => r.pn.toLowerCase().replace(/\s/g, '').includes(qn) || norm(r.name_tr).includes(qq) || norm(r.name).includes(qq));
  const gozBtn = (key, ad) => `<button class="nv-goz" data-goz="${esc(key)}" aria-label="${esc(ad)}: gizle / göster"></button>`;
  function ciz() {
    const qq = norm(q.trim()), qn = qq.replace(/\s/g, '');
    let html = qq ? '' : `<div class="nv-row nv-tumu" data-row="tumu"><button class="nv-ad" data-nv="odaksiz"><span>Tüm sistemler</span><small>odak yok</small></button></div>`;
    for (const k of KAT) {
      const sysHtml = k.s.map(sid => {
        const s = SYS[sid], ps = sysParts(sid);
        const sysEs = qq && norm(s.ad).includes(qq), kEs = qq && norm(k.ad).includes(qq);
        const goster_ = qq ? (sysEs || kEs ? ps : ps.filter(p => eslesir(p, qq, qn))) : ps;
        if (qq && !goster_.length && !sysEs && !kEs) return '';
        const ac = qq ? true : acikSys.has(sid);
        return `<div class="nv-sys" data-s="${esc(sid)}">
          <div class="nv-row nv-srow" data-row="sistem:${esc(sid)}"><button class="nv-exp" data-exp="sistem:${esc(sid)}" aria-expanded="${ac}" aria-label="${esc(s.ad)}: parçaları aç / kapat"><span>▸</span></button><button class="nv-ad" data-sys="${esc(sid)}"><i style="background:${esc(s.renk)}"></i><span>${esc(s.ad)}</span><small>${ps.length}</small></button>${gozBtn('sistem:' + sid, s.ad)}</div>
          <div class="nv-ic"${ac ? '' : ' hidden'}>${goster_.map(p => `<div class="nv-row nv-prow" data-row="parca:${esc(p.id)}"><button class="nv-ad" data-p="${esc(p.id)}"><span>${esc(p.ad)}</span><small>${p.gizli ? 'araçta takılı değil' : esc(p.satirlar[0]?.pn || '')}</small></button>${p.gizli ? `<button class="nv-goz off" disabled title="Araçta takılı değil: yalnız seçilince görünür" aria-label="${esc(p.ad)}: araçta takılı değil">${IKON.off}</button>` : gozBtn('parca:' + p.id, p.ad)}</div>`).join('')}</div></div>`;
      }).join('');
      if (qq && !sysHtml) continue;
      const ac = qq ? true : acikKat.has(k.id);
      html += `<div class="nv-kat" data-k="${esc(k.id)}">
        <div class="nv-row nv-krow" data-row="kat:${esc(k.id)}"><button class="nv-exp" data-exp="kat:${esc(k.id)}" aria-expanded="${ac}" aria-label="${esc(k.ad)}: aç / kapat"><span>▸</span></button><button class="nv-ad" data-exp="kat:${esc(k.id)}"><span>${esc(k.ad)}</span></button>${gozBtn('kat:' + k.id, k.ad)}</div>
        <div class="nv-ic"${ac ? '' : ' hidden'}>${sysHtml}</div></div>`;
    }
    agac.innerHTML = html || '<p class="nv-bos">Eşleşen parça yok.</p>';
    guncelle(true);
  }
  // durumları (seçim, odak, gözler, gizli sayısı) yerinde günceller: ağaç yeniden çizilmez
  let kirli = false;
  function guncelle(zorla = false) {
    infoGuncelle();                                                              // bilgi panelindeki düğmeler menü kapalıyken de
    if (!nav.classList.contains('show') && !zorla) { kirli = true; return; }
    kirli = false;
    for (const row of agac.querySelectorAll('[data-row]')) {
      const key = row.dataset.row;
      if (key === 'tumu') { row.classList.toggle('on', !S.focus); continue; }
      const r = coz(key); if (!r) continue;
      if (r.tur === 'sistem') row.classList.toggle('on', S.focus === r.id);
      if (r.tur === 'parca') row.classList.toggle('on', S.sel?.id === r.id);
      const d = r.tur === 'parca' ? (r.ps[0].gizli ? 'yok' : gorunur(r.ps[0]) ? 'on' : 'off') : gozDurum(r.ps);
      row.classList.toggle('gz', d === 'off');
      const g = row.querySelector('.nv-goz:not(:disabled)');
      if (g && g.dataset.d !== d) {
        g.dataset.d = d; g.className = 'nv-goz' + (d === 'on' ? '' : ' ' + d); g.innerHTML = IKON[d] || IKON.off;
        g.setAttribute('aria-pressed', String(d !== 'off'));
        g.title = d === 'on' ? 'Görünür · dokun: gizle' : d === 'off' ? 'Gizli · dokun: göster' : 'Bir kısmı gizli · dokun: hepsini göster';
      }
    }
    const n = gizliSayisi();
    alt.hidden = !n;
    if (n) alt.querySelector('span').textContent = S.izole ? `Yalnız “${byId[S.izole].ad}” gösteriliyor` : `${n} parça gizli`;
  }
  let rafVar = false;
  hooks.look.push(() => { if (rafVar) return; rafVar = true; requestAnimationFrame(() => { rafVar = false; guncelle(); }); });

  // ---- aç / kapat ----
  function navDock() { return nav.classList.contains('show') && !dar(); }
  function yerlesim() {
    const d = navDock();
    document.body.classList.toggle('nv-dock', d);
    document.body.classList.toggle('nv-ust', nav.classList.contains('show') && dar());
    api.navDockW = d ? nav.getBoundingClientRect().width + 10 : 0;
    bMenu.classList.toggle('on', nav.classList.contains('show')); bMenu.setAttribute('aria-expanded', String(nav.classList.contains('show')));
    api.frame();
  }
  function ac() {
    nav.classList.add('show');
    if (dar()) { $('help')?.classList.remove('show'); }
    if (kirli || !agac.childElementCount) ciz(); else guncelle(true);
    if (!dar()) LS.set('nav.acik', true);
    yerlesim();
    const on = agac.querySelector('.nv-row.on:not(.nv-tumu)'); on?.scrollIntoView({ block: 'nearest' });
  }
  function kapat() { nav.classList.remove('show'); if (!dar()) LS.set('nav.acik', false); yerlesim(); }
  bMenu.onclick = () => (nav.classList.contains('show') ? kapat() : ac());
  perde.onclick = kapat;
  addEventListener('keydown', ev => { if (ev.key === 'Escape' && nav.classList.contains('show') && dar()) kapat(); });
  let oncekiDar = dar();
  addEventListener('resize', () => { const d = dar(); if (d !== oncekiDar) { oncekiDar = d; if (d && nav.classList.contains('show')) kapat(); } yerlesim(); });

  // ---- seçimler ----
  function sistem(sid) {
    sid = sid && SYS[sid] ? sid : null;
    if (S.izole) { S.izole = null; kaydet(); }
    if (sid) {
      const ps = sysParts(sid);
      if (sid === 'kaporta' && !S.body) { govde(true); kaydet(); }
      else if (gozDurum(ps) === 'off') { for (const p of ps) S.gizlenen.delete(p.id); kaydet(); }
      acikSys.add(sid);
    }
    api.odakla(sid);
    if (dar()) kapat(); else { ciz(); }
  }
  function parca(id) {
    const p = byId[String(id).replace(/^parca:/, '')]; if (!p?._e) return false;
    if (S.gizlenen.has(p.id)) S.gizlenen.delete(p.id);
    if (S.izole && S.izole !== p.id) S.izole = p.id;
    kaydet();
    acikSys.add(p.sistem);
    api.showInfo(p, true);
    if (dar()) kapat();
    return true;
  }
  ara.addEventListener('input', () => { q = ara.value; ciz(); });
  agac.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.goz) { const r = coz(b.dataset.goz); if (!r) return;
      const d = r.tur === 'parca' ? (gorunur(r.ps[0]) ? 'on' : 'off') : gozDurum(r.ps);
      if (d === 'on') gizle(b.dataset.goz); else goster(b.dataset.goz);
      return; }
    if (b.dataset.exp) {
      const [t, id] = b.dataset.exp.split(':'), set = t === 'kat' ? acikKat : acikSys;
      const host = b.closest(t === 'kat' ? '.nv-kat' : '.nv-sys'), ic = host?.querySelector(':scope > .nv-ic'), ex = host?.querySelector(':scope > .nv-row .nv-exp');
      const v = !set.has(id); v ? set.add(id) : set.delete(id);
      if (q) return;                                                               // aramada hepsi açık
      if (ic) ic.hidden = !v; if (ex) ex.setAttribute('aria-expanded', String(v));
      if (t === 'kat') LS.set('nav.kat', [...acikKat]);
      return;
    }
    if (b.dataset.sys) { sistem(S.focus === b.dataset.sys ? null : b.dataset.sys); return; }
    if (b.dataset.p) { parca(b.dataset.p); return; }
    if (b.dataset.nv === 'odaksiz') sistem(null);
  });
  nav.addEventListener('click', ev => { const b = ev.target.closest('[data-nv]'); if (!b || agac.contains(b)) return;
    if (b.dataset.nv === 'kapat') kapat(); else if (b.dataset.nv === 'hepsi') tumu(); });

  // ---- bilgi paneli: "Sadece bunu göster", "Gizle", "Tümünü göster"; dar ekranda tutamak ----
  function infoDugmeleri(p) {
    const iz = S.izole === p.id, gz = !gorunur(p) && !p.gizli;
    return `<button data-iv="izole" class="${iz ? 'on' : ''}" title="Diğer bütün parçaları gizle">${iz ? 'Tek gösterimi bitir' : 'Sadece bunu göster'}</button>`
      + (p.gizli ? '' : `<button data-iv="gizle" title="${gz ? 'Bu parçayı yeniden göster' : 'Bu parçayı gizle (menüdeki gözden geri açılır)'}">${gz ? 'Göster' : 'Gizle'}</button>`)
      + `<button data-iv="tumu" ${gizliSayisi() ? '' : 'disabled'} title="Gizlenen bütün parçaları geri getir">Tümünü göster</button>`;
  }
  function infoGuncelle() {
    const el = $('info'), span = el?.querySelector('.nv-iacts');
    if (!span || !S.sel || !el.classList.contains('show')) return;
    const h = infoDugmeleri(S.sel); if (span.dataset.h !== h) { span.dataset.h = h; span.innerHTML = h; }
  }
  const tutamak = el => { if (el.querySelector(':scope > .grip')) return; const g = document.createElement('div'); g.className = 'grip';
    g.setAttribute('aria-hidden', 'true'); el.prepend(g); suruklenir(el, g); };
  hooks.info.push((p, el) => {
    const acts = el.querySelector('.acts'), f = acts?.querySelector('#bFocus');
    if (acts) {
      const span = document.createElement('span'); span.className = 'nv-iacts';
      span.innerHTML = span.dataset.h = infoDugmeleri(p);
      if (f) f.after(span); else acts.prepend(span);
      span.addEventListener('click', ev => { const b = ev.target.closest('[data-iv]'); if (!b) return;
        const a = b.dataset.iv;
        if (a === 'izole') izole(S.izole === p.id ? null : p.id);
        else if (a === 'gizle') (gorunur(p) ? gizle('parca:' + p.id) : goster('parca:' + p.id));
        else if (a === 'tumu') tumu();
        infoGuncelle(); });
    }
    tutamak(el);
    if (dar() && nav.classList.contains('show')) kapat();
    if (nav.classList.contains('show')) {
      const satir = agac.querySelector(`[data-row="parca:${CSS_ESC(p.id)}"]`);
      if ((!satir || satir.closest('.nv-ic[hidden]')) && !q) {                // kapalı sistem/kategori: aç
        acikSys.add(p.sistem); const k = KAT.find(k => k.s.includes(p.sistem)); if (k) acikKat.add(k.id); ciz();
      } else guncelle(true);
      agac.querySelector(`[data-row="parca:${CSS_ESC(p.id)}"]`)?.scrollIntoView({ block: 'nearest' });   // 3D'de seçilen parça menüde görünür olsun
    } else kirli = true;
  });
  const CSS_ESC = s => (globalThis.CSS?.escape ? globalThis.CSS.escape(s) : String(s).replace(/"/g, '\\"'));
  // dar ekranda alttan açılan panel: tutamaktan sürükle → yükseklik; bırakınca en yakın duruşa (küçük / yarım / tam) oturur
  function suruklenir(el, g) {
    let y0 = 0, h0 = 0, id = null;
    g.addEventListener('pointerdown', e => { if (!dar()) return; id = e.pointerId; g.setPointerCapture(id); y0 = e.clientY; h0 = el.getBoundingClientRect().height; e.preventDefault(); });
    g.addEventListener('pointermove', e => { if (e.pointerId !== id) return;
      const h = Math.max(90, h0 + (y0 - e.clientY)); document.documentElement.style.setProperty('--sheet-h', h + 'px'); });
    const birak = e => { if (e.pointerId !== id) return; id = null;
      const r = el.getBoundingClientRect(), maks = r.bottom - 78, h = r.height;
      const dur = [120, Math.round(maks * 0.5), maks];
      let hed = dur.reduce((a, b) => Math.abs(b - h) < Math.abs(a - h) ? b : a);
      if (h < 100) { hed = dur[1]; if (el.id === 'info') { api.closeInfo(); } else el.classList.remove('show'); }
      document.documentElement.style.setProperty('--sheet-h', hed + 'px'); LS.set('sheetH', hed); api.frame(); };
    g.addEventListener('pointerup', birak); g.addEventListener('pointercancel', birak);
  }
  const shKayit = LS.get('sheetH', null); if (shKayit) document.documentElement.style.setProperty('--sheet-h', shKayit + 'px');
  if ($('help')) tutamak($('help'));

  // ---- başlangıç: geniş ekranda son durum (ilk açılışta açık), dar ekranda kapalı ----
  if (!dar() && LS.get('nav.acik', true)) ac(); else { ciz(); yerlesim(); }
  api.applyLook();

  api.nav = {
    ac, kapat, sistem, parca, gizle, goster, izole, tumu,
    gizliler: () => S.izole ? tum.filter(p => p.id !== S.izole && !p.gizli).map(p => p.id) : [...S.gizlenen],
    get acik() { return nav.classList.contains('show'); },
    get dar() { return dar(); },
    get durum() { return { acik: nav.classList.contains('show'), dar: dar(), dock: navDock(), izole: S.izole, gizli: gizliSayisi(), body: S.body, odak: S.focus }; },
    KAT,
  };
}
