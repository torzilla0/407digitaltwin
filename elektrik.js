// Elektrik tesisatı görünümü (gece D2-B, Faz 4): sigorta kutusuna (BSM, BSI, bagaj) dokununca sigorta haritası;
// sigortası/beyni bilinen parçada "Elektrik bağlantısı" satırları ve kablo dalının vurgusu (sarı çizgi, temsili güzergâh).
// Veri: sigortalar.json (her satırda kaynak ve güven). Güzergâhlar: builders/tesisat.js (YOL).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { yolParcalari } from './builders/tesisat.js';

const GUV = { y: ['uyumlu', 'Kaynaklar uyumlu'], o: ['fark var', 'Kaynaklar arasında fark var'], d: ['belirsiz', 'Tek kaynak ya da yorum'] };
const CSS = `
.elk{margin:4px 0 12px;padding:8px 10px 6px;border:1px solid #ffd16650;border-radius:12px;background:#ffd1660d}
.elk h3{margin:0 0 4px;font-size:15px;color:#ffd166;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.elk .elk-t{font-size:12px;font-weight:600;color:#111;background:#9aa3ad;border-radius:999px;padding:0 8px}
.elk p{margin:2px 0 6px;font-size:13px;color:var(--mut)}
.elk table{width:100%;border-collapse:collapse;font-size:13.5px;line-height:1.3}
.elk th{font-size:12px;color:var(--mut);font-weight:600;text-align:left;padding:2px 4px}
.elk td{border-top:1px solid var(--line);padding:5px 4px;vertical-align:top}
.elk td.n{white-space:nowrap;font-weight:600;width:3.2em}
.elk td.a{white-space:nowrap;width:3.6em;font-variant-numeric:tabular-nums}
.elk i.sw{display:inline-block;width:9px;height:14px;border-radius:2px;margin-right:4px;vertical-align:-2px;box-shadow:inset 0 0 0 1px #0007}
.elk small{display:block;color:var(--mut);font-size:12px}
.elk small.g-o,.elk small.g-d{color:#f2b84b}
.elk tr.dal{cursor:pointer}
.elk tr.dal td.n{color:#ffd166}
.elk tr.on td{background:#ffd16624}
.elk button.elk-p{min-height:30px;padding:2px 9px;margin:3px 4px 0 0;font-size:12.5px;border-radius:999px;color:var(--ink)}
.elk button.elk-b{min-height:36px;padding:4px 12px;font-size:14px;margin:6px 0 2px}
.elk button.elk-b.on{border-color:#ffd166;background:#3a3317}
.elk dl{margin:4px 0}
.elk ul{margin:4px 0 6px;padding-left:18px;font-size:13px;color:var(--mut)}
`;

export async function init(api) {
  const { hooks, esc, byId, S, motor } = api;
  let D = null;
  try { D = await (await fetch('sigortalar.json')).json(); } catch (e) { console.warn('sigortalar.json okunamadı', e); return; }
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  // ---- parça → sigortalar ----
  const sigortaOf = {};
  for (const [kid, k] of Object.entries(D.kutular)) for (const s of k.sigortalar) for (const pid of s.parca || [])
    (sigortaOf[pid] ||= []).push({ kid, k, s });
  const kisa = { bsm: 'BSM', bsi: 'BSI', bagajsigorta: 'Bagaj' };
  const amp = s => s.a == null ? '—' : `<i class="sw" style="background:${esc(D.renk[s.a] || '#888')}"></i>${esc(s.a)} A`;
  const kayn = ks => (ks || []).map(k => D.kaynaklar[k]?.ad?.split(' — ')[0]).filter(Boolean).join(', ');
  const ad = id => byId[id]?.ad || id;

  // ---- vurgu: sigorta kutusundan parçaya giden dal(lar) ----
  // Kendi nesnemiz ve malzememiz: parçaların malzemelerine dokunulmaz (birleştirilmiş meshlerle de çalışır).
  // İki geçiş: önde kalan kısım tam parlak, başka parçanın arkasında kalan kısım soluk görünür.
  const hlMat = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.9, depthWrite: false });
  const hlMatX = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.28, depthTest: false, depthWrite: false });
  const hl = { mesh: null, owner: null, key: '' };
  function clearHl() { if (hl.mesh) { motor.remove(hl.mesh); hl.mesh.children[0].geometry.dispose(); } hl.mesh = null; hl.owner = null; hl.key = ''; syncBtn(); }
  function showHl(owner, dallar) {
    const key = owner + ':' + dallar.join(',');
    if (hl.key === key) return;
    clearHl();
    const geos = [];
    for (const id of dallar) for (const pts of yolParcalari(id)) {
      const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal');
      geos.push(new THREE.TubeGeometry(c, Math.max(16, pts.length * 10), 0.0095, 6, false));
    }
    if (!geos.length) return;
    const geo = geos.length > 1 ? mergeGeometries(geos, false) : geos[0];
    if (geos.length > 1) geos.forEach(x => x.dispose());
    hl.mesh = new THREE.Group(); hl.mesh.name = 'elk-vurgu';
    const on = new THREE.Mesh(geo, hlMat), arka = new THREE.Mesh(geo, hlMatX);
    on.renderOrder = 11; arka.renderOrder = 10; hl.mesh.add(arka, on);
    hl.mesh.visible = S.exp < 0.02;
    motor.add(hl.mesh); hl.owner = owner; hl.key = key; syncBtn();
  }
  function syncBtn() { const b = document.querySelector('#info .elk-b'); if (b) { b.classList.toggle('on', !!hl.mesh); b.textContent = hl.mesh ? 'Demet vurgusunu gizle' : 'Demeti göster'; } }

  // ---- bilgi paneli ----
  function kutuHtml(kid) {
    const k = D.kutular[kid];
    const rows = k.sigortalar.map((s, i) => {
      const ps = (s.parca || []).filter(id => byId[id]), dal = ps.find(id => D.parcalar[id]?.dal?.length);
      const g = GUV[s.guven] || GUV.d;
      return `<tr data-i="${i}"${dal ? ` class="dal" data-dalp="${esc(dal)}"` : ''}><td class="n">${esc(s.no)}${s.maxi ? '<small>maxi</small>' : ''}</td><td class="a">${amp(s)}</td>
        <td>${esc(s.gorev)}${s.not ? `<small class="g-${esc(s.guven)}">${esc(s.not)}</small>` : ''}${s.guven !== 'y' ? `<small class="g-${esc(s.guven)}" title="${esc(g[1])}">Güven: ${esc(g[0])}${s.not ? '' : ' · ' + esc(kayn(s.k))}</small>` : ''}
        ${ps.map(id => `<button class="elk-p" data-p="${esc(id)}">${esc(ad(id))} ›</button>`).join('')}</td></tr>`;
    }).join('');
    return `<section class="elk"><h3>Sigorta haritası <span class="elk-t" title="Kutunun şekli ve yeri temsili">temsili kutu</span></h3>
      <p>${esc(k.yer)}</p>
      <table><tr><th>No</th><th>Amper</th><th>Görevi</th></tr>${rows}</table>
      ${k.roleler?.length ? `<p style="margin-top:8px"><b style="color:var(--ink)">Röleler ve katalog bilgisi</b></p><ul>${k.roleler.map(r => `<li>${esc(r.ad)}${r.not ? ` — ${esc(r.not)}` : ''}</li>`).join('')}</ul>` : ''}
      <p>Numarası sarı olan satıra dokun: o devrenin kablo dalı sarı çizgiyle gösterilir. Liste 2004–2006 el kitabı tablolarını aktaran sitelerden derlendi (${esc(kayn(['ag', 'fb', 'fr']))}); ayrıca not yoksa üç kaynak aynı bilgiyi veriyor, <span style="color:#f2b84b">turuncu</span> notlu satırlarda kaynaklar ayrışıyor. Donanıma göre değişebilir: sigorta değiştirmeden önce kutu kapağındaki etikete bak. Ayrıntı: docs/elektrik_kaynaklar.md</p></section>`;
  }
  function parcaHtml(p) {
    const e = D.parcalar[p.id], fs = sigortaOf[p.id] || [];
    if (!e && !fs.length) return '';
    const sig = fs.map(({ kid, s }) => `${esc(kisa[kid])} ${esc(s.no)} · ${amp(s)}${s.maxi ? ' maxi' : ''} — ${esc(s.gorev)} <small class="g-${esc(s.guven)}">Güven: ${esc((GUV[s.guven] || GUV.d)[0])}${s.not ? ' · ' + esc(s.not) : ''}</small>`).join('');
    return `<section class="elk"><h3>Elektrik: sigorta / röle / beyin / konnektör</h3><dl>
      <dt>Sigorta</dt><dd>${sig || 'El kitabı listesinde ayrı sigortası yok.'}</dd>
      ${e?.role ? `<dt>Röle</dt><dd>${esc(e.role)}</dd>` : ''}${e?.beyin ? `<dt>Beyin</dt><dd>${esc(e.beyin)}</dd>` : ''}${e?.konnektor ? `<dt>Konnektör</dt><dd>${esc(e.konnektor)}</dd>` : ''}</dl>
      ${e?.dal?.length ? `<button class="elk-b">Demeti göster</button><p>Sarı çizgi: sigorta kutusundan ya da beyinden bu parçaya giden kablo dalı. Güzergâh temsili.</p>` : ''}</section>`;
  }
  hooks.info.push((p, el) => {
    const kutu = D.kutular[p.id];
    const html = kutu ? kutuHtml(p.id) : parcaHtml(p);
    if (!html) { clearHl(); return; }
    const box = document.createElement('div'); box.innerHTML = html;
    const sec = box.firstElementChild, dl = el.querySelector(':scope > dl'), meta = el.querySelector(':scope > .meta');
    if (kutu && meta) meta.after(sec);                 // sigorta kutusu: harita en üstte (uzun notun önünde)
    else (dl || el.lastElementChild).after(sec);
    if (kutu) showHl(p.id, kutu.dal || []);
    else if (D.parcalar[p.id]?.dal?.length) showHl(p.id, D.parcalar[p.id].dal); else clearHl();
    sec.addEventListener('click', ev => {
      const b = ev.target.closest('button');
      if (b?.dataset.p) { ev.stopPropagation(); api.showInfo(byId[b.dataset.p], true); return; }
      if (b?.classList.contains('elk-b')) { if (hl.mesh) clearHl(); else showHl(p.id, D.parcalar[p.id].dal); return; }
      const tr = ev.target.closest('tr.dal');
      if (tr) {
        sec.querySelectorAll('tr.on').forEach(x => x.classList.remove('on')); tr.classList.add('on');
        showHl(p.id, D.parcalar[tr.dataset.dalp].dal);
      }
    });
  });
  // seçim kalkınca ya da başka parçaya geçince vurgu silinir; patlatmada gizlenir
  hooks.look.push(() => { if (hl.owner && (!S.sel || S.sel.id !== hl.owner)) clearHl(); });
  hooks.pose.push(() => { if (hl.mesh) hl.mesh.visible = S.exp < 0.02; });
  hooks.tick.push((dt, now) => { if (hl.mesh) hlMat.opacity = 0.62 + 0.33 * (0.5 + 0.5 * Math.sin(now * 0.005)); });
  // açılışta seçili parça varsa (yeniden yükleme) paneli tamamla
  if (S.sel) api.showInfo(S.sel);
  window.__atlas.elektrik = { D, showHl, clearHl, get hl() { return hl.key; } };
}
