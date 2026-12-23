// Sistem akış haritası (Faz 2.6 · gece D3-B): motorun nasıl çalıştığını tek bir büyük, yakınlaştırılabilir SVG'de anlatır.
// Veri: harita.json — kutular (ızgara x/y, isteğe bağlı w/h hücre; parca = parts.json id listesi) ve oklar (k → h, tür,
// isteğe bağlı via = oluk noktaları [ızgara birimi; x.5 = iki sütun arası], kk/hk = çıkış/giriş kenarı t/b/l/r).
// İki yönlü bağlantı: kutuya dokun → kart → "3D'de göster" (harita kapanır, parça seçilir ve odaklanır);
// 3D'de parça seçiliyken bilgi panelinde "Haritada göster" → harita açılır, kutu parlar ve ortalanır.
// Çalıştır açıkken (S.run) okların üstündeki noktalar akar (tek CSS değişkeni, hooks.tick). Kancalar: info, tick.
const NS = 'http://www.w3.org/2000/svg';
const CSS = `
#bHarita{white-space:nowrap}
@media (min-width:721px) and (max-width:1000px){.tools button{white-space:nowrap}#bHarita{padding-left:10px;padding-right:10px}}
.hr{position:fixed;inset:0;z-index:40;background:#0d0f13;color:var(--ink);touch-action:none;user-select:none;-webkit-user-select:none}
.hr[hidden]{display:none}
.hr-svg{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}
.hr-svg.surukle{cursor:grabbing}
.hr-ust{position:absolute;top:10px;left:10px;right:10px;display:flex;gap:6px;align-items:center;pointer-events:none}
.hr-ust>*{pointer-events:auto}
.hr-ust .hr-bas{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:6px 12px;margin-right:auto;min-width:0}
.hr-ust .hr-bas b{display:block;font-size:18px;line-height:1.15}
.hr-ust .hr-bas span{display:block;color:var(--mut);font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hr-ust button{padding:8px 12px;min-width:44px}
.hr-ust .x{font-size:22px;padding:4px 12px}
.hr-lej{position:absolute;left:10px;bottom:10px;right:10px;display:flex;gap:6px;flex-wrap:wrap;pointer-events:none}
.hr-lej button{pointer-events:auto;display:flex;gap:7px;align-items:center;padding:5px 10px;min-height:36px;font-size:14px;border-radius:999px}
.hr-lej button.kapali{opacity:.42}
.hr-lej button.kapali span{text-decoration:line-through}
.hr-lej svg{width:30px;height:10px;flex:none}
.hr-kart{position:absolute;right:10px;bottom:62px;width:min(360px,calc(100% - 20px));max-height:calc(100% - 140px);overflow-y:auto;background:var(--panel);
  border:1px solid var(--line);border-radius:16px;padding:12px 14px;font-size:15px;line-height:1.4}
.hr-kart[hidden]{display:none}
.hr-kart h3{margin:0 34px 6px 0;font-size:19px;display:flex;gap:8px;align-items:center}
.hr-kart h3 i{width:11px;height:11px;border-radius:50%;flex:none}
.hr-kart p{margin:0 0 8px;color:#d3d8de}
.hr-kart .x{position:absolute;top:4px;right:4px;background:none;border:0;font-size:22px;padding:2px 12px;min-height:40px}
.hr-kart .hr-acts{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 8px}
.hr-kart .hr-acts button{padding:8px 14px}
.hr-kart .hr-acts button.ana{border-color:var(--acc);background:#3a1d17}
.hr-kart .hr-bag{font-size:13.5px;color:var(--mut);margin:6px 0 0}
.hr-kart .hr-bag button{display:inline-flex;gap:6px;align-items:center;min-height:32px;padding:3px 10px;margin:3px 4px 0 0;font-size:13.5px;border-radius:999px}
.hr-kart .hr-bag i{width:14px;height:4px;border-radius:2px;flex:none}
.hr-kart .hr-pc{font-size:13px;color:var(--mut)}
.hr-kart .hr-pc button{min-height:30px;padding:2px 9px;margin:3px 4px 0 0;font-size:13px;border-radius:999px}
.hr-svg .kt rect.g{fill:#1a1e25;stroke:#3a414c;stroke-width:1.5}
.hr-svg .kt rect.s{stroke:none}
.hr-svg .kt text{fill:#eef1f4;font:600 19px Barlow,system-ui,sans-serif;pointer-events:none}
.hr-svg .kt{cursor:pointer}
.hr-svg .kt.sec rect.g{stroke:#ff6b4a;stroke-width:4}
.hr-svg .kt.on rect.g{stroke:#fff;stroke-width:4;fill:#262c35}
.hr-svg .kt.parla rect.g{animation:hrParla 0.9s ease-in-out 4}
@keyframes hrParla{0%,100%{stroke:#ff6b4a;stroke-width:4}50%{stroke:#ffd9cf;stroke-width:9}}
.hr-svg.odakli .kt:not(.ilgili){opacity:.45}
.hr-svg.odakli .ok:not(.ilgili){opacity:.13}
.hr-svg .ok path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.hr-svg .ok path.ak{stroke:#fff;stroke-opacity:.85;stroke-dasharray:2 22;stroke-dashoffset:var(--hr-off,0)}
.hr-svg .ok .et{fill:#c4cbd3;font:500 14px Barlow,system-ui,sans-serif;paint-order:stroke;stroke:#0d0f13;stroke-width:4px;pointer-events:none}
.hr-svg .ok.sinyal path.ak{stroke-opacity:.7}
@media (orientation:portrait) and (min-width:721px){.hr-kart{left:10px;right:10px;width:auto;max-height:38%}}
@media (max-width:720px){
  .hr-ust .hr-bas span{display:none}.hr-ust .hr-bas b{font-size:16px}
  .hr-ust button{padding:8px 9px}
  .hr-kart{left:10px;right:10px;width:auto;bottom:auto;top:64px;max-height:46%}
  .hr-lej button{font-size:13px;padding:4px 9px;min-height:34px}
}
@media (prefers-reduced-motion:reduce){.hr-svg .kt.parla rect.g{animation:none;stroke:#ff6b4a;stroke-width:8}}`;

export async function init(api) {
  const { S, hooks, esc, byId, $ } = api;
  let H;
  try { H = await (await fetch('harita.json')).json(); } catch (e) { console.warn('harita.json okunamadı', e); return; }
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  // ---- ızgara → piksel ----
  const { px: PX, py: PY, gx: GX, gy: GY } = H.izgara;
  const TUR = Object.fromEntries(H.turler.map(t => [t.id, t]));
  const K = Object.fromEntries(H.kutular.map(b => [b.id, b]));
  for (const b of H.kutular) {
    b.parca = (b.parca || []).filter(id => byId[id]);
    b.r = { x: b.x * PX, y: b.y * PY, w: (b.w || 1) * PX - GX, h: (b.h || 1) * PY - GY };
  }
  const gxp = v => v * PX + (PX - GX) / 2, gyp = v => v * PY + (PY - GY) / 2;   // ızgara birimi → piksel (tam sayı = hücre ortası)
  const W = Math.max(...H.kutular.map(b => b.r.x + b.r.w)), HH = Math.max(...H.kutular.map(b => b.r.y + b.r.h));
  const kutularOf = pid => H.kutular.filter(b => b.parca.includes(pid)).sort((a, b) => (b.on || 0) - (a.on || 0));   // on: parçanın asıl kutusu önce
  const sysRenk = b => api.SYS[byId[b.parca[0]]?.sistem]?.renk || '#9aa3ad';

  // ---- okların uç kenarları ve noktaları ----
  const merkez = r => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
  function kenarSec(A, Bm) {                       // A kutusundan Bm noktasına bakan kenar
    const c = merkez(A), dx = (Bm.x - c.x) / PX, dy = (Bm.y - c.y) / PY;
    if (Bm.x > A.x && Bm.x < A.x + A.w) return dy < 0 ? 't' : 'b';
    if (Bm.y > A.y && Bm.y < A.y + A.h) return dx < 0 ? 'l' : 'r';
    return Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'l' : 'r') : (dy < 0 ? 't' : 'b');
  }
  const uclar = [];                                // { e, b, kenar, ref (karşı uç noktası), uc: 'k'|'h' }
  for (const e of H.oklar) {
    const A = K[e.k].r, B = K[e.h].r, v = (e.via || []).map(([x, y]) => ({ x: gxp(x), y: gyp(y) }));
    e.v = v;
    let ka, ha;
    if (v.length) { ka = e.kk || kenarSec(A, v[0]); ha = e.hk || kenarSec(B, v[v.length - 1]); }
    else {
      const xo = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x), yo = Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y);
      if (xo > 20) { ka = B.y > A.y ? 'b' : 't'; ha = B.y > A.y ? 't' : 'b'; e.xo = (Math.max(A.x, B.x) + Math.min(A.x + A.w, B.x + B.w)) / 2; }
      else if (yo > 20) { ka = B.x > A.x ? 'r' : 'l'; ha = B.x > A.x ? 'l' : 'r'; e.yo = (Math.max(A.y, B.y) + Math.min(A.y + A.h, B.y + B.h)) / 2; }
      else { ka = kenarSec(A, merkez(B)); ha = kenarSec(B, merkez(A)); }
    }
    e.ka = ka; e.ha = ha;
    uclar.push({ e, b: K[e.k], kenar: ka, ref: v[0] || (e.xo != null ? { x: e.xo, y: 0 } : e.yo != null ? { x: 0, y: e.yo } : merkez(B)), uc: 'k' });
    uclar.push({ e, b: K[e.h], kenar: ha, ref: v[v.length - 1] || (e.xo != null ? { x: e.xo, y: 0 } : e.yo != null ? { x: 0, y: e.yo } : merkez(A)), uc: 'h' });
  }
  // aynı kenardaki uçları kenar boyunca dağıt (karşı uca göre sıralı)
  const gruplar = {};
  for (const u of uclar) (gruplar[u.b.id + u.kenar] ||= []).push(u);
  for (const g of Object.values(gruplar)) {
    const yatay = g[0].kenar === 't' || g[0].kenar === 'b', r = g[0].b.r;
    g.sort((a, b) => yatay ? a.ref.x - b.ref.x : a.ref.y - b.ref.y);
    const L = yatay ? r.w : r.h, n = g.length;
    g.forEach((u, i) => {
      let t;
      if (n === 1) {                                // tek uç: hizalı okta örtüşme ortası, yoksa kenar ortası
        const o = yatay ? u.e.xo : u.e.yo;
        t = o != null ? (o - (yatay ? r.x : r.y)) / L : 0.5;
      } else t = 0.5 + (i - (n - 1) / 2) * Math.min(0.8 / (n - 1), yatay ? 0.16 : 0.22);
      const p = yatay ? { x: r.x + L * t, y: u.kenar === 't' ? r.y : r.y + r.h } : { x: u.kenar === 'l' ? r.x : r.x + r.w, y: r.y + L * t };
      u.e[u.uc === 'k' ? 'p0' : 'p1'] = p;
    });
  }
  const NORM = { t: [0, -1], b: [0, 1], l: [-1, 0], r: [1, 0] };
  function yolD(e) {
    const P0 = e.p0, P1 = e.p1;
    if (!e.v.length) {
      const d = Math.hypot(P1.x - P0.x, P1.y - P0.y), c = Math.min(90, d * 0.45), [ax, ay] = NORM[e.ka], [bx, by] = NORM[e.ha];
      return `M${P0.x},${P0.y} C${P0.x + ax * c},${P0.y + ay * c} ${P1.x + bx * c},${P1.y + by * c} ${P1.x},${P1.y}`;
    }
    const pts = [P0], v = e.v, yat = s => s === 'l' || s === 'r';
    pts.push(yat(e.ka) ? { x: v[0].x, y: P0.y } : { x: P0.x, y: v[0].y });
    pts.push(...v);
    const vn = v[v.length - 1];
    pts.push(yat(e.ha) ? { x: vn.x, y: P1.y } : { x: P1.x, y: vn.y });
    pts.push(P1);
    const q = pts.filter((p, i) => !i || Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) > 0.5);
    let d = `M${q[0].x},${q[0].y}`;
    for (let i = 1; i < q.length - 1; i++) {                // köşeleri yuvarla
      const a = q[i - 1], b = q[i], c = q[i + 1];
      const l1 = Math.hypot(b.x - a.x, b.y - a.y), l2 = Math.hypot(c.x - b.x, c.y - b.y), r = Math.min(18, l1 / 2, l2 / 2);
      d += ` L${b.x - (b.x - a.x) / l1 * r},${b.y - (b.y - a.y) / l1 * r} Q${b.x},${b.y} ${b.x + (c.x - b.x) / l2 * r},${b.y + (c.y - b.y) / l2 * r}`;
    }
    return d + ` L${q[q.length - 1].x},${q[q.length - 1].y}`;
  }

  // ---- DOM ----
  const kok = document.createElement('div'); kok.className = 'hr'; kok.id = 'harita'; kok.hidden = true;
  kok.setAttribute('role', 'dialog'); kok.setAttribute('aria-label', 'Sistem akış haritası');
  kok.innerHTML = `<svg class="hr-svg" aria-hidden="false"></svg>
    <div class="hr-ust"><div class="hr-bas"><b>Sistem akış haritası</b><span>Kutuya dokun: ne işe yarar · sürükle: kaydır · iki parmak: yakınlaştır</span></div>
      <button data-h="calis" title="Motoru çalıştır / durdur: oklar akar">▶</button>
      <button data-h="kucult" aria-label="Uzaklaş">−</button><button data-h="buyut" aria-label="Yakınlaş">+</button>
      <button data-h="sigdir" title="Bütün haritayı ekrana sığdır">Sığdır</button>
      <button class="x" data-h="kapat" aria-label="Haritayı kapat">×</button></div>
    <div class="hr-lej" aria-label="Akış türleri (dokun: aç / kapat)"></div>
    <aside class="hr-kart" hidden aria-live="polite"></aside>`;
  document.body.appendChild(kok);
  const svg = kok.querySelector('svg'), lej = kok.querySelector('.hr-lej'), kart = kok.querySelector('.hr-kart');
  const el = (tag, at = {}, ebeveyn) => { const n = document.createElementNS(NS, tag); for (const [a, v] of Object.entries(at)) n.setAttribute(a, v); if (ebeveyn) ebeveyn.appendChild(n); return n; };

  const defs = el('defs', {}, svg);
  for (const t of H.turler) {
    const m = el('marker', { id: `hr-uc-${t.id}`, viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 15, markerHeight: 15, markerUnits: 'userSpaceOnUse', orient: 'auto' }, defs);
    el('path', { d: 'M0,0 L10,5 L0,10 z', fill: t.renk }, m);
  }
  const sahne = el('g', {}, svg);
  el('rect', { x: -60, y: -90, width: W + 120, height: HH + 150, rx: 24, fill: '#11141a', stroke: '#1f242b' }, sahne);
  const gOk = el('g', {}, sahne), gKutu = el('g', {}, sahne), gEt = el('g', { class: 'ok' }, sahne);
  const okEl = [];
  for (const e of H.oklar) {
    const t = TUR[e.tur], g = el('g', { class: `ok ${e.tur}`, 'data-tur': e.tur }, gOk), d = yolD(e), kal = t.kalin || 3.4;
    el('path', { d, stroke: '#0d0f13', 'stroke-width': kal + 5, 'stroke-opacity': 0.75 }, g);           // koyu hale: kesişmeler okunur
    el('path', { d, stroke: t.renk, 'stroke-width': kal, 'marker-end': `url(#hr-uc-${t.id})`, ...(t.kesik ? { 'stroke-dasharray': t.kesik } : {}) }, g);
    el('path', { d, class: 'ak', 'stroke-width': Math.max(2.2, kal - 1) }, g);
    if (e.et) {                                                       // kısa etiket: yolun ortasına yakın
      const m = e.v.length ? e.v[Math.floor(e.v.length / 2)] : { x: (e.p0.x + e.p1.x) / 2, y: (e.p0.y + e.p1.y) / 2 };
      const yat = !e.v.length && Math.abs(e.p1.x - e.p0.x) > Math.abs(e.p1.y - e.p0.y);   // yatay okta üstte ortalı, dikeyde sağında
      const t = el('text', yat ? { x: m.x, y: m.y - 10, class: 'et', 'text-anchor': 'middle' } : { x: m.x + 8, y: m.y + 5, class: 'et' }, gEt);
      t.textContent = e.et; t.dataset.tur = e.tur; e.etEl = t;
    }
    okEl.push({ e, g });
  }
  const kutuEl = {};
  for (const b of H.kutular) {
    const { x, y, w, h } = b.r, g = el('g', { class: 'kt', 'data-k': b.id, role: 'button', tabindex: -1 }, gKutu);
    el('rect', { class: 'g', x, y, width: w, height: h, rx: 12 }, g);
    el('rect', { class: 's', x: x + 1, y: y + 8, width: 6, height: h - 16, rx: 3, fill: sysRenk(b) }, g);
    // başlık: kelime kelime satırlara böl (19 px ≈ 9,6 px/harf)
    const max = Math.max(10, Math.floor((w - 26) / 9.6)), sat = [];
    for (const k of b.baslik.split(' ')) { const s = sat[sat.length - 1]; if (s && (s + ' ' + k).length <= max) sat[sat.length - 1] = s + ' ' + k; else sat.push(k); }
    const fs = sat.length > 2 ? 16.5 : 19, lh = fs * 1.18, y0 = y + h / 2 - (sat.length - 1) * lh / 2 + fs * 0.35;
    const tx = el('text', { x: x + w / 2 + 3, y: y0, 'text-anchor': 'middle', ...(fs !== 19 ? { style: `font-size:${fs}px` } : {}) }, g);
    sat.forEach((s, i) => { el('tspan', { x: x + w / 2 + 3, y: y0 + i * lh }, tx).textContent = s; });
    el('title', {}, g).textContent = b.aciklama;
    kutuEl[b.id] = g;
  }

  // ---- lejant: akış türlerini aç / kapa ----
  const kapaliTur = new Set();
  lej.innerHTML = H.turler.map(t => `<button data-t="${esc(t.id)}" aria-pressed="true"><svg viewBox="0 0 30 10"><line x1="1" y1="5" x2="29" y2="5" stroke="${esc(t.renk)}" stroke-width="${Math.min(5, t.kalin || 3.4)}" ${t.kesik ? `stroke-dasharray="${esc(t.kesik.split(' ').map(n => n * 0.6).join(' '))}"` : ''} stroke-linecap="round"/></svg><span>${esc(t.ad)}</span></button>`).join('');
  lej.addEventListener('click', ev => {
    const b = ev.target.closest('[data-t]'); if (!b) return;
    const t = b.dataset.t, kap = !kapaliTur.has(t);
    if (kap) kapaliTur.add(t); else kapaliTur.delete(t);
    b.classList.toggle('kapali', kap); b.setAttribute('aria-pressed', String(!kap));
    for (const { e, g } of okEl) if (e.tur === t) { g.style.display = kap ? 'none' : ''; if (e.etEl) e.etEl.style.display = g.style.display; }
  });

  // ---- görünüm: kaydır / yakınlaştır ----
  const T = { s: 0.8, x: 0, y: 0 };
  const uygula = () => sahne.setAttribute('transform', `translate(${T.x.toFixed(1)},${T.y.toFixed(1)}) scale(${T.s.toFixed(4)})`);
  const alan = () => { const r = kok.getBoundingClientRect(), lh = lej.offsetHeight || 40; return { x: 12, y: 66, w: r.width - 24, h: r.height - 66 - lh - 22 }; };
  const sigOlcek = () => { const a = alan(); return Math.min(a.w / (W + 120), a.h / (HH + 150)); };
  const OKUNUR = () => (innerWidth < 720 ? 0.72 : 0.8);         // 19 px yazı ≈ 14–15 px ekranda: yakınlaştırmadan okunur
  const sinirla = s => Math.min(2.4, Math.max(sigOlcek() * 0.85, s));
  function sigdir() { const a = alan(), s = sigOlcek(); T.s = s; T.x = a.x + (a.w - W * s) / 2; T.y = a.y + (a.h - HH * s) / 2; uygula(); }
  function ortala(b, s = Math.max(T.s, OKUNUR())) {
    const a = alan(), c = merkez(b.r), kart_ = !kart.hidden, yan = kart_ && innerWidth > 720 && !dikey();
    const yy = !kart_ ? 0.5 : yan ? 0.5 : innerWidth > 720 ? 0.3 : 0.68;   // dikeyde kart altta (tablet) ya da üstte (telefon)
    T.s = sinirla(s); T.x = a.x + (a.w - (yan ? 370 : 0)) / 2 - c.x * T.s; T.y = a.y + a.h * yy - c.y * T.s; uygula();
  }
  function zoom(f, cx, cy) {
    const s = sinirla(T.s * f), k = s / T.s;
    T.x = cx - (cx - T.x) * k; T.y = cy - (cy - T.y) * k; T.s = s; uygula();
  }
  const ptr = new Map(); let pan = null, pinch = null, tik = null;
  svg.addEventListener('pointerdown', ev => {
    svg.setPointerCapture(ev.pointerId); ptr.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (ptr.size === 1) { pan = { x: ev.clientX, y: ev.clientY, tx: T.x, ty: T.y }; tik = { x: ev.clientX, y: ev.clientY, t: performance.now() }; svg.classList.add('surukle'); }
    else if (ptr.size === 2) {
      const [a, b] = [...ptr.values()]; tik = null; pan = null;
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s: T.s, wx: ((a.x + b.x) / 2 - T.x) / T.s, wy: ((a.y + b.y) / 2 - T.y) / T.s };
    }
  });
  svg.addEventListener('pointermove', ev => {
    if (!ptr.has(ev.pointerId)) return;
    ptr.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (pinch && ptr.size >= 2) {
      const [a, b] = [...ptr.values()], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      T.s = sinirla(pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d); T.x = mx - pinch.wx * T.s; T.y = my - pinch.wy * T.s; uygula();
    } else if (pan) { T.x = pan.tx + ev.clientX - pan.x; T.y = pan.ty + ev.clientY - pan.y; uygula(); }
  });
  const birak = ev => {
    if (!ptr.has(ev.pointerId)) return;
    ptr.delete(ev.pointerId);
    if (ptr.size === 1) { const [a] = [...ptr.values()]; pinch = null; pan = { x: a.x, y: a.y, tx: T.x, ty: T.y }; return; }
    if (ptr.size) return;
    svg.classList.remove('surukle'); pan = null; pinch = null;
    if (tik && ev.type === 'pointerup' && Math.hypot(ev.clientX - tik.x, ev.clientY - tik.y) < 9 && performance.now() - tik.t < 600) {
      const g = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('.kt');
      if (g) sec(g.dataset.k); else sec(null);
    }
    tik = null;
  };
  svg.addEventListener('pointerup', birak); svg.addEventListener('pointercancel', birak);
  svg.addEventListener('wheel', ev => { ev.preventDefault(); zoom(Math.exp(-ev.deltaY * (ev.ctrlKey ? 0.01 : 0.0016)), ev.clientX, ev.clientY); }, { passive: false });

  // ---- seçim ve kart ----
  let secili = null;
  const ilgiliOk = id => H.oklar.filter(e => e.k === id || e.h === id);
  function sec(id, { merkezle = false, parla = false } = {}) {
    secili = id && K[id] ? id : null;
    svg.querySelectorAll('.kt.on,.kt.ilgili,.ok.ilgili').forEach(n => n.classList.remove('on', 'ilgili'));
    svg.classList.toggle('odakli', !!secili);
    if (!secili) { kart.hidden = true; return; }
    const b = K[secili];
    kutuEl[secili].classList.add('on', 'ilgili');
    for (const { e, g } of okEl) if (e.k === secili || e.h === secili) { g.classList.add('ilgili'); kutuEl[e.k].classList.add('ilgili'); kutuEl[e.h].classList.add('ilgili'); }
    if (parla) { const g = kutuEl[secili]; g.classList.remove('parla'); void g.getBBox(); g.classList.add('parla'); }
    kartCiz(b);
    if (merkezle) ortala(b);
  }
  function kartCiz(b) {
    const ps = b.parca.map(id => byId[id]), bag = ilgiliOk(b.id);
    const bagHtml = bag.map(e => {
      const giden = e.k === b.id, o = K[giden ? e.h : e.k], t = TUR[e.tur];
      return `<button data-git="${esc(o.id)}"><i style="background:${esc(t.renk)}"></i>${giden ? '→' : '←'} ${esc(o.baslik)}</button>`;
    }).join('');
    kart.innerHTML = `<button class="x" data-kart="kapat" aria-label="Kartı kapat">×</button>
      <h3><i style="background:${esc(sysRenk(b))}"></i>${esc(b.baslik)}</h3><p>${esc(b.aciklama)}</p>
      <div class="hr-acts">${ps.length ? `<button class="ana" data-kart="3d">3D'de göster</button>` : '<span class="hr-pc">3D\'de karşılığı yok</span>'}</div>
      ${ps.length > 1 ? `<div class="hr-pc">3D parçaları: ${ps.map(p => `<button data-p="${esc(p.id)}">${esc(p.ad)}</button>`).join('')}</div>` : ps.length ? `<div class="hr-pc">3D parçası: ${esc(ps[0].ad)}</div>` : ''}
      ${bag.length ? `<div class="hr-bag">Bağlantılar (→ giden, ← gelen):<br>${bagHtml}</div>` : ''}`;
    kart.hidden = false; kartYer();
  }
  const dikey = () => innerHeight > innerWidth;
  function kartYer() { if (innerWidth > 720) kart.style.bottom = `${(lej.offsetHeight || 40) + 20}px`; else kart.style.bottom = ''; }
  function ucGoster(pid) { const p = byId[pid]; if (!p) return; kapat(); api.showInfo(p, true); }
  kart.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.kart === 'kapat') sec(null);
    else if (b.dataset.kart === '3d') ucGoster(K[secili].parca[0]);
    else if (b.dataset.p) ucGoster(b.dataset.p);
    else if (b.dataset.git) sec(b.dataset.git, { merkezle: true });
  });

  // ---- aç / kapat ----
  const btn = document.createElement('button');
  btn.id = 'bHarita'; btn.type = 'button'; btn.textContent = 'Harita';
  btn.title = 'Sistem akış haritası: motor nasıl çalışır?';
  const help = $('bRehber') || $('bHelp'); help?.parentNode ? help.parentNode.insertBefore(btn, help) : document.querySelector('.tools')?.appendChild(btn);   // sıra hep: Harita, Rehber, ?
  btn.onclick = () => ac();
  let acik = false;
  const calisBtn = kok.querySelector('[data-h="calis"]');
  const calisYaz = () => { calisBtn.textContent = S.run ? '❚❚' : '▶'; calisBtn.classList.toggle('on', !!S.run); calisBtn.setAttribute('aria-label', S.run ? 'Durdur' : 'Çalıştır: oklar aksın'); };
  function ac({ odak = null, parla = true } = {}) {
    const ilk = !acik;
    acik = true; kok.hidden = false; btn.classList.add('on'); calisYaz();
    svg.querySelectorAll('.kt.sec').forEach(n => n.classList.remove('sec'));
    const selK = S.sel ? kutularOf(S.sel.id) : [];
    for (const b of selK) kutuEl[b.id].classList.add('sec');          // 3D'de seçili parçanın kutusu vurgulu
    const hedef = odak && K[odak] ? odak : selK[0]?.id;
    if (hedef) sec(hedef, { merkezle: true, parla });
    else if (ilk) { sec(null); ortala(K.yanma, OKUNUR()); }
  }
  function kapat() { if (!acik) return; acik = false; kok.hidden = true; btn.classList.remove('on'); for (const p of ptr.keys()) ptr.delete(p); }
  kok.querySelector('.hr-ust').addEventListener('click', ev => {
    const b = ev.target.closest('[data-h]'); if (!b) return;
    const a = alan(), cx = a.x + a.w / 2, cy = a.y + a.h / 2;
    ({ kapat, sigdir, buyut: () => zoom(1.35, cx, cy), kucult: () => zoom(1 / 1.35, cx, cy), calis: () => { $('bRun')?.click(); calisYaz(); } })[b.dataset.h]?.();
  });
  document.addEventListener('keydown', ev => { if (acik && ev.key === 'Escape') { ev.preventDefault(); kapat(); } });
  addEventListener('resize', () => { if (!acik) return; kartYer(); if (T.s < sigOlcek() * 0.85) sigdir(); });

  // ---- 3D → harita: bilgi panelinde "Haritada göster" ----
  hooks.info.push((p, info) => {
    const ks = kutularOf(p.id); if (!ks.length) return;
    const acts = info.querySelector('.acts'); if (!acts) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'hr-git'; b.textContent = 'Haritada göster';
    b.title = ks.length > 1 ? `Haritada ${ks.length} kutuda: ${ks.map(k => k.baslik).join(', ')}` : `Haritada: ${ks[0].baslik}`;
    b.onclick = () => ac({ odak: ks[0].id });
    acts.appendChild(b);
  });
  if (S.sel) api.showInfo(S.sel);                                     // yeniden yüklemede açık panele düğmeyi ekle

  // ---- Çalıştır: noktalar akar ----
  let off = 0, sonRun = null;
  hooks.tick.push(dt => {
    if (!acik) return;
    if (S.run !== sonRun) { sonRun = S.run; calisYaz(); }
    if (!S.run) return;
    off -= dt * 46; if (off < -24000) off += 24000;                   // desen 24 birim: sıfırlama görünmez
    svg.style.setProperty('--hr-off', off.toFixed(1));
  });

  ortala(K.yanma, OKUNUR());
  api.harita = window.__atlas.harita = {
    ac: (o = {}) => ac(o), kapat, odak: id => ac({ odak: id }), sigdir,
    get acik() { return acik; }, get secili() { return secili; }, get olcek() { return T.s; }, get kayma() { return off; },
    kutu: id => K[id], kutularOf: pid => kutularOf(pid).map(b => b.id), H,
  };
}
