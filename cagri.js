// Faz 2.4 (C2) — bilgi panelindeki PSA çiziminde parçanın çağrı numaralarını halkayla işaretler (gece D2-A).
// Konumlar tools/ocr_cagri.py ile OCR'dan gelir (yanlışlar tools/cagrilar.json "_elle" tablosuyla düzeltildi) → parts.json cizimler[ref].cagrilar = { "01": [x, y] } (0..1, görsele göre).
// Halkalar yüzde ile konumlanır: panel genişliği ne olursa olsun görselle birlikte ölçeklenir.
export function init(api) {
  const { DATA, hooks, esc } = api;
  const st = document.createElement('style');
  st.textContent = `
.cg-wrap{position:relative;line-height:0}
.cg-ring{position:absolute;width:9%;aspect-ratio:1/1;transform:translate(-50%,-50%);border:3px solid var(--acc,#ff6b4a);border-radius:50%;
  box-shadow:0 0 0 2px rgba(255,255,255,.85),0 0 10px rgba(255,107,74,.55);pointer-events:none;box-sizing:border-box;animation:cgNabiz 1.6s ease-in-out 2}
.cg-ring b{position:absolute;left:50%;top:-2px;transform:translate(-50%,-100%);font:700 11px/1.2 system-ui,sans-serif;color:#fff;background:var(--acc,#ff6b4a);
  border-radius:6px;padding:1px 4px;white-space:nowrap}
.cg-yok{opacity:.75;font-size:12px}
@keyframes cgNabiz{50%{transform:translate(-50%,-50%) scale(1.25)}}
@media (prefers-reduced-motion:reduce){.cg-ring{animation:none}}`;
  document.head.appendChild(st);

  hooks.info.push((p, el) => {
    if (!p.ref || !p.cagri || !p.cagri.length) return;
    const d = DATA.cizimler[p.ref], pos = (d && d.cagrilar) || {};
    const img = el.querySelector('figure img'); if (!img) return;
    const wrap = document.createElement('div'); wrap.className = 'cg-wrap';
    img.parentNode.insertBefore(wrap, img); wrap.appendChild(img);
    const yok = [];
    for (const c of p.cagri) {
      const xy = pos[c];
      if (!xy) { yok.push(c); continue; }
      const r = document.createElement('span'); r.className = 'cg-ring';
      r.style.left = (xy[0] * 100).toFixed(2) + '%'; r.style.top = (xy[1] * 100).toFixed(2) + '%';
      r.title = `Çizimdeki no ${c}`;
      wrap.appendChild(r);
    }
    const cap = el.querySelector('figure figcaption');
    if (cap) {
      const n = p.cagri.length - yok.length;
      const s = document.createElement('span'); s.className = 'cg-yok';
      s.innerHTML = n ? (yok.length ? ` · halka: parçanın çizimdeki yeri; ${esc(yok.join(', '))} numarası çizimde bulunamadı` : ' · halka: parçanın çizimdeki yeri')
        : ` · ${esc(yok.join(', '))} numarası çizimde bulunamadı`;
      cap.appendChild(s);
    }
  });
}
